# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BẢN ĐỒ HẠ TẦNG, DOCKER & VẬN HÀNH (INFRASTRUCTURE MAP)

> **Mã tài liệu:** `SYS-REV-ENG-08`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Phạm vi khảo sát:** Toàn bộ các tệp cấu hình Docker Compose (`docker-compose*.yml`), `nginx/nginx.conf`, các tệp biến môi trường `.env*`, và các kịch bản tự động hóa trong `scripts/`.

---

## 1. TỔNG QUAN TẬP HỢP CÁC FILE DOCKER COMPOSE

Hệ thống được thiết kế cực kỳ linh hoạt để phục vụ 3 kịch bản triển khai khác nhau:

| Tên Tệp Compose | Mục Đích Sử Dụng | Các Dịch Vụ Khởi Chạy | Môi Trường Phù Hợp |
| :--- | :--- | :--- | :--- |
| [docker-compose.yml](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/docker-compose.yml) | **Triển khai All-in-One trên 1 máy vật lý** | 4 PostgreSQL (`HN`, `DN`, `HCM`, `Central`), 1 MongoDB, 1 Kafka KRaft, 1 Python Sync ETL, 1 Nginx Gateway | Môi trường phát triển cục bộ (Local Development) & Kiểm thử đơn máy |
| [docker-compose.machine1.yml](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/docker-compose.machine1.yml) | **Triển khai 2 máy - Máy 1 (Máy Chủ Trung Tâm)** | `postgres_central`, `postgres_hn`, `mongodb`, `kafka`, `sync_service`, `nginx`, `backend` | Mô phỏng thực tế phân tán 2 máy tính qua mạng LAN / Radmin VPN |
| [docker-compose.machine2.yml](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/docker-compose.machine2.yml) | **Triển khai 2 máy - Máy 2 (Chi Nhánh Miền Trung & Nam)** | `postgres_dn`, `postgres_hcm` | Chạy trên máy tính thứ hai trong cùng mạng nội bộ |
| [docker-compose.central.yml](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/docker-compose.central.yml) | **Triển khai độc lập cụm Trung tâm** | Chỉ gồm Central DB, MongoDB, Kafka, Sync Service, Central Backend | Mô hình Cloud / Data Center chuyên biệt |
| [docker-compose.branches.yml](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/docker-compose.branches.yml) | **Triển khai độc lập cụm 3 Chi nhánh** | Chỉ gồm 3 Node kho `postgres_hn`, `postgres_dn`, `postgres_hcm` | Mô hình Edge Computing đặt tại từng kho vật lý |

---

## 2. MA TRẬN CONTAINER, CỔNG MẠNG (PORTS), VOLUME & SỨC KHỎE

| Tên Container | Hình Ảnh (Image Base) | Cổng Host $\rightarrow$ Container | Volume Lưu Trữ Bền Vững | Healthcheck Endpoint |
| :--- | :--- | :--- | :--- | :--- |
| `warehouse_postgres_hn` | `postgres:15-alpine` | `5433:5432` | `warehouse_postgres_hn_data:/var/lib/postgresql/data` | `pg_isready -U admin -d warehouse_hn` |
| `warehouse_postgres_dn` | `postgres:15-alpine` | `5434:5432` | `warehouse_postgres_dn_data:/var/lib/postgresql/data` | `pg_isready -U admin -d warehouse_dn` |
| `warehouse_postgres_hcm` | `postgres:15-alpine` | `5435:5432` | `warehouse_postgres_hcm_data:/var/lib/postgresql/data` | `pg_isready -U admin -d warehouse_hcm` |
| `warehouse_postgres_central` | `postgres:15-alpine` | `5436:5432` | `warehouse_postgres_central_data:/var/lib/postgresql/data` | `pg_isready -U admin -d warehouse_central` |
| `warehouse_mongodb` | `mongo:7.0` | `27018:27017` | `warehouse_mongodb_data:/data/db` | `mongosh --eval 'db.runCommand("ping").ok'` |
| `warehouse_kafka` | `confluentinc/cp-kafka:7.5.0` | `9092:9092`<br/>`9094:9094` | `warehouse_kafka_data:/var/lib/kafka/data` | `nc -z localhost 9092` |
| `warehouse_sync_service` | `python:3.11-slim` | *Nội bộ Docker* | Mount trực tiếp thư mục `data_center/data_lake` | Kiểm tra tiến trình `sync_service.py` |
| `warehouse_nginx` | `nginx:alpine` | `80:80`<br/>`443:443` | Mount `frontend/dist` & `nginx/nginx.conf` | `curl -f http://localhost/health` |

---

## 3. THỨ TỰ KHỞI ĐỘNG & ĐỒ THỊ PHỤ THUỘC (STARTUP DEPENDENCY GRAPH)

Để đảm bảo hệ thống không bị lỗi kết nối khi khởi động từ trạng thái lạnh (Cold Start), các dịch vụ tuân thủ nghiêm ngặt đồ thị phụ thuộc sau:

