# HỆ THỐNG QUẢN LÝ KHO ĐA CHI NHÁNH (WAREHOUSE MANAGEMENT SYSTEM - WMS)
# BẢN ĐẶC TẢ THIẾT KẾ GIAO DIỆN MỨC THẤP (LOW-FI UI / WIREFRAME SPECIFICATION)

> **Mã tài liệu:** `SYS-UI-LOWFI-01`  
> **Thời điểm lập:** Tháng 11/2026  
> **Phạm vi:** 10 Màn hình tác nghiệp, quản trị và phân tích của hệ thống WMS phân tán.  
> **Mục tiêu:** Mô tả cấu trúc khung bố cục (Layout Wireframes), phân vùng chức năng, các thành phần tương tác (Buttons, Inputs, Modals, Drawers) và luồng trải nghiệm người dùng (UX Flow) phục vụ báo cáo thuyết minh và thẩm định đồ án.

---

## 1. KHUNG GIAO DIỆN CHUNG (GLOBAL APP SHELL WIREFRAME)

Toàn bộ ứng dụng sử dụng kiến trúc Responsive Dashboard Shell với Sidebar cố định bên trái và Header điều hướng linh hoạt phía trên:

```
+-------------------------------------------------------------------------------------------------------------------------+
| [LOGO KHO] Hệ Thống WMS    | Breadcrumbs: WMS / Bảng Điều Khiển  [Tìm SKU, phiếu... /] | Chi nhánh: [Kho Hà Nội (HN01) v] (🟢) [🔔 17] [Admin v] [🚪] |
+----------------------------+--------------------------------------------------------------------------------------------+
| [TỔNG QUAN]                | NỘI DUNG MÀN HÌNH CHÍNH (DYNAMIC CONTENT AREA)                                             |
|  * Bảng Điều Khiển         |                                                                                            |
|                            |                                                                                            |
| [VẬN HÀNH KHO]             |                                                                                            |
|  * Danh Mục Tồn Kho        |                                                                                            |
|  * Sơ Đồ Vị Trí Kho        |                                                                                            |
|  * Nhập Kho                |                                                                                            |
|  * Xuất Kho                |                                                                                            |
|  * Điều Chuyển (Saga)      |                                                                                            |
|                            |                                                                                            |
| [PHÂN TÍCH & BÁO CÁO]      |                                                                                            |
|  * Báo Cáo & Kiểm Kê       |                                                                                            |
|  * Dự Báo & Data Mining    |                                                                                            |
|                            |                                                                                            |
| [HẠ TẦNG & QUẢN TRỊ]       |                                                                                            |
|  * Giám Sát Phân Tán       |                                                                                            |
|  * Sao Lưu & Phục Hồi      |                                                                                            |
|                            |                                                                                            |
| [<< Thu gọn menu]          |                                                                                            |
+----------------------------+--------------------------------------------------------------------------------------------+
```

### Chi tiết Phân vùng Header & Dropdown Thông báo (Notification Center):
Khi người dùng bấm vào biểu tượng chiếc chuông `[🔔 17]`, bảng Dropdown xổ xuống dạng Popover với cơ chế đóng khi click ra ngoài (Light dismiss / Esc):

```
                                                                                     +-----------------------------------------------+
                                                                                     | [🔔] THÔNG BÁO VẬN HÀNH   [🔄 Làm mới] [✓ Đã đọc] |
                                                                                     +-----------------------------------------------+
                                                                                     | [Tất cả (18)]  [Tồn kho (2)]  [Điều chuyển (15)] |
                                                                                     +-----------------------------------------------+
                                                                                     | ⚠️ HÀNG TỒN DƯỚI MỨC TỐI THIỂU          10:30 |
                                                                                     | Màn hình Samsung (SP008) tại Kho Đà Nẵng      |
                                                                                     | chỉ còn 45 cái (Ngưỡng an toàn: 222).         |
                                                                                     | [Xem chi tiết ->]                             |
                                                                                     +-----------------------------------------------+
                                                                                     | 🔄 LỆNH ĐIỀU CHUYỂN CHỜ DUYỆT           09:15 |
                                                                                     | DC_HN01_261118: Chuyển 10 SSD 1TB (SP015)     |
                                                                                     | từ Kho Hà Nội -> Kho Đà Nẵng.                 |
                                                                                     | [Xem chi tiết ->]                             |
                                                                                     +-----------------------------------------------+
                                                                                     | 🟢 CỤM PHÂN TÁN 3 MIỀN ĐỒNG BỘ          08:00 |
                                                                                     | HN01, DN01, HCM01 đang kết nối thời gian thực |
                                                                                     +-----------------------------------------------+
                                                                                     | [📦 Kho hàng]    [🔄 Điều chuyển]       [Đóng] |
                                                                                     +-----------------------------------------------+
```

