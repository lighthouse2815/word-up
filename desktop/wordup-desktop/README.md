# WordUp Desktop

Ứng dụng desktop cho WordUp theo hướng `Tauri + React + TypeScript`, ưu tiên luồng học viên và tái sử dụng backend/API hiện có của project.

## Phạm vi hiện tại

- Student desktop app:
  - Đăng nhập / đăng ký / quên mật khẩu
  - Dashboard
  - Topics / Topic detail / Vocabulary detail
  - Flashcards / Review
  - Quiz / Matching game
  - Favorites / Progress / Achievements / Profile / AI Assistant
- Reuse RTK Query, types và phần lớn màn student từ `frontend/wordup-web`
- Router desktop dùng `HashRouter`
- Session lưu qua `localStorage` với key riêng cho desktop

## Yêu cầu môi trường

- `Node.js 24+`
- `pnpm 11+`
- `Rust` và `cargo`
- `Microsoft Edge WebView2 Runtime`

Nếu thiếu `Rust/cargo`, frontend vẫn có thể `pnpm build`, nhưng `pnpm tauri dev` và `pnpm tauri build` sẽ không chạy được.

## Biến môi trường

Tạo file `.env` từ `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000
```

## Cách chạy

```bash
cd D:\english-vocabulary-app\wordup_codex_plan\desktop\wordup-desktop
pnpm install
pnpm build
pnpm tauri dev
```

## Tài khoản demo

- Student: `student@example.com / 123456`
- Admin: `admin@wordup.local / Admin123!`

Lưu ý: bản desktop MVP hiện ưu tiên giao diện học viên. Nếu đăng nhập bằng admin, app vẫn chuyển vào dashboard student.

## Trạng thái kiểm tra đã chạy

- `pnpm install`: pass
- `pnpm lint`: pass
- `pnpm build`: pass
- `pnpm tauri dev`: fail trên máy hiện tại vì thiếu `cargo`

## Cấu trúc chính

```txt
src/
  app/
  components/
  features/
  layouts/
  pages/
  routes/
  services/
  types/
  utils/
src-tauri/
```
