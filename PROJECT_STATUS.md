# Tình trạng ngày 15/12/2026

## Đã hoàn thành trên máy

- Đã kiểm tra Git và sao chép kho công khai trống về thư mục dự án. Nhánh main, origin đúng kho timothy-pham/birthday-test. Không có kiến trúc cũ cần giữ.
- Đã triển khai màn hình khóa, lời mời, bánh sinh nhật, ba chế độ ảnh, thư, bốn trò, bầu trời điều ước, bản đồ, bí mật, nhạc, lưu tiến trình theo gói và khóa lại. Tranh thỏ, phong cảnh và nhạc chung là minh họa. Dữ liệu mẫu ở tools/sample.json.
- Dùng một cấu hình JSON phiên bản 1 để cập nhật đồng bộ. Trình soạn riêng, xem trước, xử lý ảnh, sao lưu, khôi phục, xuất mã hóa, CLI và quy trình Pages đã có. Dùng Dancing Script cho chữ viết tay vì có bộ ký tự tiếng Việt. Ba bộ phông tiếng Việt đều có trong bản dựng.
- Các tính năng thêm đều tắt ban đầu. Phòng quà có đồng hồ theo lịch và múi giờ, lý do yêu, thư theo dịp, phiếu quà và bộ sưu tập. Có chứng nhận PNG sau bốn trò. Thổi nến bằng chạm, nhấp hoặc bàn phím. Không yêu cầu quyền micrô.

## Đã thử

Chạy npm run qa bằng Node 22.14. ESLint, TypeScript, 4 ca Vitest, dựng tĩnh, kiểm tra tệp và 12 ca Playwright đều đạt. Đã kiểm tra màn khóa ở 320, 375, 390, 768, 1024 và 1440 px, xem ảnh chụp sáu chương ở 375 px và thử hành trình hẹp 320 px. Các ca trình duyệt dùng Chromium, Firefox, WebKit, gồm thao tác chạm, bàn phím, giảm chuyển động, tên dài, trò chơi 15 giây, phát nhạc, bí mật, ảnh lỗi, phòng quà, tải chứng nhận, xem trước và khôi phục bản nháp. CLI đã tạo và cài gói mẫu trong thư mục tạm. Không có lỗi nghiêm trọng khi dựng. Rollup có cảnh báo chỉ thị và chú thích của thư viện. Xem chi tiết ở SECURITY.md.

## Còn lại và giới hạn

- Chưa đẩy lên GitHub, chưa bật Pages, chưa chạy Actions trên máy chủ hoặc kiểm tra URL công khai. Cần chủ kho đồng ý trước khi xuất bản. Không có quà cá nhân trong public. Bản dựng thường sẽ khóa khi thiếu gói.
- Chưa thử trên iPhone, Android hoặc Safari thực tế, mạng chậm thực, thư viện ảnh lớn hay mọi tổ hợp thiết bị và chiều rộng. WebKit dùng JPEG khi không xuất được WebP. Cắt ảnh hiện là cắt vuông giữa ảnh. Âm thanh cần nén trước nếu cần. Không hỗ trợ video, ghi âm trực tiếp hay thổi bằng micrô. Không có ca kiểm tra từ chối micrô vì ứng dụng không xin quyền này.
- Chưa có ảnh, tên, ngày hoặc lời nhắn thật. Chủ quà cần thay dữ liệu mẫu, lưu sao lưu, kiểm tra đường dẫn, âm lượng và thiết bị nhận trước khi gửi. Làm theo PERSONALIZATION.md và README.md.