---

## 2. MÀN HÌNH 01: BẢNG ĐIỀU KHIỂN TỔNG QUAN (DASHBOARD - `/`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: BẢNG ĐIỀU KHIỂN HỆ THỐNG KHO                                      [Chọn chi nhánh: Toàn quốc v] [🔄 Làm mới]  |
| Mô tả: Tổng quan chỉ số vận hành và tình trạng tồn kho thời gian thực trên mạng lưới phân tán.                           |
+-------------------------------------------------------------------------------------------------------------------------+
| [CARD 1: TỔNG SKU HOẠT ĐỘNG] | [CARD 2: TỔNG TỒN TOÀN MẠNG LƯỚI] | [CARD 3: GIÁ TRỊ XUẤT KHO] | [CARD 4: ĐIỀU CHUYỂN ĐANG CHẠY] |
|        20 Mặt Hàng           |          114,381 Sản Phẩm         |       0.51 Nghìn Tỷ VNĐ     |           15 Lệnh (Saga)        |
|    🟢 Đồng bộ 3 Node kho     |     📊 2 mặt hàng cảnh báo thấp   |   📈 Tăng 12.4% so với tháng|      🔄 1 đơn đang vận chuyển   |
+------------------------------+-----------------------------------+-----------------------------+-------------------------+
| [KHỐI TRÁI: BIỂU ĐỒ BIẾN ĐỘNG XUẤT / NHẬP THEO THÁNG]             | [KHỐI PHẢI: TỶ LỆ LẤP ĐẦY TỪNG KHO VẬT LÝ]           |
|                                                                   |                                                         |
| Sản lượng (nghìn sp)                                              | * Kho Hà Nội (HN01):       [████████████░░░] 78.4%      |
|    |      /\                                                      |   38,420 / 49,000 sp | Vùng lạnh: 85%                   |
|    |     /  \    /\    /\                                         |                                                         |
|    |    /    \  /  \  /  \                                        | * Kho Đà Nẵng (DN01):      [████████░░░░░░░] 52.1%      |
|    |___/______\/____\/____\_____                                  |   25,110 / 48,000 sp | Cảnh báo: SP008 thiếu            |
|       T1  T2  T3  T4  T5  T6                                      |                                                         |
|       -- Xuất kho    -- Nhập kho                                  | * Kho TP.HCM (HCM01):      [██████████████░] 89.2%      |
|                                                                   |   44,851 / 50,000 sp | Sắp chạm ngưỡng tối đa           |
+-------------------------------------------------------------------+---------------------------------------------------------+
| [HOẠT ĐỘNG VẬN HÀNH GẦN ĐÂY - RECENT ACTIVITY TABLE]                                                 [Xem tất cả nhật ký ->] |
| Mã Phiếu       | Chi Nhánh | Loại Nghiệp Vụ | Sản Phẩm / Số Lượng     | Thời Gian     | Người Thực Hiện | Trạng Thái       |
|----------------+-----------+----------------+-------------------------+---------------+-----------------+------------------|
| NK_HN01_0012   | Hà Nội    | Nhập kho       | Laptop Dell XPS (x50)   | 10 phút trước | Nguyễn Văn An   | [🟢 ĐÃ NHẬP]     |
| XK_HCM01_0089  | TP.HCM    | Xuất kho       | Màn hình LG 27" (x20)   | 25 phút trước | Trần Thị Bình   | [🟢 ĐÃ XUẤT]     |
| DC_HN01_261118 | HN -> DN  | Chuyển liên kho| SSD Samsung 1TB (x10)   | 1 giờ trước   | Lê Hoàng Cường  | [🟡 ĐANG VẬN CHUYỂN]|
+-------------------------------------------------------------------------------------------------------------------------+
```

---

## 3. MÀN HÌNH 02: DANH MỤC TỒN KHO & Ô KỆ (STOCK CATALOG - `/inventory`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: DANH MỤC TỒN KHO VÀ VỊ TRÍ LƯU TRỮ                                    [📥 Xuất Excel/CSV] [🔄 Làm mới số liệu] |
| Đang xem kho: [Kho Hà Nội (HN01) v] | Tổng số lượng: 38,420 sp | Giá trị kho: 182.4 Tỷ VNĐ                               |
+-------------------------------------------------------------------------------------------------------------------------+
| [🔍 Tìm tên sản phẩm, mã SKU...]  [Bộ lọc nhóm hàng: Tất cả v]  [Trạng thái tồn: Tất cả v]  [Vùng: Thường / Lạnh v]    |
+-------------------------------------------------------------------------------------------------------------------------+
| Mã SKU | Tên Sản Phẩm        | Nhóm Hàng | Tồn Thực Tế | Khả Dụng | Ngưỡng An Toàn | Vị Trí Ô Kệ   | Vùng Lưu Trữ | Trạng Thái |
|--------+---------------------+-----------+-------------+----------+----------------+---------------+--------------+------------|
| SP001  | Laptop Dell XPS 15  | Điện tử   | 3,379       | 3,369    | 110            | A-01-02 (T1)  | [NORMAL]     | [🟢 AN TOÀN] |
| SP002  | Chuột Logitech MX   | Phụ kiện  | 4,315       | 4,315    | 132            | B-02-01 (T2)  | [NORMAL]     | [🟢 AN TOÀN] |
| SP008  | Màn hình Samsung    | Màn hình  | 45          | 45       | 222            | C-01-03 (T1)  | [NORMAL]     | [🔴 NGUY CẤP]|
| SP012  | Serum Dưỡng Da      | Mỹ phẩm   | 1,200       | 1,200    | 150            | D-01-01 (T1)  | [COOL 18°C]  | [🟢 AN TOÀN] |
| SP019  | Vaccine Mẫu Thử     | Dược phẩm | 300         | 250      | 50             | E-02-04 (T2)  | [COLD 4°C]   | [🟢 AN TOÀN] |
+-------------------------------------------------------------------------------------------------------------------------+
| Hiển thị 1 - 20 của 20 mặt hàng                                                     [< Trang trước] [1] [2] [Trang sau >] |
+-------------------------------------------------------------------------------------------------------------------------+
```

