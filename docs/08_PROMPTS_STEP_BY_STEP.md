# 08 - Prompts Step By Step

Làm từng prompt. Không bảo Codex làm full web một lần.

---

## Prompt 1 - Đọc kế hoạch và xác nhận

```txt
Hãy đọc README_START_HERE.md, AGENTS.md và toàn bộ thư mục docs/.
Sau đó tóm tắt lại:
1. Mục tiêu dự án
2. Stack
3. Database chính
4. Backend modules
5. Frontend pages
6. Thứ tự triển khai

Không code ngay. Chỉ xác nhận bạn đã hiểu kế hoạch và đề xuất nếu có điểm cần chỉnh.
```

---

## Prompt 2 - Tạo Codex Skills

```txt
Hãy tạo bộ Codex Skills cho project WordUp.

Tạo cấu trúc:

.codex/skills/
  01-system-architect/
    SKILL.md
  02-database-designer/
    SKILL.md
  03-backend-developer/
    SKILL.md
  04-frontend-developer/
    SKILL.md
  05-ui-polish/
    SKILL.md
  06-code-reviewer/
    SKILL.md

Mỗi file SKILL.md phải có:
1. Khi nào dùng skill này
2. Nhiệm vụ chính
3. Input cần đọc
4. Output cần tạo
5. Quy tắc code
6. Checklist hoàn thành

Sau khi tạo xong thì dừng lại và báo file đã tạo.
```

---

## Prompt 3 - Setup Backend NestJS

```txt
Hãy setup backend NestJS cho WordUp trong thư mục backend/wordup-api.

Yêu cầu:
- Dùng TypeScript
- Dùng pnpm nếu có, nếu không thì npm
- Cài các package:
  @nestjs/config
  @nestjs/jwt
  @nestjs/passport
  passport
  passport-jwt
  bcrypt
  class-validator
  class-transformer
  @nestjs/swagger
  swagger-ui-express
  prisma
  @prisma/client
  helmet
  compression

Tạo cấu trúc backend theo AGENTS.md và docs.
Cấu hình Global ValidationPipe, Swagger /api/docs, ConfigModule, Helmet, CORS, response format.
Chưa cần code full chức năng.
Sau khi xong hãy báo package đã cài, file đã tạo, lệnh chạy backend.
```

---

## Prompt 4 - Thiết kế Database Prisma

```txt
Hãy thiết kế database PostgreSQL bằng Prisma cho WordUp theo docs/02_DATABASE_DESIGN.md.

Tạo:
- backend/wordup-api/prisma/schema.prisma
- backend/wordup-api/prisma/seed.ts
- backend/wordup-api/.env.example

Database phải có đầy đủ model, enum, relation và unique constraint như docs/02_DATABASE_DESIGN.md.
Seed data gồm 1 admin, 1 student demo, 8 topic, 30 vocabulary, mỗi vocabulary có example Anh - Việt, 2 quiz, 1 matching game.
Thêm script Prisma vào package.json.
Chạy generate/migrate/seed nếu có DATABASE_URL. Nếu thiếu DATABASE_URL thì dừng lại và hướng dẫn tôi điền.
```

---

## Prompt 5 - Backend Auth + User

```txt
Hãy làm AuthModule và UsersModule cho backend WordUp.

Auth:
- POST /auth/register
- POST /auth/login
- GET /auth/me

Users:
- GET /users/me
- PATCH /users/me
- PATCH /users/me/password

Yêu cầu hash password bằng bcrypt, JWT payload có userId/email/role, không trả passwordHash, validate DTO, tạo JwtAuthGuard, RolesGuard, @CurrentUser, @Roles, cập nhật Swagger và test endpoint.
```

---

## Prompt 6 - Backend Topic + Vocabulary

```txt
Hãy làm TopicsModule và VocabulariesModule cho WordUp theo docs/03_BACKEND_API_CONTRACT.md.

Public:
- GET /topics
- GET /topics/:id
- GET /topics/:id/vocabularies
- GET /vocabularies?keyword=&topicId=&level=&page=&limit=
- GET /vocabularies/:id

Admin:
- POST/PATCH/DELETE /admin/topics
- POST/PATCH/DELETE /admin/vocabularies

Yêu cầu admin role, pagination, search, filter, vocabulary detail trả kèm examples/topic, create/update vocabulary quản lý examples, ưu tiên isActive=false khi xóa.
```

---

## Prompt 7 - Backend Learning + Review + Favorite

```txt
Hãy làm LearningModule, ReviewsModule và FavoritesModule.

Learning:
- GET /learning/today
- POST /learning/submit
- GET /learning/history?from=&to=

Reviews:
- GET /reviews/due
- POST /reviews/submit

Favorites:
- GET /favorites
- POST /favorites/:vocabularyId
- DELETE /favorites/:vocabularyId
- PATCH /favorites/:vocabularyId/note

Yêu cầu tất cả API cần đăng nhập, không cho user thao tác dữ liệu user khác, cập nhật progress/study log/XP, review schedule HARD +1 ngày, GOOD +3 ngày, EASY +7 ngày. `GET /learning/history` lấy dữ liệu từ `StudyLog` và trả về danh sách ngày học, số từ mới, số từ ôn, quiz, game, xp theo khoảng thời gian.
```

---

## Prompt 8 - Backend Quiz + Game + Progress

