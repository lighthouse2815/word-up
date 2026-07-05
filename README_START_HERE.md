# WordUp Codex Plan - Đọc file này trước

Bộ file này dùng để giải nén vào **root project** để Codex đọc và làm dự án web học từ vựng tiếng Anh **WordUp**.

## Cách dùng nhanh

1. Giải nén zip vào thư mục gốc dự án.
2. Mở Codex tại root project.
3. Gửi prompt đầu tiên:

```txt
Hãy đọc README_START_HERE.md, AGENTS.md và toàn bộ thư mục docs/. 
Sau đó làm theo docs/08_PROMPTS_STEP_BY_STEP.md.
Bắt đầu từ Prompt 1: đọc kế hoạch và xác nhận.
Không code full chức năng ngay nếu tôi chưa duyệt.
```

## Stack đã chốt

```txt
Frontend: React + TypeScript + Vite + Tailwind CSS + Redux Toolkit + RTK Query
Backend: NestJS + TypeScript + Prisma + PostgreSQL + JWT + bcrypt + Swagger
UI: Notebook / cute / pastel / hand-drawn
```

## Mục tiêu

WordUp là web học từ vựng tiếng Anh theo phong cách sổ tay dễ thương. Người học có thể học từ mới hằng ngày, ôn tập bằng flashcard, làm quiz, chơi game ghép đôi, lưu từ yêu thích và theo dõi tiến độ. Admin quản lý từ vựng, chủ đề, quiz, game và người dùng.

## Nguyên tắc quan trọng

- Không dùng ảnh screenshot làm background nguyên tấm.
- Dựng UI bằng component thật.
- Ưu tiên SVG asset để zoom không vỡ.
- Backend theo `Controller → Service → PrismaService → PostgreSQL`.
- Frontend dùng `Redux Toolkit + RTK Query`.
- Không dùng `any` bừa bãi.
- Không nhét logic vào controller.
- Không để API key AI ở frontend.
