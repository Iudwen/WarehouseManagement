# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BÁO CÁO PHÂN TÍCH KIẾN TRÚC TỔNG THỂ (SYSTEM OVERVIEW)

> **Mã tài liệu:** `SYS-REV-ENG-01`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Phạm vi:** Toàn bộ repository `WarehouseManagement`  
> **Phương pháp tiếp cận:** Khảo sát mã nguồn thực tế (Code-level Reverse Engineering), đối soát cấu hình runtime Docker, kiểm chứng schema PostgreSQL/MongoDB và quy trình xử lý giao dịch phân tán.

---

## 1. MỤC TIÊU VÀ BỐI CẢNH HỆ THỐNG

Hệ thống **WarehouseManagement** là một giải pháp quản lý kho hàng doanh nghiệp cấp độ phân tán (Enterprise Distributed WMS) được thiết kế cho mô hình chuỗi cung ứng đa chi nhánh gồm 3 miền địa lý:
- **Miền Bắc:** Chi nhánh Hà Nội (`HN01` - Port `5433`)
- **Miền Trung:** Chi nhánh Đà Nẵng (`DN01` - Port `5434`)
- **Miền Nam:** Chi nhánh TP. Hồ Chí Minh (`HCM01` - Port `5435`)
- **Trung tâm chỉ huy & Báo cáo:** Trụ sở chính Central Data Center (`CENTRAL` - Port `5436`)

Hệ thống giải quyết bài toán cốt lõi của hệ phân tán: **Duy trì tính nhất quán dữ liệu (Data Consistency)** giữa các chi nhánh cách biệt về mặt địa lý khi xảy ra các giao dịch liên chi nhánh (điều chuyển hàng hóa, cân bằng tồn kho), đồng thời đảm bảo **tính độc lập (Autonomous Operation)** của từng node kho khi gặp sự cố đứt gãy mạng kết nối (Network Partition) và áp dụng **Học máy / Khai phá dữ liệu (Data Mining & Lakehouse)** để hỗ trợ ra quyết định phân bổ vị trí lưu kho (Slotting Optimization) và dự báo nhu cầu bổ sung hàng (Demand Forecasting).

---

## 2. SƠ ĐỒ KIẾN TRÚC TỔNG THỂ (SYSTEM ARCHITECTURE)

Kiến trúc hệ thống được xây dựng theo mô hình **Distributed Modular Monolith** kết hợp **Event-Driven Architecture (EDA)** và kiến trúc dữ liệu **Medallion Lakehouse (Bronze - Silver - Gold)**:

