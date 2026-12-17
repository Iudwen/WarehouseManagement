# BÁO CÁO AUDIT TOÀN DIỆN FRONTEND + BACKEND – WAREHOUSE MANAGEMENT

**Ngày kiểm tra:** 2026-12-16  
**Phạm vi:** Kiến trúc 4 khu vực độc lập (`central/`, `hanoi/`, `danang/`, `hochiminh/`, `shared/`, `deployment/`)  
**Nguyên tắc:** Chỉ điều tra, đối chiếu source code và kiểm tra biên dịch; **không sửa code, không thay đổi dữ liệu hay cấu hình**.

---

## A. Tổng quan

### 1. Những thành phần đã kiểm tra
- **TypeScript Compile (`npx tsc --noEmit`):**
  - `central/frontend`, `hanoi/frontend`, `danang/frontend`, `hochiminh/frontend`: **PASS (0 lỗi)**.
  - `central/backend`, `hanoi/backend`, `danang/backend`: đã kiểm tra biên dịch trong quá trình audit.
- **Đối chiếu Routes & API Contracts FE ↔ BE:**
  - `central/backend/src/app.ts` & `routes/*.ts` đối chiếu với `central/frontend/src/App.tsx`, `components/Header.tsx`, `pages/*.tsx`.
  - `hanoi/backend/src/app.ts` & `routes/*.ts` đối chiếu với `hanoi/frontend/src/App.tsx`, `pages/*.tsx` (kiến trúc tương đồng ở `danang/` và `hochiminh/`).
- **Nghiệp vụ phân tán & Hạ tầng:**
  - Auth/JWT proxy (`hanoi/backend/src/routes/authRoutes.ts`), Internal Saga/Backup routes (`hanoi/backend/src/routes/internalRoutes.ts`), Outbox Worker & Kafka (`localOutboxWorker.ts`, `outboxPoller.ts`, `outboxStatus.ts`, `kafkaClient.ts`, `producer.ts`), Nginx (`deployment/nginx/region.conf.template`), và đối chiếu với `artifacts/final-integration-report.md`.

### 2. Những thành phần chưa thể kiểm tra trực tiếp và lý do
- **Runtime E2E / Browser UI thực tế:** Docker Desktop hiện đang **tắt** (`open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified`), toàn bộ các cổng validation (`55000–55003`, `53000–53003`, `5000`, `3000`) đang `DOWN`. Do đó chưa thể chạy kiểm thử giao diện trực tiếp trên trình duyệt hoặc test live qua mạng trong phiên audit này.

---

## B. Danh sách lỗi phát hiện

### ERR-01: `central/frontend` gọi API `/api/v1/audit/logs` không tồn tại trên `central/backend`
- **Thành phần:** Integration (FE – BE)
- **File & vị trí:**
  - `central/frontend/src/App.tsx:30`
  - `central/frontend/src/pages/AuditLogs.tsx:60`
  - `central/backend/src/app.ts:25-31`
- **Mô tả lỗi:** Trang `AuditLogs` trên Central FE gọi `GET /api/v1/audit/logs`, nhưng `central/backend/src/app.ts` chỉ mount 7 route (`/auth`, `/alerts`, `/backup`, `/dashboard`, `/data-mining`, `/monitoring`, `/transfer`) và **không mount `/api/v1/audit`**.
- **Bằng chứng:** `Select-String` trên `central/backend/src/app.ts` và `central/backend/src/routes/*.ts` không có route `/audit`.
- **Nguyên nhân gốc:** Khi tách source code về `central/backend`, route audit chưa được mount lại trong `app.ts`.
- **Mức độ:** **CRITICAL**

### ERR-02: `hanoi/danang/hochiminh` Frontend gọi `/api/v1/audit/logs` không tồn tại trên Backend chi nhánh
- **Thành phần:** Integration (FE – BE)
- **File & vị trí:**
  - `hanoi/frontend/src/App.tsx:36`
  - `hanoi/frontend/src/pages/AuditLogs.tsx:60`
  - `hanoi/backend/src/app.ts:20-26`
