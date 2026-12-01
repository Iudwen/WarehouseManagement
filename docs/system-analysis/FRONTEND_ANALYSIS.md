# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BÁO CÁO PHÂN TÍCH GIAO DIỆN NGƯỜI DÙNG (FRONTEND ANALYSIS)

> **Mã tài liệu:** `SYS-REV-ENG-06`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Phạm vi khảo sát:** Toàn bộ thư mục `frontend/src/` (Components, Pages, Contexts, Services, Types).

---

## 1. CẤU TRÚC THƯ MỤC VÀ ĐIỀU HƯỚNG ROUTING

Ứng dụng Frontend được xây dựng bằng **React 18** và đóng gói bằng **Vite 8** với cấu trúc thư mục phân tách theo chuẩn mực hiện đại:

```
frontend/src/
├── assets/             # Hình ảnh logo thương hiệu, vector SVG
├── components/         # Các thành phần giao diện dùng chung
│   ├── ui/             # Bộ Enterprise Design System (PageHeader, StatCard, StatusBadge, EmptyState, ConfirmModal, DetailDrawer)
│   ├── Header.tsx      # Thanh tiêu đề, chuyển đổi kho chi nhánh, thông báo thời gian thực
│   ├── Sidebar.tsx     # Menu điều hướng chia 4 phân vùng tác nghiệp & phân quyền
│   ├── Layout.tsx      # Khung layout tổng thể (Sidebar + Header + Content)
│   └── NotificationDropdown.tsx # Trung tâm thông báo & cảnh báo vận hành
├── contexts/           # Quản lý trạng thái toàn cục
│   ├── AuthContext.tsx      # Trạng thái đăng nhập, JWT token, thông tin người dùng
│   └── WarehouseContext.tsx # Ngữ cảnh kho chi nhánh đang chọn (HN01, DN01, HCM01, ALL)
├── pages/              # 10 màn hình tác nghiệp nghiệp vụ chính
│   ├── Dashboard.tsx        # Bảng điều khiển KPI & biểu đồ tổng quan
│   ├── StockCatalog.tsx     # Danh mục tồn kho trực quan & phân bổ ô kệ
│   ├── WarehouseMap.tsx     # Sơ đồ kho 2D/3D & quản lý ô kệ, phân vùng nhiệt độ
│   ├── Inventory.tsx        # Quy trình Nhập kho và Xuất kho chi tiết
│   ├── Transfer.tsx         # Quy trình điều chuyển liên kho theo chu trình Saga
│   ├── AuditLogs.tsx        # Nhật ký kiểm kê & sự kiện kiểm toán MongoDB
│   ├── DemandForecast.tsx   # Dự báo nhu cầu xuất kho, khai phá giỏ hàng, phân tích ABC/XYZ
│   ├── SystemMonitoring.tsx # Giám sát sức khỏe cụm phân tán, Kafka, Outbox Backlog
│   ├── BackupRecovery.tsx   # Quản trị sao lưu & khôi phục dữ liệu phân tán
│   └── Login.tsx            # Đăng nhập hệ thống & kiểm tra thông tin tài khoản
├── services/           # Tầng kết nối API (Axios Client với Interceptor tự động gắn JWT)
│   ├── api.ts          # Cấu hình baseURL và Request/Response Interceptors
│   ├── backupApi.ts    # Các hàm gọi API sao lưu/phục hồi
│   └── slottingApi.ts  # Các hàm gọi API sơ đồ kho và khuyến nghị ô kệ
└── types/              # Định nghĩa giao diện kiểu dữ liệu TypeScript
```

---

## 2. BẢNG MAPPING CHI TIẾT: GIAO DIỆN $\rightarrow$ API $\rightarrow$ HANDLER $\rightarrow$ NGUỒN DỮ LIỆU

