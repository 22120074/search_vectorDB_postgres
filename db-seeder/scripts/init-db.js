/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Script độc lập dùng để khởi tạo cấu trúc cơ sở dữ liệu PostgreSQL phục vụ
 *   bài toán Hybrid Search (Full-text Search + Trigram Fuzzy + Semantic Vector Search).
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Kết nối tới PostgreSQL dựa trên thông số môi trường từ tệp .env.
 * 2. Kích hoạt các extension bắt buộc:
 *    - vector (pgvector): lưu trữ và tìm kiếm tương đồng vector embedding.
 *    - unaccent: loại bỏ dấu tiếng Việt phục vụ tìm kiếm không dấu.
 *    - pg_trgm: hỗ trợ tìm kiếm gần đúng (fuzzy/typo matching) theo trigram.
 * 3. Định nghĩa text search configuration tùy chỉnh (kết hợp unaccent cho tiếng Việt)
 *    hoặc cột generated/cột phụ lưu văn bản không dấu & tsvector.
 * 4. Tạo các bảng dữ liệu:
 *    - Bảng products (chứa thông tin sản phẩm, cột tsvector cho FTS, cột vector(N) cho embedding).
 *    - Bảng synonyms (lưu từ điển đồng nghĩa/viết tắt).
 * 5. Khởi tạo các chỉ mục (Index) tối ưu hiệu năng truy vấn:
 *    - GIN index cho cột tsvector (Full-text Search).
 *    - GIN/GiST index với gin_trgm_ops cho tên sản phẩm không dấu (Fuzzy/Autocomplete).
 *    - HNSW index (cosine distance) cho cột vector embedding (Semantic Search).
 *    - B-Tree index cho các cột lọc phổ biến (category, brand, price, rating_average).
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Biến môi trường cấu hình kết nối DB và số chiều vector (EMBEDDING_DIM).
 * - Output: Schema, extension, bảng và các index được tạo idempotent trong PostgreSQL;
 *   in log trạng thái thành công/lỗi và đóng kết nối sạch sẽ.
 * ============================================================================
 */
