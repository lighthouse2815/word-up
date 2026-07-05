# Kế hoạch WordUp Desktop

## Mục tiêu

Tạo một ứng dụng desktop cho WordUp theo hướng `Tauri + React + TypeScript`, ưu tiên học viên, dùng lại backend NestJS và contract API hiện có, không sửa backend/web/mobile nếu không cần.

## Hướng triển khai đã chọn

- Scaffold Tauri mới tại `desktop/wordup-desktop`
- Reuse phần student app từ `frontend/wordup-web`
- Tối ưu cho desktop bằng:
  - `HashRouter`
  - `DesktopLayout`
  - session storage riêng cho desktop
  - helper phát âm dùng audio thật trước, Web Speech API sau

## Phạm vi đã làm

- Setup Tauri project riêng
- Cấu hình Vite + Tailwind CSS v4 + Redux Toolkit + RTK Query
- Tạo luồng auth/student routes cho desktop
- Kéo toàn bộ các màn student đang có từ web sang desktop app
- Giữ bản desktop là `student-first MVP`

## Ngoài phạm vi hiện tại

- Admin desktop riêng
- Offline/sync
- Native desktop bundle trên máy chưa có `Rust/cargo`
