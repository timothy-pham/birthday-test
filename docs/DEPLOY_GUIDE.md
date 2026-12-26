# Hướng dẫn từng bước triển khai `encrypted.zip` lên trang production

Tài liệu này hướng dẫn cách đưa tệp `private-content/encrypted.zip` mới lên trang web production trên GitHub Pages (`https://timothy-pham.github.io/birthday-test/`) thông qua GitHub Actions.

> [!IMPORTANT]
> Không bao giờ commit mật khẩu, bản nháp (`draft.zip`, `plain.zip`), tệp gốc trong `private-content/` hoặc thư mục `public/encrypted/` lên Git. GitHub Actions chỉ nhận gói đã mã hóa.

## Chuẩn bị

1. Đảm bảo đã xuất gói mới và đặt đúng đường dẫn `private-content/encrypted.zip`.
2. Kiểm tra đã đăng nhập GitHub CLI trên máy:
   ```sh
   gh auth status
   ```
3. *(Khuyên dùng)* Kiểm tra gói trên máy trước khi đăng bằng mật khẩu thật:
   ```sh
   npm run prepare:gift
   npm run build && npm run preview
   ```
4. Nếu có thay đổi mã nguồn liên quan đến dữ liệu (ví dụ `greetingLimit` trong `src/schema.ts`), kiểm tra trước với:
   ```sh
   npm run lint && npm test
   ```

---

## Cách 1: Gói lớn có ảnh hoặc âm thanh (> 35 KiB) — Dùng GitHub Release

Đây là cách chuẩn khi `encrypted.zip` chứa ảnh hoặc ghi âm (vì GitHub Actions secret có giới hạn kích thước). Workflow `.github/workflows/deploy.yml` sẽ tự tải `encrypted.zip` từ release được trỏ bởi biến `OLU_GIFT_RELEASE`.

### Bước 1: Kiểm tra kích thước tệp

```sh
ls -lh private-content/encrypted.zip
```

Đảm bảo tệp tồn tại và nhỏ hơn giới hạn 110 MiB của công cụ.

### Bước 2: Tạo GitHub Release đính kèm `encrypted.zip`

Tạo một tag mới (theo timestamp hoặc phiên bản) và tải tệp lên:

```sh
tag="gift-$(date +%s)"
gh release create "$tag" private-content/encrypted.zip \
  --title "Quà đã mã hóa ($tag)" \
  --notes "Gói quà được mã hóa trên máy."
```

*(Nếu đã tạo sẵn release và đính kèm `encrypted.zip`, ví dụ `v0.0.1`, chỉ cần dùng lại tên tag đó ở Bước 3.)*

### Bước 3: Cập nhật biến `OLU_GIFT_RELEASE`

Trỏ biến môi trường của repository sang tag vừa tạo:

```sh
gh variable set OLU_GIFT_RELEASE --body "$tag"
```

Kiểm tra lại giá trị hiện tại:

```sh
gh variable list
```

### Bước 4: Kích hoạt workflow triển khai lên `main`

Nếu có thay đổi code/docs cần đẩy lên:

```sh
git add <các-tệp-đã-sửa>
git commit -m "Cập nhật quà đã mã hóa"
git push origin main
```

Nếu chỉ thay `encrypted.zip` mà không sửa mã nguồn:

```sh
git commit --allow-empty -m "Cập nhật quà đã mã hóa"
git push origin main
```

### Bước 5: Theo dõi quá trình build & deploy

```sh
gh run watch
```

Hoặc xem danh sách các lượt chạy gần nhất:

```sh
gh run list --limit 5
```

Khi cả hai job `check` và `publish` đều báo thành công (`✓`), trang production sẽ cập nhật tại:
`https://timothy-pham.github.io/birthday-test/`

### Bước 6: Kiểm tra trên trang production

Mở `https://timothy-pham.github.io/birthday-test/` trong cửa sổ ẩn danh (Private/Incognito):
- Thử nhập **mật khẩu sai**: trang phải từ chối mở khóa.
- Nhập **mật khẩu đúng**: nội dung, ảnh và âm thanh mới hiển thị đầy đủ.
- Tải lại trang (`F5` / `Cmd+R`): trang yêu cầu mở khóa lại bình thường.

---

## Cách 2: Gói nhỏ (< 35 KiB, không ảnh/âm thanh) — Dùng GitHub Secret

Nếu gói mới chỉ có văn bản và nhỏ hơn 35 KiB:

1. Xóa biến `OLU_GIFT_RELEASE` (vì workflow ưu tiên biến này hơn secret):
   ```sh
   gh variable delete OLU_GIFT_RELEASE
   ```
2. Nạp nội dung base64 vào secret `OLU_ENCRYPTED_ZIP`:
   ```sh
   base64 < private-content/encrypted.zip | gh secret set OLU_ENCRYPTED_ZIP
   ```
3. Đẩy commit lên `main` và theo dõi như Bước 4–6 ở Cách 1.

---

## Xử lý sự cố thường gặp

- **Trang vẫn hiện gói cũ sau khi push**: Kiểm tra `gh variable list` xem `OLU_GIFT_RELEASE` đã trỏ đúng tag mới chưa, và xóa cache trình duyệt hoặc thử ở cửa sổ ẩn danh.
- **Lỗi `Gói phát hành không hợp lệ` trong CI**: Đảm bảo tệp tải lên release có tên chính xác là `encrypted.zip` và được xuất trực tiếp từ Studio hoặc `npm run encrypt`.
- **Mở khóa thất bại dù đúng mật khẩu**: Kiểm tra xem `src/schema.ts` trên nhánh `main` có khớp với cấu hình lúc xuất gói hay không (ví dụ giới hạn ký tự `greetingLimit`).