```mermaid
flowchart TB
    subgraph CLIENT_LAYER["LỚP CLIENT & TRÌNH DUYỆT"]
        Browser["Trình duyệt Người dùng<br/>(Desktop / Mobile)"]
    end

    subgraph GATEWAY_LAYER["LỚP CỔNG VÀO (GATEWAY)"]
        Nginx["Nginx Reverse Proxy & Load Balancer<br/>(:80)"]
    end

    subgraph APPLICATION_LAYER["LỚP ỨNG DỤNG (APPLICATION CORE)"]
        FrontendSPA["Frontend React 18 + Vite SPA<br/>(TailwindCSS, Lucide, Router)"]
        BackendCore["Backend Modular Monolith (Node.js/Express/TS)<br/>(:5000)"]
        OutboxWorkers["Outbox Relay Workers (Daemons)<br/>(HN Poller, DN Poller, HCM Poller)"]
        KafkaConsumer["Kafka Audit Consumer Group<br/>(Idempotent Event Sink)"]
    end

    subgraph DATA_TIER["LỚP CƠ SỞ DỮ LIỆU TÁC NGHIỆP (OPERATIONAL DATABASES)"]
        subgraph BRANCH_NODES["Các Node Kho Chi Nhánh (Horizontal Fragmentation)"]
            NodeHN["PostgreSQL HN01<br/>(:5433)<br/>[ton_kho, stock_ledger, outbox]"]
            NodeDN["PostgreSQL DN01<br/>(:5434)<br/>[ton_kho, stock_ledger, outbox]"]
            NodeHCM["PostgreSQL HCM01<br/>(:5435)<br/>[ton_kho, stock_ledger, outbox]"]
        end
        subgraph CENTRAL_NODE["Hệ Thống Dữ Liệu Trung Tâm"]
            CentralDB["PostgreSQL Central<br/>(:5436)<br/>[Master Data, Saga, VWH, Logs]"]
            MongoDB["MongoDB 7 Event Store<br/>(:27018)<br/>[warehouse_events, audit_logs]"]
        end
    end

    subgraph MESSAGE_BROKER["LỚP TRUYỀN THÔNG BẤT ĐỒNG BỘ"]
        Kafka["Apache Kafka KRaft Mode<br/>(:9092, :9094)<br/>Topics: warehouse.*.events"]
    end

    subgraph ANALYTICS_TIER["LỚP PHÂN TÍCH & DATA LAKEHOUSE (DSS)"]
        SyncETL["Python ETL Sync Service<br/>(Docker: warehouse_sync_service)"]
        DataLake["Data Lakehouse (Delta Parquet)<br/>Bronze -> Silver -> Gold"]
        MLModels["Machine Learning Engine<br/>(LightGBM, Random Forest, Apriori)"]
    end

    %% Client Interactions
    Browser -->|HTTP:80| Nginx
    Nginx -->|Static Assets| FrontendSPA
    Nginx -->|/api/v1/*| BackendCore

    %% Backend Interactions
    BackendCore -->|pg.Pool TCP| BranchNodes
    BackendCore -->|pg.Pool TCP| CentralDB
    BackendCore -->|Mongoose TCP:27018| MongoDB

    %% Transactional Outbox Flow
    BranchNodes -.->|Local TX Write| BranchNodes
    OutboxWorkers -->|Poll SKIP LOCKED| BranchNodes
    OutboxWorkers -->|RPC: SP Execution| CentralDB
    OutboxWorkers -->|Produce Event| Kafka

    %% Asynchronous Event Pipeline
    Kafka -->|Consume| KafkaConsumer
    KafkaConsumer -->|Idempotent Upsert| MongoDB

    %% Analytics & DSS Flow
    SyncETL -->|Extract CDC/Snapshots| CentralDB
    SyncETL -->|Extract Unstructured Events| MongoDB
    SyncETL -->|ETL Processing| DataLake
    DataLake -->|Features & Training| MLModels
    MLModels -->|Gold Recommendations| CentralDB
    BackendCore -->|Read DSS Gold APIs| DataLake
```

---

## 3. PHÂN TÍCH TRÁCH NHIỆM CHI TIẾT TỪNG THÀNH PHẦN

### 3.1. Reverse Proxy & Gateway: `nginx/`
- **File cấu hình:** [nginx.conf](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/nginx/nginx.conf)
- **Cổng tiếp nhận:** Port `80` (HTTP), hỗ trợ cấu hình SSL Port `443`.
- **Trách nhiệm chính:**
  1. Phục vụ toàn bộ tệp tĩnh của giao diện React Single Page Application (SPA) từ thư mục mount `/usr/share/nginx/html` (`frontend/dist/`) với cơ chế fallback `try_files $uri $uri/ /index.html`.
  2. Định tuyến (Reverse Proxy) toàn bộ các yêu cầu tiền tố `/api/` về Backend container `warehouse_backend:5000` với đầy đủ headers: `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`.
  3. Kiểm soát lưu lượng và bảo vệ quá tải hệ thống thông qua `limit_req_zone $binary_remote_addr zone=api_limit:10m rate=50r/s` với `burst=100 nodelay`.
  4. Cấu hình bảo mật HTTP Security Headers: `X-Frame-Options SAMEORIGIN`, `X-Content-Type-Options nosniff`, `X-XSS-Protection "1; mode=block"`.

