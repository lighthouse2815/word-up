# Desktop API Usage

## Base URL

Desktop app lấy API base URL từ biến môi trường:

```env
VITE_API_BASE_URL=http://localhost:3000
```

Không hardcode URL backend trong source.

## Auth và session

- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`

Desktop tự gắn `Bearer token` trong `baseApi`.

Nếu backend trả `401`, app sẽ tự `logout`.

Session được lưu ở `localStorage` với key:

```txt
wordup.desktop.auth
```

## Các nhóm API desktop đang dùng

- Topics:
  - `GET /topics`
  - `GET /topics/:id`
  - `GET /topics/:id/vocabularies`
- Vocabularies:
  - `GET /vocabularies/:id`
- Learning:
  - `GET /learning/today`
  - `POST /learning/submit`
  - `GET /learning/history`
- Reviews:
  - `GET /reviews/due`
  - `POST /reviews/submit`
- Favorites:
  - `GET /favorites`
  - `POST /favorites/:vocabularyId`
  - `PATCH /favorites/:vocabularyId/note`
  - `DELETE /favorites/:vocabularyId`
- Quizzes:
  - `GET /quizzes`
  - `GET /quizzes/:id`
  - `POST /quizzes/:id/submit`
- Games:
  - `GET /games/matching`
  - `GET /games/matching/:id`
  - `POST /games/matching/:id/submit`
- Progress:
  - `GET /progress/overview`
  - `GET /progress/calendar`
  - `GET /progress/topics`
  - `GET /progress/achievements`
- Users:
  - `GET /users/me`
  - `PATCH /users/me`
  - `PATCH /users/me/password`
- AI:
  - `POST /ai/explain-word`

## Ghi chú

- Desktop MVP không dùng API admin trong routing chính
- Nếu đăng nhập tài khoản admin, app vẫn chuyển về luồng student
