/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Entry point của ứng dụng Backend (Node.js + Express), chịu trách nhiệm khởi
 *   tạo HTTP server, đăng ký middleware, gắn routes và xử lý vòng đời ứng dụng.
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. Nạp biến môi trường từ .env (dotenv).
 * 2. Khởi tạo ứng dụng Express và đăng ký các middleware cốt lõi:
 *    - CORS (cho phép Frontend thuần ở origin/port khác gọi API).
 *    - express.json() để parse JSON body.
 *    - Logging request cơ bản (method, URL, status, response time).
 * 3. Khai báo endpoint kiểm tra sức khỏe hệ thống (GET /health) kiểm tra kết nối PostgreSQL.
 * 4. Gắn (mount) product.routes.js vào tiền tố /api/products.
 * 5. Đăng ký middleware xử lý 404 (Not Found) và Global Error Handler trả JSON lỗi nhất quán.
 * 6. Lắng nghe cổng PORT cấu hình trong .env và xử lý tín hiệu tắt server (SIGINT/SIGTERM)
 *    để đóng PostgreSQL pool an toàn.
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Biến môi trường (PORT, CORS_ORIGIN, ...), các module routes và config/db.js.
 * - Output: Express HTTP server chạy và lắng nghe kết nối từ client/frontend.
 * ============================================================================
 */
