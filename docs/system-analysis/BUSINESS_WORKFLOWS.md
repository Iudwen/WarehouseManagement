# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BÁO CÁO PHÂN TÍCH QUY TRÌNH NGHIỆP VỤ (BUSINESS WORKFLOWS)

> **Mã tài liệu:** `SYS-REV-ENG-03`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Phạm vi:** Toàn bộ 13 luồng nghiệp vụ tác nghiệp, quản trị và phân tích trong mã nguồn `backend/src/` và `frontend/src/`.

---

## 1. TỔNG HỢP DANH MỤC 13 LUỒNG NGHIỆP VỤ

1. **Xác thực người dùng (Authentication)**
2. **Phân quyền truy cập & Cách ly dữ liệu chi nhánh (Authorization & RBAC)**
3. **Quản lý danh mục kho & Vị trí kệ hàng (Warehouse & Slotting)**
4. **Quản lý sản phẩm & Phân nhóm (Product Master Data)**
5. **Nghiệp vụ Nhập kho (Inbound / Import Receipt Lifecycle)**
6. **Nghiệp vụ Xuất kho & Kiểm soát chống bán vượt (Outbound / Export Receipt Lifecycle)**
7. **Quản lý tồn kho khả dụng & Sổ cái kế toán (Inventory & Stock Ledger)**
8. **Điều chuyển nội bộ giữa các ô kệ (Internal Slotting Rebalance)**
9. **Điều chuyển hàng hóa liên chi nhánh (Cross-Node Transfer Saga)**
10. **Bảng điều khiển & Chỉ số KPI thời gian thực (Executive Dashboard)**
11. **Cảnh báo tồn kho & Trung tâm thông báo (Alerts & Notifications)**
12. **Kiểm toán vết sự kiện phân tán (Audit Logging & MongoDB Tracing)**
13. **Khai phá dữ liệu & Hỗ trợ ra quyết định (Data Mining & DSS)**

---

## 2. PHÂN TÍCH CHI TIẾT TỪNG NGHIỆP VỤ CỐT LÕI

### 2.1. Nghiệp Vụ Xác Thực Người Dùng (Authentication)
- **Actor:** Mọi người dùng (`ADMIN`, `QUAN_LY_KHO`, `NHAN_VIEN_KHO`, `DIEU_PHOI`, `DATA_ANALYST`).
- **Điều kiện đầu vào:** Username và Password hợp lệ.
- **API Endpoint:** `POST /api/v1/auth/login`
- **Controller:** [authController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/authController.ts) $\rightarrow$ `login`
- **Service:** [authService.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/authService.ts) $\rightarrow$ `loginUser(username, password)`
- **SQL / Truy vấn:**
  ```sql
  SELECT ma_nguoi_dung, ten_dang_nhap, mat_khau, ho_ten, email, so_dien_thoai, vai_tro, ma_kho, trang_thai
  FROM nguoi_dung WHERE ten_dang_nhap = $1;
  ```
