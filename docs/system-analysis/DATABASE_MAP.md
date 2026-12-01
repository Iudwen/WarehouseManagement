# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BẢN ĐỒ CƠ SỞ DỮ LIỆU & QUAN HỆ DỮ LIỆU (DATABASE MAP)

> **Mã tài liệu:** `SYS-REV-ENG-02`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Phạm vi:** 4 Cơ sở dữ liệu quan hệ PostgreSQL (`warehouse_hn`, `warehouse_dn`, `warehouse_hcm`, `warehouse_central`) và Cơ sở dữ liệu tài liệu MongoDB (`warehouse_events`).

---

## 1. TỔNG QUAN PHÂN BỔ DỮ LIỆU TRONG HỆ THỐNG

Hệ thống triển khai mô hình **Cơ sở dữ liệu phân tán không đồng nhất (Heterogeneous Distributed Databases)** với nguyên lý cốt lõi:
- **Phân đoạn ngang (Horizontal Fragmentation):** Dữ liệu giao dịch tác nghiệp hàng ngày (nhập, xuất, tồn, chuyển hàng, vị trí kệ) được phân đoạn vật lý độc lập theo từng chi nhánh kho (`HN01`, `DN01`, `HCM01`). Mỗi node tự chịu trách nhiệm ACID cục bộ cho dữ liệu của mình.
- **Tập trung hóa chỉ huy (Centralized Orchestration & Consolidation):** Central Database là nơi duy nhất quản lý thông tin danh mục toàn quốc (Global Master Data), điều phối các bước Saga phân tán (`saga_transaction`), quản lý hàng đang trên đường vận chuyển (`vwh_transfer`), và tổng hợp số liệu nhập/xuất/tồn hợp nhất.
- **Kho biến cố kiểm toán phi cấu trúc (Unstructured Audit Event Store):** MongoDB đóng vai trò ghi nhận vĩnh viễn (Immutable Append-only) các tài liệu sự kiện và nhịp tim tiến trình từ Kafka.

---

## 2. PHÂN LOẠI 7 NHÓM DỮ LIỆU THEO CHỨC NĂNG

| STT | Nhóm Dữ Liệu | Mục Đích | Bảng Tại Node Chi Nhánh (HN, DN, HCM) | Bảng Tại Central Data Center |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Master Data** (Danh mục dùng chung) | Định nghĩa các thực thể tĩnh dùng chung trong toàn hệ thống chuỗi cung ứng. | `kho`, `nhom_san_pham`, `san_pham`, `nha_cung_cap`, `khach_hang`, `nguoi_dung` *(chỉ đọc/đồng bộ)* | `kho`, `nhom_san_pham`, `san_pham`, `nguoi_dung` *(Gốc tạo mới và quản trị)* |
| **2** | **Business Data** (Dữ liệu tác nghiệp kho) | Lưu trữ chứng từ nhập, xuất, và phân bổ ô kệ của từng kho chi nhánh. | `phieu_nhap`, `ct_phieu_nhap`, `phieu_xuat`, `ct_phieu_xuat`, `vi_tri_kho`, `phan_bo_o_ke` | `nhap_hang_central`, `xuat_hang_central` *(Hợp nhất số liệu từ các node)* |
| **3** | **Transaction Data** (Tồn kho & Sổ cái) | Quản lý số lượng tồn kho khả dụng, khóa giữ chỗ, và sổ cái kế toán kho. | `ton_kho`, `stock_ledger`, `stock_reservation` | `ton_kho_central` |
| **4** | **Saga Data** (Điều phối phân tán) | Theo dõi trạng thái giao dịch liên kho, kho ảo đang vận chuyển, chênh lệch và bù trừ. | `phieu_dieu_chuyen`, `ct_dieu_chuyen` *(Chứng từ cục bộ)* | `saga_transaction`, `saga_monitoring`, `vwh_transfer`, `transfer_discrepancy`, `saga_compensation_request`, `dieu_chuyen_central` |
| **5** | **Outbox / Event Data** (Chuyển tiếp sự kiện) | Ghi nhận biến động giao dịch cục bộ và trạng thái đã xử lý tại đích. | `outbox_event`, `outbox_quarantine_backup_20261014` | `processed_event` *(Kiểm soát Idempotency cấp Central)* |
| **6** | **Audit / Logging** (Nhật ký & Vết kiểm toán) | Lịch sử biến động theo ngày, hàng đợi giao dịch chờ, nhật ký đồng bộ. | `lich_su_ton_kho`, `transaction_wait_queue` | `lich_su_ton_kho_central`, `sync_log`, `node_status` + MongoDB Collections |
| **7** | **Reporting / Analytics** (Dự báo & DSS) | Lưu trữ các kết quả phân tích dữ liệu, khuyến nghị chuyển hàng, dự báo nhu cầu. | *Không lưu tại Node* | `demand_forecast`, `transfer_recommendation` + Data Lakehouse (Bronze/Silver/Gold) |

