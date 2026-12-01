# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BÁO CÁO ĐÁNH GIÁ KHẢ NĂNG KIỂM THỬ HỆ THỐNG (SYSTEM TESTABILITY ASSESSMENT)

> **Mã tài liệu:** `SYS-REV-ENG-10`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Mục tiêu:** Khảo sát các điểm kiểm thử, phân loại cấp độ testability và định hình ma trận kịch bản tiêm lỗi (Fault Injection Scenarios) phục vụ giai đoạn thiết kế kiểm thử tiếp theo.

---

## 1. PHÂN CẤP KHẢ NĂNG KIỂM THỬ (TESTABILITY LEVELS)

Hệ thống WarehouseManagement có mức độ phân tách module rất cao, cho phép phân chia kiểm thử thành 4 cấp độ độc lập:

```mermaid
flowchart TB
    subgraph L1["CẤP ĐỘ 1: KIỂM THỬ ĐƠN VỊ ĐỘC LẬP (UNIT TEST)"]
        U1["Hàm chuẩn hóa Payload<br/>(normalizePayloadForCentral)"]
        U2["Hàm phân loại lỗi<br/>(classifyRelayError)"]
        U3["Bộ sinh mã chứng từ<br/>(codeGenerator.ts)"]
        U4["Mô hình ML & Data Leakage<br/>(test_data_mining_suite.py)"]
    end

    subgraph L2["CẤP ĐỘ 2: KIỂM THỬ TÍCH HỢP MODULE (INTEGRATION TEST)"]
        I1["Express Middlewares & DB Selector<br/>(auth + roleGuard + dbSelector)"]
        I2["Outbox Poller Claim 2 pha & OCC<br/>(FOR UPDATE SKIP LOCKED)"]
        I3["Kafka Producer -> Consumer -> MongoDB<br/>(Idempotent E11000 dedup)"]
        I4["Lakehouse Data Quality Gates<br/>(Bronze -> Silver -> Gold Parquet)"]
    end

    subgraph L3["CẤP ĐỘ 3: KIỂM THỬ ĐẦU-CUỐI HỆ THỐNG (E2E TEST)"]
        E1["Chu trình Saga Điều chuyển 5 bước<br/>(Request -> Approve -> Confirm -> Ship -> Receive)"]
        E2["Chu trình Nhập / Xuất kho & Sổ cái<br/>(3 tầng kiểm soát chống âm kho)"]
        E3["Chu trình Sao lưu & Phục hồi thảm họa<br/>(4 Postgres + 1 MongoDB + Hash SHA-256)"]
    end

    subgraph L4["CẤP ĐỘ 4: KIỂM THỬ TIÊM LỖI PHÂN TÁN (FAILURE INJECTION)"]
        F1["Ngắt mạng Node - Central (Partition)"]
        F2["Sập Central DB khi hàng đang trên đường"]
        F3["Giao thiếu/thừa hàng (Discrepancy)"]
        F4["Đột biến Poison Payload (SQLSTATE U0003)"]
        F5["Đua lệnh xuất vượt tồn (Race Condition)"]
    end

    L1 --> L2 --> L3 --> L4
```

---

## 2. MA TRẬN PHÂN LOẠI CÁC THÀNH PHẦN THEO MỨC ĐỘ KIỂM THỬ

