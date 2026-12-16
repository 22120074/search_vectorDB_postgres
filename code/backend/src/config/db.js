/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Quản lý cấu hình và vòng đời kết nối PostgreSQL (Connection Pool) dùng chung
 *   cho toàn bộ ứng dụng Backend.
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Đọc thông số kết nối từ biến môi trường (.env): host, port, database, user,
 *    password, giới hạn số kết nối tối đa (max pool size), idle timeout, connection timeout.
 * 2. Khởi tạo đối tượng pg.Pool (và đăng ký kiểu dữ liệu pgvector nếu cần).
 * 3. Lắng nghe sự kiện lỗi bất ngờ trên idle client để tránh sập tiến trình Node.js.
 * 4. Cung cấp các hàm tiện ích xuất ra ngoài (export):
 *    - query(text, params): thực thi câu truy vấn tham số hóa kèm đo thời gian chạy (debug).
 *    - checkHealth(): kiểm tra kết nối DB sống và các extension (vector, unaccent, pg_trgm) sẵn sàng.
 *    - closePool(): đóng pool an toàn khi tắt server (graceful shutdown).
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Biến môi trường cấu hình PostgreSQL; câu lệnh SQL và mảng tham số khi truy vấn.
 * - Output: Pool instance và hàm query trả về kết quả truy vấn (rows, rowCount, durationMs).
 * ============================================================================
 */