---

## 3. CHI TIẾT SCHEMA TẠI CÁC NODE CHI NHÁNH (`warehouse_hn`, `dn`, `hcm`)

Tất cả 3 node chi nhánh đều có cấu trúc bảng chuẩn hóa đồng nhất gồm **21 bảng** vật lý và các View/Stored Procedure hỗ trợ. Dưới đây là chi tiết các bảng cốt lõi:

### 3.1. Nhóm Tồn Kho & Sổ Cái (Core Inventory & Ledger)
1. **`ton_kho`**
   - **Mục đích:** Lưu trữ số lượng tồn thực tế của từng sản phẩm tại kho chi nhánh.
   - **Cột quan trọng:** `ma_kho` (PK, FK `kho`), `ma_sp` (PK, FK `san_pham`), `so_luong` (INT $\ge 0$), `ton_toi_thieu` (INT), `ton_toi_da` (INT), `cap_nhat_luc` (TIMESTAMP).
   - **Ràng buộc:** `CHECK (so_luong >= 0)` ngăn chặn tuyệt đối tồn kho âm ở tầng database.

2. **`stock_reservation`**
   - **Mục đích:** Khóa giữ chỗ số lượng hàng phục vụ giao dịch điều chuyển Saga hoặc xuất kho, ngăn ngừa hiện tượng bán/chuyển vượt số lượng (Over-allocation / Race Condition).
   - **Cột quan trọng:** `reservation_id` (PK, BIGSERIAL), `saga_id` (UUID), `ma_giao_dich_global` (UUID), `ma_kho` (VARCHAR), `ma_sp` (VARCHAR), `so_luong` (INT > 0), `status` (`ACTIVE` / `RELEASED`), `created_at` (TIMESTAMP), `released_at` (TIMESTAMP).
   - **Index:** `idx_stock_reservation_lookup` trên `(ma_kho, ma_sp, status)`.

3. **`stock_ledger`**
   - **Mục đích:** Sổ cái kế toán ghi vết biến động số lượng bất biến (Immutable Audit Trail).
   - **Cột quan trọng:** `ledger_id` (PK, BIGSERIAL), `ma_kho` (VARCHAR), `ma_sp` (VARCHAR), `so_luong_thay_doi` (INT), `ton_truoc` (INT), `ton_sau` (INT), `loai_giao_dich` (`NHAP`, `XUAT`, `DIEU_CHUYEN_XUAT`, `DIEU_CHUYEN_NHAP`), `ma_chung_tu` (VARCHAR), `ngay_tao` (TIMESTAMP).

4. **`vi_tri_kho` & `phan_bo_o_ke` (Slotting Management)**
   - **Mục đích:** Quản lý không gian kho vật lý (Dãy kệ, Tầng, Ngăn, Vùng nhiệt độ `NORMAL` / `COOL` / `COLD`) và số lượng hàng đang đặt tại từng ô.
   - **Cột quan trọng `vi_tri_kho`:** `ma_vi_tri` (PK), `ma_kho` (FK), `day_ke`, `tang`, `ngan`, `vung_luu_tru`, `suc_chua_toi_da`, `trang_thai` (`AVAILABLE`, `MAINTENANCE`, `FULL`).
   - **Cột quan trọng `phan_bo_o_ke`:** `id` (PK), `ma_vi_tri` (FK `vi_tri_kho`), `ma_sp` (FK `san_pham`), `so_luong` (INT > 0), `cap_nhat_luc`.

