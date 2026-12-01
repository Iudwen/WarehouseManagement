# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BÁO CÁO PHÂN TÍCH CHUYÊN SÂU DATA MINING & LAKEHOUSE (DATA MINING ANALYSIS)

> **Mã tài liệu:** `SYS-REV-ENG-07`  
> **Thời điểm khảo sát:** Tháng 11/2026  
> **Phạm vi khảo sát:** Toàn bộ thư mục `data_mining/`, `data_center/data_lake/`, và `data_center/etl/`.

---

## 1. TỔNG QUAN KIẾN TRÚC MEDALLION LAKEHOUSE & DATA PIPELINE

Phân hệ Khai phá Dữ liệu và Hỗ trợ Ra Quyết định (Decision Support System - DSS) được thiết kế theo kiến trúc **Medallion Lakehouse 3 lớp** kết hợp định dạng tệp **Delta Lake Parquet** cho phép truy vấn lịch sử (Time Travel) và kiểm soát chất lượng dữ liệu:

```mermaid
flowchart LR
    subgraph SOURCES["NGUỒN DỮ LIỆU ĐẦU VÀO"]
        PG["PostgreSQL Central<br/>(nhap/xuat/ton)"]
        MG["MongoDB 7<br/>(audit_events)"]
        Weather["Open-Meteo API<br/>(Nhiệt độ/Lượng mưa)"]
        Calendar["Lịch Kinh Doanh VN<br/>(Thứ/Cuối tuần/Ngày lễ)"]
    end

    subgraph LAKEHOUSE["MEDALLION DATA LAKEHOUSE"]
        Bronze["BRONZE LAYER<br/>(Raw CSV & JSON)<br/>Snapshot thô đa nguồn"]
        Silver["SILVER LAYER<br/>(Cleaned & Validated)<br/>Quality Gate & Rejected Log"]
        Gold["GOLD LAYER<br/>(Delta Lake Parquet)<br/>Time-travel & Analytics"]
    end

    subgraph ML_DSS["MÔ HÌNH HỌC MÁY & DSS"]
        Forecast["Dự Báo Nhu Cầu Xuất<br/>(LightGBM / Ridge / RF)"]
        ABC_XYZ["Phân Hạng Hàng Hóa<br/>(Doanh thu & Biến động)"]
        Apriori["Luật Kết Hợp Giỏ Hàng<br/>(Market Basket Rules)"]
        Slotting["Tối Ưu Ô Kệ Kho<br/>(Slotting Advisor)"]
    end

    SOURCES -->|Python ETL| Bronze
    Bronze -->|Data Quality Validation| Silver
    Silver -->|Aggregations & Delta Writer| Gold
    Gold -->|Feature Engineering| Forecast
    Gold -->|Matrix Calculation| ABC_XYZ
    Gold -->|Frequent Itemsets| Apriori
    ABC_XYZ & Apriori -->|Heuristic Optimization| Slotting
```

---

## 2. NGUỒN DỮ LIỆU & CHI TIẾT CÁC TẬP DỮ LIỆU (DATASETS)

### 2.1. Phân Loại Nguồn Dữ Liệu
1. **Nguồn Dữ Liệu Nội Bộ (Internal Operational Sources):**
   - Central PostgreSQL: Bảng `nhap_hang_central`, `xuat_hang_central`, `ton_kho_central`, `dieu_chuyen_central`, `san_pham`, `kho`.
   - Central MongoDB: Collection `warehouse_events`, `transfer_events`, `inventory_events`.
2. **Nguồn Dữ Liệu Bên Ngoài (External Enrichment Sources):**
   - `lich_daily.csv` (11.3 KB): Lịch chuẩn hóa 365 ngày/năm gồm thứ trong tuần, cờ cuối tuần (`la_cuoi_tuan`), và cờ ngày lễ Việt Nam (`la_ngay_le`) theo Điều 112 Bộ Luật Lao Động 2019.
   - `thoi_tiet_daily.csv` (29.1 KB): Dữ liệu khí tượng lịch sử từ Open-Meteo API theo tọa độ 3 thành phố (Hà Nội, Đà Nẵng, TP.HCM) gồm nhiệt độ trung bình ngày (°C) và lượng mưa tích lũy (mm).