```txt
Hãy làm QuizzesModule, GamesModule và ProgressModule.

Quizzes:
- GET /quizzes
- GET /quizzes/:id
- POST /quizzes/:id/submit

Games:
- GET /games/matching
- GET /games/matching/:id
- POST /games/matching/:id/submit

Progress:
- GET /progress/overview
- GET /progress/calendar
- GET /progress/topics
- GET /progress/achievements

Yêu cầu chấm điểm quiz/game, lưu QuizAttempt, trả progress overview/calendar/topic progress/achievements, cập nhật Swagger.
```

---

## Prompt 9 - Setup Frontend React + RTK Query

```txt
Hãy setup frontend React + TypeScript + Vite cho WordUp trong thư mục frontend/wordup-web.

Cài Tailwind CSS và package:
@reduxjs/toolkit, react-redux, react-router-dom, framer-motion, lucide-react, clsx, tailwind-merge, class-variance-authority, react-hook-form, zod, @hookform/resolvers, sonner, axios.

Tạo cấu trúc như docs/04_FRONTEND_UI_PLAN.md.
Dùng Redux Toolkit cho auth state, RTK Query cho API, baseApi tự gắn Bearer token, 401 thì logout, tạo ProtectedRoute, AdminRoute, .env.example.
Chưa cần làm UI đầy đủ.
```

---

## Prompt 10 - Login/Register/Layout

```txt
Hãy làm giao diện và logic cho /login, /register, StudentLayout, AdminLayout, ProtectedRoute, AdminRoute.

UI notebook/cute/pastel, form trên card giấy, toast bằng sonner, validate bằng react-hook-form + zod.
Login gọi /auth/login bằng RTK Query, lưu token + user, redirect theo role.
Register gọi /auth/register.
Test login student/admin và route bảo vệ.
```

---

## Prompt 11 - Student Dashboard

```txt
Hãy làm trang /student/dashboard cho WordUp theo style notebook/cute/pastel giống ảnh tham khảo.

Không dùng screenshot làm background nguyên tấm. Dựng bằng component thật. Dùng asset SVG/PNG trong assets/wordup_notebook_asset_pack nếu có. Nếu thiếu asset thì tạo placeholder bằng CSS và ghi TODO.

Layout gồm sidebar, header, card từ vựng hôm nay, right panel kế hoạch học, bottom cards chủ đề/game/yêu thích/mẹo học.
Kết nối API: /learning/today, /progress/overview, /topics, /learning/submit, /favorites/:vocabularyId.
Responsive desktop/tablet/mobile.
Neu dashboard dung sticker/note SVG cho streak, XP, progress, level, hoac tien do hoc thi so lieu phai render dong tu React. SVG chi la nen/trang tri va khong chua text so lieu co dinh.
```

---

## Prompt 12 - Student Pages

```txt
Hãy làm các trang student còn lại: topics, topic detail, vocabulary detail, flashcards, review, quizzes, quiz detail, matching game, favorites, study plan, progress, achievements, profile, ai assistant.

Giữ style notebook/cute/pastel. Trang achievements ở mức MVP chỉ cần hiển thị danh sách achievement và achievement user đã đạt, ưu tiên dùng `GET /progress/achievements` nếu backend achievement chưa tách module riêng. Kết nối API thật nếu backend đã có. AI Assistant dùng endpoint mock /ai/explain-word. Không dùng any bừa bãi.
```

---

## Prompt 13 - Admin Dashboard

```txt
Hãy làm Admin Dashboard cho WordUp: /admin/dashboard, users, topics, vocabularies, quizzes, games, achievements, statistics, settings.

Chỉ role ADMIN được truy cập. UI admin sạch, pastel nhẹ. Làm AdminTable, AdminFormModal, ConfirmDialog, Pagination, SearchInput. Dùng RTK Query cho fetch/create/update/delete và invalidate query sau mutation.
```

---

## Prompt 14 - Connect FE-BE and Fix

```txt
Hãy kiểm tra toàn bộ project WordUp và kết nối frontend với backend thật.

Test register/login, dashboard, learning, favorite, flashcard, quiz, matching game, progress, admin CRUD topic/vocabulary/quiz.
Sửa type mismatch, response format, route, token, 401, CORS, TypeScript build, Tailwind responsive.
Không hardcode data nếu API đã có.
```

---

## Prompt 15 - CodeGraph / Dependency Docs

```txt
Hãy cài và cấu hình CodeGraph nếu môi trường hỗ trợ và repo có nhu cầu lập chỉ mục thực sự.
Nếu repo chưa có `.codegraph` hoặc môi trường không phù hợp, bỏ qua cài CodeGraph thật và tiếp tục dùng/cập nhật docs/CODE_GRAPH.md, docs/MODULE_DEPENDENCY.md, docs/REQUEST_FLOW.md làm tài liệu thay thế.
Phân tích backend module dependency, frontend component dependency, API flow, file quá lớn hoặc logic đặt sai chỗ.
```

---

## Prompt 16 - Final Review

```txt
Hãy review toàn bộ source code WordUp.
Kiểm tra database schema, backend architecture/security, frontend RTK Query/auth/responsive, build errors.
Tạo docs/06_CODE_REVIEW_REPORT.md gồm phần đã ổn, chưa ổn, bug cụ thể, file cần sửa, mức độ ưu tiên, prompt sửa tiếp theo.
Không tự sửa toàn bộ ngay. Báo cáo trước để tôi duyệt.
```
