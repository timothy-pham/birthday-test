# Bảo mật và giới hạn

## Định dạng phiên bản 1

- Tệp công khai encrypted/v1.json có đúng ba trường. version bằng 1, iterations bằng 600000, salt là 16 byte ngẫu nhiên biểu diễn bằng 32 chữ số thập lục phân thường. PBKDF2-HMAC-SHA-256 dùng byte UTF-8 của mật khẩu nguyên dạng và byte UTF-8 của **chuỗi hex** muối. Mỗi lần xuất tạo muối mới.
- Web Crypto tạo một khóa AES-256-GCM không xuất được cho mỗi lượt mở. Không có giá trị băm mật khẩu để so sánh. Khóa đúng khi xác thực và giải mã được book.bin, sau đó nội dung phải qua kiểm tra cấu trúc.
- Mỗi tệp nhị phân chứa lần lượt 12 byte IV ngẫu nhiên, bản mã và thẻ xác thực 16 byte. Công cụ hủy xuất nếu IV trùng trong một gói. Dữ liệu xác thực bổ sung là UTF-8 của `olu/v1/` nối với tên tệp đầy đủ, gồm cả đuôi .bin. Tệp book.bin chứa JSON UTF-8 với data và ánh xạ assets giữa mã nội bộ và tên ngẫu nhiên 32 ký tự hex không gồm phần mở rộng. Đổi chỗ hai ảnh sẽ làm xác thực thất bại.
- Ảnh, ảnh nhỏ, nhạc, lời thoại và văn bản riêng được mã hóa. Số tệp, kích thước và thời điểm cập nhật vẫn có thể quan sát được. Giai điệu chung, phông chữ, tranh trang trí và mã giao diện được công khai.

## Phiên và máy soạn

Trang phát hành cần HTTPS. Máy chủ phát triển dùng địa chỉ vòng lặp trên máy cá nhân. Chỉ sau khi gửi mật khẩu mới tải thông số và bản mã. Giới hạn kích thước, tham số cố định, tối đa hai lần tải mỗi yêu cầu, mỗi lần tối đa 60 giây với nhạc nền và 12 giây với tệp khác. Ảnh được tải theo vùng nhìn thấy. Nút khóa hủy yêu cầu mạng, gỡ giao diện và âm thanh, thu hồi URL tạm. Web Crypto đang tính có thể chạy đến hết, kết quả bị bỏ qua. Không bảo đảm xóa vật lý khỏi bộ nhớ. Tải lại cần mở khóa lại.

Chỉ lưu tiến trình không chứa văn bản riêng trong localStorage theo muối phiên bản, gồm chỉ số chương, các chương đã xem, mã trò chơi và loại bí mật đã tìm. Trình soạn và xem trước không tự ghi bản nháp. Tắt tiện ích không đáng tin cậy và không dùng máy chung. Giữ tệp gốc trong private-content được Git bỏ qua. Không dán nội dung cá nhân vào mã nguồn, biến môi trường phía trình duyệt, bản mẫu, lịch sử lệnh hay báo lỗi. Không chia sẻ máy chủ phát triển. Không dùng trình soạn trên trang công cộng.

## Chọn mật khẩu

Dùng trình quản lý mật khẩu tạo ít nhất 16 ký tự ngẫu nhiên riêng biệt cho món quà, hoặc chọn ngẫu nhiên 5–6 từ độc lập với tổng độ dài tối thiểu 16 ký tự. Không dùng ngày sinh hay ngày kỷ niệm. Người khác có thể tải mã nguồn và bản mã về thử mật khẩu ngoại tuyến. Giới hạn lượt thử trên giao diện không ngăn được việc này.

Người được mở quà có thể sao chép nội dung hoặc chia sẻ mật khẩu. Đổi mật khẩu yêu cầu xuất và đăng lại toàn bộ gói, vẫn không thu hồi được các bản đã tải hoặc lịch sử Git. Mã độc trên máy, mã trang bị thay hoặc máy chủ bị chiếm có thể lấy mật khẩu. Mã hóa phía trình duyệt không cung cấp kiểm soát truy cập phía máy chủ. Không đưa vào quà nội dung mà việc lộ ra sẽ gây tổn hại nghiêm trọng.

Mật khẩu của gói hiện hành do người tặng chọn và ngắn hơn khuyến nghị. Nên đổi trước khi thêm ảnh và giọng nói thật. Giữ mật khẩu ngoài Git và GitHub Actions.

## Kiểm tra phát hành

Các bước kiểm tra public và dist giới hạn tên tệp, kích thước và cấu trúc. Chỉ khi có khóa mới xác thực được nội dung. Chạy `npm run prepare:gift` trên máy và xem lại `git diff --cached --stat`. Chưa có kiểm toán mật mã độc lập. Nếu lỡ đăng dữ liệu rõ, ngừng phát hành và báo cho người liên quan trước khi xử lý lịch sử Git.
