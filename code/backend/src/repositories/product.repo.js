/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Tầng Repository (Data Access Layer) chuyên trách viết và thực thi các câu
 *   truy vấn SQL trên PostgreSQL cho bài toán tìm kiếm và lọc sản phẩm.
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. searchByKeyword(params):
 *    - Truy vấn kết hợp Full-text Search (tsvector + websearch_to_tsquery / plainto_tsquery
 *      với unaccent) và tìm kiếm mờ theo trigram (pg_trgm: similarity / word_similarity)
 *      để xử lý gõ không dấu hoặc sai chính tả tiếng Việt.
 *    - Tính điểm từ khóa (fts_score, trgm_score) và sắp xếp giảm dần.
 * 2. searchBySemantic(params):
 *    - Truy vấn tương đồng ngữ nghĩa bằng toán tử khoảng cách cosine (<=>) của pgvector
 *      trên cột embedding (tận dụng HNSW index).
 *    - Chuyển đổi khoảng cách thành điểm tương đồng (vector_score = 1 - distance).
 * 3. searchHybridRRF(params):
 *    - Truy vấn sử dụng CTE kết hợp hai nhánh ứng viên (top-K Keyword + top-K Semantic),
 *      sau đó hợp nhất xếp hạng bằng công thức Reciprocal Rank Fusion (RRF):
 *      rrf_score = w_kw / (k + rank_kw) + w_vec / (k + rank_vec).
 *    - Trả về đầy đủ các cột điểm thành phần (keyword_rank, semantic_rank, fts_score,
 *      trgm_score, vector_score, rrf_score) để phục vụ so sánh và gỡ lỗi.
 * 4. Áp dụng các điều kiện lọc dùng chung (category, brand, minPrice, maxPrice)
 *    an toàn bằng truy vấn tham số hóa ($1, $2, ...) tránh SQL Injection.
 * 5. getFilters():
 *    - Truy vấn danh sách category, brand (distinct) và min/max price hiện có trong DB.
 * 6. getSynonyms():
 *    - Đọc dữ liệu từ bảng synonyms phục vụ mở rộng từ khóa ở tầng Service.
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Tham số truy vấn đã chuẩn hóa (normalizedQuery, expandedTerms, queryVector,
 *   filters, limit, offset, rrfConfig).
 * - Output: Mảng bản ghi sản phẩm kèm điểm xếp hạng và tổng số kết quả (hoặc dữ liệu bộ lọc).
 * ============================================================================
 */