| Thành phần hệ thống | Có thể test độc lập (Isolated)? | Cần môi trường tích hợp (Integration)? | Cần toàn bộ cụm phân tán (Full E2E)? | Điều kiện môi trường chuẩn bị (Preconditions) |
| :--- | :---: | :---: | :---: | :--- |
| **Logic Phân loại lỗi Outbox** (`classifyRelayError`) | **CÓ** | Không | Không | Mock object chứa mã lỗi PostgreSQL (`U0003`, `ECONNREFUSED`, `P0001`). |
| **Feature Engineering & ML Training** | **CÓ** | Không | Không | Python 3.11, pandas, lightgbm, tập `analytical_dataset.csv`. |
| **Xác thực quyền & Dynamic DB Selector** | Không | **CÓ** | Không | Chạy Express API + 1 Central DB + 1 Node DB. |
| **Outbox Claiming 2 pha (OCC)** | Không | **CÓ** | Không | 1 Node PostgreSQL có bảng `outbox_event` với dữ liệu test `PENDING`. |
| **Kafka Event Ingestion & Audit Log** | Không | **CÓ** | Không | 1 Kafka Broker + 1 MongoDB instance. |
| **Quy trình Xuất kho chống âm** | Không | **CÓ** | Không | 1 Node PostgreSQL có bảng `ton_kho` và Stored Procedure `sp_xu_ly_phieu_xuat`. |
| **Saga Điều chuyển liên kho** | Không | Không | **CÓ** | Tối thiểu 1 Central DB + 2 Node DB (Kho xuất & Kho nhập) + Outbox Worker. |
| **Sao lưu & Khôi phục dữ liệu** | Không | Không | **CÓ** | Toàn bộ 4 container PostgreSQL + 1 MongoDB + thư mục `/backups` có quyền ghi. |

---

## 3. THIẾT KẾ 6 KỊCH BẢN TIÊM LỖI PHÂN TÁN (FAILURE INJECTION SCENARIOS)

Đây là các kịch bản kiểm thử quan trọng nhất để chứng minh tính tin cậy của một hệ thống quản lý kho phân tán cấp doanh nghiệp:

### Kịch Bản 1: Ngắt Kết Nối Mạng Giữa Node Kho Xuất và Central (Network Partitioning)
- **Phương pháp tiêm lỗi:** Dùng lệnh `docker network disconnect` để cô lập container `warehouse_postgres_hn` khỏi `warehouse_postgres_central` ngay sau khi nhân viên bấm xuất hàng (`sp_ship_transfer`).
- **Kỳ vọng kiểm chứng:**
  1. Thao tác trừ kho vật lý tại Hà Nội vẫn thành công 100%, hàng hóa được xuất hợp lệ.
  2. Sự kiện `TRANSFER_SHIPPED` nằm an toàn trong bảng `outbox_event` với trạng thái `PENDING`.
  3. Tiến trình `outboxWorker` ghi nhận lỗi mạng `RETRYABLE_NETWORK` và tự động áp dụng Exponential Backoff lùi thời gian `next_retry_at` mà không bị crash.
  4. Khi khôi phục mạng (`docker network connect`), sự kiện tự động được chuyển tiếp lên Central mà không bị mất mát.

### Kịch Bản 2: Sập Central Database Khi Hàng Đang Trên Đường (In-Transit Crash)
- **Phương pháp tiêm lỗi:** Chạy lệnh `docker stop warehouse_postgres_central` sau khi hàng đã rời kho xuất và đang nằm trong kho ảo `vwh_transfer`.
- **Kỳ vọng kiểm chứng:**
  1. Kho nhập không thể nhận hàng (do không thể truy vấn thông tin Saga từ Central).
  2. Khi Central DB được bật lại (`docker start`), bảng `vwh_transfer` vẫn bảo toàn nguyên vẹn số lượng hàng đang vận chuyển.
  3. Tổng tồn kho toàn doanh nghiệp không bị suy giảm hay nhân bản (No Lost Updates, No Phantom Stock).

### Kịch Bản 3: Giao Thiếu Hàng / Phát Hiện Hàng Hư Hỏng Tại Kho Nhập (Discrepancy Trigger)
- **Phương pháp tiêm lỗi:** Kho xuất gửi 100 sản phẩm, nhưng tại kho nhập, nhân viên nhập thực nhận chỉ 90 sản phẩm (`so_luong_thuc_nhan = 90`).
- **Kỳ vọng kiểm chứng:**
  1. Kho nhập chỉ tăng đúng 90 vào `ton_kho` của mình.
  2. Stored Procedure Central `sp_process_transfer_received` phát hiện sai lệch 10 sản phẩm, không đánh dấu `COMPLETED`.
  3. Bản ghi `transfer_discrepancy` được tự động tạo với phân loại `MISSING` và số lượng lệch `-10`.
  4. Trạng thái Saga chuyển sang `DISCREPANCY_DETECTED` và tự động sinh bản ghi trong `saga_compensation_request`.