---

## 4. MÀN HÌNH 03: SƠ ĐỒ KHO & TỐI ƯU Ô KỆ (WAREHOUSE MAP & SLOTTING - `/map`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: SƠ ĐỒ BỐ TRÍ KHÔNG GIAN KHO & SLOTTING ADVISOR                        [Chi nhánh: Kho Hà Nội v] [📐 Chế độ 2D/3D] |
+-------------------------------------------------------------------------------------------------------------------------+
| [THỐNG KÊ KHO] Tổng số ô kệ: 144 | Đang chứa hàng: 118 (81.9%) | Ô trống: 22 | Ô đang bảo trì: 4                           |
| [CHÚ THÍCH NHIỆT ĐỘ] 🟩 Vùng Thường (Ambient)   🟦 Vùng Mát (Cool 15-25°C)   🟪 Vùng Lạnh (Cold 2-8°C)   ⬛ Bảo Trì      |
+-------------------------------------------------------------------------------------------------------------------------+
| [CỬA XUẤT HÀNG (DOCK 01 - OUTBOUND)] <=== Lối đi chính xe nâng ======================================================== |
|                                                                                                                         |
|  [ DÃY KỆ A - HÀNG NHÓM A (FAST MOVING) ]         [ DÃY KỆ B - HÀNG NHÓM B (MEDIUM) ]     [ DÃY KỆ C - HÀNG CHẬM (SLOW) ]|
|  +-------+-------+-------+-------+                 +-------+-------+-------+-------+       +-------+-------+-------+     |
|  | A1-01 | A1-02 | A1-03 | A1-04 | (Tầng 1)        | B1-01 | B1-02 | B1-03 | B1-04 |       | C1-01 | C1-02 | C1-03 |     |
|  | SP001 | SP002 | SP003 | [TRỐNG]|                | SP009 | SP010 | SP011 | [TRỐNG]|      | SP018 | SP020 | [BẢO TRÌ]|   |
|  | (92%) | (85%) | (74%) | (0%)  |                 | (60%) | (55%) | (40%) | (0%)  |       | (30%) | (20%) | (---) |     |
|  +-------+-------+-------+-------+                 +-------+-------+-------+-------+       +-------+-------+-------+     |
|  | A2-01 | A2-02 | A2-03 | A2-04 | (Tầng 2)        | B2-01 | B2-02 | B2-03 | B2-04 |       | C2-01 | C2-02 | C2-03 |     |
|  +-------+-------+-------+-------+                 +-------+-------+-------+-------+       +-------+-------+-------+     |
+-------------------------------------------------------------------------------------------------------------------------+
| [PANEL KHUYẾN NGHỊ SLOTTING TỪ MACHINE LEARNING - SLOTTING ADVISOR]                                                     |
| 💡 Khuyến nghị 1: Di chuyển SP001 (Laptop Dell - Nhóm AX) từ ô C2-01 xuống ô A1-01 (Giảm 65m di chuyển mỗi lượt nhặt)   |
|    [Thao tác: Xem chi tiết phân tích ABC]    [Chấp thuận di chuyển ô kệ]                                                |
| ⚠️ Cảnh báo nhiệt độ: Ô B1-04 đang chứa SP019 (Yêu cầu Cold 4°C) nhưng nằm ở Vùng Thường. Cần dời gấp sang Dãy Lạnh E.   |
+-------------------------------------------------------------------------------------------------------------------------+
```

---

## 5. MÀN HÌNH 04: NGHIỆP VỤ NHẬP KHO (INBOUND MANAGEMENT - `/import`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: QUẢN LÝ NHẬP KHO (INBOUND RECEIPTS)                                              [+ LẬP PHIẾU NHẬP MỚI]         |
+-------------------------------------------------------------------------------------------------------------------------+
| [🔍 Tìm mã phiếu, nhà cung cấp...]  [Trạng thái: Tất cả v]  [Từ ngày: DD/MM/YYYY]  [Đến ngày: DD/MM/YYYY]               |
+-------------------------------------------------------------------------------------------------------------------------+
| Mã Phiếu Nhập | Nhà Cung Cấp         | Tổng Sản Phẩm | Tổng Giá Trị (VNĐ) | Ngày Lập   | Người Lập  | Trạng Thái        | Thao Tác    |
|---------------+----------------------+---------------+--------------------+------------+------------+-------------------+-------------|
| NK_HN01_0045  | Cty Điện Tử FPT      | 150 sp (3 SKU)| 450,000,000        | 22/11/2026 | Nguyễn Văn | [🟡 CHỜ DUYỆT]    | [Duyệt] [Xóa]|
| NK_HN01_0044  | Cty Phụ Kiện Baseus  | 500 sp (1 SKU)| 75,000,000         | 21/11/2026 | Trần Bình  | [🟢 ĐÃ NHẬP KHO]  | [Chi tiết]  |
| NK_HN01_0043  | Dược Phẩm Trung Ương | 80 sp (2 SKU) | 120,000,000        | 20/11/2026 | Lê Cường   | [🟢 ĐÃ NHẬP KHO]  | [Chi tiết]  |
+-------------------------------------------------------------------------------------------------------------------------+

* MODAL POPUP: LẬP PHIẾU NHẬP HÀNG MỚI
+--------------------------------------------------------------------------------+
| LẬP PHIẾU NHẬP KHO TẠI: KHO HÀ NỘI (HN01)                                  [X] |
+--------------------------------------------------------------------------------+
| Nhà cung cấp: [Chọn nhà cung cấp v]       Ghi chú đơn hàng: [Nhập ghi chú...]  |
|                                                                                |
| DANH SÁCH MẶT HÀNG NHẬP:                                                       |
| Sản phẩm: [Chọn SKU SP001 v]   Số lượng: [100] cái   Đơn giá: [15,000,000] đ  |
| [+ Thêm mặt hàng]                                                              |
|                                                                                |
| 1. Laptop Dell XPS (SP001)    - SL: 100 cái  - Thành tiền: 1,500,000,000 đ    |
|                                                                                |
| TỔNG GIÁ TRỊ NHẬP DỰ KIẾN: 1,500,000,000 VNĐ                                   |
|                                                     [Hủy bỏ] [Xác Nhận Tạo Đơn]|
+--------------------------------------------------------------------------------+
```

