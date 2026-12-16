/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Xử lý toàn bộ tương tác phía trình duyệt (Vanilla JavaScript thuần), gọi
 *   REST API của Backend và hiển thị kết quả tìm kiếm kèm chỉ số debug/xếp hạng.
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Khai báo cấu hình địa chỉ API Backend (API_BASE_URL) và quản lý state đơn giản
 *    (từ khóa hiện tại, chế độ tìm kiếm, bộ lọc đang chọn, trang hiện tại).
 * 2. Hàm loadFilters():
 *    - Gọi GET /api/products/filters khi trang vừa tải xong để đổ dữ liệu vào
 *      dropdown danh mục và thương hiệu.
 * 3. Hàm executeSearch():
 *    - Gom tham số từ giao diện (q, mode, category, brand, minPrice, maxPrice, page, limit).
 *    - Gọi GET /api/products/search bằng Fetch API (có xử lý trạng thái loading và lỗi mạng).
 * 4. Các hàm render giao diện:
 *    - renderDebugInfo(meta): hiển thị truy vấn sau mở rộng, thời gian embedding, thời gian SQL.
 *    - renderResults(items): vẽ bảng/danh sách sản phẩm cùng chi tiết điểm xếp hạng
 *      (fts_score, trgm_score, vector_score, rrf_score, thứ hạng từng nhánh).
 *    - renderPagination(pagination): điều khiển chuyển trang.
 * 5. Gắn sự kiện cho form tìm kiếm, đổi chế độ tìm kiếm, đổi bộ lọc và các nút
 *    test nhanh (Quick Test Presets).
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Sự kiện DOM từ người dùng và JSON Response từ Backend API.
 * - Output: Cập nhật DOM hiển thị danh sách sản phẩm, điểm số và thông tin debug.
 * ============================================================================
 */
