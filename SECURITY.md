# Bảo mật và giới hạn

## Định dạng phiên bản 1

- Tệp công khai encrypted/v1.json có đúng ba trường. version bằng 1, iterations bằng 600000, salt là 16 byte ngẫu nhiên biểu diễn bằng 32 chữ số thập lục phân thường. PBKDF2-HMAC-SHA-256 dùng byte UTF-8 của mật khẩu nguyên dạng và byte UTF-8 của **chuỗi hex** muối. Mỗi lần xuất tạo muối mới.
- Web Crypto tạo một khóa AES-256-GCM không xuất được cho mỗi lượt mở. Không có giá trị băm mật khẩu để so sánh. Khóa đúng khi xác thực và giải mã được book.bin, sau đó nội dung phải qua kiểm tra cấu trúc.
- Mỗi tệp nhị phân chứa lần lượt 12 byte IV ngẫu nhiên, bản mã và thẻ xác thực 16 byte. Công cụ hủy xuất nếu IV trùng trong một gói. Dữ liệu xác thực bổ sung là UTF-8 của `olu/v1/` nối với tên tệp đầy đủ, gồm cả đuôi .bin. Tệp book.bin chứa JSON UTF-8 với data và ánh xạ assets giữa mã nội bộ và tên ngẫu nhiên 32 ký tự hex không gồm phần mở rộng. Đổi chỗ hai ảnh sẽ làm xác thực thất bại.
- Ảnh, ảnh nhỏ, nhạc, lời thoại và văn bản riêng được mã hóa. Số tệp, kích thước và thời điểm cập nhật vẫn có thể quan sát được. Giai điệu chung, phông chữ, tranh trang trí và mã giao diện được công khai.

## Phiên và máy soạn

Trang phát hành cần HTTPS. Máy chủ phát triển dùng địa chỉ vòng lặp trên máy cá nhân. Chỉ sau khi gửi mật khẩu mới tải thông số và bản mã. Giới hạn kích thước, tham số cố định, tối đa hai lần tải mỗi yêu cầu, mỗi lần tối đa 12 giây. Ảnh được tải theo vùng nhìn thấy. Nút khóa hủy yêu cầu mạng, gỡ giao diện và âm thanh, thu hồi URL tạm. Web Crypto đang tính có thể chạy đến hết, kết quả bị bỏ qua. Không bảo đảm xóa vật lý khỏi bộ nhớ. Tải lại cần mở khóa lại.

Chỉ lưu tiến trình không chứa văn bản riêng trong localStorage theo muối phiên bản, gồm chỉ số chương, các chương đã xem, mã trò chơi và loại bí mật đã tìm. Trình soạn và xem trước không tự ghi bản nháp. Tắt tiện ích không đáng tin cậy và không dùng máy chung. Giữ tệp gốc trong private-content được Git bỏ qua. Không dán nội dung cá nhân vào mã nguồn, biến môi trường phía trình duyệt, bản mẫu, lịch sử lệnh hay báo lỗi. Không chia sẻ máy chủ phát triển. Không dùng trình soạn trên trang công cộng.

## Chọn mật khẩu

Dùng trình quản lý mật khẩu tạo ít nhất 16 ký tự ngẫu nhiên riêng biệt cho món quà, hoặc chọn ngẫu nhiên 5–6 từ độc lập với tổng độ dài tối thiểu 16 ký tự. Không dùng ngày sinh hay ngày kỷ niệm. Người khác có thể tải mã nguồn và bản mã về thử mật khẩu ngoại tuyến. Giới hạn lượt thử trên giao diện không ngăn được việc này.

Người được mở quà có thể sao chép nội dung hoặc chia sẻ mật khẩu. Đổi mật khẩu yêu cầu xuất và đăng lại toàn bộ gói, vẫn không thu hồi được các bản đã tải hoặc lịch sử Git. Mã độc trên máy, mã trang bị thay hoặc máy chủ bị chiếm có thể lấy mật khẩu. Mã hóa phía trình duyệt không cung cấp kiểm soát truy cập phía máy chủ. Không đưa vào quà nội dung mà việc lộ ra sẽ gây tổn hại nghiêm trọng.

## Kết quả kiểm tra trên dữ liệu giả ngày 15/12/2026

Kho từ xa ban đầu trống, không có lịch sử hay tệp đã theo dõi để kiểm tra. Không dùng dữ liệu thật. Lần chạy Node 22 đã qua kiểm tra kiểu, ESLint, 4 ca Vitest và 12 ca Playwright trên Chromium, Firefox và WebKit. Các ca kiểm tra có mật khẩu tạo ngẫu nhiên khi chạy, mật khẩu sai, bản mã bị sửa, tráo ảnh, tên đường dẫn ZIP không hợp lệ, bản sao, nhập lỗi, từ chối JSON công khai, khóa lại, tải lại và khôi phục tiến trình. Trình duyệt nhận gói giả qua chặn yêu cầu của Playwright ở đường dẫn /birthday-test/. Không thấy lỗi bảng điều khiển trong luồng chính. Thời gian từ gửi mật khẩu đúng đến chương đầu khoảng 0,8–0,9 giây trên máy phát triển, gồm 0,6 giây chuyển cảnh. Đây không phải số đo điện thoại thật.

Kiểm tra public và dist dùng danh sách tên, cấu trúc, giới hạn và dấu hiệu dữ liệu rõ. Các kiểm tra này không thể tự chứng minh mọi byte là bản mã hợp lệ khi không có khóa. Lệnh prepare:gift xác thực gói cục bộ bằng mật khẩu trước khi thay. Luôn kiểm tra git diff --cached --stat. Chưa có kiểm toán mật mã độc lập, thử nghiệm thiết bị thật hoặc xác minh trang trực tuyến. Nếu phát hiện đã đưa dữ liệu rõ lên mạng, ngừng phát hành, báo cho người có liên quan, xử lý thu hồi và xin phép trước khi thay đổi lịch sử Git.