---

## 6. MÀN HÌNH 05: NGHIỆP VỤ XUẤT KHO CHỐNG ÂM (OUTBOUND MANAGEMENT - `/export`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: QUẢN LÝ XUẤT KHO BÁN HÀNG & THƯƠNG MẠI                                           [+ TẠO YÊU CẦU XUẤT KHO]       |
+-------------------------------------------------------------------------------------------------------------------------+
| [🔍 Tìm mã phiếu xuất, khách hàng...]  [Trạng thái: Tất cả v]  [Chi nhánh: Kho Hà Nội v]                                |
+-------------------------------------------------------------------------------------------------------------------------+
| Mã Phiếu Xuất | Khách Hàng / Đối Tác | Sản Phẩm Xuất         | Số Lượng | Ngày Lập   | Trạng Thái     | Hành Động                |
|---------------+----------------------+-----------------------+----------+------------+----------------+--------------------------|
| XK_HN01_0098  | Hệ Thống Thế Giới Di | Laptop Dell XPS 15    | 20 cái   | 22/11/2026 | [🟡 CHỜ DUYỆT] | [Duyệt đơn] [Từ chối]    |
| XK_HN01_0097  | Chuỗi Cửa Hàng An Kh | Chuột Logitech MX     | 50 cái   | 22/11/2026 | [🔵 ĐÃ DUYỆT]  | [⚡ THỰC THI XUẤT KHO]    |
| XK_HN01_0096  | Khách Lẻ Nguyễn Văn  | Bàn Phím Cơ (SP003)   | 2 cái    | 21/11/2026 | [🟢 HOÀN TẤT]  | [In phiếu xuất]          |
+-------------------------------------------------------------------------------------------------------------------------+