### 2.2. Tập Dữ Liệu Phân Tích Tổng Hợp (`analytical_dataset.csv`)
- **Đường dẫn:** [analytical_dataset.csv](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/data_mining/datasets/gold/analytical_dataset.csv) (Dung lượng: ~1.18 MB).
- **Quy mô:** **21,960 bản ghi** hoàn chỉnh.
- **Đơn vị phân tích (Granularity):** Cặp `(Ngày, Kho, Mã sản phẩm)`. Bao phủ 3 kho (`HN01`, `DN01`, `HCM01`) và 20 SKU sản phẩm (`SP001` - `SP020`) xuyên suốt từ tháng 09/2025 đến tháng 09/2026.
- **Các trường đặc trưng cốt lõi (Features):**
  | Tên Cột | Kiểu Dữ Liệu | Đơn Vị Đo | Ý Nghĩa Nghiệp Vụ |
  | :--- | :--- | :--- | :--- |
  | `ngay` | DATE | YYYY-MM-DD | Mốc thời gian quan sát |
  | `ma_kho` | VARCHAR | HN01/DN01/HCM01 | Chi nhánh kho vật lý |
  | `ma_sp` | VARCHAR | SP001 - SP020 | Mã sản phẩm quản lý |
  | `nhu_cau_xuat` | FLOAT | Sản phẩm / ngày | **Biến mục tiêu ($y$):** Lượng xuất thực tế trong ngày |
  | `lag_1` | FLOAT | Sản phẩm | Lượng xuất thực tế ngày hôm qua ($t-1$) |
  | `lag_7` | FLOAT | Sản phẩm | Lượng xuất thực tế cùng thứ tuần trước ($t-7$) |
  | `rolling_mean_7` | FLOAT | Sản phẩm | Trung bình trượt lượng xuất 7 ngày gần nhất ($t-7$ đến $t-1$) |
  | `thu_trong_tuan` | INT | 0 (Thứ 2) - 6 (Chủ nhật) | Chu kỳ mua sắm theo tuần |
  | `la_cuoi_tuan` | INT (0/1) | Boolean | Cờ đánh dấu ngày cuối tuần |
  | `la_ngay_le` | INT (0/1) | Boolean | Cờ đánh dấu ngày lễ Tết |
  | `nhiet_do_tb` | FLOAT | °C | Nhiệt độ môi trường bên ngoài kho |
  | `luong_mua` | FLOAT | mm | Lượng mưa tại khu vực kho |
  | `ma_kho_*` | INT (0/1) | One-hot binary | Vector mã hóa định danh kho (3 cột) |
  | `ma_sp_*` | INT (0/1) | One-hot binary | Vector mã hóa định danh sản phẩm (20 cột) |

---

## 3. PHÂN CHIA TRAIN/TEST & BẢO ĐẢM KHÔNG RÒ RỈ THÔNG TIN (NO DATA LEAKAGE)

Hệ thống tuân thủ nghiêm ngặt nguyên lý khai phá chuỗi thời gian phân tán:
- **Tập Huấn luyện (Train set):** Từ `2025-09-25` đến `2026-07-31` (**18,600 bản ghi**, chiếm ~85%).
- **Tập Kiểm thử (Test set):** Từ `2026-08-01` đến `2026-09-18` (**2,940 bản ghi**, 49 ngày ngoài mẫu - Out-of-Sample).
- **Tuyệt đối không xáo trộn ngẫu nhiên (No Random Shuffle):** Bảo đảm toàn bộ tập Test diễn ra sau tập Train theo đúng trục thời gian.
- **Chống rò rỉ tương lai (Shift Protection):** Mọi đặc trưng trượt đều áp dụng hàm `shift(1)` trước khi tính `rolling(7)`, bảo đảm đặc trưng tại ngày $t$ không chứa target của ngày $t$. Kiểm thử tự động `test_data_mining_suite.py` xác minh: nếu cố tình đổi nhãn ngày $t$ thành 999,999, vector đặc trưng tại ngày $t$ hoàn toàn không suy suyển.

---

## 4. ĐÁNH GIÁ 4 MÔ HÌNH HỌC MÁY DỰ BÁO NHU CẦU XUẤT KHO

