# Desktop Test Checklist

## Chuẩn bị

- Backend WordUp đang chạy
- `.env` có `VITE_API_BASE_URL` đúng
- Máy có `Node.js`, `pnpm`
- Nếu muốn chạy native Tauri:
  - có `Rust/cargo`
  - có `WebView2 Runtime`

## Kiểm tra đã chạy trong turn này

- `pnpm install`: pass
- `pnpm lint`: pass
- `pnpm build`: pass
- `pnpm tauri dev`: fail do thiếu `cargo`

## Checklist chức năng

- Auth
  - Đăng nhập student
  - Đăng ký tài khoản mới
  - Reload vẫn giữ session
  - Logout xóa session
- Dashboard
  - Tải `learning/today`
  - Submit trạng thái học
  - Lưu favorite
- Topics / Vocabulary
  - Tải danh sách chủ đề
  - Mở chi tiết chủ đề
  - Mở chi tiết từ vựng
  - Phát âm không crash
- Flashcards / Review
  - Submit học/ôn tập
  - Empty state không crash
- Quiz / Matching
  - Làm bài và submit
  - Hiển thị kết quả
- Favorites / Progress / Profile / AI
  - Tải dữ liệu
  - Update note / profile / password nếu backend cho phép

## Blocker hiện tại

- Chưa thể chạy native desktop bằng Tauri trên máy hiện tại vì chưa có `Rust/cargo`