* MODAL POPUP: TẠO YÊU CẦU XUẤT KHO (CÓ XÁC THỰC TỒN KHO TỨC THỜI)
+--------------------------------------------------------------------------------+
| TẠO YÊU CẦU XUẤT KHO TẠI CHI NHÁNH: KHO HÀ NỘI (HN01)                       [X] |
+--------------------------------------------------------------------------------+
| Khách hàng: [Khách hàng VIP Thế Giới Di Động v]                                |
| Chọn sản phẩm xuất: [SP001 - Laptop Dell XPS 15 v]                             |
|                                                                                |
| [THÔNG TIN TỒN KHO HIỆN TẠI]:                                                  |
| 📦 Tồn kho vật lý: 3,379 cái  |  🔒 Đang giữ chỗ (Saga): 10 cái                |
| ✅ TỒN KHẢ DỤNG CHO PHÉP XUẤT: 3,369 CÁI                                       |
|                                                                                |
| Số lượng cần xuất: [ 20        ] (cái)                                         |
| Đơn giá xuất:      [ 22,500,000] (VNĐ)                                         |
|                                                                                |
| ⚠️ CẢNH BÁO BẢO VỆ: Nếu nhập số lượng > 3,369 hệ thống sẽ lập tức khóa nút bấm  |
| và hiển thị thông báo "Số lượng xuất vượt quá tồn khả dụng trong kho!".       |
|                                                                                |
|                                                     [Hủy bỏ] [Tạo Phiếu Xuất]  |
+--------------------------------------------------------------------------------+
```

---

## 7. MÀN HÌNH 06: ĐIỀU CHUYỂN LIÊN KHO SAGA (TRANSFER SAGA - `/transfer`)

Màn hình cốt lõi nhất thể hiện tính năng phân tán với thanh tiến trình trực quan 5 bước:

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: ĐIỀU CHUYỂN HÀNG HÓA LIÊN CHI NHÁNH (DISTRIBUTED SAGA)                       [+ LẬP LỆNH ĐIỀU CHUYỂN MỚI]       |
+-------------------------------------------------------------------------------------------------------------------------+
| [TIẾN TRÌNH 5 BƯỚC SAGA]:                                                                                               |
|  (1. Lập lệnh) ──► (2. Phê duyệt) ──► (3. Xác nhận giữ hàng) ──► (4. Xuất kho & Outbox) ──► (5. Tiếp nhận kho đích)     |
|       [✓]               [✓]                   [✓]                          [✓]                     [🟡 ĐANG CHỜ]         |
+-------------------------------------------------------------------------------------------------------------------------+
| [DANH SÁCH LỆNH ĐIỀU CHUYỂN TOÀN MẠNG LƯỚI]                                                                             |
| Mã Phiếu       | Kho Xuất | Kho Nhập | Sản Phẩm / Số Lượng     | Trạng Thái Saga       | Hàng Trong Kho Ảo (VWH) | Thao Tác Tác Nghiệp     |
|----------------+----------+----------+-------------------------+-----------------------+-------------------------+-------------------------|
| DC_HN01_261118 | Hà Nội   | Đà Nẵng  | Ổ cứng SSD 1TB (x10)    | [🟡 IN_TRANSIT]       | 10 cái (Đang vận chuyển)| [Tiếp nhận hàng tại DN] |
| DC_HCM01_0042  | TP.HCM   | Hà Nội   | Chuột Logitech (x100)   | [🔵 SOURCE_ACCEPTED]  | 0 cái (Chưa xuất)       | [Bấm Xuất Hàng Kho HCM] |
| DC_DN01_0019   | Đà Nẵng  | TP.HCM   | Màn hình LG (x15)       | [🟢 COMPLETED]        | 0 cái (Đã nhận đủ)      | [Xem lịch sử Saga]      |
| DC_HN01_0005   | Hà Nội   | TP.HCM   | Bàn phím cơ (x50)       | [🔴 DISCREPANCY]      | 5 cái (Giao thiếu 5 sp) | [Xử lý bù trừ bồi hoàn] |
+-------------------------------------------------------------------------------------------------------------------------+

* MODAL POPUP: TIẾP NHẬN HÀNG ĐIỀU CHUYỂN (TẠI KHO NHẬP)
+--------------------------------------------------------------------------------+
| TIẾP NHẬN HÀNG ĐIỀU CHUYỂN TẠI KHO ĐÍCH                                     [X] |
+--------------------------------------------------------------------------------+
| Mã giao dịch Saga: a11f422f-7ac5-4aa6-9ada-65b9b6984581                        |
| Mã phiếu: DC_HN01_261118  |  Từ: Kho Hà Nội  -->  Đến: Kho Đà Nẵng             |
| Sản phẩm: Ổ cứng SSD 1TB (SP015)                                               |
| Số lượng xuất từ kho nguồn: 10 cái                                             |
|                                                                                |
| SỐ LƯỢNG THỰC TẾ NHẬP VÀO KHO: [ 10      ] (cái)                               |
| Vị trí xếp vào ô kệ:           [ Ô B-01-02 (Tầng 1) v ]                        |
|                                                                                |
| ℹ️ Lưu ý: Nếu số lượng thực nhận < 10, hệ thống sẽ tự động kích hoạt luồng bồi  |
| hoàn và ghi nhận biên bản chênh lệch hàng hóa (Discrepancy Resolution).        |
|                                                                                |
|                                            [Đóng] [XÁC NHẬN NHẬP KHO & SAGA]  |
+--------------------------------------------------------------------------------+
```

