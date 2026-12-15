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

## Đăng lên GitHub Pages

Trong phần cài đặt Pages của kho, chọn nguồn GitHub Actions. Nếu dùng GitHub CLI và Pages chưa được bật, chủ kho có quyền quản trị có thể chạy `gh api --method POST repos/timothy-pham/birthday-test/pages -f build_type=workflow` sau khi nhánh chính có trên GitHub. Kiểm tra quyền chạy Actions và môi trường github-pages. Chỉ đăng sau khi đã cho phép chia sẻ gói.

Sau khi làm theo hướng dẫn cá nhân hóa và đặt encrypted.zip trong private-content, chạy từ gốc dự án.

```sh
npm run prepare:gift
npm run qa
git status --short
git add -A -- public/encrypted
git diff --cached --stat
git commit -m "Cập nhật quà đã mã hóa"
git push origin main
gh run list --workflow deploy.yml --limit 1
gh run watch
```

Các lệnh cập nhật giả định mã ứng dụng đã được ghi nhận trong Git. Chỉ đẩy nhánh main sau khi tự kiểm tra danh sách thay đổi. Nếu kho từ xa còn trống, lần đẩy đầu cần cả mã ứng dụng và quy trình. Khi đẩy main, GitHub kiểm tra kiểu, quy tắc mã, kiểm thử, danh sách tệp và bản dựng trước khi đăng dist. Mở [địa chỉ dự kiến](https://timothy-pham.github.io/birthday-test/) sau khi tác vụ đăng báo thành công. Tải lại, mở bằng mật khẩu mới, kiểm tra ảnh và nhạc. Thay đổi trên máy không tự cập nhật trang.

Xem [tình trạng dự án](PROJECT_STATUS.md) để biết phạm vi kiểm thử và phần còn lại.