- **Database bị tác động:** `warehouse_postgres_central` (Read-only).
- **Kết quả trả về:**
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "ma_nguoi_dung": "1",
      "ten_dang_nhap": "admin",
      "ho_ten": "Quản Trị Viên Hệ Thống",
      "vai_tro": "ADMIN",
      "ma_kho": null
    }
  }
  ```
- **Xử lý lỗi:** Trả về `401 Unauthorized` nếu sai tài khoản/mật khẩu (`INVALID_CREDENTIALS`), trả về `403 Forbidden` nếu tài khoản bị khóa (`ACCOUNT_INACTIVE`), trả về `400 Bad Request` nếu thiếu tham số.

---

### 2.2. Phân Quyền & Cách Ly Dữ Liệu Chi Nhánh (Authorization & Multi-Tenancy Isolation)
- **Cơ chế triển khai:**
  1. [auth.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/middlewares/auth.ts): Trích xuất JWT từ `Authorization: Bearer <token>`, lưu thông tin định danh vào `req.user`.
  2. [dbSelector.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/middlewares/dbSelector.ts): Đọc `x-warehouse-id` từ Header hoặc gán mặc định từ `req.user.ma_kho`. Tự động gắn kết nối cơ sở dữ liệu phân đoạn tương ứng (`HN01`, `DN01`, `HCM01` hoặc `CENTRAL`) vào `req.dbPool`.
  3. [roleGuard.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/middlewares/roleGuard.ts): Kiểm tra vai trò người dùng có thuộc danh sách được phép hay không.
  4. **Super-Admin Override:** Tài khoản mang quyền `ADMIN` được phép truy cập và điều phối dữ liệu xuyên suốt cả 3 chi nhánh kho mà không bị chặn bởi ranh giới kho chi nhánh.

---

### 2.3. Nghiệp Vụ Nhập Kho (Inbound / Import Receipt Lifecycle)
- **Actor:** `NHAN_VIEN_KHO`, `QUAN_LY_KHO`, `ADMIN`.
- **Quy trình 2 pha:**
  1. **Pha 1 - Tạo phiếu nhập:** Nhân viên lập yêu cầu nhập hàng từ nhà cung cấp với số lượng và đơn giá dự kiến. Phiếu ở trạng thái `CHO_DUYET`.
  2. **Pha 2 - Phê duyệt & Cập nhật kho:** Quản lý kho duyệt phiếu nhập. Hệ thống gọi Stored Procedure cục bộ `sp_xu_ly_phieu_nhap` để tăng tồn kho, ghi nhận sổ cái `stock_ledger`, và ghi nhận lịch sử biến động.
- **API Endpoints:**
  - Tạo yêu cầu: `POST /api/v1/inventory/import/request`
  - Phê duyệt: `POST /api/v1/inventory/import/approve/:id`
- **Controller:** [inventoryController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/inventoryController.ts)
- **Service:** [inventoryService.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/inventoryService.ts) $\rightarrow$ `approveImportRequest`
- **SQL Procedure liên quan:**
  ```sql
  CALL sp_xu_ly_phieu_nhap(p_ma_phieu_nhap := $1, p_nguoi_thuc_hien := $2);
  ```
- **Database bị tác động:** PostgreSQL Node của chi nhánh tương ứng (`warehouse_hn`, `warehouse_dn`, hoặc `warehouse_hcm`).
- **Bảng bị thay đổi:** `phieu_nhap` (đổi trạng thái `DA_NHAP`), `ton_kho` (cộng thêm `so_luong`), `stock_ledger` (ghi dòng `loai_giao_dich = 'NHAP'`), `lich_su_ton_kho` (cộng cột `nhap`).
- **Ghi sự kiện kiểm toán:** Gửi biến cố `INVENTORY_UPDATED` vào MongoDB `inventory_events`.
- **Xử lý lỗi:** Báo lỗi nếu phiếu đã được duyệt trước đó, nếu kho không khớp với quyền của nhân viên, hoặc lỗi Stored Procedure khi vi phạm khóa ngoại.

---

### 2.4. Nghiệp Vụ Xuất Kho & Kiểm Soát Chống Bán Vượt (Outbound Lifecycle)
- **Actor:** `NHAN_VIEN_KHO`, `QUAN_LY_KHO`, `ADMIN`.
- **Quy trình 3 tầng xác thực tồn kho:**
  1. **Tầng 1 (Tạo yêu cầu):** `createExportRequest` kiểm tra sớm số lượng xuất so với `ton_kho` hiện có. Nếu $so\_luong\_xuat > ton\_kho$, hệ thống lập tức từ chối với thông báo rõ ràng về số lượng hiện còn.
  2. **Tầng 2 (Phê duyệt yêu cầu):** `approveExportRequest` tái kiểm tra tồn khả dụng tại thời điểm duyệt, ngăn ngừa tình trạng hai đơn hàng xuất cùng lúc gây âm kho.
  3. **Tầng 3 (Thực thi xuất kho):** Gọi `sp_xu_ly_phieu_xuat`, thực hiện trừ `ton_kho`, ghi `stock_ledger`, và kích hoạt kiểm tra ràng buộc `CHECK (so_luong >= 0)` tại database.
- **API Endpoints:**
  - Lập phiếu xuất: `POST /api/v1/inventory/export/request`
  - Duyệt phiếu: `POST /api/v1/inventory/export/approve/:id`
  - Thực thi xuất kho: `POST /api/v1/inventory/export/execute/:id`
- **Controller:** [inventoryController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/inventoryController.ts)
- **Service:** [inventoryService.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/inventoryService.ts) $\rightarrow$ `executeExport`
- **SQL Procedure liên quan:**
  ```sql
  CALL sp_xu_ly_phieu_xuat(p_ma_phieu_xuat := $1, p_nguoi_thuc_hien := $2);
  ```
- **Database bị tác động:** PostgreSQL Node của chi nhánh tương ứng.
- **Bảng bị thay đổi:** `phieu_xuat` (`DA_XUAT`), `ton_kho` (giảm `so_luong`), `stock_ledger` (`loai_giao_dich = 'XUAT'`), `lich_su_ton_kho` (cộng cột `xuat`).
- **Sơ đồ tuần tự Nhập / Xuất kho:**

```mermaid
sequenceDiagram
    autonumber
    actor User as Nhân viên / Quản lý kho
    participant UI as React Frontend
    participant API as Backend (inventoryController)
    participant Svc as inventoryService
    participant NodeDB as PostgreSQL Node (HN/DN/HCM)
    participant Mongo as MongoDB Event Store

    User->>UI: Thao tác Lập / Duyệt phiếu Xuất
    UI->>API: POST /api/v1/inventory/export/request
    API->>Svc: createExportRequest(payload)
    Svc->>NodeDB: SELECT so_luong FROM ton_kho WHERE ma_sp = $1
    alt Tồn kho < Số lượng yêu cầu
        Svc-->>UI: 400 Bad Request (Tồn kho không đủ)
    else Tồn kho khả dụng hợp lệ
        Svc->>NodeDB: INSERT INTO phieu_xuat, ct_phieu_xuat
        Svc-->>UI: 201 Created (Tạo phiếu thành công)
    end

    User->>UI: Bấm "Thực thi xuất kho"
    UI->>API: POST /api/v1/inventory/export/execute/:id
    API->>Svc: executeExport(id)
    Svc->>NodeDB: CALL sp_xu_ly_phieu_xuat(id, user)
    Note over NodeDB: Giảm ton_kho, Ghi stock_ledger,<br/>Kiểm tra CHECK (so_luong >= 0)
    Svc->>Mongo: Ghi audit log (INVENTORY_UPDATED)
    Svc-->>UI: 200 OK (Xuất kho thành công)