---

## 8. MÀN HÌNH 07: BÁO CÁO & KIỂM TOÁN VẾT SỰ KIỆN (AUDIT LOGS - `/audit`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: BÁO CÁO VẬN HÀNH & NHẬT KÝ KIỂM TOÁN VẾT SỰ KIỆN (MONGODB AUDIT STORE)             [📥 Xuất báo cáo kiểm toán]  |
+-------------------------------------------------------------------------------------------------------------------------+
| [KHO BẢNG KIỂM TOÁN] Tổng biến cố: 12,481 events | Đã đồng bộ qua Kafka: 100% | Lỗi Idempotency chặn lại: 24             |
+-------------------------------------------------------------------------------------------------------------------------+
| [Lọc theo Topic: Tất cả v]  [Lọc theo Chi nhánh: Tất cả v]  [Loại sự kiện: WAREHOUSE / INVENTORY / TRANSFER v]         |
+-------------------------------------------------------------------------------------------------------------------------+
| Event ID  | Nguồn Phát Sinh | Loại Biến Cố        | Chi Tiết Biến Động                       | Thời Gian Ghi Vết | Trạng Thái  |
|-----------+-----------------+---------------------+------------------------------------------+-------------------+-------------|
| EVT_09841 | postgresql_hn   | INVENTORY_UPDATED   | SP001: Tồn trước 3,369 -> Sau 3,389 (NK) | 22/11/2026 14:22  | [🟢 VERIFIED] |
| TRF_00192 | outbox_relay_dn | TRANSFER_SHIPPED    | DC0012: Đã trừ 10 SP015 đưa vào VWH      | 22/11/2026 13:10  | [🟢 VERIFIED] |
| SYS_00045 | kafka_consumer  | IDEMPOTENT_BLOCKED  | Duplicate eventId EVT001 caught safe     | 22/11/2026 11:05  | [🔵 DEDUPED]  |
+-------------------------------------------------------------------------------------------------------------------------+
```

---

## 9. MÀN HÌNH 08: DỰ BÁO NHU CẦU & DATA MINING (DEMAND FORECAST & DSS - `/reports`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: KHAI PHÁ DỮ LIỆU & HỆ HỖ TRỢ RA QUYẾT ĐỊNH (LAKEHOUSE DSS)                       [⚡ Chạy Huấn Luyện Lại MLOps] |
+-------------------------------------------------------------------------------------------------------------------------+
| [TAB 1: DỰ BÁO NHU CẦU XUẤT]   |   [TAB 2: MA TRẬN 9 Ô ABC-XYZ]   |   [TAB 3: LUẬT KẾT HỢP GIỎ HÀNG (APRIORI)]          |
+-------------------------------------------------------------------------------------------------------------------------+
| Đang xem dự báo: [Mặt hàng: SP001 - Laptop Dell XPS v]  [Chi nhánh: Kho Hà Nội (HN01) v]  [Mô hình: Linear Ridge v]     |
| Sai số mô hình trên tập kiểm thử: MAE = 14.02 sp/ngày | Cải thiện +5.35% so với quy tắc trượt truyền thống              |
|                                                                                                                         |
| BIỂU ĐỒ CHUỖI THỜI GIAN: THỰC TẾ VS DỰ BÁO TRONG 30 NGÀY TỚI:                                                            |
| Sản lượng                                                                                                               |
|    |           _.._       ..---..       (Đường nét liền: Dữ liệu thực tế quan sát được)                                 |
|    |     _.-'"`    `"'-.-"       `"-..  (Đường nét đứt:  Dự báo mô hình Machine Learning)                               |
|    |___.'_____________________________`...                                                                              |
|       01/12       08/12       15/12       22/12                                                                         |
|                                                                                                                         |
| [KHUYẾN NGHỊ NHẬP HÀNG TỰ ĐỘNG]: Dự báo tổng lượng xuất 7 ngày tới là 125 cái. Tồn an toàn hiện có 110 cái.             |
| 💡 Đề xuất: Lập kế hoạch nhập thêm 50 sản phẩm trước ngày 15/12 để chống đứt hàng.                                      |
+-------------------------------------------------------------------------------------------------------------------------+
| [BẢNG LUẬT KẾT HỢP GIỎ HÀNG - APRIORI RULES]:                                                                           |
| Sản Phẩm Tiền Đề (Antecedent)     | Sản Phẩm Đi Kèm (Consequent)    | Độ Hỗ Trợ (Support) | Độ Tin Cậy (Confidence) | Lift |
|-----------------------------------+---------------------------------+---------------------+-------------------------+------|
| SP001 (Laptop Dell XPS)           | SP002 (Chuột Không Dây Logitech)| 12.5%               | 78.4%                   | 2.45 |
| SP003 (Bàn Phím Cơ Gaming)        | SP004 (Tai Nghe Chống Ồn)       | 8.2%                | 64.1%                   | 1.92 |
+-------------------------------------------------------------------------------------------------------------------------+
```

---

## 10. MÀN HÌNH 09: GIÁM SÁT CỤM PHÂN TÁN (SYSTEM MONITORING - `/monitoring`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: GIÁM SÁT HẠ TẦNG VÀ HIỆU NĂNG CỤM PHÂN TÁN (DISTRIBUTED HEALTH)                     [🔄 Thăm dò ngay (Ping)]    |
+-------------------------------------------------------------------------------------------------------------------------+
| [NODE HÀ NỘI :5433]       | [NODE ĐÀ NẴNG :5434]      | [NODE TP.HCM :5435]       | [CENTRAL DATA CENTER :5436]         |
| 🟢 Trực Tuyến (Online)    | 🟢 Trực Tuyến (Online)    | 🟢 Trực Tuyến (Online)    | 🟢 Trực Tuyến (Master Active)       |
| Độ trễ: 1.2 ms            | Độ trễ: 1.4 ms            | Độ trễ: 1.8 ms            | PostgreSQL: 0.9 ms | MongoDB: 1.1 ms|
| Outbox tồn đọng: 0 msg    | Outbox tồn đọng: 0 msg    | Outbox tồn đọng: 0 msg    | Đang quản lý 15 Saga transactions   |
+---------------------------+---------------------------+---------------------------+-------------------------------------+
| [KAFKA BROKER CLUSTER]                                | [TIẾN TRÌNH OUTBOX WORKERS]                             |
| * Trạng thái: UP (KRaft Mode - Single Node)           | * Worker HN: RUNNING (Heartbeat: 2 giây trước)          |
| * Topic 'warehouse.transfer.events': Active           | * Worker DN: RUNNING (Heartbeat: 2 giây trước)          |
| * Tốc độ thông điệp: 45 msg/sec                       | * Worker HCM: RUNNING (Heartbeat: 2 giây trước)         |
+-------------------------------------------------------+---------------------------------------------------------+
| [HÀNG ĐỢI SỰ KIỆN OUTBOX ĐANG CHỜ XỬ LÝ (OUTBOX BACKLOG TABLE)]                                                         |
| Node   | Event ID   | Event Type        | Lần Thử Lại (Retry) | Thời Gian Thử Lại Kế Tiếp | Trạng Thái    | Hành Động    |
|--------+------------+-------------------+---------------------+---------------------------+---------------+--------------|
| (Tất cả hàng đợi đang trống - Không có thông điệp tắc nghẽn hoặc bị cô lập trong vùng cách ly)                          |
+-------------------------------------------------------------------------------------------------------------------------+
```

