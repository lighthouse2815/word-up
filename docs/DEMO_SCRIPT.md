# Demo Script

## Chuan bi

Mo 3 terminal rieng.

Terminal 1:

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan
docker compose up -d postgres
```

Terminal 2:

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan\backend\wordup-api
pnpm install
pnpm exec prisma migrate deploy
pnpm prisma:seed
pnpm start:dev
```

Terminal 3:

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan\frontend\wordup-web
pnpm install
pnpm dev
```

URL demo:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- Swagger: `http://localhost:3000/api/docs`

Tai khoan demo:

- Student: `student@example.com / 123456`
- Admin: `admin@wordup.local / Admin123!`

## Demo flow

1. Chay Docker PostgreSQL.
2. Chay backend.
3. Chay frontend.
4. Login student bang `student@example.com / 123456`.
5. Demo `student/dashboard`.
6. Hoc 1 tu tren dashboard.
7. Luu 1 tu vao favorites.
8. Mo trang quiz va lam 1 quiz.
9. Mo trang matching game va choi 1 game.
10. Mo trang progress de xem tong quan hoc tap.
11. Mo AI Assistant va goi `POST /ai/explain-word` qua UI.
12. Logout student.
13. Login admin bang `admin@wordup.local / Admin123!`.
14. Demo `admin/dashboard`.
15. CRUD topic.
16. CRUD vocabulary.
17. CRUD quiz.
18. CRUD matching game.
19. CRUD achievement.

## Ghi chu khi demo

1. Neu can check backend nhanh, mo Swagger tai `http://localhost:3000/api/docs`.
2. Admin APIs yeu cau JWT + role `ADMIN`.
3. AI Assistant hien dang dung mock backend, khong goi AI that.
