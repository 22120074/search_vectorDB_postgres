/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Tầng Service đóng vai trò điều phối nghiệp vụ (orchestration) cho toàn bộ
 *   luồng tìm kiếm Hybrid Search, tách biệt logic xử lý khỏi HTTP (Controller)
 *   và chi tiết SQL (Repository).
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Tiền xử lý truy vấn (Query Preprocessing):
 *    - Gọi utils/text.util.js để chuẩn hóa chuỗi tiếng Việt, loại bỏ ký tự đặc biệt,
 *      tạo chuỗi không dấu phục vụ Full-text Search / Trigram.
 * 2. Mở rộng từ khóa (Query Expansion):
 *    - Tra cứu bảng synonyms (hoặc cache bộ nhớ) để mở rộng từ viết tắt / từ đồng nghĩa
 *      tiếng Việt (ví dụ: "đt ss" -> "điện thoại samsung", "lap" -> "laptop").
 * 3. Điều phối theo chế độ tìm kiếm (mode):
 *    - 'keyword': chỉ gọi truy vấn Full-text Search + Fuzzy Trigram ở product.repo.js.
 *    - 'semantic': gọi config/embedding.js tạo vector từ câu truy vấn rồi gọi truy vấn Vector Search.
 *    - 'hybrid': tạo vector truy vấn, gọi truy vấn Hybrid Search kết hợp RRF (Reciprocal Rank Fusion)
 *      giữa kết quả Keyword và Semantic; có chiến lược fallback về Keyword nếu dịch vụ Embedding lỗi/timeout.
 * 4. Đo đạc và tổng hợp chỉ số debug (observability):
 *    - Ghi nhận thời gian từng bước (preprocessMs, embeddingMs, dbQueryMs, totalMs),
 *      câu truy vấn gốc vs câu truy vấn sau mở rộng, điểm số thành phần (fts_score,
 *      trgm_score, vector_score, rrf_score) để hiển thị trên Frontend thử nghiệm.
 * 5. Điều phối hàm lấy danh sách bộ lọc (getAvailableFilters).
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Object tham số đã validate từ Controller (q, mode, filters, pagination, tuningOptions).
 * - Output: Object kết quả gồm items (sản phẩm + điểm xếp hạng), total/pagination và debugInfo.
 * ============================================================================
 */
