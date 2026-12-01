# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BÁO CÁO PHÂN TÍCH CHUYÊN SÂU SAGA PATTERN (SAGA ANALYSIS)

> **Mã tài liệu:** `SYS-REV-ENG-04`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Phạm vi khảo sát:** `backend/src/services/transferService.ts`, `backend/src/repositories/transferRepository.ts`, `backend/src/repositories/nodeTransferRepository.ts`, `backend/src/workers/outboxRelay.ts`, và `data_center/central_database/07_saga_procedures.sql`.

---

## 1. MỤC TIÊU & KIẾN TRÚC SAGA TRONG HỆ THỐNG

Trong bài toán điều chuyển hàng hóa giữa 3 chi nhánh (`HN01`, `DN01`, `HCM01`), mỗi chi nhánh là một cơ sở dữ liệu PostgreSQL độc lập về mặt vật lý. Để chuyển $N$ sản phẩm từ Kho A sang Kho B, hệ thống không thể sử dụng giao dịch phân tán 2 pha (Two-Phase Commit - 2PC) vì 2PC gây khóa dữ liệu (Blocking Locks), suy giảm tính khả dụng khi độ trễ mạng liên vùng cao và dễ dẫn đến nghẽn cổ chai tại điều phối viên.

Hệ thống đã triển khai **Saga Pattern theo mô hình Điều phối trung tâm (Orchestration-based Saga)** kết hợp **Kho hàng ảo đang vận chuyển (Virtual Warehouse - VWH)** và **Transactional Outbox**.

```mermaid
stateDiagram-v2
    [*] --> PENDING: Lập phiếu điều chuyển (Central)
    PENDING --> WAITING_SOURCE_CONFIRMATION: Phê duyệt phiếu (sp_create_saga)
    
    WAITING_SOURCE_CONFIRMATION --> SOURCE_ACCEPTED: Kho xuất xác nhận giữ hàng (sp_accept_transfer)
    WAITING_SOURCE_CONFIRMATION --> REJECTED: Kho xuất từ chối / Hết hàng (sp_reject_transfer)
    
    SOURCE_ACCEPTED --> SHIPPED_PENDING_RELAY: Kho xuất xuất kho (sp_ship_transfer)
    SHIPPED_PENDING_RELAY --> IN_TRANSIT: Outbox Relay gọi sp_create_vwh_transfer
    
    IN_TRANSIT --> RECEIVED_PENDING_RELAY: Kho nhập nhận hàng (sp_receive_transfer)
    RECEIVED_PENDING_RELAY --> COMPLETED: Outbox Relay gọi sp_process_transfer_received (Khớp số lượng)
    
    RECEIVED_PENDING_RELAY --> DISCREPANCY_DETECTED: Sai lệch số lượng thực nhận
    DISCREPANCY_DETECTED --> COMPENSATING: Tạo yêu cầu bồi hoàn (sp_create_compensation_request)
    COMPENSATING --> COMPENSATED: Thực thi hoàn tất bồi hoàn
    COMPENSATING --> FAILED: Bồi hoàn thất bại sau max_retry
    
    COMPLETED --> [*]
    REJECTED --> [*]
    COMPENSATED --> [*]
    FAILED --> [*]
```

---

## 2. MA TRẬN PHÂN TÍCH CHI TIẾT TỪNG BƯỚC THỰC THI SAGA