### 3.2. Nhóm Chứng Từ Tác Nghiệp (Inbound & Outbound)
1. **`phieu_nhap` & `ct_phieu_nhap`:** Lưu trữ chứng từ nhập kho từ nhà cung cấp kèm giá vốn và số lượng từng SKU.
2. **`phieu_xuat` & `ct_phieu_xuat`:** Lưu trữ chứng từ xuất kho bán lẻ / xuất thương mại kèm thông tin khách hàng.
3. **`phieu_dieu_chuyen` & `ct_dieu_chuyen`:** Bản ghi chứng từ điều chuyển nội bộ phát sinh tại chi nhánh.

### 3.3. Nhóm Transactional Outbox & Resilience
1. **`outbox_event`**
   - **Mục đích:** Lưu trữ sự kiện nghiệp vụ phát sinh trong cùng một Local Transaction với thao tác cập nhật kho.
   - **Cột quan trọng:** 
     + `event_id` (PK, UUID)
     + `saga_id` (UUID, liên kết với Saga Coordinator)
     + `ma_giao_dich_global` (UUID)
     + `event_type` (`TRANSFER_SHIPPED`, `TRANSFER_RECEIVED`, `TRANSFER_ACCEPTED`, `TRANSFER_REJECTED`)
     + `aggregate_id` (Mã phiếu điều chuyển `ma_phieu_dc`)
     + `payload` (JSONB - chứa thông tin tồn trước/sau, số lượng, sản phẩm)
     + `status` (`PENDING`, `PROCESSING`, `PROCESSED`, `FAILED`)
     + `version` (INT - phục vụ Optimistic Concurrency Control)
     + `retry_count` (INT), `max_retry_count` (INT default 5)
     + `created_at`, `last_retry_at`, `next_retry_at`, `processed_at`
     + `error_message` (TEXT)
   - **Index quan trọng:** `idx_outbox_event_polling` trên `(status, next_retry_at, created_at)`.

2. **`transaction_wait_queue`**
   - **Mục đích:** Hàng đợi lưu các giao dịch bị tạm hoãn do tài nguyên kho đang bị khóa hoặc chưa thỏa điều kiện, hỗ trợ cơ chế thử lại trễ (Delayed Retry).
   - **Cột quan trọng:** `wait_id` (PK), `transaction_type`, `transaction_id`, `ma_kho`, `ma_sp`, `so_luong`, `trang_thai`, `retry_count`, `next_retry_at`.

### 3.4. Danh Sách Stored Procedures & Functions trên Node DB
- **`sp_xu_ly_phieu_nhap(p_ma_phieu_nhap, p_nguoi_thuc_hien)`:** Cập nhật tăng `ton_kho`, ghi `stock_ledger`, cập nhật `phan_bo_o_ke`.
- **`sp_xu_ly_phieu_xuat(p_ma_phieu_xuat, p_nguoi_thuc_hien)`:** Kiểm tra tồn khả dụng, giảm `ton_kho`, ghi `stock_ledger`, giảm `phan_bo_o_ke`.
- **`sp_accept_transfer(...)`:** Xác nhận giữ hàng tại kho xuất, kiểm tra tồn và tạo bản ghi `stock_reservation`.
- **`sp_ship_transfer(...)`:** Xuất kho giao dịch điều chuyển: Trừ `ton_kho`, trừ `stock_reservation`, ghi `stock_ledger`, trừ ô kệ, sinh sự kiện vào `outbox_event` (`TRANSFER_SHIPPED`).
- **`sp_receive_transfer(...)`:** Tiếp nhận hàng tại kho nhập: Cộng `ton_kho`, ghi `stock_ledger`, phân bổ ô kệ, sinh sự kiện vào `outbox_event` (`TRANSFER_RECEIVED`).
- **`sp_reject_transfer(...)`:** Từ chối điều chuyển khi không đủ hàng, giải phóng reservation nếu có.
- **`sp_wait_transaction(...)` / `sp_process_waiting_transactions(...)`:** Quản lý hàng đợi chờ xử lý.

