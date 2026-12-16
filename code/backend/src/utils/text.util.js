/**
 * ============================================================================
 * MỤC ĐÍCH CỦA FILE:
 * - Thư viện hàm tiện ích thuần (pure utility functions) xử lý và chuẩn hóa
 *   chuỗi văn bản tiếng Việt dùng chung cho tìm kiếm.
 *
 * NHIỆM VỤ TRONG TƯƠNG LAI:
 * 1. normalizeUnicode(str):
 *    - Chuẩn hóa bảng mã Unicode tiếng Việt về dạng NFC (tránh lỗi so khớp giữa
 *      tiếng Việt dựng sẵn NFC và tổ hợp NFD).
 * 2. removeVietnameseTones(str):
 *    - Bỏ dấu thanh tiếng Việt và chuyển 'đ'/'Đ' thành 'd'/'D' phục vụ tìm kiếm
 *      không dấu và so khớp từ điển viết tắt.
 * 3. cleanQueryText(str):
 *    - Chuyển về chữ thường, loại bỏ ký tự đặc biệt gây lỗi cú pháp tsquery,
 *      gom nhiều khoảng trắng liên tiếp thành một khoảng trắng và trim hai đầu.
 * 4. tokenize(str) / expandWithSynonyms(str, synonymMap):
 *    - Tách từ cơ bản và thay thế/bổ sung từ viết tắt hoặc từ đồng nghĩa theo từ điển.
 *
 * INPUT / OUTPUT DỰ KIẾN:
 * - Input: Chuỗi văn bản thô người dùng nhập (string) và bản đồ từ đồng nghĩa (tùy chọn).
 * - Output: Chuỗi đã làm sạch, chuỗi không dấu, mảng token hoặc chuỗi đã mở rộng từ khóa.
 * ============================================================================
 */