| Bước | Tên Bước & Tác Tử | Input Tham Số | Hành Động Cụ Thể | Database Bị Tác Động | Output & Biến Cố Sinh Ra | Điều Kiện Thất Bại (Failure Condition) | Cơ Chế Bù Trừ (Compensation) | Đánh Giá Code Hiện Trạng |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **1** | **Create Transfer**<br/>*(Actor: DIEU_PHOI / ADMIN)* | `ma_phieu_dc`, `kho_xuat`, `kho_nhap`, `ma_sp`, `so_luong` | Kiểm tra sớm tồn kho xuất, ghi nhận phiếu điều chuyển ban đầu | `warehouse_central`<br/>(`dieu_chuyen_central`) | Record `dieu_chuyen_central`<br/>Trạng thái `PENDING` | `kho_xuat == kho_nhap`, `so_luong <= 0`, hoặc kho xuất không đủ hàng khả dụng | Giao dịch HTTP bị hủy, không có dữ liệu rác | **IMPLEMENTED**<br/>([transferService.ts:27](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/transferService.ts#L27)) |
| **2** | **Approve & Start Saga**<br/>*(Actor: QUAN_LY_KHO / ADMIN)* | `ma_phieu_dc`, `ma_nguoi_duyet` | Central khởi tạo phiên Saga, sinh UUID định danh | `warehouse_central`<br/>(`saga_transaction`) | Record `saga_transaction`<br/>`WAITING_SOURCE_CONFIRMATION`, cấp `ma_giao_dich_global` | Phiếu không tồn tại, người duyệt không thuộc kho xuất, hoặc phiếu đã duyệt | Rollback transaction tại Central DB | **IMPLEMENTED**<br/>([transferService.ts:83](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/transferService.ts#L83)) |
| **3** | **Source Confirm (Reservation)**<br/>*(Actor: NHAN_VIEN_KHO / ADMIN)* | `saga_id`, `global_id`, `ma_phieu_dc`, `ma_kho`, `ma_sp`, `so_luong` | Gọi `sp_accept_transfer`: Kiểm tra $ton\_kho - \sum reservation \ge so\_luong$, ghi bản ghi giữ chỗ | PostgreSQL Node kho xuất (`ton_kho`, `stock_reservation`) | Record `stock_reservation`<br/>(`status = 'ACTIVE'`). Saga state $\rightarrow$ `SOURCE_ACCEPTED` | Tồn kho khả dụng không đủ tại thời điểm xác nhận | Gọi `sp_reject_transfer`: Hủy giữ chỗ, chuyển Saga $\rightarrow$ `REJECTED`, cập nhật phiếu Central $\rightarrow$ `DA_HUY` | **IMPLEMENTED**<br/>([nodeTransferRepository.ts:17](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/repositories/nodeTransferRepository.ts#L17)) |
| **4** | **Source Shipment & Outbox**<br/>*(Actor: NHAN_VIEN_KHO / ADMIN)* | `saga_id`, `global_id`, `ma_phieu_dc`, `ma_kho`, `ma_sp` | Gọi `sp_ship_transfer`: Trừ `ton_kho`, trừ `stock_reservation`, ghi `stock_ledger`, ghi `outbox_event` | PostgreSQL Node kho xuất (`ton_kho`, `stock_reservation`, `stock_ledger`, `outbox_event`) | Bản ghi sự kiện `outbox_event`<br/>(`TRANSFER_SHIPPED`, `PENDING`). Hàng rời kho xuất vật lý | Saga chưa ở `SOURCE_ACCEPTED`, hoặc lỗi Stored Procedure | **Local DB Rollback:** Nếu SP lỗi, toàn bộ thao tác trừ kho và Outbox bị hủy, hàng vẫn nằm nguyên trong kho | **IMPLEMENTED**<br/>([transferService.ts:156](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/transferService.ts#L156)) |
| **5** | **Outbox Relay to Central (In-Transit)**<br/>*(Actor: outboxWorker Daemon)* | `event_id`, `payload` | Worker quét `outbox_event`, gọi `sp_create_vwh_transfer` trên Central, cập nhật kho ảo và Saga | `warehouse_central`<br/>(`vwh_transfer`, `saga_transaction`, `processed_event`), Kafka | Hàng nằm trong `vwh_transfer`<br/>(`so_luong_dang_van_chuyen = N`). Saga $\rightarrow$ `IN_TRANSIT` | Mất kết nối Central DB, Timeout | **Retry & Idempotency:** Worker tự động thử lại với Exponential Backoff. Central dùng `processed_event` ngăn chặn xử lý trùng | **IMPLEMENTED**<br/>([outboxRelay.ts:115](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/workers/outboxRelay.ts#L115)) |
| **6** | **Destination Receive & Outbox**<br/>*(Actor: NHAN_VIEN_KHO / ADMIN)* | `saga_id`, `global_id`, `ma_phieu_dc`, `ma_kho`, `ma_sp`, `so_luong_thuc_nhan` | Gọi `sp_receive_transfer`: Cộng `ton_kho` đích, ghi `stock_ledger`, phân bổ ô kệ, ghi `outbox_event` | PostgreSQL Node kho nhập (`ton_kho`, `stock_ledger`, `phan_bo_o_ke`, `outbox_event`) | Bản ghi `outbox_event`<br/>(`TRANSFER_RECEIVED`, `PENDING`). Hàng nhập kho đích vật lý | Saga chưa ở `IN_TRANSIT`, số lượng nhập $\le 0$ | **Local DB Rollback:** Thao tác cộng kho nhập bị hủy hoàn toàn nếu gặp lỗi kỹ thuật | **IMPLEMENTED**<br/>([transferService.ts:238](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/transferService.ts#L238)) |
| **7** | **Final Settle / Discrepancy Detection**<br/>*(Actor: outboxWorker Daemon)* | `event_id`, `so_luong_thuc_nhan` | Worker kho nhập relay lên Central `sp_process_transfer_received`. Central đối soát $so\_luong\_nhan$ vs $so\_luong\_xuat$ | `warehouse_central`<br/>(`saga_transaction`, `vwh_transfer`, `processed_event`, `transfer_discrepancy`) | **Nếu khớp:** Saga $\rightarrow$ `COMPLETED` / `SUCCESS`. Dọn `vwh_transfer`.<br/>**Nếu lệch:** Ghi `transfer_discrepancy`, Saga $\rightarrow$ `DISCREPANCY_DETECTED` | Payload conflict (`U0003`), hoặc chênh lệch hàng hóa vận chuyển | Kích hoạt `sp_create_compensation_request` để yêu cầu bù trừ | **IMPLEMENTED**<br/>([07_saga_procedures.sql:240](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/data_center/central_database/07_saga_procedures.sql#L240)) |
| **8** | **Compensation Execution**<br/>*(Actor: Tự động / Thủ công)* | `compensation_id`, `huong_xu_ly` | Thực thi lệnh hoàn trả tồn kho, xuất bổ sung hoặc xử lý tổn thất tài chính | PostgreSQL Central & Node kho liên quan | Record `saga_compensation_request`<br/>chuyển sang `COMPLETED` | Node chi nhánh mất mạng kéo dài hoặc lỗi nghiệp vụ | Thử lại tối đa `max_retry_count = 5`, nếu quá hạn chuyển sang `FAILED` chờ quản trị viên can thiệp | **PARTIALLY IMPLEMENTED:** SQL Stored Procedures đã có đầy đủ nhưng chưa có tiến trình worker Backend tự động quét thực thi ngầm. |

---

## 3. PHÂN BIỆT BẢN CHẤT: DATABASE ROLLBACK VS BUSINESS COMPENSATION

Đây là điểm cốt lõi cần làm rõ khi phân tích tính đúng đắn của Saga trong hệ thống phân tán:

### 3.1. Database Rollback (Cấp độ Cục bộ - Local ACID Transaction)
- **Phạm vi áp dụng:** Chỉ có hiệu lực bên trong một kết nối cơ sở dữ liệu duy nhất của một Node chi nhánh (Ví dụ: bên trong `sp_ship_transfer` hoặc `sp_receive_transfer`).
- **Cơ chế:** Khi có bất kỳ lỗi cú pháp, vi phạm ràng buộc toàn vẹn khóa ngoại, hoặc lỗi logic `RAISE EXCEPTION`, PostgreSQL tự động thực thi `ROLLBACK`. Mọi thay đổi trên bảng `ton_kho`, `stock_ledger` và `outbox_event` trong transaction đó bị hủy bỏ 100% như chưa từng xảy ra.
- **Giới hạn:** Không thể rollback một giao dịch đã `COMMIT` thành công ở kho xuất khi kho nhập gặp sự cố sau đó 2 ngày!

### 3.2. Business Compensation (Cấp độ Phân tán - Distributed Saga Compensation)
- **Phạm vi áp dụng:** Toàn bộ chuỗi cung ứng liên chi nhánh khi giao dịch đã qua bước xuất kho (Hàng đã thực sự rời kho xuất).
- **Cơ chế:** Vì hàng hóa vật lý đã được vận chuyển trên đường, hệ thống **không thể "undo" (rollback)** dòng dữ liệu đã trừ ở kho xuất. Thay vào đó, hệ thống thực hiện **Giao dịch bù trừ (Compensating Transaction)**:
  1. **Trường hợp thiếu hàng (MISSING - Ví dụ xuất 100 nhưng chỉ nhận 90):**
     - Kho nhập chỉ ghi nhận tăng đúng 90 vào `ton_kho`.
     - Central ghi nhận thất thoát 10 vào bảng `transfer_discrepancy` với phân loại `MISSING`.
     - Bộ phận điều phối duyệt hướng xử lý `ADJUST_INVENTORY` (Ghi nhận tổn thất hàng trên đường) hoặc `RE_SHIP` (Yêu cầu kho xuất gửi bù 10 sản phẩm theo một mã phiếu mới).
  2. **Trường hợp hủy giao dịch sau khi đã xuất hàng:**
     - Phải thực thi một giao dịch nghiệp vụ ngược chiều: Lập lệnh điều chuyển chiều về từ Kho nhập $\rightarrow$ Kho xuất để hoàn trả hàng.

---

## 4. CÁC ĐIỂM CHƯA HOÀN THIỆN & RỦI RO KIẾN TRÚC TRONG SAGA

> [!WARNING]
> **CẢNH BÁO TỪ KHẢO SÁT MÃ NGUỒN THỰC TẾ:**
> 1. **Thiếu Tiến Trình Tự Động Bồi Thường (Compensation Worker Daemon):** Các Stored Procedure `sp_get_pending_compensation_requests`, `sp_start_compensation`, `sp_complete_compensation` đã được định nghĩa rất hoàn chỉnh trong file SQL `07_saga_procedures.sql`. Tuy nhiên, trong mã nguồn Backend (`backend/src/`), hệ thống **chưa có file Worker chuyên trách** để tự động thăm dò hàng đợi bồi hoàn này và gọi lệnh bù trừ về các Node. Hiện tại khi có chênh lệch, bản ghi dừng lại ở bảng `saga_compensation_request` và yêu cầu Quản trị viên can thiệp thủ công qua SQL/API.
> 2. **Cơ chế Quản Lý Hạn Chót (Timeout & Deadlines):** Bảng `saga_transaction` có định nghĩa 3 cột deadline: `source_confirm_deadline`, `ship_deadline`, `receive_deadline`. Tuy nhiên, chưa có tiến trình CronJob quét các Saga quá hạn để tự động kích hoạt hủy bỏ (Timeout Cancellation), dẫn đến nguy cơ các Saga bị treo vô hạn nếu nhân viên kho quên bấm xác nhận.
