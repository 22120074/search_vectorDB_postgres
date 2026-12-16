/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Script độc lập chịu trách nhiệm đọc dữ liệu sản phẩm & từ đồng nghĩa mẫu,
 *   sinh vector embedding cho từng sản phẩm và nạp toàn bộ vào PostgreSQL.
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Đọc dữ liệu đầu vào từ data/products.json (hoặc nguồn CSV trong ../dataset/)
 *    và data/synonyms.json.
 * 2. Tiền xử lý văn bản tiếng Việt:
 *    - Làm sạch khoảng trắng, ký tự thừa.
 *    - Chuẩn bị chuỗi ngữ nghĩa tổng hợp (ví dụ: ghép name + category + brand + description)
 *      để đưa vào mô hình embedding.
 *    - Tạo phiên bản văn bản không dấu để hỗ trợ tìm kiếm không dấu / trigram.
 * 3. Gọi mô hình/API embedding (local như Ollama/Transformers.js hoặc API bên ngoài)
 *    theo từng batch (batching + retry/rate-limit) để tạo vector embedding cho sản phẩm.
 * 4. Thực hiện nạp dữ liệu vào PostgreSQL (batch INSERT / UPSERT trong transaction)
 *    cho bảng products (kèm vector và cập nhật tsvector) và bảng synonyms.
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: data/products.json, data/synonyms.json, biến môi trường DB & Embedding API/Model.
 * - Output: Dữ liệu sản phẩm kèm vector embedding và bảng từ đồng nghĩa được nạp
 *   đầy đủ vào PostgreSQL; ghi log tiến độ, số bản ghi thành công/bỏ qua và thời gian chạy.
 * ============================================================================
 */
