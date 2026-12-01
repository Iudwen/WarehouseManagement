# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BÁO CÁO ĐÁNH GIÁ HIỆN TRẠNG, LỖ HỔNG & RỦI RO KIẾN TRÚC (SYSTEM GAPS)

> **Mã tài liệu:** `SYS-REV-ENG-09`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Nguyên tắc phân tích:** Đánh giá khách quan dựa trên mã nguồn thực tế; phân định nghiêm ngặt giữa `IMPLEMENTED`, `PARTIALLY IMPLEMENTED` và `NOT IMPLEMENTED`.

---

## 1. MA TRẬN PHÂN LOẠI TRẠNG THÁI HIỆN TRẠNG TÍNH NĂNG

| Phân Hệ / Chức Năng | Trạng Thái Hiện Trạng | File / Vị Trí Triển Khai Thực Tế | Đánh Giá Chi Tiết & Bằng Chứng Mã Nguồn |
| :--- | :---: | :--- | :--- |
| **Xác thực & Phân quyền (Auth & RBAC)** | `IMPLEMENTED` | `authController.ts`, `authService.ts`, `roleGuard.ts`, `dbSelector.ts` | Hoàn thiện 100%. JWT token, Bcrypt password, cách ly dữ liệu chi nhánh nghiêm ngặt, hỗ trợ quyền Admin override. |
| **Nhập kho 2 pha (Inbound Lifecycle)** | `IMPLEMENTED` | `inventoryController.ts`, `inventoryService.ts`, `sp_xu_ly_phieu_nhap` | Hoàn thiện 100%. Lập yêu cầu $\rightarrow$ Duyệt $\rightarrow$ Gọi Stored Procedure tăng tồn, ghi ledger, ghi lịch sử và audit MongoDB. |
| **Xuất kho chống âm (Outbound Lifecycle)** | `IMPLEMENTED` | `inventoryController.ts`, `inventoryService.ts`, `sp_xu_ly_phieu_xuat` | Hoàn thiện 100%. Xác thực 3 tầng ngăn chặn xuất vượt tồn kho (`ton_kho < so_luong`), ràng buộc DB `CHECK (so_luong >= 0)`. |
| **Transactional Outbox Relay** | `IMPLEMENTED` | `outboxWorker.ts`, `outboxPoller.ts`, `outboxRelay.ts` | Hoàn thiện 100%. Claim 2 pha `FOR UPDATE SKIP LOCKED`, khóa lạc quan OCC `version`, phân loại lỗi, Exponential Backoff, cô lập Poison message. |
| **Chống trùng lặp sự kiện (Idempotency)** | `IMPLEMENTED` | `processed_event` (Central), `consumer.ts` (Kafka $\rightarrow$ Mongo) | Hoàn thiện 100%. Central chống trùng bằng `processed_event`, MongoDB bắt lỗi duplicate key `E11000`. |
| **Theo dõi hàng trên đường (VWH)** | `IMPLEMENTED` | `vwh_transfer`, `sp_create_vwh_transfer`, `sp_process_transfer_received` | Hoàn thiện 100%. Hàng hóa rời kho xuất được bảo toàn trong kho ảo Central cho đến khi kho nhập nhận hàng. |
| **Phát hiện sai lệch hàng (Discrepancy)** | `IMPLEMENTED` | `transfer_discrepancy`, `sp_process_transfer_received` | Hoàn thiện 100%. Tự động phát hiện thiếu/thừa/hỏng khi số lượng thực nhận khác số lượng xuất, chuyển Saga sang `DISCREPANCY_DETECTED`. |
| **Tự động hóa bồi hoàn Saga (Auto-Compensation)** | `PARTIALLY IMPLEMENTED` | `07_saga_procedures.sql` (`sp_start_compensation`, `sp_complete_compensation`) | **LỖ HỔNG:** Các Stored Procedure bồi hoàn đã có đầy đủ ở SQL Central. Tuy nhiên Backend **chưa có Worker chạy ngầm** để tự động quét bảng `saga_compensation_request` và gửi lệnh hoàn tồn về Node; hiện vẫn cần thao tác kích hoạt thủ công. |
| **Quản lý Hạn chót Saga (Timeout / Deadlines)** | `PARTIALLY IMPLEMENTED` | Cột `source_confirm_deadline`, `ship_deadline`, `receive_deadline` | **LỖ HỔNG:** Bảng `saga_transaction` đã có các trường thời hạn chót, nhưng **chưa có cron job quét quá hạn** để tự động hủy Saga nếu nhân viên kho quên xác nhận. |
| **Đồng bộ danh mục Central xuống Node (Master Data CDC)** | `PARTIALLY IMPLEMENTED` | `02_create_global_tables.sql`, `seed_data.py` | Đã có dữ liệu seed ban đầu. Chưa có cơ chế CDC tự động đồng bộ khi Admin thêm sản phẩm mới (`san_pham`) trên Central xuống các Node. |
| **Phân tích ABC/XYZ & Khai phá giỏ hàng** | `IMPLEMENTED` | `abc_xyz_analysis.py`, `market_basket_analysis.py`, `DemandForecast.tsx` | Hoàn thiện 100%. Ma trận 9 ô ABC-XYZ, luật kết hợp Apriori tính Support, Confidence, Lift. |
| **Mô hình học máy dự báo nhu cầu (ML Forecast)** | `IMPLEMENTED` | `train_forecast.py`, `analytical_dataset.csv`, `evaluation_report.md` | Hoàn thiện 100%. Đã huấn luyện và đối soát 4 mô hình (Baseline, Ridge, LightGBM, Random Forest) trên 21,960 bản ghi chuỗi thời gian không rò rỉ dữ liệu. |
| **Tối ưu hóa vị trí kệ hàng (Slotting Advisor)** | `IMPLEMENTED` | `slottingService.ts`, `slottingController.ts`, `WarehouseMap.tsx` | Hoàn thiện 100%. Gợi ý bố trí hàng nhóm A gần cửa xuất, kiểm tra vùng nhiệt độ (`NORMAL`, `COOL`, `COLD`), chuyển ô kệ bảo trì. |
| **Sao lưu & Phục hồi phân tán (Backup & DR)** | `IMPLEMENTED` | `backupService.ts`, `restoreService.ts`, `backupScheduler.ts` | Hoàn thiện 100%. Hỗ trợ 4 PostgreSQL + 1 MongoDB, xác thực tệp nhị phân, kiểm tra mã băm SHA-256, lịch tự động 02:00 hàng ngày. |
| **Trung tâm thông báo (Notification Center)** | `IMPLEMENTED` | `NotificationDropdown.tsx`, `Header.tsx`, `alertService.ts` | Hoàn thiện 100%. Badge số đếm động, quét cảnh báo tồn kho thấp + đơn điều chuyển chờ duyệt, tự động đóng (light dismiss / Esc). |
| **Thông báo đẩy thời gian thực (WebSockets / SSE)** | `NOT IMPLEMENTED` | `frontend/src/components/NotificationDropdown.tsx` | **CHƯA CÓ:** Hệ thống hiện đang dùng cơ chế Polling định kỳ (mỗi 45 giây) thay vì WebSockets hoặc Server-Sent Events (SSE). |

