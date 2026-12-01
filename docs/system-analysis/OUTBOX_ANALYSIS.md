# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BÁO CÁO PHÂN TÍCH CHUYÊN SÂU TRANSACTIONAL OUTBOX PATTERN (OUTBOX ANALYSIS)

> **Mã tài liệu:** `SYS-REV-ENG-05`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Phạm vi khảo sát:** `backend/src/workers/outboxWorker.ts`, `backend/src/workers/outboxPoller.ts`, `backend/src/workers/outboxRelay.ts`, `backend/src/workers/types.ts`, `backend/src/kafka/producer.ts`, `backend/src/kafka/consumer.ts`, và schema `outbox_event` trên 3 Node DB.

---

## 1. MỤC TIÊU & BỐI CẢNH CỦA TRANSACTIONAL OUTBOX TRONG HỆ THỐNG

Trong kiến trúc phân tán gồm nhiều cơ sở dữ liệu riêng rẽ, một lỗi kinh điển là **Vấn đề cập nhật kép (Dual-Write Problem)**:
*Nếu một nghiệp vụ vừa cập nhật Database cục bộ (ví dụ: trừ tồn kho), vừa trực tiếp gửi thông điệp HTTP/Kafka sang Central:*
- Nếu Database trừ kho thành công nhưng mạng bị ngắt trước khi gọi Kafka $\rightarrow$ Central không biết hàng đã xuất, mất mát dữ liệu (Data Loss).
- Nếu gọi Kafka thành công nhưng Database trừ kho bị lỗi rollback $\rightarrow$ Central ghi nhận đã xuất trong khi kho vẫn còn hàng, bất nhất dữ liệu (Phantom Event).

Để loại trừ hoàn toàn rủi ro này, hệ thống áp dụng **Transactional Outbox Pattern**: Nghiệp vụ cập nhật kho và thao tác ghi nhận biến cố vào bảng `outbox_event` được gộp chung vào **cùng một Local ACID Transaction** duy nhất. Sau đó, một tiến trình chạy ngầm độc lập (`outboxWorker`) sẽ quét bảng này để chuyển tiếp (Relay) sự kiện sang Central Database và Kafka Broker một cách đáng tin cậy.

```mermaid
sequenceDiagram
    autonumber
    participant App as Tác Vụ Kho (Backend API)
    participant NodeDB as PostgreSQL Node (HN/DN/HCM)
    participant Worker as Outbox Worker (Daemon)
    participant Central as PostgreSQL Central
    participant Kafka as Apache Kafka Broker
    participant Consumer as Audit Consumer Group
    participant Mongo as MongoDB Event Store

    rect rgb(240, 248, 255)
    Note over App, NodeDB: PHA 1: LOCAL ACID TRANSACTION (CÙNG TRANSACTION)
    App->>NodeDB: BEGIN TRANSACTION
    App->>NodeDB: Trừ tồn kho ton_kho & ghi stock_ledger
    App->>NodeDB: INSERT INTO outbox_event (status = 'PENDING')
    App->>NodeDB: COMMIT TRANSACTION
    end

    rect rgb(255, 250, 240)
    Note over Worker, Central: PHA 2: CLAIM 2 PHA & RELAY SỰ KIỆN TỚI CENTRAL
    loop Định kỳ mỗi 3000ms
        Worker->>NodeDB: SELECT ... FOR UPDATE SKIP LOCKED
        Worker->>NodeDB: UPDATE outbox_event SET status='PROCESSING', version=version+1
        Worker->>Central: RPC: CALL sp_create_vwh_transfer(event_id, payload)
        Central->>Central: Kiểm tra processed_event (Chống trùng lặp)
        Central->>Central: Ghi nhận vwh_transfer & Cập nhật Saga
        Central-->>Worker: Success (VWH ID)
    end
    end

    rect rgb(240, 255, 240)
    Note over Worker, Mongo: PHA 3: ĐÁNH DẤU HOÀN TẤT & PHÁT HÀNH KIỂM TOÁN
    Worker->>NodeDB: UPDATE outbox_event SET status='PROCESSED', processed_at=NOW()
    Worker->>Kafka: Publish Event to Topic 'warehouse.transfer.events'
    Kafka->>Consumer: Push Event (Consumer Group)
    Consumer->>Mongo: Idempotent Upsert (Unique Index eventId)
    end
```

---

