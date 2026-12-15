# Tự làm món quà

## Soạn và thử

1. Chạy `npm run studio`. Mỗi lần mở mới bắt đầu bằng nội dung mẫu. Để sửa quà cũ, nhập mật khẩu bản sao trước rồi chọn tệp ZIP ở cuối trang. Không đóng trang khi chưa xuất nháp. Không có tự động lưu.
2. Trong **Sinh nhật**, thay tên, ngày, lời mời, lời chúc và lời của từng ngôi sao. Ngày là ngày trên lịch, giữ nguyên khi đổi múi giờ. Phần đếm thời gian dùng ngày bên nhau và múi giờ IANA, chẳng hạn `Asia/Ho_Chi_Minh`.
3. Trong **Kỷ niệm**, xóa hoặc thay từng mục mẫu. Chọn độ dài cạnh và chất lượng trước khi thả nhiều ảnh. Mở một mục để xem, xoay, cắt vuông ở giữa, đổi thứ tự, chú thích, ngày, câu chuyện hoặc bí mật. Để trống bí mật nếu không dùng. Không chọn ảnh sẽ hiện tranh phong cảnh mẫu. Dòng thời gian tự xếp theo ngày, hai chế độ còn lại giữ thứ tự đã soạn.
4. Trong **Thư tình**, thay văn bản nhiều dòng, chữ ký và lời nhắn thoại. Tên người gửi tự thêm dưới chữ ký. Trong **Cài đặt**, chọn màu, chuyển động và nhạc. Bỏ trống nhạc trong Studio để dùng bài công khai tại `public/melody.mp3`. Bài này phát từ màn hình nhập mật khẩu, tiếp tục sau khi mở khóa và có thể được tải xuống công khai. Khi thay bài công khai, cập nhật SHA-256 được cho phép trong `tools/audit.ts`.
5. Trong **Trò chơi** và **Bí mật**, thay lựa chọn, phản hồi, câu đố, mốc điểm, chuỗi nút, danh hiệu và lời khen. Đáp án nào cũng dẫn tới câu chốt của câu đố. Chạm thỏ, mở ảnh có bí mật, chạm tim ba lần hoặc bảy lần để thử. Dãy phím ↑ ↑ ↓ ↓ ← → ← → b a có tác dụng như bảy lần chạm. Lời khen xuất hiện sau khoảng 38–60 giây.
6. **Quà thêm** mặc định tắt. Điền lời chứng nhận để bật tải PNG sau bốn trò. Bật phòng quà để hiện lối vào sau điều ước. Bật riêng bộ sưu tập và đồng hồ, thêm từng lý do, thư theo dịp hoặc phiếu quà. Xóa hết mục để tắt từng nhóm. Phiếu chỉ đánh dấu trong phiên.
7. Dùng **Xem trước** để thử trực tiếp. Đóng xem trước bằng nút khóa. Hoàn tác giữ tối đa 25 bước trong bộ nhớ. Mục không hợp lệ sẽ ngăn xuất. Hãy kiểm tra mọi trang, đọc hết thư, thử màn hình nhỏ và nghe cả hai loại âm thanh.

Trong **Cài đặt**, điền cách người gửi tự xưng và cách gọi người nhận. Ví dụ, đặt «anh» và «em», rồi viết `{{Xưng}} chúc {{gọi}} một sinh nhật thật vui!` trong lời chúc. Mẫu này dùng được trong lời mời, thư, kỷ niệm, trò chơi và các lời nhắn khác. Các đoạn đã viết bằng chữ thường giữ nguyên cho tới khi bạn thay bằng mẫu.

Ô **Sinh nhật → Lời chúc mừng** nhận tối đa 1.000 ký tự khi soạn mới và giữ các đoạn xuống dòng trên trang bữa tiệc.

Trong thư và phần ảnh, có thể thu lời nhắn tối đa 60 giây trên máy hoặc chọn tệp có sẵn. Cho phép micrô khi thu. Nghe thử rồi xuất lại gói. Nếu không gắn tệp, người xem sẽ không thấy nút nghe. Điều ước ở chương cuối chỉ nằm trong bộ nhớ của trang.

## Tệp và bản sao