Các số liệu dưới đây được trích xuất trực tiếp từ kết quả huấn luyện thực tế trong [evaluation_report.md](file:///d:/Các%20hệ%20thống%20phân%20tán/WarehouseManagement/data_mining/reports/evaluation_report.md):

### 4.1. Bảng So Sánh Chỉ Số Toàn Diện trên Tập Test Độc Lập (2,940 dòng)
| Mô hình | Thuật Toán & Đặc Điểm | MAE | RMSE | MAPE (%) | Cải Thiện MAE so với Baseline | Đánh Giá Triển Khai |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Baseline** | Rolling Mean 7 ngày truyền thống | **14.8141** | **18.3812** | 117.49% | 0.00% | Quy tắc kinh nghiệm truyền thống |
| **Linear Ridge** | Hồi quy tuyến tính có điều chuẩn L2 ($\alpha = 1.0$) | **14.0208** | **17.0896** | 116.11% | **+5.35% (TỐT NHẤT)** | **Khuyến nghị chính (Primary)** |
| **LightGBM** | Gradient Boosting Decision Tree (Leaf-wise) | **14.0509** | **17.1553** | 116.03% | +5.15% | Mô hình dự phòng nâng cao |
| **Random Forest** | Rừng quyết định 100 cây (`max_depth = 10`) | **14.0679** | **17.1548** | 116.61% | +5.04% | Tiêu tốn tài nguyên hơn (12MB) |

*Ghi chú:* Chỉ số MAPE được tính toán trên 1,887 quan sát có nhu cầu dương ($y > 0$). Đối với 1,053 quan sát có nhu cầu bằng 0 ($y = 0$, chiếm 35.82%), hệ thống đo lường bằng MAE và RMSE để tránh lỗi chia cho 0.

### 4.2. Phân Tích Độ Chính Xác Theo Chi Nhánh Kho
- **Kho Đà Nẵng (DN01):** Random Forest cho kết quả tốt nhất với MAE **14.1434** (so với Baseline 15.1087).
- **Kho TP.HCM (HCM01):** Linear Ridge cho kết quả tốt nhất với MAE **13.4481** (so với Baseline 13.9156).
- **Kho Hà Nội (HN01):** Linear Ridge cho kết quả tốt nhất với MAE **14.4890** (so với Baseline 15.4179).

---

## 5. CÁC MÔ HÌNH KHAI PHÁ DỮ LIỆU & HỖ TRỢ RA QUYẾT ĐỊNH KHÁC (DSS)

### 5.1. Phân Tích Ma Trận ABC / XYZ (`abc_xyz_analysis.py`)
- **Nguyên lý ABC (Theo giá trị doanh thu):**
  - **Nhóm A:** 20% mặt hàng đóng góp 70% doanh thu (Kiểm soát tồn kho nghiêm ngặt).
  - **Nhóm B:** 30% mặt hàng đóng góp 20% doanh thu.
  - **Nhóm C:** 50% mặt hàng đóng góp 10% doanh thu còn lại.
- **Nguyên lý XYZ (Theo hệ số biến thiên nhu cầu $CV = \sigma / \mu$):**
  - **Nhóm X ($CV \le 0.5$):** Nhu cầu xuất kho rất ổn định, dự báo chính xác cao.
  - **Nhóm Y ($0.5 < CV \le 1.0$):** Nhu cầu biến động trung bình theo mùa vụ.
  - **Nhóm Z ($CV > 1.0$):** Nhu cầu ngắt quãng, bất thường, rủi ro đứt hàng cao.
- **Ứng dụng:** Kết hợp thành 9 phân nhóm ($AX, AY, AZ, \dots, CZ$) định hình chính sách mức tồn kho an toàn và vị trí đặt kệ hàng.

### 5.2. Khai Phá Luật Kết Hợp Giỏ Hàng - Apriori (`market_basket_analysis.py`)
- **Tập luật sinh ra:** Khảo sát các giao dịch xuất kho để tìm các mặt hàng thường được xuất cùng nhau.
- **Chỉ số đo lường:** Hỗ trợ (Support $\ge 0.05$), Độ tin cậy (Confidence $\ge 0.5$), và Độ nâng (Lift $> 1.0$).
- **Ứng dụng thực tế:** Đặt các mặt hàng có $Lift$ cao nằm kề nhau trên cùng một dãy kệ (Ví dụ: `Bàn phím cơ` và `Chuột máy tính`) để nhân viên lấy hàng (Picker) chỉ cần dừng tại 1 vị trí là hoàn tất đơn hàng, giảm 40% quãng đường di chuyển.

### 5.3. Khuyến Nghị Cân Bằng Điều Chuyển Liên Kho (`transfer_recommendation.py`)
- **Thuật toán:** Đối chiếu dự báo nhu cầu trong 7 ngày tới với tồn kho hiện tại giữa 3 chi nhánh.
- **Logic ra quyết định:** Nếu Kho A có $ton\_kho < du\_bao\_7\_ngay$ và Kho B có $ton\_kho > ton\_an\_toan \times 2$, thuật toán tự động sinh khuyến nghị điều chuyển từ Kho B sang Kho A với số lượng tối ưu.

---

## 6. PHÂN BIỆT RÕ RÀNG: DỰ BÁO NHU CẦU VS DỰ BÁO TỒN KHO

> [!IMPORTANT]
> **Ranh giới nghiệp vụ cốt lõi không được nhầm lẫn:**
> 1. **Dự báo nhu cầu (Demand Forecasting):** Là bài toán dự đoán **lượng hàng khách hàng hoặc thị trường sẽ yêu cầu xuất ra** khỏi kho trong tương lai (đơn vị: sản phẩm/ngày), độc lập với việc trong kho còn hàng hay không.
> 2. **Dự báo tồn kho (Inventory Projection):** Là bài toán tính toán **số lượng hàng hóa sẽ còn lại trong kho** tại ngày $t+k$, dựa trên công thức cân bằng vật chất:
>    $$\text{Tồn kho}(t+k) = \text{Tồn kho}(t) + \sum \text{Nhập dự kiến} - \sum \text{Nhu cầu xuất dự báo} \pm \sum \text{Điều chuyển}$$
>    Hệ thống sử dụng kết quả của *Dự báo nhu cầu* làm đầu vào để cảnh báo nguy cơ đứt hàng (Stockout Warning) trong *Dự báo tồn kho*.
