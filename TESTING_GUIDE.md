# HƯỚNG DẪN THỰC THI BỘ KIỂM THỬ HỆ THỐNG WAREHOUSEMANAGEMENT

Tài liệu hướng dẫn chi tiết cách thức chạy các nhóm kiểm thử (Test Suites) từ cấp độ Unit, Integration, API, Saga/Outbox, Concurrency, Performance/Load cho đến Data Mining & MLOps trong hệ thống quản lý kho phân tán WarehouseManagement.

---

## 1. Yêu cầu Tiền đề (Prerequisites)

Trước khi thực thi các bộ kiểm thử Integration, API, Saga, Concurrency và Load, hãy bảo đảm các dịch vụ nền tảng đang hoạt động:

```bash
# Kiểm tra trạng thái các container Docker phân tán
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

Các dịch vụ bắt buộc:
* `warehouse_postgres_hn` (Port `5433`)
* `warehouse_postgres_dn` (Port `5434`)
* `warehouse_postgres_hcm` (Port `5435`)
* `warehouse_postgres_central` (Port `5436`)
* `warehouse_mongodb` (Port `27018`)
* `warehouse_kafka` (Port `9092` / `9094`)

---

## 2. Nguyên tắc An toàn Dữ liệu (Data Isolation & Safety)

1. **Tuyệt đối không xóa hoặc ghi đè dữ liệu phát triển hiện có:**
   * Các test nghiệp vụ chỉ sử dụng tài khoản seed sẵn có (`admin`, `nv_hn`) để xác thực không phá hủy.
   * Các bản ghi thử nghiệm đều được định danh bằng tiền tố riêng biệt: `DC_T_<timestamp>`, `TEST_SAGA_<uuid>`, `PX_TEST_<timestamp>`.
2. **Cơ chế Dọn dẹp Tự động (Teardown):**
   * Các bộ test đều có hook `afterAll()` dọn dẹp chính xác các bản ghi mang mã test đã tạo theo đúng thứ tự ràng buộc khóa ngoại (Foreign Key hierarchy), bảo đảm không tồn đọng dữ liệu rác.
3. **Pessimistic & Optimistic Concurrency:**
   * Không can thiệp sửa đổi trực tiếp dữ liệu số lượng tồn kho `ton_kho` vĩnh viễn; sử dụng cơ chế transaction rollback và locking (`FOR UPDATE`) để đo đạc tính cạnh tranh.

---

## 3. Các Lệnh Chạy Kiểm Thử (Test Execution Commands)

Tất cả các lệnh dưới đây được thực hiện từ thư mục `backend/`:

### 3.1. Chạy Từng Nhóm Kiểm Thử Riêng Biệt

| Nhóm Kiểm Thử | Lệnh Thực Thi | Mục Tiêu & Phạm Vi |
| :--- | :--- | :--- |
| **Unit Test** | `npm run test:unit` | Kiểm thử hàm phân loại lỗi `classifyRelayError`, chuẩn hóa payload `normalizePayloadForCentral`, xử lý JSON lỗi. |
| **API & RBAC Test** | `npm run test:api` | Kiểm thử xác thực JWT Login, phân quyền RoleGuard (`ADMIN` vs `NHAN_VIEN_KHO`), định tuyến đa CSDL `dbSelector`. |
| **Saga & Outbox Test** | `npm run test:saga` | Kiểm thử tính lũy đẳng (Idempotency) của `processed_event`, VWH in-transit, phát hiện lệch hàng (Discrepancy) và tạo bù trừ `saga_compensation_request`. |
| **Concurrency Test** | `npm run test:concurrency` | Kiểm thử khóa dòng bi quan `FOR UPDATE` chống bán âm kho và cơ chế `FOR UPDATE SKIP LOCKED` cho nhiều Outbox Worker song song. |
| **Load & Stress Test** | `npm run test:load` | Kiểm thử chịu tải 50 requests song song đến `/health` và 30 requests song song đến `/api/v1/dashboard/summary` đa node. |
| **Data Mining Pipeline** | `npm run test:mining` | Kiểm thử kiểm định chất lượng dữ liệu, Data Leakage, thời tiết, lịch và chu trình Gold Dataset. |
| **Data Mining Toàn bộ** | `npm run test:mining:all` | Chạy toàn bộ 4 suite: Pipeline, Hỗ trợ ra quyết định ABC-XYZ, Lakehouse Time Travel và MLOps Automation. |

### 3.2. Chạy Toàn Bộ Bộ Kiểm Thử TypeScript / Vitest

```bash
cd backend
npm test
# hoặc:
npm run test:all
```

### 3.3. Chạy Kiểm Thử Data Mining Python Độc Lập

Từ thư mục gốc dự án:

```bash
# 1. Pipeline & Leakage Test (17 tests)
py data_mining/tests/test_data_mining_suite.py

# 2. Decision Support & ABC-XYZ Recommendations (18 tests)
py data_mining/tests/test_decision_support_suite.py

# 3. Lakehouse Time Travel (5 tests)
py data_mining/tests/test_lakehouse_time_travel.py

# 4. MLOps Automated Retraining & Drift (6 tests)
py data_mining/tests/test_mlops_automation.py
```

### 3.4. Chạy Kiểm Thử Outbox Relay Pipeline & Kafka Thực Tế

```bash
cd backend
npm run test:legacy
# hoặc chạy kiểm thử tích hợp Kafka E2E:
npm run test:pipeline
```

---

## 4. Cấu Trúc Mã Nguồn Kiểm Thử

```
WarehouseManagement/
├── backend/
│   ├── vitest.config.ts                      # Cấu hình test runner Vitest
│   ├── tests/
│   │   ├── unit/
│   │   │   └── relay_and_normalizer.test.ts  # Unit tests cho error classifier & payload normalizer
│   │   ├── api/
│   │   │   ├── auth_and_rbac.test.ts         # API tests: JWT login, RoleGuard, DB Selector
│   │   │   └── inventory_lifecycle.test.ts   # API tests: Xuất/Nhập, chống xuất vượt tồn
│   │   ├── saga/
│   │   │   └── saga_outbox_lifecycle.test.ts # Distributed Saga, VWH, Idempotency, Discrepancy
│   │   ├── concurrency/
│   │   │   └── concurrency.test.ts           # FOR UPDATE & FOR UPDATE SKIP LOCKED
│   │   ├── load/
│   │   │   └── api_load.test.ts              # Load test p95 latency & concurrent throughput
│   │   └── test_outbox_pipeline_verification.js # Outbox Relay -> Kafka -> Central E2E
└── data_mining/
    └── tests/
        ├── test_data_mining_suite.py         # Data Mining Pipeline, Leakage & Artifacts
        ├── test_decision_support_suite.py    # ABC-XYZ, gợi ý điều chuyển & Model Registry
        ├── test_lakehouse_time_travel.py     # Delta/Parquet Time Travel
        └── test_mlops_automation.py          # Auto Retraining & Degradation triggers
```