---

## 2. PHÂN TÍCH CÁC RỦI RO HỆ THỐNG CẦN CHÚ Ý (FAILURE RISKS)

### 2.1. Rủi Ro Treo Giao Dịch Saga Khi Mất Mạng Kéo Dài (Stale Saga Risk)
- **Hiện tượng:** Nếu kho xuất đã xuất hàng (`sp_ship_transfer`), hàng đang trên đường (`IN_TRANSIT`), nhưng kho nhập bị mất điện hoặc đứt cáp mạng trong nhiều ngày và không thực hiện bấm xác nhận nhận hàng (`sp_receive_transfer`).
- **Hệ quả:** Bản ghi `vwh_transfer` tại Central sẽ giữ số lượng hàng đó trong trạng thái đang vận chuyển vô thời hạn, làm sai lệch báo cáo tồn kho tức thời nếu không có cơ chế cảnh báo quá hạn vận chuyển.

### 2.2. Rủi Ro Điểm Nghẽn Đơn Lẻ (Single Point of Failure - SPOF)
1. **Central Database:** Mặc dù 3 Node kho hoạt động hoàn toàn tự chủ đối với các nghiệp vụ nhập/xuất nội bộ, nhưng giao dịch **điều chuyển liên kho** và **đăng nhập người dùng** bắt buộc phải truy cập Central Database. Nếu Central DB gặp sự cố, hệ thống không thể khởi tạo Saga mới.
2. **Kafka Broker đơn node:** File cấu hình Docker hiện chạy 1 Kafka Broker đơn lẻ (`warehouse_kafka`). Nếu broker bị crash, luồng đẩy audit sang MongoDB bị gián đoạn (mặc dù nghiệp vụ tác nghiệp trên PostgreSQL vẫn an toàn nhờ Outbox lưu trữ sự kiện).

### 2.3. Rủi Ro Nhu Cầu Xuất Ngắt Quãng Trong Mô Hình Học Máy (Intermittent Demand)
- Theo báo cáo đánh giá thực nghiệm tại [evaluation_report.md](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/data_mining/reports/evaluation_report.md), **35.82% số ngày trong tập dữ liệu kiểm thử có lượng xuất bằng 0**.
- Các mô hình hồi quy truyền thống (Ridge, LightGBM) có xu hướng dự báo một giá trị dương nhỏ (~14-15 sản phẩm) sau các ngày xuất cao do ảnh hưởng của đặc trưng trượt quá khứ. Cần nâng cấp mô hình phân lớp 2 giai đoạn (Hurdle Model / Croston Method) trong tương lai.

---

## 3. CÁC ĐIỂM CHƯA RÕ & GIẢ ĐỊNH CẦN XÁC MINH THÊM (UNVERIFIED ASSUMPTIONS)

1. **Thời gian vận chuyển thực tế giữa các miền:** Hiện tại hệ thống coi mọi chuyến chuyển hàng giữa các kho là tương đương về mặt thời gian logic. Chưa có bảng thông tin đơn vị vận chuyển (3PL Provider) hoặc mã vận đơn (Tracking Number).
2. **Cơ chế phân giải xung đột phiên bản (Clock Drift):** Hệ thống đang sử dụng thời gian của từng máy chủ PostgreSQL (`CURRENT_TIMESTAMP`). Nếu triển khai trên nhiều máy vật lý thực tế mà các máy chủ bị lệch đồng hồ (NTP drift), thứ tự sắp xếp theo `created_at` có thể bị sai lệch nhẹ giữa các miền.