```

---

### 2.5. Nghiệp Vụ Điều Chuyển Hàng Hóa Liên Chi Nhánh (Cross-Node Saga)
- **Actor:** `DIEU_PHOI`, `QUAN_LY_KHO`, `NHAN_VIEN_KHO`, `ADMIN`.
- **Bản chất kỹ thuật:** Giao dịch phân tán dài hạn (Long-running Distributed Transaction) không sử dụng khóa chặn phân tán 2PC (Two-Phase Commit) nhằm tránh nghẽn cổ chai mạng, thay vào đó áp dụng **Saga Pattern kết hợp Transactional Outbox**.
- **Chu trình 5 bước tác nghiệp:**
  1. **Bước 1 (Lập phiếu điều chuyển):** Điều phối viên tạo yêu cầu chuyển $N$ sản phẩm từ `Kho Xuất` sang `Kho Nhập`. Ghi nhận bản ghi `dieu_chuyen_central` (`PENDING`) tại Central Database.
  2. **Bước 2 (Phê duyệt & Khởi tạo Saga):** Quản lý kho xuất duyệt phiếu. Central khởi tạo bản ghi máy trạng thái `saga_transaction` với trạng thái `WAITING_SOURCE_CONFIRMATION` và cấp mã định danh toàn cục `ma_giao_dich_global` (UUID).
  3. **Bước 3 (Kho xuất xác nhận giữ hàng - Reservation):** Nhân viên kho xuất xác nhận. Node kho xuất gọi `sp_accept_transfer(...)`, kiểm tra tồn và khóa giữ hàng bằng bản ghi `stock_reservation` (`ACTIVE`), chuyển trạng thái Saga sang `SOURCE_ACCEPTED`.
  4. **Bước 4 (Kho xuất thực hiện xuất hàng & Outbox):** Kho xuất gọi `sp_ship_transfer(...)`, trừ `ton_kho`, giải phóng `stock_reservation`, và ghi sự kiện `TRANSFER_SHIPPED` vào bảng cục bộ `outbox_event`. Tiến trình `outboxWorker` quét sự kiện, gọi Stored Procedure `sp_create_vwh_transfer` trên Central, đưa hàng vào kho ảo `vwh_transfer`, chuyển Saga sang `IN_TRANSIT`, và bắn thông điệp lên Kafka Broker.
  5. **Bước 5 (Kho nhập tiếp nhận hàng & Hoàn tất):** Kho nhập gọi `sp_receive_transfer(...)`, tăng `ton_kho` tại chi nhánh đích, ghi sự kiện `TRANSFER_RECEIVED` vào `outbox_event` cục bộ. Tiến trình `outboxWorker` tại kho nhập relay sự kiện lên Central `sp_process_transfer_received(...)`, đối soát số lượng, dọn dẹp kho ảo `vwh_transfer`, và đánh dấu Saga `COMPLETED` / `SUCCESS`.
- **Sơ đồ chi tiết chu trình Saga xem tại:** [SAGA_ANALYSIS.md](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/docs/system-analysis/SAGA_ANALYSIS.md).

---

### 2.6. Quản Lý Vị Trí Ô Kệ & Tối Ưu Hóa Bố Trí Kho (Warehouse Map & Slotting Optimization)
- **Actor:** `QUAN_LY_KHO`, `NHAN_VIEN_KHO`, `ADMIN`.
- **API Endpoints:**
  - Lấy sơ đồ kho & mức độ đầy ô kệ: `GET /api/v1/slotting/layout?ma_kho=HN01`
  - Đề xuất phân bổ tối ưu (Slotting Advisor): `GET /api/v1/slotting/recommendations?ma_kho=HN01`
  - Điều chỉnh ô kệ sang trạng thái bảo trì: `POST /api/v1/slotting/bins/maintenance`
  - Di chuyển sản phẩm giữa các ô kệ nội bộ: `POST /api/v1/slotting/rebalance`
- **Controller:** [slottingController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/slottingController.ts)
- **Service:** [slottingService.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/slottingService.ts)
- **Thuật toán & Quy tắc:**
  - Áp dụng kết quả khai phá dữ liệu từ Data Lakehouse (`abc_xyz_analysis` và `market_basket_rules`).
  - Hàng hóa nhóm $A$ (Fast-moving: tần suất xuất cao) được ưu tiên xếp ở tầng thấp (Tầng 1-2) gần cửa xuất hàng để tối thiểu hóa thời gian di chuyển của nhân viên bốc xếp.
  - Hàng nhóm $C$ (Slow-moving) bố trí ở tầng cao hoặc khu vực xa cửa.
  - Phân vùng nhiệt độ nghiêm ngặt: Mặt hàng yêu cầu bảo quản lạnh không được xếp vào ô kệ thông thường (`NORMAL`).

---

### 2.7. Bảng Điều Khiển Quản Trị & Báo Cáo Thời Gian Thực (Executive Dashboard)
- **Actor:** Mọi vai trò (nội dung hiển thị tương ứng với phạm vi chi nhánh hoặc toàn quốc).
- **API Endpoint:** `GET /api/v1/dashboard/summary?ma_kho=...`
- **Controller:** [dashboardController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/dashboardController.ts)
- **Service:** [dashboardService.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/dashboardService.ts)
- **Dữ liệu tổng hợp:**
  - Tổng số lượng SKU và tổng sản phẩm tồn kho toàn mạng lưới.
  - Tổng giá trị xuất kho và nhập kho lũy kế (chuẩn hóa tỷ VNĐ).
  - Tỷ lệ lấp đầy kho bình quân (%) theo từng chi nhánh.
  - Số lượng lệnh điều chuyển đang xử lý và các cảnh báo nguy cấp.

---

### 2.8. Trung Tâm Thông Báo & Cảnh Báo Chủ Động (Alerts & Notifications Center)
- **Actor:** Mọi vai trò khi thao tác trên thanh Header.
- **API Endpoint:** `GET /api/v1/alerts/notifications?ma_kho=...`
- **Controller:** [alertController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/alertController.ts)
- **Service:** [alertService.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/alertService.ts) $\rightarrow$ `getSystemNotifications`
- **Cơ chế:** Quét song song 3 Node chi nhánh tìm các sản phẩm có $so\_luong \le ton\_an\_toan$, kết hợp truy vấn Central tìm các lệnh điều chuyển Saga đang ở trạng thái `PENDING` hoặc `DANG_VAN_CHUYEN`. Trả về payload cấu trúc phục vụ Dropdown trên giao diện với các phân loại `STOCK_ALERT`, `TRANSFER_PENDING`, `SYSTEM_INFO`.

---

### 2.9. Sao Lưu & Phục Hồi Dữ Liệu Phân Tán (Backup & Disaster Recovery)
- **Actor:** `ADMIN` (Độc quyền).
- **API Endpoints:**
  - Sao lưu toàn diện: `POST /api/v1/backup/all` (Kích hoạt song song 4 PostgreSQL + 1 MongoDB)
  - Sao lưu Node cụ thể: `POST /api/v1/backup/node/:nodeName`
  - Phục hồi cơ sở dữ liệu: `POST /api/v1/backup/restore/node/:nodeName`
- **Controller:** [backupController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/backupController.ts)
- **Service:** [backupService.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/backupService.ts), [restoreService.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/restoreService.ts)
- **Kỹ thuật thực thi:**
  - PostgreSQL: Sử dụng `pg_dump` định dạng Custom Binary (`-Fc -Z 6`) kết hợp xác thực tính toàn vẹn bằng `pg_restore --list`.
  - MongoDB: Sử dụng `mongodump` với nén Gzip Archive (`--archive --gzip`), xác thực bằng `mongorestore --dryRun`.
  - Kiểm tra tính toàn vẹn mật mã: Tính toán mã băm SHA-256 cho từng tệp backup trước khi lưu trữ vào bảng metadata.
  - Lịch trình tự động: [backupScheduler.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/services/backupScheduler.ts) chạy tự động lúc 02:00 sáng hàng ngày.
