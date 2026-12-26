# Our Little Universe

Một cuốn sổ sinh nhật tương tác bằng tiếng Việt, chạy tĩnh trên GitHub Pages. React, TypeScript và Vite dựng giao diện. Motion, Canvas Confetti, Lucide, Howler và âm thanh HTML tạo chuyển động, pháo giấy, biểu tượng và nhạc. Trình soạn thảo chỉ chạy trên máy của người tặng.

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

## GitHub Pages

[Trang nhận quà](https://timothy-pham.github.io/birthday-test/) yêu cầu mật khẩu để giải mã trong trình duyệt. GitHub Actions chỉ nhận gói đã mã hóa. Không đưa mật khẩu, bản nháp, tệp gốc hoặc dữ liệu đã giải mã lên GitHub.

Sau khi xuất từ trình soạn, đặt gói vào `private-content/encrypted.zip`. Chạy `npm run prepare:gift`, nhập mật khẩu trên máy rồi kiểm tra bằng `npm run build && npm run preview`. Với gói nhỏ hơn 35 KiB và chưa cấu hình biến OLU_GIFT_RELEASE, dùng GitHub CLI đã đăng nhập trong kho này.

```sh
base64 < private-content/encrypted.zip | gh secret set OLU_ENCRYPTED_ZIP
```

Với gói lớn có ảnh hoặc ghi âm, chỉ khi đồng ý công khai bản mã, có thể tạo bản phát hành chứa ZIP đã mã hóa. Biến này được ưu tiên cho đến khi xóa bằng `gh variable delete OLU_GIFT_RELEASE`.

```sh
tag="gift-$(date +%s)"
gh release create "$tag" private-content/encrypted.zip --title "Quà đã mã hóa" --notes "Gói được mã hóa trên máy."
gh variable set OLU_GIFT_RELEASE --body "$tag"
```

Trong Settings → Pages chọn GitHub Actions. Đẩy thay đổi đã kiểm tra lên main. Nếu chỉ cập nhật gói, dùng `git commit --allow-empty -m "Cập nhật quà đã mã hóa"` rồi `git push origin main`. Theo dõi bằng `gh run watch`. Kiểm tra trang trong cửa sổ riêng tư với mật khẩu sai, đúng và sau khi tải lại. Bất kỳ ai cũng có thể tải bản mã để thử mật khẩu ngoại tuyến.

Xem [tình trạng dự án](PROJECT_STATUS.md), [bộ tranh](docs/ARTWORK.md) và [hướng dẫn từng bước triển khai `encrypted.zip`](docs/DEPLOY_GUIDE.md).