- **Lưu nháp mã hóa** xuất draft.zip đầy đủ, có thể sửa sau. Giữ bản này và mật khẩu ở hai nơi an toàn. Không có cách đặt lại mật khẩu khi mất cả bản gốc.
- **Xuất ZIP để đăng** tạo encrypted.zip với muối và mã tệp mới. Cùng định dạng mã hóa với bản nháp, cũng có thể khôi phục trong trình soạn. Chỉ đưa phần đã mã hóa lên mạng.
- **Sao lưu không mã hóa** tạo plain.zip gồm content.json và tệp đã xử lý. **Xuất JSON** chỉ lưu nội dung và mã tham chiếu. Khi nhập riêng JSON cần sẵn các tệp tương ứng trong phiên. Hai lựa chọn này đều cần xác nhận. Giữ ngoài kho hoặc trong private-content. Bản sao giữ ảnh đã xử lý, hãy giữ riêng ảnh gốc nếu muốn chỉnh lại.
- Chỉ nhập ZIP do công cụ tạo, giữ nguyên cấu trúc không nén. Trình soạn kiểm tra tên, kích thước, phiên bản, mã, ngày tháng, tệp và khả năng giải mã trước khi thay nội dung. Phiên bản hiện tại là 1, chưa có định dạng cũ cần chuyển đổi.
- Giới hạn mỗi tệp 20 MiB, ảnh đầu vào tối đa 32 triệu điểm ảnh, tối đa 500 tệp kể cả ảnh nhỏ, tổng 100 MiB, văn bản 2 MB và ZIP 110 MiB. Chia lô nhỏ để giảm bộ nhớ. Ảnh JPEG, PNG và WebP được vẽ lại, bỏ siêu dữ liệu, tạo WebP hoặc JPEG khi cần, kèm ảnh nhỏ tối đa 480 px. Nhạc và lời nói dùng MP3 hoặc WAV. Công cụ giữ nguyên byte âm thanh, nên giảm dung lượng và bỏ siêu dữ liệu trước khi chọn, ví dụ bằng FFmpeg trên máy.

```sh
mkdir -p private-content
ffmpeg -i private-content/goc.wav -map_metadata -1 -vn -b:a 128k private-content/nhac.mp3
```

## Mã hóa và cập nhật

Tạo `private-content/` nếu chưa có. Đặt **encrypted.zip** vào đó. Chạy `npm run prepare:gift`, nhập mật khẩu khi được hỏi. Lệnh kiểm tra xác thực các tệp, chuyển gói trước vào thư mục cu-… riêng rồi đặt gói mới vào public/encrypted. Không cần giải nén thủ công. Khởi động lại Vite sau khi thay gói. Xem lại bản phát hành và làm theo [hướng dẫn đăng gói mã hóa](README.md#github-pages).

Để đổi mật khẩu, khôi phục nháp bằng mật khẩu cũ, thay trường mật khẩu, xuất nháp mới và ZIP mới. Kiểm tra mở lại được bằng mật khẩu mới trước khi đăng. Mỗi lần xuất tạo phiên bản tiến trình mới. Gửi mật khẩu qua kênh riêng.

## Dùng dòng lệnh thay trình soạn

Chạy trên macOS hoặc Linux trong Terminal. Mật khẩu được hỏi trực tiếp, không ghi vào đối số, biến môi trường hay nhật ký. Đặt plain.zip hoặc draft.zip vào private-content rồi chạy một trong các lệnh sau.

```sh
npm run encrypt -- plain.zip
npm run encrypt -- draft.zip
```

Hoặc bắt đầu từ cấu hình mẫu khi chưa có content.json.

```sh
mkdir -p private-content
cp -n tools/sample.json private-content/content.json
npm run encrypt -- content.json
```

Sửa bản sao riêng trước khi xuất thật. Dùng tên tệp cùng thư mục, chỉ gồm chữ không dấu, số, gạch ngang hoặc gạch dưới và đuôi tệp. Đặt trường image thành tên ảnh, thumb để trống, music và voice thành tên âm thanh. CLI tạo ảnh nhỏ, chuyển ảnh sang WebP, giữ nguyên âm thanh. ZIP sinh ra có tên goi-…zip. Sao chép thành private-content/encrypted.zip rồi chạy `npm run prepare:gift`. Đừng chỉnh tools/sample.json bằng dữ liệu riêng.