### 3.2. Ứng dụng Giao diện Người dùng: `frontend/`
- **Công nghệ nền tảng:** React 18, Vite 8, TypeScript 5, TailwindCSS, Lucide React, Axios, React Router DOM v6.
- **Trách nhiệm chính:**
  1. Cung cấp giao diện tương tác chuyên nghiệp, chuẩn Enterprise cho 5 phân quyền người dùng: `ADMIN`, `QUAN_LY_KHO`, `NHAN_VIEN_KHO`, `DIEU_PHOI`, `DATA_ANALYST`.
  2. Điều hướng ngữ cảnh chi nhánh thông qua `WarehouseContext` (`HN01`, `DN01`, `HCM01` hoặc `ALL` cho Quản trị viên).
  3. Cung cấp 10 phân hệ chức năng: Bảng điều khiển thời gian thực, Danh mục tồn kho (Stock Catalog), Sơ đồ vị trí kho & nhiệt độ (Warehouse Map & Slotting), Nhập hàng, Xuất hàng, Điều chuyển liên kho theo luồng Saga, Báo cáo & Kiểm kê, Khai phá dữ liệu & Dự báo nhu cầu, Giám sát hệ thống phân tán, Sao lưu & Phục hồi dữ liệu.
  4. Quản lý trạng thái thông báo chủ động qua `NotificationDropdown` tích hợp trên thanh Header.

### 3.3. Lõi Ứng dụng Nghiệp vụ: `backend/`
- **Công nghệ nền tảng:** Node.js v20+, Express.js 4, TypeScript 5, `pg` (PostgreSQL Client Pool), `mongoose` (MongoDB ODM), `kafkajs` (Kafka Client).
- **Cấu trúc tổ chức:** Layered Architecture kết hợp các khối Facade Re-export (`backend/src/modules/` và `backend/src/infrastructure/`):
  - **Routes (`backend/src/routes/`):** 11 tệp định nghĩa tuyến API (`auth`, `masterData`, `inventory`, `transfer`, `slotting`, `dashboard`, `dataMining`, `monitoring`, `backup`, `audit`, `alert`).
  - **Middlewares (`backend/src/middlewares/`):**
    + [auth.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/middlewares/auth.ts): Giải mã JWT Token, trích xuất danh tính và phân quyền người dùng.
    + [roleGuard.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/middlewares/roleGuard.ts): Kiểm soát RBAC (Role-Based Access Control) nghiêm ngặt; cho phép đặc quyền `ADMIN` ghi đè linh hoạt trong môi trường kiểm thử.
    + [dbSelector.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/middlewares/dbSelector.ts): Phân tích header `x-warehouse-id`, gán đúng kết nối Database Pool (`HN01`, `DN01`, `HCM01`, hoặc `CENTRAL`) vào `req.dbPool`.
  - **Controllers & Services:** Xử lý nghiệp vụ phân tán, xác thực tính toàn vẹn tồn kho, quản lý chu trình Saga, trích xuất báo cáo giám sát.
  - **Repositories:** Tầng tương tác dữ liệu thuần túy với SQL Parameterized Queries và Stored Procedure Invocation.

### 3.4. Hệ thống Cơ sở Dữ liệu Phân đoạn (Fragmented Node DBs): `nodes/`
- **Các Node:** `warehouse_postgres_hn` (:5433), `warehouse_postgres_dn` (:5434), `warehouse_postgres_hcm` (:5435).
- **Trách nhiệm chính:**
  1. Áp dụng kỹ thuật **Phân đoạn ngang (Horizontal Fragmentation)**: Mỗi node chỉ lưu trữ chứng từ nhập, xuất, tồn kho và vị trí lưu kho của riêng chi nhánh đó (`ma_kho = 'HN01'`, `'DN01'`, hoặc `'HCM01'`).
  2. Đảm bảo hiệu năng cao và tính tự chủ (Autonomous): Mọi thao tác xuất/nhập/giữ hàng nội bộ được thực thi bằng Stored Procedures cục bộ (`sp_xu_ly_phieu_nhap`, `sp_xu_ly_phieu_xuat`, `sp_accept_transfer`, `sp_ship_transfer`, `sp_receive_transfer`) mà không cần Central Database tham gia trực tiếp.
  3. Ghi nhận giao dịch và sự kiện vào bảng **Transactional Outbox** (`outbox_event`) trong cùng một ACID Local Transaction, chống thất thoát sự kiện khi xảy ra sự cố mạng.

