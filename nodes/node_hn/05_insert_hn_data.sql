-- =========================================================
-- NODE HN
-- DỮ LIỆU MASTER TỐI THIỂU CHO DATABASE MỚI
-- =========================================================

BEGIN;

INSERT INTO kho (ma_kho, ten_kho, dia_chi, thanh_pho, trang_thai)
VALUES ('HN01', 'Kho Ha Noi', 'Ha Noi', 'Ha Noi', 'ACTIVE')
ON CONFLICT (ma_kho) DO NOTHING;

INSERT INTO nhom_san_pham (ma_nhom, ten_nhom) VALUES
  ('N01', 'Dien tu'),
  ('N02', 'Gia dung'),
  ('N03', 'Van phong pham')
ON CONFLICT (ma_nhom) DO NOTHING;

INSERT INTO san_pham
  (ma_sp, ten_sp, ma_nhom, don_vi, gia_nhap, gia_ban, ton_toi_thieu, ton_an_toan, trang_thai)
VALUES
  ('SP001', 'Laptop Dell', 'N01', 'Cai', 300000, 375000, 55, 110, 'ACTIVE'),
  ('SP002', 'Laptop HP', 'N01', 'Cai', 500000, 625000, 33, 132, 'ACTIVE'),
  ('SP003', 'Laptop Lenovo', 'N01', 'Cai', 1000000, 1250000, 31, 124, 'ACTIVE'),
  ('SP004', 'Chuot Logitech', 'N01', 'Cai', 3000000, 3750000, 31, 62, 'ACTIVE'),
  ('SP005', 'Chuot Microsoft', 'N01', 'Cai', 5000000, 6250000, 23, 92, 'ACTIVE'),
  ('SP006', 'Ban phim Logitech', 'N01', 'Cai', 8000000, 10000000, 89, 267, 'ACTIVE'),
  ('SP007', 'Ban phim Dell', 'N01', 'Cai', 15000000, 18750000, 55, 110, 'ACTIVE'),
  ('SP008', 'Man hinh Samsung', 'N01', 'Cai', 300000, 375000, 74, 222, 'ACTIVE'),
  ('SP009', 'Man hinh LG', 'N01', 'Cai', 500000, 625000, 63, 126, 'ACTIVE'),
  ('SP010', 'Tai nghe Sony', 'N01', 'Cai', 1000000, 1250000, 65, 195, 'ACTIVE'),
  ('SP011', 'Tai nghe JBL', 'N01', 'Cai', 3000000, 3750000, 25, 100, 'ACTIVE'),
  ('SP012', 'USB 32GB', 'N01', 'Cai', 5000000, 6250000, 68, 136, 'ACTIVE'),
  ('SP013', 'USB 64GB', 'N01', 'Cai', 8000000, 10000000, 100, 400, 'ACTIVE'),
  ('SP014', 'O cung SSD 500GB', 'N01', 'Cai', 15000000, 18750000, 44, 176, 'ACTIVE'),
  ('SP015', 'O cung SSD 1TB', 'N01', 'Cai', 300000, 375000, 49, 147, 'ACTIVE'),
  ('SP016', 'May in Canon', 'N02', 'Cai', 500000, 625000, 32, 96, 'ACTIVE'),
  ('SP017', 'May in HP', 'N02', 'Cai', 1000000, 1250000, 66, 132, 'ACTIVE'),
  ('SP018', 'Webcam Logitech', 'N02', 'Cai', 3000000, 3750000, 54, 216, 'ACTIVE'),
  ('SP019', 'Loa Bluetooth', 'N03', 'Cai', 5000000, 6250000, 41, 164, 'ACTIVE'),
  ('SP020', 'Router Wifi', 'N03', 'Cai', 8000000, 10000000, 68, 204, 'ACTIVE')
ON CONFLICT (ma_sp) DO NOTHING;

INSERT INTO nha_cung_cap (ma_ncc, ten_ncc, so_dien_thoai, email, dia_chi) VALUES
  ('NCC001', 'Cong ty ABC', '0900000001', 'ncc001@example.com', 'Viet Nam'),
  ('NCC002', 'Cong ty XYZ', '0900000002', 'ncc002@example.com', 'Viet Nam'),
  ('NCC003', 'Cong ty Tech Viet', '0900000003', 'ncc003@example.com', 'Viet Nam'),
  ('NCC004', 'Cong ty Dong Nam', '0900000004', 'ncc004@example.com', 'Viet Nam'),
  ('NCC005', 'Cong ty Thiet bi Viet', '0900000005', 'ncc005@example.com', 'Viet Nam')
ON CONFLICT (ma_ncc) DO NOTHING;

INSERT INTO khach_hang (ma_kh, ten_kh, so_dien_thoai, email, dia_chi)
SELECT 'KH' || LPAD(i::TEXT, 4, '0'),
       'Khach hang ' || i,
       '09' || LPAD(i::TEXT, 8, '0'),
       'kh' || i || '@example.com',
       'Ha Noi'
FROM generate_series(1, 100) AS s(i)
ON CONFLICT (ma_kh) DO NOTHING;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM kho WHERE ma_kho = 'HN01') THEN
        RAISE EXCEPTION 'HN01 warehouse seed is missing';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM (VALUES
            ('SP001', 'N01'), ('SP002', 'N01'), ('SP003', 'N01'), ('SP004', 'N01'), ('SP005', 'N01'),
            ('SP006', 'N01'), ('SP007', 'N01'), ('SP008', 'N01'), ('SP009', 'N01'), ('SP010', 'N01'),
            ('SP011', 'N01'), ('SP012', 'N01'), ('SP013', 'N01'), ('SP014', 'N01'), ('SP015', 'N01'),
            ('SP016', 'N02'), ('SP017', 'N02'), ('SP018', 'N02'), ('SP019', 'N03'), ('SP020', 'N03')
        ) AS expected(ma_sp, ma_nhom)
        LEFT JOIN san_pham actual ON actual.ma_sp = expected.ma_sp
        WHERE actual.ma_sp IS NULL OR actual.ma_nhom IS DISTINCT FROM expected.ma_nhom
    ) THEN
        RAISE EXCEPTION 'HN product master data is incomplete or conflicts with the expected product groups';
    END IF;
END;
$$;

COMMIT;