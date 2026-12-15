# Our Little Universe

Một cuốn sổ sinh nhật tương tác bằng tiếng Việt, chạy tĩnh trên GitHub Pages. React, TypeScript và Vite dựng giao diện. Motion, Canvas Confetti, Lucide và âm thanh HTML tạo chuyển động, pháo giấy, biểu tượng và nhạc. Trình soạn thảo chỉ chạy trên máy của người tặng.

## Chạy trên máy

Dùng Node.js 22.14 trở lên trong dòng 22, npm và Terminal trên macOS hoặc Linux. Nếu đã ở trong thư mục dự án, bỏ qua hai dòng đầu.

```sh
git clone https://github.com/timothy-pham/birthday-test.git
cd birthday-test
npm ci
npm run dev
```

Mở địa chỉ Vite in ra. Khi chưa có gói mã hóa, trang phát triển hiển thị **Bản minh họa**. Nhập chuỗi bất kỳ để xem nội dung hư cấu. Chạy `npm run dev -- --mode demo` để xem riêng bản mẫu khi đã có gói. Dừng bằng Ctrl+C. Mở trình soạn bằng `npm run studio`. Giữ máy chủ trên địa chỉ nội bộ mặc định.

Đọc [Hướng dẫn cá nhân hóa](PERSONALIZATION.md) để sửa nội dung, thay ảnh và âm thanh, lưu nháp, khôi phục, mã hóa và đổi mật khẩu. Đọc [Bảo mật](SECURITY.md) trước khi đưa tệp lên mạng.

## Kiểm tra và xem bản phát hành

```sh
npx playwright install chromium firefox webkit
npm run qa
BASE_PATH=/birthday-test/ npm run preview
```

Mở địa chỉ Vite kèm `/birthday-test/`. Bản phát hành không có trình soạn hay mật khẩu mẫu. Thiếu gói thì không mở được quà. Khi đổi thư mục con, đặt cùng biến `BASE_PATH` lúc dựng và xem trước. Để chạy ở gốc dùng `npm run build && npm run preview`.

- `npm run lint` kiểm tra ESLint và TypeScript.
- `npm test` kiểm tra dữ liệu, mật mã, bản sao và quy tắc tệp.
- `npm run validate` kiểm tra thư mục public.
- `BASE_PATH=/birthday-test/ npm run build` kiểm tra public, dựng dist rồi kiểm tra lại dist.
- `npm run e2e` dùng bản dựng ở đường dẫn con trên, cổng 5199 và 5200. Các ca kiểm thử cấp dữ liệu giả trong trình duyệt, không cần mật khẩu thật.

## GitHub Pages chỉ đăng bản minh họa

[Trang công khai](https://timothy-pham.github.io/birthday-test/) dùng dữ liệu giả trong tools/sample.json. Nhập chuỗi bất kỳ để xem. Không nhập mật khẩu thật. Quy trình chạy khi đẩy main, kiểm tra bản nhận quà và trình soạn, sau đó dựng riêng dist-demo, chỉ chép giai điệu minh họa và kiểm tra danh sách tệp trước khi đăng. Không đưa private-content, public/encrypted, dist hay bản sao ZIP vào Git.

```sh
BASE_PATH=/birthday-test/ npm run build:demo
BASE_PATH=/birthday-test/ npx vite preview --outDir dist-demo
```

Để cập nhật bản mẫu, kiểm tra các thay đổi bằng `git status --short` và `git diff --cached --stat`, ghi nhận mã nguồn đã kiểm tra rồi chạy `git push origin main`. Theo dõi bằng `gh run watch`. Trong phần cài đặt Pages, chọn GitHub Actions làm nguồn.

## Bản riêng trên máy

Chỉ chạy `npm run prepare:gift` khi muốn thay gói cục bộ. Dùng `npm run build && npm run preview` để xem bản nhận quà ở đường dẫn gốc. Chỉ triển khai thư mục dist riêng sau khi chủ quà cho phép. Nếu có bản dựng tách biệt trong private-content/site, dùng `npx vite preview --outDir private-content/site --host 127.0.0.1 --port 5211` để mở lại trên máy.

Xem [tình trạng dự án](PROJECT_STATUS.md) để biết phạm vi kiểm thử và phần còn lại.