### 3.5. Hệ thống Cơ sở Dữ liệu Trung tâm: `data_center/central_database/`
- **Container:** `warehouse_postgres_central` (Port `5436`).
- **Trách nhiệm chính:**
  1. Quản lý dữ liệu danh mục dùng chung (Global Master Data): Bảng sản phẩm (`san_pham`), nhóm sản phẩm (`nhom_san_pham`), tài khoản người dùng (`nguoi_dung`), danh sách kho toàn quốc (`kho`).
  2. Đóng vai trò **Saga Coordinator Database**: Quản lý vòng đời trạng thái của các giao dịch điều chuyển phân tán (`saga_transaction`, `saga_monitoring`).
  3. Theo dõi hàng đang trên đường vận chuyển bằng mô hình kho ảo **Virtual Warehouse** (`vwh_transfer`).
  4. Quản lý bất đồng bộ và bù trừ: Tiếp nhận báo cáo chênh lệch hàng hóa (`transfer_discrepancy`) và điều phối bồi hoàn (`saga_compensation_request`).
  5. Bảo đảm tính Idempotent cấp hệ thống thông qua bảng `processed_event` (ngăn chặn xử lý trùng lặp sự kiện từ các Node gửi lên).

### 3.6. Tiến trình Chuyển tiếp Sự kiện: `outboxWorker.ts`
- **File triển khai:** [outboxWorker.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/workers/outboxWorker.ts), [outboxPoller.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/workers/outboxPoller.ts), [outboxRelay.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/workers/outboxRelay.ts).
- **Trách nhiệm chính:**
  1. Quét định kỳ bảng `outbox_event` trên từng node kho độc lập theo cơ chế Claim 2 pha: `SELECT ... FOR UPDATE SKIP LOCKED` kết hợp khóa lạc quan Optimistic Concurrency Control (OCC) thông qua cột `version`.
  2. Chuyển tiếp (Relay) sự kiện tới Central Stored Procedure (`sp_create_vwh_transfer`, `sp_process_transfer_received`).
  3. Xuất bản (Publish) sự kiện tương ứng lên Kafka Topics (`warehouse.transfer.events`).
  4. Quản lý phân loại lỗi: Phân tách rõ ràng lỗi mạng có thể thử lại (`RETRYABLE_NETWORK`) với chiến lược Exponential Backoff so với lỗi dữ liệu độc hại (`PAYLOAD_CONFLICT_U0003`, `BUSINESS_ERROR`) được cô lập an toàn.

### 3.7. Hạ tầng Hàng đợi & Lưu trữ Sự kiện Phi Cấu trúc: `warehouse_kafka` & `warehouse_mongodb`
- **Kafka KRaft:** Broker phân tán hoạt động không cần Zookeeper trên port `9092` (nội bộ Docker) và `9094` (truy cập từ Host). Quản lý 3 topic chính: `warehouse.transfer.events`, `warehouse.inventory.events`, `warehouse.system.events`.
- **MongoDB Event Store:** Port `27018`. Đóng vai trò kho lưu trữ nhật ký sự kiện kiểm toán vĩnh viễn (Immutable Audit Log), lưu trữ chi tiết các trạng thái saga, các biến động kho, vết thao tác của người dùng và nhịp tim định kỳ (`worker_heartbeats`).
- **Kafka Consumer:** [consumer.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/kafka/consumer.ts) đọc thông điệp từ Kafka, kiểm tra Idempotency qua chỉ mục unique `eventId` trong MongoDB trước khi ghi nhận document.