| Tuyến Đường (Route) | Màn Hình (Page Component) | API Endpoint Được Gọi | Backend Controller & Method | Nguồn Dữ Liệu Thực Tế (Data Source) | Phân Loại Dữ Liệu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/login` | `Login.tsx` | `POST /api/v1/auth/login` | [authController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/authController.ts) $\rightarrow$ `login` | `warehouse_central` (`nguoi_dung`) | **Dữ liệu thật** |
| `/` | `Dashboard.tsx` | `GET /api/v1/dashboard/summary`<br/>`GET /api/v1/dashboard/recent-activity` | [dashboardController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/dashboardController.ts) | Node DBs (`ton_kho`, `phieu_nhap`, `phieu_xuat`) | **Dữ liệu thật & Tính toán** |
| `/inventory` | `StockCatalog.tsx` | `GET /api/v1/inventory?ma_kho=...`<br/>`GET /api/v1/slotting/layout` | [inventoryController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/inventoryController.ts)<br/>[slottingController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/slottingController.ts) | Node DBs (`ton_kho`, `san_pham`, `phan_bo_o_ke`, `vi_tri_kho`) | **Dữ liệu thật** |
| `/map` | `WarehouseMap.tsx` | `GET /api/v1/slotting/layout`<br/>`GET /api/v1/slotting/recommendations`<br/>`POST /api/v1/slotting/bins/maintenance` | [slottingController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/slottingController.ts) | Node DBs (`vi_tri_kho`, `phan_bo_o_ke`) + Data Lakehouse Gold (`abc_xyz_analysis`) | **Dữ liệu thật & Khuyến nghị ML** |
| `/import` | `Inventory.tsx` | `GET /api/v1/inventory/transactions?type=NHAP`<br/>`POST /api/v1/inventory/import/request`<br/>`POST /api/v1/inventory/import/approve/:id` | [inventoryController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/inventoryController.ts) | Node DBs (`phieu_nhap`, `ct_phieu_nhap`, `ton_kho`, `sp_xu_ly_phieu_nhap`) | **Dữ liệu thật** |
| `/export` | `Inventory.tsx` | `GET /api/v1/inventory/transactions?type=XUAT`<br/>`POST /api/v1/inventory/export/request`<br/>`POST /api/v1/inventory/export/approve/:id`<br/>`POST /api/v1/inventory/export/execute/:id` | [inventoryController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/inventoryController.ts) | Node DBs (`phieu_xuat`, `ct_phieu_xuat`, `ton_kho`, `sp_xu_ly_phieu_xuat`) | **Dữ liệu thật** |
| `/transfer` | `Transfer.tsx` | `GET /api/v1/transfer`<br/>`POST /api/v1/transfer`<br/>`POST /api/v1/transfer/:id/approve`<br/>`POST /api/v1/transfer/:id/source-confirm`<br/>`POST /api/v1/transfer/:id/source-ship`<br/>`POST /api/v1/transfer/:id/destination-receive` | [transferController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/transferController.ts) | `warehouse_central` (`dieu_chuyen_central`, `saga_transaction`, `vwh_transfer`) + Node DBs (`stock_reservation`, `outbox_event`) | **Dữ liệu thật & Saga Orchestration** |
| `/audit` & `/logs` | `AuditLogs.tsx` | `GET /api/v1/audit/logs`<br/>`GET /api/v1/audit/summary` | [auditController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/auditController.ts) | MongoDB (`warehouse_events`, `transfer_events`, `inventory_events`, `system_logs`) | **Dữ liệu thật (Audit Trail)** |
| `/reports`<br/>`/data-mining`<br/>`/forecast` | `DemandForecast.tsx` | `GET /api/v1/data-mining/demand-forecast`<br/>`GET /api/v1/data-mining/market-basket-rules`<br/>`GET /api/v1/data-mining/abc-xyz-analysis`<br/>`GET /api/v1/data-mining/transfer-recommendations` | [dataMiningController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/dataMiningController.ts) | Data Lakehouse Gold (`forecast_results.csv`, `market_basket_rules.json`, `abc_xyz_analysis.json`) | **Dữ liệu dự báo & Khai phá ML** |
| `/monitoring` | `SystemMonitoring.tsx` | `GET /api/v1/monitoring/cluster-status`<br/>`GET /api/v1/monitoring/metrics`<br/>`GET /api/v1/monitoring/outbox-backlog` | [monitoringController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/monitoringController.ts) | Live Ping (`PostgreSQL 4 Pools`, `MongoDB Ping`, `Kafka Admin`, `Outbox Poller Heartbeats`) | **Dữ liệu thật thời gian thực** |
| `/backup` | `BackupRecovery.tsx` | `GET /api/v1/backup/list`<br/>`POST /api/v1/backup/all`<br/>`POST /api/v1/backup/node/:nodeName`<br/>`POST /api/v1/backup/restore/node/:nodeName` | [backupController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/backupController.ts) | Filesystem `/backups` + `pg_dump` + `mongodump` | **Dữ liệu thật** |
| Thanh Header | `NotificationDropdown.tsx` | `GET /api/v1/alerts/notifications?ma_kho=...` | [alertController.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/controllers/alertController.ts) | Node DBs (`ton_kho <= ton_an_toan`) + Central (`dieu_chuyen_central PENDING`) | **Dữ liệu thật** |

---

## 3. PHÂN BIỆT RÕ RÀNG BẢN CHẤT CÁC LOẠI DỮ LIỆU TRÊN FRONTEND

Trong quá trình đảo ngược mã nguồn, hệ thống ghi nhận sự phân định minh bạch giữa các nguồn dữ liệu:

1. **Dữ liệu thật (Live Transactional Data - 100% Truth):**
   - Số lượng tồn kho, danh sách phiếu nhập, phiếu xuất, phiếu điều chuyển, sổ cái `stock_ledger`.
   - Vị trí vật lý các ô kệ và tỷ lệ lấp đầy kho.
   - Trạng thái kết nối máy chủ (Cluster Health: Latency ms, MongoDB ping, Kafka connection).
   - Tệp sao lưu thực tế trong thư mục `/backups` với kích thước và mã băm SHA-256 thật.

2. **Dữ liệu tính toán tổng hợp (Calculated / Aggregated Metrics):**
   - Tỷ lệ quay vòng tồn kho (Inventory Turnover Ratio).
   - Tổng giá trị hàng hóa quy đổi sang đơn vị *"nghìn tỷ VNĐ"*.
   - Số lượng cảnh báo chưa đọc trên badge chuông thông báo (tính toán dựa trên phép trừ với tập `readIds` lưu tại `localStorage`).

3. **Dữ liệu dự báo & Học máy (Machine Learning & Predictions):**
   - Sản lượng dự báo xuất kho trong 30 ngày tiếp theo (sinh ra từ mô hình LightGBM / Random Forest).
   - Phân hạng sản phẩm theo doanh thu và mức độ biến động nhu cầu (Ma trận 9 ô ABC-XYZ: $AX, AY, AZ, BX, BY, BZ, CX, CY, CZ$).
   - Các cặp sản phẩm bán kèm (Market Basket Rules) với các chỉ số Support, Confidence và Lift.

4. **Dữ liệu Hardcoded / Mock (Cần lưu ý):**
   - Tọa độ hình học và bố cục không gian các dãy kệ trong `WarehouseMap.tsx` sử dụng khung lưới tọa độ xác định trước (Grid Coordinates: Dãy A, B, C; Tầng 1, 2, 3; Ngăn 1..6) để vẽ sơ đồ trực quan. Dữ liệu số lượng hàng và trạng thái ô kệ bên trong các tọa độ này là dữ liệu thật lấy từ database.
   - Một số cấu hình màu sắc ngưỡng nhiệt độ (Normal: Xanh lục, Cool: Xanh dương, Cold: Tím) được định nghĩa tĩnh trong frontend constants.

---

## 4. QUẢN LÝ PHÂN QUYỀN TRÊN GIAO DIỆN (ROLE-BASED UI)

Ứng dụng kiểm soát chặt chẽ quyền hiển thị và thao tác theo vai trò:
- **`ADMIN`:** Nhìn thấy toàn bộ Sidebar bao gồm khối *"HẠ TẦNG & QUẢN TRỊ"* (`/monitoring`, `/backup`), được phép chọn xem toàn quốc (`ALL`) hoặc bất kỳ chi nhánh nào, có thể duyệt và thực thi bất kỳ phiếu điều chuyển nào.
- **`QUAN_LY_KHO` / `NHAN_VIEN_KHO`:** Menu chi nhánh bị cố định (Branch Locked) vào đúng kho được phân công (`HN01`, `DN01`, hoặc `HCM01`). Không thể đổi kho xem trộm số liệu kho khác; không thể truy cập phân hệ Giám sát kỹ thuật hay Sao lưu dữ liệu.
- **`DIEU_PHOI`:** Có thẩm quyền tạo phiếu điều chuyển liên kho trên `/transfer`.
- **`DATA_ANALYST`:** Chuyên trách phân tích báo cáo trên `/reports`, `/audit` và `/inventory`.