## 2. SCHEMA BẢNG OUTBOX & ĐỊNH NGHĨA BIẾN CỐ

### 2.1. Cấu Trúc Bảng `outbox_event` tại các Node Chi Nhánh
```sql
CREATE TABLE IF NOT EXISTS outbox_event (
    event_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    saga_id             UUID,
    ma_giao_dich_global UUID,
    event_type          VARCHAR(50) NOT NULL,
    aggregate_id        VARCHAR(50) NOT NULL,     -- Thường là ma_phieu_dc
    payload             JSONB NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    version             INT NOT NULL DEFAULT 1,   -- Optimistic Concurrency Control
    retry_count         INT NOT NULL DEFAULT 0,
    max_retry_count     INT NOT NULL DEFAULT 5,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_retry_at       TIMESTAMP,
    next_retry_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at        TIMESTAMP,
    error_message       TEXT
);

-- Chỉ mục tối ưu hóa truy vấn thăm dò (Polling Index):
CREATE INDEX IF NOT EXISTS idx_outbox_event_polling 
ON outbox_event (status, next_retry_at, created_at);
```

### 2.2. Phân Loại 4 Loại Biến Cố Outbox (Outbox Event Types)
1. **`TRANSFER_SHIPPED`:** Phát sinh khi kho xuất thực thi `sp_ship_transfer`. Payload chứa số lượng hàng xuất, mã sản phẩm, tồn trước và tồn sau tại kho xuất.
2. **`TRANSFER_RECEIVED`:** Phát sinh khi kho nhập thực thi `sp_receive_transfer`. Payload chứa số lượng thực nhận, mã sản phẩm, tồn trước và tồn sau tại kho nhập.
3. **`TRANSFER_ACCEPTED`:** Phát sinh khi kho xuất chấp thuận giữ hàng (`sp_accept_transfer`).
4. **`TRANSFER_REJECTED`:** Phát sinh khi kho xuất từ chối điều chuyển do không đủ tồn kho khả dụng (`sp_reject_transfer`).

---

## 3. CƠ CHẾ CLAIMING 2 PHA & KHÓA LẠC QUAN (OCC)

File triển khai: [outboxPoller.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/workers/outboxPoller.ts)

Để cho phép nhiều worker chạy song song (Horizontal Scaling) mà không xử lý tranh chấp một sự kiện:
1. **Pha 1 (Row-level Locking):**
   ```sql
   SELECT event_id, saga_id, ma_giao_dich_global, event_type, aggregate_id,
          payload, status, version, retry_count, max_retry_count, created_at
   FROM outbox_event
   WHERE status = 'PENDING'
     AND next_retry_at <= CURRENT_TIMESTAMP
     AND event_type = ANY($1::varchar[])
   ORDER BY created_at ASC
   LIMIT $2
   FOR UPDATE SKIP LOCKED;
   ```
   *Giải thích:* Mệnh đề `FOR UPDATE SKIP LOCKED` tự động bỏ qua những dòng đang bị worker khác khóa, ngăn ngừa triệt để hiện tượng Deadlock hoặc Duplicate Processing giữa các tiến trình.
2. **Pha 2 (Khóa lạc quan OCC):**
   Tiến trình ngay lập tức cập nhật trạng thái dòng dữ liệu sang `PROCESSING`, tăng `version = version + 1`, và commit transaction ngắn này:
   ```sql
   UPDATE outbox_event o
   SET status = 'PROCESSING',
       version = o.version + 1,
       last_retry_at = CURRENT_TIMESTAMP
   WHERE event_id = $1 AND version = $2;
   ```

---

## 4. CHIẾN LƯỢC XỬ LÝ LỖI, RETRY VÀ PHÂN LOẠI POISON MESSAGE