- **Mô tả lỗi:** Frontend các chi nhánh giữ màn hình `/audit` (`Nhật ký kiểm toán`) gọi `GET /api/v1/audit/logs`, trong khi Backend chi nhánh chỉ mount `/auth`, `/inventory`, `/dashboard`, `/master-data`, `/alerts`, `/slotting`, `/internal`.
- **Bằng chứng:** `hanoi/backend/src/app.ts:20-26` không có `/api/v1/audit`.
- **Nguyên nhân gốc:** FE chi nhánh được sao chép từ bản monolith cũ nhưng BE chi nhánh đã bỏ module audit.
- **Mức độ:** **CRITICAL**

### ERR-03: `hanoi/danang/hochiminh` Frontend mở trang `/transfer` gọi `/api/v1/transfer` bị 404
- **Thành phần:** Integration / Distributed
- **File & vị trí:**
  - `hanoi/frontend/src/App.tsx:35`
  - `hanoi/frontend/src/pages/Transfer.tsx:161, 234, 283`
  - `hanoi/backend/src/app.ts:20-26`
- **Mô tả lỗi:** Menu `Điều chuyển` (`/transfer`) trên FE chi nhánh gọi `GET /api/v1/transfer` và `POST /api/v1/transfer/*`, nhưng BE chi nhánh không mount `/api/v1/transfer` (điều chuyển Saga đã chuyển về `central/backend`, chi nhánh chỉ có `/api/v1/internal/transfers/*` cho Central gọi).
- **Bằng chứng:** `hanoi/backend/src/routes/*.ts` không có `transferRoutes.ts`.
- **Nguyên nhân gốc:** Chưa đồng bộ kiến trúc mới lên FE chi nhánh (FE chi nhánh vẫn giữ trang `Transfer.tsx` của bản cũ).
- **Mức độ:** **CRITICAL**

### ERR-04: `central/frontend` gọi `/api/v1/master-data` không tồn tại trên `central/backend`
- **Thành phần:** Integration (FE – BE)
- **File & vị trí:**
  - `central/frontend/src/pages/Transfer.tsx:132`
  - `central/backend/src/app.ts:25-31`
- **Mô tả lỗi:** Trang `Transfer.tsx` trên Central FE gọi `GET /api/v1/master-data` để lấy danh mục sản phẩm và danh sách kho cho form tạo phiếu điều chuyển, nhưng `central/backend/src/app.ts` không mount `/api/v1/master-data`.
- **Bằng chứng:** Danh sách route ở `central/backend/src/app.ts:25-31` thiếu `/api/v1/master-data`.
- **Nguyên nhân gốc:** Thiếu route master-data ở Central BE sau khi tách module.
- **Mức độ:** **HIGH**

### ERR-05: Outbox Worker chưa tự động phục hồi sau Kafka outage (kẹt ở `PROCESSING`)
- **Thành phần:** Distributed / BE (Outbox Worker + Kafka Producer)
- **File & vị trí:**
  - `hanoi/backend/src/workers/localOutboxWorker.ts:30-53`
  - `hanoi/backend/src/workers/outboxPoller.ts:186-210`
  - `hanoi/backend/src/kafka/kafkaClient.ts:18-46`
  - `hanoi/backend/src/kafka/producer.ts:74-112`
  - `artifacts/final-integration-report.md:11, 84-85, 93`
- **Mô tả lỗi:** Trong kịch bản Kafka bị tắt rồi bật lại, bản ghi Outbox bị giữ ở `PROCESSING` với `retry_count = 0` và không tự chuyển sang retry/processed khi Kafka hoạt động trở lại nếu không restart worker và requeue thủ công.
- **Bằng chứng:** Kết quả kiểm thử thực tế được ghi nhận trong `artifacts/final-integration-report.md` mục Summary và mục 4 (`Kafka outage/recovery: FAIL`).
- **Nguyên nhân gốc:** Cần kiểm tra giới hạn timeout của `producer.send` / cơ chế reset kết nối producer và thời gian lease `300s` khi Kafka mất kết nối.
- **Mức độ:** **HIGH**

### ERR-06: Nút `Phục hồi` hiển thị trên Central FE dù Remote Restore chưa hỗ trợ (HTTP 501)
- **Thành phần:** Integration / BE
- **File & vị trí:**
  - `central/backend/src/routes/backupRoutes.ts:38-41`
  - `central/frontend/src/pages/BackupRecovery.tsx:728-738`
  - `artifacts/final-integration-report.md:83`
