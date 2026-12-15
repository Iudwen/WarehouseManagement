import { Router } from 'express';
import {
  handleGetDataMiningSummary,
  handleGetForecastResults,
  handleGetTimeSeries,
  handleGetAbcXyzAnalysis,
  handleGetMarketBasketRules,
  handleGetTransferRecommendations,
  handleRecalculateDss,
  handleGetDataLakeInfo,
} from '../controllers/dataMiningController';
import { auth } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';

const router = Router();

// Toàn bộ API Data Mining yêu cầu xác thực JWT và ngữ cảnh kho
router.use(auth);
router.use(roleGuard('ADMIN', 'DIEU_PHOI', 'DATA_ANALYST'));

// 0. Thông tin kiến trúc Data Lakehouse (Bronze, Silver Quality Reports, Gold Delta Table)
router.get('/data-lake', handleGetDataLakeInfo);

// 1. Chỉ số tổng hợp hiệu năng mô hình (Baseline, Ridge, Random Forest, LightGBM) & phân khúc
router.get('/summary', handleGetDataMiningSummary);

// 2. Danh sách dự báo chi tiết có lọc và phân trang
router.get('/forecast-results', handleGetForecastResults);

// 3. Chuỗi thời gian tổng hợp để vẽ biểu đồ Line/Bar
router.get('/time-series', handleGetTimeSeries);

// 4. Phân tích phân loại ABC-XYZ & gợi ý bố trí kho hỗ trợ quyết định
router.get('/abc-xyz', handleGetAbcXyzAnalysis);

// 5. Khai phá luật kết hợp Apriori (Market Basket) & gợi ý gom cụm picking
router.get('/market-basket', handleGetMarketBasketRules);

// 6. Đề xuất điều chuyển hàng liên kho hỗ trợ quyết định (DSS)
router.get('/transfer-recommendations', handleGetTransferRecommendations);
router.post('/recalculate-dss', handleRecalculateDss);

export default router;