### 3.8. Phân hệ Khai phá Dữ liệu & Hỗ trợ Ra Quyết định (Data Mining & Lakehouse)
- **Vị trí:** `data_center/etl/`, `data_center/data_lake/`, `data_mining/`.
- **Trách nhiệm chính:**
  1. Thu thập dữ liệu tác nghiệp định kỳ (PostgreSQL Central, MongoDB) kết hợp dữ liệu bên ngoài (Thời tiết, Lịch kinh doanh).
  2. Lưu trữ theo mô hình **Medallion Architecture**:
     - **Bronze Layer:** Lưu dữ liệu thô dạng CSV và JSON.
     - **Silver Layer:** Kiểm tra chất lượng dữ liệu (Data Quality Validation), loại bỏ bản ghi lỗi vào thư mục `_rejected.csv`, tính toán các chỉ số làm sạch.
     - **Gold Layer:** Lưu trữ dữ liệu phân tích chuẩn hóa dạng Delta Lake Parquet hỗ trợ Time Travel.
  3. Cung cấp các mô hình Học máy & Khai phá dữ liệu:
     - **Dự báo nhu cầu xuất kho (Demand Forecasting):** Huấn luyện mô hình LightGBM, Random Forest, Ridge Regression.
     - **Phân loại hàng hóa ABC/XYZ:** Đánh giá mức độ quan trọng về doanh thu và độ ổn định của nhu cầu.
     - **Luật kết hợp giỏ hàng (Market Basket Analysis):** Thuật toán Apriori tìm kiếm các cặp sản phẩm thường xuất cùng nhau.
     - **Tối ưu hóa vị trí kệ hàng (Slotting Advisor):** Đề xuất bố trí sản phẩm dựa trên tần suất bốc dỡ hàng (Fast-moving items bố trí gần cửa xuất).

---

## 4. TỔNG HỢP CÁC LUỒNG GIAO TIẾP LIÊN THÀNH PHẦN

| Luồng giao tiếp | Nguồn | Đích | Giao thức | Cơ chế đảm bảo tin cậy |
| :--- | :--- | :--- | :--- | :--- |
| **User Request** | Browser Client | Nginx | HTTP / HTTPS (:80) | Rate Limit (50r/s, burst 100) |
| **API Proxy** | Nginx | Backend Core | HTTP (:5000) | Connection Keep-Alive, Reverse Proxy |
| **Tác nghiệp kho chi nhánh** | Backend Core | PostgreSQL Nodes | TCP / SQL (:5433-:5435) | Connection Pooling, Stored Procedures, Local Transactions |
| **Quản trị & Điều phối Saga** | Backend Core | PostgreSQL Central | TCP / SQL (:5436) | Parameterized Query, Stored Procedures, ACID Transactions |
| **Outbox Claiming** | Outbox Worker | PostgreSQL Nodes | TCP / SQL (:5433-:5435) | `SELECT ... FOR UPDATE SKIP LOCKED`, OCC `version` |
| **Outbox Relay to Central** | Outbox Worker | PostgreSQL Central | TCP / SQL (:5436) | RPC `sp_create_vwh_transfer`, Idempotency `processed_event` |
| **Event Publishing** | Outbox Worker | Kafka Broker | TCP Binary (:9092, :9094) | Idempotent Producer, ACKS=all |
| **Event Ingestion & Audit** | Kafka Consumer | MongoDB | TCP Mongoose (:27018) | Unique Index `eventId`, Retry E11000 Safe Bypass |
| **Lakehouse ETL Pipeline** | Sync Service | Central DB & Mongo | Python Direct Extraction | Scheduled Batch ETL, Bronze/Silver Quality Gates |
| **DSS Model Serving** | Backend Core | Gold Parquet / JSON | Filesystem Read | File cache, Fallback analytical endpoints |