- **Mô tả lỗi:** Central FE hiển thị nút `Phục hồi` trên giao diện cho bản backup, nhưng remote PostgreSQL restore trả về HTTP 501 (chưa triển khai).
- **Mức độ:** **MEDIUM**

### ERR-07: Nginx giữ DNS IP cũ khi recreate Backend container
- **Thành phần:** Infrastructure (Nginx)
- **File & vị trí:**
  - `deployment/nginx/region.conf.template:1-12`
  - `artifacts/final-integration-report.md:88, 98`
- **Mô tả lỗi:** `upstream warehouse_backend` dùng tên host tĩnh (`${BACKEND_HOST}:5000`). Khi recreate container backend, Nginx có thể trả `502` do cache IP cũ cho tới khi restart container frontend/nginx.
- **Mức độ:** **LOW**

---

## C. Chức năng chưa hoàn thiện

| Chức năng | Trạng thái | Ghi chú |
|---|---|---|
| TypeScript Build 4 Frontends | Đã hoạt động | 0 lỗi trên cả 4 khu vực |
| Auth tập trung ở Central + JWT stateless | Đã hoạt động | Branch BE proxy `/auth/login` sang Central (`CENTRAL_AUTH_API_URL`) |
| Nghiệp vụ kho cục bộ (Import/Export/Slotting) | Đã hoạt động | Có đủ routes ở `hanoi/danang/hochiminh/backend` |
| Saga điều chuyển (Central ↔ Node internal API) | Hoạt động nhưng còn lỗi | Central FE thiếu `/master-data` (ERR-04); Branch FE còn giữ trang `/transfer` lỗi 404 (ERR-03) |
| Nhật ký kiểm toán (`/audit`) | Chưa tích hợp | Cả Central và 3 chi nhánh đều thiếu route `/api/v1/audit` (ERR-01, ERR-02) |
| Outbox Automatic Recovery sau Kafka outage | Hoạt động nhưng còn lỗi | Kẹt `PROCESSING` khi Kafka tắt/bật lại (ERR-05) |
| Remote Restore qua Central | Chưa triển khai | Trả HTTP 501 có chủ đích (ERR-06) |
| Kiểm thử E2E trên trình duyệt | Chưa đủ điều kiện kiểm tra | Docker Desktop đang tắt |

---

## D. Thứ tự ưu tiên sửa lỗi

1. **P0 (Sửa ngay để FE-BE không 404):**
   - Sửa **ERR-01 & ERR-02**: Mount `/api/v1/audit` (hoặc ẩn/điều chỉnh màn hình `/audit` ở chi nhánh nếu chỉ Central xem).
   - Sửa **ERR-03**: Gỡ/ẩn menu & route `/transfer` khỏi 3 FE chi nhánh (vì điều chuyển do `central/frontend` đảm nhiệm).
   - Sửa **ERR-04**: Mount `/api/v1/master-data` (hoặc cung cấp danh mục sản phẩm/kho) ở `central/backend` cho `Transfer.tsx`.
2. **P1 (Sửa lỗi phân tán cốt lõi):**
   - Sửa **ERR-05**: Khắc phục Outbox Automatic Recovery khi Kafka outage để worker tự retry và phục hồi mà không cần restart/requeue thủ công.
3. **P2 (Cải thiện vận hành):**
   - Xử lý **ERR-06** (ẩn/ghi chú rõ nút Remote Restore trên UI cho khớp trạng thái 501) và **ERR-07** (dynamic DNS resolver cho Nginx).

---

## E. Kết luận

Kiến trúc 4 khu vực (`central`, `hanoi`, `danang`, `hochiminh`) đã được tách tương đối gọn ở tầng Backend và biên dịch TypeScript sạch ở tầng Frontend. Tuy nhiên, **Frontend chưa được đồng bộ đầy đủ theo kiến trúc Backend mới**, dẫn đến các lỗi 404 nghiêm trọng ở màn hình `AuditLogs` (cả Central và 3 chi nhánh), `Transfer` (3 chi nhánh) và thiếu `master-data` ở Central. Song song đó, lỗi **Outbox Automatic Recovery khi Kafka mất kết nối** cần được xử lý dứt điểm trước khi nghiệm thu.
