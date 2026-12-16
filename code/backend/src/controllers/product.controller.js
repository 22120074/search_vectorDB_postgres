/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Tầng Controller tiếp nhận HTTP Request từ routes, kiểm tra/chuẩn hóa tham số
 *   đầu vào (validation), gọi tầng Service xử lý và định dạng JSON Response trả về.
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Handler searchProducts(req, res, next):
 *    - Trích xuất và validate query params:
 *      + q: chuỗi từ khóa tìm kiếm.
 *      + mode: chế độ tìm kiếm ('hybrid' | 'keyword' | 'semantic'), mặc định 'hybrid'.
 *      + category, brand: bộ lọc chuỗi tùy chọn.
 *      + minPrice, maxPrice: bộ lọc số hợp lệ (kiểm tra kiểu số, không âm, min <= max).
 *      + page, limit: tham số phân trang kèm giới hạn tối đa để bảo vệ DB.
 *      + rrfK, keywordWeight, semanticWeight (tùy chọn): tham số tinh chỉnh RRF khi thử nghiệm.
 *    - Gọi search.service.js để thực hiện tìm kiếm.
 *    - Trả về JSON nhất quán gồm: data (danh sách sản phẩm kèm điểm số từng thành phần),
 *      pagination, và debug/meta (từ khóa đã mở rộng, thời gian embedding, thời gian SQL, chế độ).
 * 2. Handler getFilters(req, res, next):
 *    - Gọi service/repository lấy danh sách danh mục, thương hiệu và dải giá.
 *    - Trả về JSON cho Frontend dựng bộ lọc.
 * 3. Chuyển tiếp lỗi ngoại lệ sang error-handling middleware thông qua next(err).
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Express req (query params), res, next.
 * - Output: HTTP JSON Response (status 200 cho thành công, 400 cho lỗi tham số, 500 cho lỗi hệ thống).
 * ============================================================================
 */