---

## 4. CHI TIẾT SCHEMA TẠI CENTRAL DATABASE (`warehouse_central`)

Central Database bao gồm **19 bảng** vật lý đóng vai trò trung tâm điều phối và lưu trữ hợp nhất:

### 4.1. Nhóm Saga Coordinator & Kho Ảo (Saga & In-Transit Management)
1. **`saga_transaction`**
   - **Mục đích:** Bảng máy trạng thái (State Machine) ghi nhận tiến trình từng giao dịch điều chuyển liên kho.
   - **Cột quan trọng:**
     + `saga_id` (PK, UUID)
     + `ma_giao_dich_global` (UUID, định danh thống nhất xuyên suốt các hệ thống)
     + `ma_phieu_dc` (VARCHAR, liên kết chứng từ điều chuyển)
     + `kho_xuat` (VARCHAR), `kho_nhap` (VARCHAR)
     + `ma_sp` (VARCHAR), `so_luong_yeu_cau` (INT)
     + `source_node` (VARCHAR), `destination_node` (VARCHAR)
     + `current_state` (`WAITING_SOURCE_CONFIRMATION`, `SOURCE_ACCEPTED`, `IN_TRANSIT`, `COMPLETED`, `DISCREPANCY_DETECTED`, `COMPENSATING`, `COMPENSATED`, `FAILED`)
     + `status` (`RUNNING`, `SUCCESS`, `COMPENSATING`, `FAILED`)
     + `so_luong_da_xuat` (INT), `so_luong_thuc_nhan` (INT)
     + `source_confirm_deadline`, `ship_deadline`, `receive_deadline` (TIMESTAMP)
     + `created_at`, `updated_at`, `error_message`.

2. **`vwh_transfer` (Virtual Warehouse - Kho Ảo Đang Vận Chuyển)**
   - **Mục đích:** Theo dõi số lượng hàng hóa đã rời kho xuất nhưng chưa nhập vào kho đích. Đảm bảo bảo toàn tổng tồn kho toàn doanh nghiệp: $\text{Tồn Toàn Hệ Thống} = \text{Tồn Kho HN} + \text{Tồn Kho DN} + \text{Tồn Kho HCM} + \text{Hàng Đang Vận Chuyển (VWH)}$.
   - **Cột quan trọng:** `vwh_id` (PK, BIGSERIAL), `saga_id` (UUID), `ma_phieu_dc` (VARCHAR), `ma_sp` (VARCHAR), `kho_xuat` (VARCHAR), `kho_nhap` (VARCHAR), `so_luong_xuat` (INT), `so_luong_da_nhan` (INT), `so_luong_dang_van_chuyen` (INT), `trang_thai` (`SHIPPED`, `PARTIALLY_RECEIVED`, `COMPLETED`), `created_at`, `updated_at`, `received_at`.

3. **`transfer_discrepancy`**
   - **Mục đích:** Phát hiện và lưu trữ sai lệch giữa số lượng xuất đi và số lượng nhận thực tế (thiếu, thừa, hỏng hóc trong quá trình vận chuyển).
   - **Cột quan trọng:** `discrepancy_id` (PK), `saga_id` (UUID), `vwh_id` (BIGINT), `ma_sp` (VARCHAR), `so_luong_xuat` (INT), `so_luong_nhan` (INT), `chenh_lech` (`so_luong_nhan - so_luong_xuat`), `loai_chenh_lech` (`MISSING`, `SURPLUS`, `DAMAGED`), `status` (`PENDING`, `RESOLVED`), `huong_xu_ly`, `resolved_by`, `resolved_at`.

