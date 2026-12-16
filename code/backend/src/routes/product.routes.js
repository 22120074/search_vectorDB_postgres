/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Định nghĩa toàn bộ các tuyến đường (API endpoints) liên quan đến tìm kiếm
 *   sản phẩm và lấy dữ liệu bộ lọc (facets) trong Express Router.
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Khởi tạo Express Router.
 * 2. Ánh xạ các HTTP endpoint tới các handler tương ứng trong product.controller.js:
 *    - GET /api/products/search:
 *      Tìm kiếm sản phẩm hỗ trợ nhiều chế độ: keyword (Full-text + Trigram),
 *      semantic (Vector Search), hybrid (kết hợp RRF - Reciprocal Rank Fusion),
 *      kèm lọc theo category, brand, khoảng giá (minPrice, maxPrice), phân trang (page, limit)
 *      và tùy chọn bật/tắt debug điểm số.
 *    - GET /api/products/filters:
 *      Trả về danh sách giá trị bộ lọc khả dụng (categories, brands, khoảng giá min/max)
 *      để Frontend hiển thị giao diện lọc.
 *    - GET /api/products/suggest (tùy chọn mở rộng):
 *      Gợi ý từ khóa nhanh (autocomplete) dựa trên pg_trgm.
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: HTTP Request (query params) gửi tới nhóm đường dẫn /api/products.
 * - Output: Express Router được gắn (mount) vào app.js.
 * ============================================================================
 */