---

## 11. MÀN HÌNH 10: SAO LƯU & PHỤC HỒI DỮ LIỆU (BACKUP & DISASTER RECOVERY - `/backup`)

```
+-------------------------------------------------------------------------------------------------------------------------+
| TIÊU ĐỀ: QUẢN TRỊ SAO LƯU VÀ PHỤC HỒI THẢM HỌA (DISASTER RECOVERY)                        [📦 SAO LƯU TOÀN HỆ THỐNG]    |
| Lịch sao lưu tự động: 02:00 hàng ngày (Asia/Ho_Chi_Minh) | Khóa an toàn: [backup.lock: SẴN SÀNG]                        |
+-------------------------------------------------------------------------------------------------------------------------+
| [DANH SÁCH BẢN SAO LƯU KHẢ DỤNG TRONG HỆ THỐNG]                                                                         |
| Tên Tệp Sao Lưu                   | Cơ Sở Dữ Liệu | Dung Lượng | Mã Băm Kiểm Tra SHA-256 (Checksum)  | Ngày Tạo   | Hành Động |
|-----------------------------------+---------------+------------+-------------------------------------+------------+-----------|
| warehouse_central_20261122_020000 | Central DB    | 245.2 KB   | 7f8a9b2c3d4e5f6a1b2c3d4e... (Khớp) | 22/11 02:00| [Phục Hồi]|
| warehouse_hn_20261122_020000      | Node Hà Nội   | 168.4 KB   | 1a2b3c4d5e6f7a8b9c0d1e2f... (Khớp) | 22/11 02:00| [Phục Hồi]|
| warehouse_dn_20261122_020000      | Node Đà Nẵng  | 162.1 KB   | 9c8b7a6f5e4d3c2b1a0f9e8d... (Khớp) | 22/11 02:00| [Phục Hồi]|
| warehouse_hcm_20261122_020000     | Node TP.HCM   | 160.8 KB   | 4e5f6a7b8c9d0e1f2a3b4c5d... (Khớp) | 22/11 02:00| [Phục Hồi]|
| mongodb_events_20261122_020000    | MongoDB Store | 48.2 KB    | 3b2a1f0e9d8c7b6a5f4e3d2c... (Khớp) | 22/11 02:00| [Phục Hồi]|
+-------------------------------------------------------------------------------------------------------------------------+

* MODAL POPUP: XÁC NHẬN PHỤC HỒI CƠ SỞ DỮ LIỆU (CẢNH BÁO BẢO MẬT)
+--------------------------------------------------------------------------------+
| CẢNH BÁO PHỤC HỒI DỮ LIỆU - DISASTER RESTORE                                [X] |
+--------------------------------------------------------------------------------+
| ⚠️ CẢNH BÁO NGUY HIỂM: Thao tác này sẽ ghi đè toàn bộ dữ liệu hiện tại của     |
| cơ sở dữ liệu [warehouse_hn] bằng bản sao lưu ngày 22/11/2026 02:00:00!        |
|                                                                                |
| Kết quả kiểm định tính toàn vẹn TOC: [HỢP LỆ - 21 BẢNG & STORED PROCEDURES]    |
| Mã băm Checksum SHA-256:             [ĐÃ XÁC THỰC TRÙNG KHỚP 100%]             |
|                                                                                |
| Vui lòng gõ chữ "RESTORE" vào ô bên dưới để xác nhận:                          |
| [ RESTORE                        ]                                             |
|                                                                                |
|                                                    [Hủy Bỏ] [TIẾN HÀNH PHỤC HỒI]|
+--------------------------------------------------------------------------------+
```