4. **`saga_compensation_request`**
   - **Mục đích:** Quản lý các yêu cầu bù trừ nghiệp vụ (Business Compensation) khi Saga gặp sự cố hoặc phát hiện chênh lệch.
   - **Cột quan trọng:** `compensation_id` (PK), `saga_id` (UUID), `discrepancy_id` (BIGINT), `compensation_type` (`ADJUST_INVENTORY`, `RE_SHIP`, `FINANCIAL_SETTLEMENT`), `source_node` (VARCHAR), `destination_node` (VARCHAR), `so_luong` (INT), `status` (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`), `retry_count`, `next_retry_at`.

### 4.2. Nhóm Kiểm Soát Idempotency & Giám Sát Cụm
1. **`processed_event`**
   - **Mục đích:** Lưu trữ các sự kiện từ Outbox đã được xử lý thành công tại Central, chặn đứng hoàn toàn nguy cơ xử lý trùng lặp thông điệp (At-least-once Delivery Dedup).
   - **Cột quan trọng:** `event_id` (PK, UUID), `source_node` (VARCHAR), `event_type` (VARCHAR), `processed_at` (TIMESTAMP), `status` (`PROCESSED`), `payload` (JSONB).

2. **`node_status` & `sync_log`**
   - **Mục đích:** Giám sát thời gian kiểm tra cuối (`last_check`), thời điểm đồng bộ gần nhất (`last_sync`), và lưu log các lượt chạy ETL/Relay.

### 4.3. Danh Sách Stored Procedures trên Central Database
- **`sp_create_saga(p_ma_phieu_dc)`:** Khởi tạo phiên điều phối Saga và bản ghi máy trạng thái.
- **`sp_create_vwh_transfer(p_event_id, p_payload, p_saga_id, p_global_id, p_ma_phieu_dc, p_so_luong_xuat)`:** Nhận sự kiện `TRANSFER_SHIPPED`, ghi nhận vào `vwh_transfer`, chuyển trạng thái Saga sang `IN_TRANSIT`, ghi nhận `processed_event`.
- **`sp_process_transfer_received(p_event_id, p_payload, p_saga_id, p_global_id, p_ma_phieu_dc, p_so_luong_thuc_nhan)`:** Nhận sự kiện `TRANSFER_RECEIVED`, đối soát số lượng: nếu khớp hoàn tất Saga (`COMPLETED`), nếu sai lệch ghi `transfer_discrepancy` và kích hoạt `sp_create_compensation_request`.
- **`sp_start_compensation` / `sp_complete_compensation` / `sp_fail_compensation`:** Quản lý vòng đời bồi hoàn.

---

## 5. CHI TIẾT CƠ SỞ DỮ LIỆU TÀI LIỆU MONGODB (`warehouse_events`)

- **Host & Port:** `127.0.0.1:27018` (Container: `warehouse_mongodb`).
- **Database:** `warehouse_events`.
- **Vai trò:** Event Sourcing Store & Kiểm toán hệ thống (Audit Trail) phi cấu trúc, ghi nhận vết hoạt động vĩnh viễn không thể chỉnh sửa.

### 5.1. Các Collection và Cấu trúc Document

1. **`warehouse_events`**
   - **Mục đích:** Lưu trữ sự kiện hoạt động chung của toàn bộ kho (Mở ca, Đóng ca, Khởi tạo kho, Thay đổi cấu hình).
   - **Document mẫu:**
     ```json
     {
       "_id": "ObjectId('...')",
       "event_id": "EVT001",
       "event_type": "WAREHOUSE_OPEN",
       "ma_kho": "HN01",
       "warehouse": { "name": "Kho Hà Nội", "city": "Hà Nội" },
       "event_time": "2026-10-07T04:13:25.037Z",
       "source": "warehouse_management_system",
       "metadata": { "user": "admin_hn", "device": "WEB", "ip": "192.168.1.10" }
     }
     ```
   - **Chỉ mục:** `{ event_id: 1 }` (Unique), `{ event_time: -1 }`.

2. **`transfer_events`**
   - **Mục đích:** Lưu trữ chi tiết diễn biến điều chuyển liên kho qua từng chặng (CREATED -> SHIPPED -> IN_TRANSIT -> RECEIVED -> COMPLETED).
   - **Document mẫu:**
     ```json
     {
       "_id": "ObjectId('...')",
       "event_id": "TRF001",
       "event_type": "TRANSFER_CREATED",
       "ma_phieu_dc": "DC0001",
       "kho_xuat": "HN01",
       "kho_nhap": "DN01",
       "items": [{ "ma_sp": "SP001", "name": "Laptop Dell", "quantity": 50 }],
       "status": "COMPLETED",
       "event_time": "2026-10-07T04:13:25.043Z",
       "source": "warehouse_management_system"
     }
     ```

3. **`inventory_events`**
   - **Mục đích:** Ghi vết biến động số lượng tồn trước và sau từng lần nhập/xuất/điều chỉnh.
   - **Document mẫu:**
     ```json
     {
       "_id": "ObjectId('...')",
       "event_id": "INV001",
       "event_type": "INVENTORY_UPDATED",
       "ma_kho": "HN01",
       "ma_sp": "SP001",
       "product": { "name": "Laptop Dell", "category": "Điện tử" },
       "quantity": { "before": 800, "change": 50, "after": 850 },
       "reason": "IMPORT",
       "event_time": "2026-10-07T04:13:25.041Z",
       "source": "postgresql_hn"
     }
     ```

4. **`worker_heartbeats`**
   - **Mục đích:** Lưu nhịp tim định kỳ của tiến trình Outbox Worker trên từng Node để phát hiện kịp thời worker bị sập (Dead Worker Detection).
   - **Document mẫu:**
     ```json
     {
       "_id": "ObjectId('...')",
       "node": "HN",
       "last_poll_at": "2026-11-22T17:31:19.525Z",
       "status": "RUNNING"
     }
     ```

5. **`system_logs`**
   - **Mục đích:** Lưu nhật ký ngoại lệ kỹ thuật, vết lỗi kết nối database hoặc Kafka broker.

---

## 6. MA TRẬN PHÂN QUYỀN SỞ HỮU & ĐỒNG BỘ DỮ LIỆU (OWNERSHIP MATRIX)

| Bảng Dữ Liệu | Node Sở Hữu Độc Quyền (Master of Record) | Nơi Lưu Bản Sao (Replica/Consolidated) | Cơ Chế Đồng Bộ | Rủi Ro & Đánh Giá Hiện Trạng |
| :--- | :--- | :--- | :--- | :--- |
| `san_pham`, `nhom_san_pham` | **Central Database** | 3 Node Chi Nhánh (HN, DN, HCM) | Read-only Seed Data / Sync Scripts | **PARTIALLY IMPLEMENTED:** Đã có dữ liệu seed; chưa có pipeline CDC tự động đẩy danh mục mới từ Central xuống Node khi Admin tạo SKU mới. |
| `nguoi_dung` | **Central Database** | Không lưu tại Node | Backend truy vấn Central khi Login | **IMPLEMENTED:** Central xác thực mật khẩu (Bcrypt), cấp JWT token chứa `ma_kho` và `vai_tro`. |
| `ton_kho`, `stock_ledger` | **Node Chi Nhánh Tương Ứng** | Central (`ton_kho_central`, `lich_su_ton_kho_central`) | Python ETL Sync Service (Batch) | **IMPLEMENTED:** Độc lập cục bộ, đảm bảo Node chạy bình thường kể cả khi mất mạng về Central. |
| `phieu_nhap`, `phieu_xuat` | **Node Chi Nhánh Tương Ứng** | Central (`nhap_hang_central`, `xuat_hang_central`) | Python ETL Sync Service | **IMPLEMENTED:** Hợp nhất định kỳ vào Central phục vụ phân tích báo cáo doanh nghiệp. |
| `outbox_event` | **Node Chi Nhánh Tương Ứng** | Central (`processed_event`) | Outbox Relay Worker (Near Real-time) | **IMPLEMENTED:** Claim 2 pha, bảo đảm Idempotency, tự động phục hồi sau sự cố mạng. |
| `saga_transaction`, `vwh_transfer`| **Central Database** | Không lưu tại Node | Trực tiếp điều phối tại Central | **IMPLEMENTED:** Đảm bảo toàn vẹn trạng thái Saga tại một nguồn chân lý (Single Source of Truth). |
| `Audit Events` | **Kafka Broker Producer** | MongoDB (`warehouse_events`) | Kafka Consumer Group | **IMPLEMENTED:** Ghi nhận Idempotent qua unique index, bảo toàn lịch sử sự kiện. |
