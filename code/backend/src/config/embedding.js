/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Đóng gói cấu hình và giao tiếp với mô hình/API Embedding dùng để chuyển đổi
 *   câu truy vấn văn bản tiếng Việt của người dùng thành vector số thực (float[]).
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Đọc cấu hình provider, model name, endpoint URL, API key, số chiều vector
 *    (dimension) và timeout từ biến môi trường (.env).
 * 2. Đảm bảo mô hình embedding dùng khi truy vấn (query time) đồng bộ hoàn toàn
 *    với mô hình đã dùng ở db-seeder khi nạp dữ liệu (index time).
 * 3. Cung cấp hàm chuẩn hóa:
 *    - generateEmbedding(text): nhận chuỗi truy vấn tiếng Việt, gọi model/API embedding
 *      và trả về mảng số thực có đúng số chiều quy định (có thể kèm chuẩn hóa L2 nếu cần).
 *    - formatVectorForPg(vector): chuyển mảng số thành định dạng chuỗi vector cho pgvector.
 * 4. Xử lý lỗi mạng, timeout, hoặc caching nhẹ (in-memory LRU) cho các truy vấn lặp lại.
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Chuỗi văn bản truy vấn (string) đã qua làm sạch cơ bản.
 * - Output: Mảng vector số thực (number[]) kèm metadata như thời gian tạo embedding (ms).
 * ============================================================================
 */