### Kịch Bản 4: Sập Kafka Broker Trong Quá Trình Phát Hành Sự Kiện (Broker Failure)
- **Phương pháp tiêm lỗi:** Tắt container `warehouse_kafka` ngay khi Outbox Worker chuẩn bị bắn tin.
- **Kỳ vọng kiểm chứng:**
  1. Outbox Worker không đánh dấu sự kiện là `PROCESSED` (vì việc xuất bản lên Kafka là một bước trong chu trình đảm bảo kiểm toán).
  2. Dữ liệu trên Central DB vẫn nhất quán.
  3. Khi Kafka Broker sống lại, Worker thử lại thành công và dữ liệu sự kiện được đưa đầy đủ vào MongoDB.

### Kịch Bản 5: Tiêm Thông Điệp Độc Hại Xung Đột Định Danh (Poison Payload Injection)
- **Phương pháp tiêm lỗi:** Gửi lại một sự kiện đã có trong `processed_event` nhưng cố tình thay đổi tham số `so_luong_xuat` từ 50 thành 999.
- **Kỳ vọng kiểm chứng:**
  1. Central Stored Procedure phát hiện bất nhất và lập tức ném mã lỗi đặc thù `SQLSTATE U0003`.
  2. Outbox Relay phân loại chính xác lỗi này thành `PAYLOAD_CONFLICT_U0003`.
  3. Sự kiện bị cô lập sang trạng thái `FAILED`, không tiếp tục thử lại vô tận làm nghẽn hàng đợi của các sự kiện bình thường khác.

### Kịch Bản 6: Đua Lệnh Xuất Vượt Tồn Kho (Concurrent Export Race Condition)
- **Phương pháp tiêm lỗi:** Sản phẩm `SP001` chỉ còn 10 đơn vị trong kho. Kích hoạt đồng thời 2 yêu cầu xuất kho độc lập, mỗi yêu cầu xuất 10 sản phẩm thông qua 2 luồng song song (`Promise.all`).
- **Kỳ vọng kiểm chứng:**
  1. Chỉ có đúng 1 yêu cầu thành công và trừ kho về 0.
  2. Yêu cầu thứ 2 bị chặn đứng bởi tầng xác thực sớm hoặc bị chặn bởi ràng buộc toàn vẹn cơ sở dữ liệu `CHECK (so_luong >= 0)`.
  3. Tồn kho tuyệt đối không bị âm (`so_luong = -10`).

---

## 4. DANH MỤC ĐIỀU KIỆN MÔI TRƯỜNG CẦN CHUẨN BỊ CHO KIỂM THỬ

1. **Hạ tầng Docker:** Máy chạy tối thiểu 16GB RAM, 4 CPU Cores, Docker Engine 24+ và Docker Compose v2.
2. **Khởi tạo dữ liệu sạch (Fresh Database Fixtures):**
   - Đảm bảo thực thi kịch bản `python scripts/seed_data.py` để nạp đầy đủ danh mục sản phẩm, người dùng và dữ liệu kho mẫu ban đầu.
3. **Bộ tệp kiểm thử sẵn có trong repository:**
   - [backend/tests/test_central_relay_failure.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/tests/test_central_relay_failure.ts): Kịch bản kiểm thử mất kết nối Central khi relay outbox.
   - [backend/tests/test_fault_recovery_demo_suite.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/tests/test_fault_recovery_demo_suite.ts): Bộ kiểm thử tổng thể phục hồi lỗi.
   - [backend/tests/test_backup_metadata_replica_suite.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/tests/test_backup_metadata_replica_suite.ts): Kiểm thử sao lưu và kiểm tra mã băm SHA-256.
   - [data_mining/tests/test_data_mining_suite.py](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/data_mining/tests/test_data_mining_suite.py): 42 ca kiểm thử toán học và chống rò rỉ dữ liệu cho phân hệ học máy.