File triển khai: [outboxRelay.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/workers/outboxRelay.ts#L61)

Hệ thống phân tách lỗi làm 3 nhóm chính:

| Nhóm Lỗi | Mã Lỗi / Biểu Hiện | Nguyên Nhân | Chiến Lược Xử Lý |
| :--- | :--- | :--- | :--- |
| **Lỗi Mạng Thử Lại Được**<br/>(`RETRYABLE_NETWORK`) | `ECONNREFUSED`, `ETIMEDOUT`, `08006`, `57P03`, `40001` (Serialization), `40P01` (Deadlock) | Mạng chập chờn, Central DB khởi động lại, quá tải connection pool. | **Exponential Backoff:** Tăng `retry_count`, tính toán thời điểm thử lại trễ: $next\_retry\_at = NOW() + 2^{retry} \times 2\text{ giây}$. Trạng thái quay về `PENDING`. |
| **Thông Điệp Độc Hại**<br/>(`PAYLOAD_CONFLICT_U0003`) | SQLSTATE `U0003` từ Central Stored Procedure | Cùng `event_id` nhưng payload gửi lại bị sai lệch định danh hoặc số lượng so với lần gửi trước. | **Cách Ly (Quarantine):** Đánh dấu trạng thái `FAILED`, ghi rõ lỗi vào `error_message`, không thử lại tự động để tránh nghẽn hàng đợi. |
| **Lỗi Nghiệp Vụ / Lỗi Lạ**<br/>(`BUSINESS_ERROR`) | `P0001`, `23503`, Vi phạm validate | Saga không ở trạng thái hợp lệ, thiếu định danh bắt buộc. | Ghi nhận lỗi chi tiết, tăng số lần thử lại cho đến khi chạm `max_retry_count = 5` thì chuyển sang `FAILED`. |

---

## 5. BẢO ĐẢM IDEMPOTENCY & CHỐNG TRÙNG LẶP (AT-LEAST-ONCE DEDUPLICATION)

Vì mạng phân tán là không đáng tin cậy, một sự kiện có thể được gửi nhiều lần (At-least-once Delivery). Hệ thống chống xử lý trùng lặp ở cả 2 cấp độ:

### 5.1. Cấp Độ Cơ Sở Dữ Liệu Central (`processed_event`)
Tại Central Database, Stored Procedure `sp_create_vwh_transfer` và `sp_process_transfer_received` đều kiểm tra sự tồn tại của `event_id` trong bảng `processed_event`:
```sql
SELECT payload INTO v_existing_payload FROM processed_event WHERE event_id = p_event_id;
IF FOUND THEN
    IF v_existing_payload = p_payload THEN
        -- ĐÂY LÀ LẦN GỬI LẠI HỢP LỆ (IDEMPOTENT REPLAY)
        -- Trả về thành công ngay lập tức mà không cộng/trừ lại tồn kho hay thay đổi trạng thái Saga
        RETURN;
    ELSE
        -- PAYLOAD BỊ THAY ĐỔI -> CẢNH BÁO XUNG ĐỘT
        RAISE EXCEPTION 'Payload khong nhat quan cho event_id %' USING ERRCODE = 'U0003';
    END IF;
END IF;
```

### 5.2. Cấp Độ Kho Kiểm Toán MongoDB (`warehouse_events`)
Tại Kafka Consumer ([consumer.ts](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/backend/src/kafka/consumer.ts#L140)):
- Collection MongoDB được đánh chỉ mục Unique trên trường `event_id`.
- Khi Kafka gửi lại một sự kiện đã lưu, MongoDB ném mã lỗi `E11000 duplicate key error`.
- Consumer bắt riêng lỗi `E11000`, ghi nhận log `[IDEMPOTENT DUPLICATE-KEY E11000] Bỏ qua an toàn`, và tiếp tục Commit offset Kafka mà không làm sập ứng dụng.

---

## 6. KHẢ NĂNG PHỤC HỒI SAU SỰ CỐ MẤT MẠNG (PARTITION RECOVERY)

Khi một Node chi nhánh (ví dụ: Đà Nẵng) bị đứt kết nối mạng hoàn toàn với Central Data Center:
1. **Hoạt động cục bộ không bị gián đoạn:** Thủ kho Đà Nẵng vẫn thực hiện xuất/nhập/chuyển hàng bình thường. Mọi biến cố phát sinh được ghi tuần tự vào bảng `outbox_event` cục bộ của Đà Nẵng với trạng thái `PENDING`.
2. **Không có hiện tượng tràn bộ nhớ hay nghẽn ứng dụng:** Vì việc gửi tin là bất đồng bộ (Asynchronous), ứng dụng Express Backend tại Node không bị block chờ đợi phản hồi từ Central.
3. **Tự động phục hồi khi có mạng trở lại:** Khi kết nối internet được khôi phục, `outboxWorker` tự động claim các sự kiện theo đúng thứ tự thời gian phát sinh (`ORDER BY created_at ASC`), chuyển tiếp toàn bộ danh sách tồn đọng sang Central và đồng bộ lên Kafka mà không làm thất thoát một sự kiện nào.