```mermaid
flowchart TD
    subgraph TIER1["BƯỚC 1: HẠ TẦNG DỮ LIỆU CỐT LÕI (CORE DATASTORES)"]
        HN["warehouse_postgres_hn<br/>(:5433)"]
        DN["warehouse_postgres_dn<br/>(:5434)"]
        HCM["warehouse_postgres_hcm<br/>(:5435)"]
        Central["warehouse_postgres_central<br/>(:5436)"]
        Mongo["warehouse_mongodb<br/>(:27018)"]
        Kafka["warehouse_kafka<br/>(KRaft Mode :9092)"]
    end

    subgraph TIER2["BƯỚC 2: KHỞI TẠO SCHEMA & KHO DỮ LIỆU"]
        InitSQL["Thực thi /docker-entrypoint-initdb.d/<br/>(Bảng, Ràng buộc, Stored Procedures, Views)"]
        Topics["Khởi tạo Kafka Topics<br/>(warehouse.transfer.events, inventory, system)"]
    end

    subgraph TIER3["BƯỚC 3: DỊCH VỤ TRUNG GIAN & ĐỒNG BỘ"]
        SyncService["warehouse_sync_service<br/>(ETL Lakehouse Daemon)"]
        BackendApp["warehouse_backend Core<br/>(Express API :5000)"]
    end

    subgraph TIER4["BƯỚC 4: TIẾN TRÌNH CHUYỂN TIẾP & KIỂM TOÁN"]
        OutboxDaemon["Outbox Relay Workers<br/>(Poller HN, DN, HCM)"]
        KafkaAudit["Kafka Consumer Group<br/>(Ghi sự kiện vào MongoDB)"]
        Scheduler["Backup Scheduler<br/>(Cron 02:00 hàng ngày)"]
    end

    subgraph TIER5["BƯỚC 5: CỔNG GIAO DIỆN & TRÌNH DUYỆT"]
        NginxGateway["warehouse_nginx Gateway<br/>(Reverse Proxy Port 80)"]
        WebClients["Người dùng Web Browsers"]
    end

    HN & DN & HCM & Central & Mongo & Kafka --> InitSQL & Topics
    InitSQL & Topics --> SyncService & BackendApp
    BackendApp --> OutboxDaemon & KafkaAudit & Scheduler
    BackendApp --> NginxGateway
    NginxGateway --> WebClients
```

---

## 4. BẢN ĐỒ TRIỂN KHAI PHÂN TÁN 2 MÁY (2-MACHINE TOPOLOGY)

Tài liệu hướng dẫn chi tiết xem tại: [HUONG_DAN_CHAY_2_MAY.md](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/HUONG_DAN_CHAY_2_MAY.md).

```mermaid
flowchart LR
    subgraph MACHINE1["MÁY 1 (IP: 192.168.1.10 hoặc VPN 26.x.x.10)"]
        subgraph M1_CONTAINERS["Docker Machine 1"]
            CentralDB["warehouse_postgres_central (:5436)"]
            NodeHN["warehouse_postgres_hn (:5433)"]
            MongoM1["warehouse_mongodb (:27018)"]
            KafkaM1["warehouse_kafka (:9092, :9094)"]
            SyncM1["warehouse_sync_service"]
            NginxM1["warehouse_nginx (:80)"]
            BackendM1["Backend Express (:5000)"]
        end
    end

    subgraph MACHINE2["MÁY 2 (IP: 192.168.1.20 hoặc VPN 26.x.x.20)"]
        subgraph M2_CONTAINERS["Docker Machine 2"]
            NodeDN["warehouse_postgres_dn (:5434)"]
            NodeHCM["warehouse_postgres_hcm (:5435)"]
        end
    end

    %% Cross-machine connectivity
    BackendM1 -->|TCP Pool: 192.168.1.20:5434| NodeDN
    BackendM1 -->|TCP Pool: 192.168.1.20:5435| NodeHCM
    NginxM1 -->|Reverse Proxy| BackendM1
```

---

## 5. TỔNG HỢP CÁC KỊCH BẢN VẬN HÀNH & TỰ ĐỘNG HÓA (`scripts/`)

1. **`scripts/seed_data.py` (35.2 KB):** Kịch bản sinh dữ liệu mẫu quy mô lớn (hàng chục nghìn chứng từ nhập/xuất/tồn kho) phân bổ đều theo quy luật kinh doanh và phân đoạn vào 3 Node kho cùng Central.
2. **`scripts/simulate_dss_pipeline.py` (11.7 KB):** Kịch bản mô phỏng toàn bộ chu trình Lakehouse: Trích xuất Bronze $\rightarrow$ Làm sạch Silver $\rightarrow$ Tính toán Gold $\rightarrow$ Chạy mô hình dự báo.
3. **`scripts/simulate_forecast_update.py` (6.0 KB):** Kịch bản cập nhật dự báo nhanh khi có dữ liệu xuất kho mới trong ngày.
4. **`scripts/mlops_weekly_retrain.bat` (1.3 KB):** Kịch bản MLOps tái huấn luyện mô hình Machine Learning định kỳ hàng tuần, đối soát MAE và lưu mô hình vào Registry nếu đạt chuẩn.
5. **`scripts/register_mlops_task.bat` (2.0 KB):** Tự động đăng ký Windows Task Scheduler để chạy tái huấn luyện mô hình vào 00:00 Chủ Nhật hàng tuần.
6. **`scripts/setup_custom_domain.bat` (1.2 KB):** Cấu hình file `hosts` cục bộ trỏ tên miền doanh nghiệp `warehouse.internal` về Nginx Gateway.
