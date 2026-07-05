# Run Local Guide

## URLs

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- Swagger: `http://localhost:3000/api/docs`

## Seed Accounts

- Student: `student@example.com / 123456`
- Admin: `admin@wordup.local / Admin123!`

## 1. Start PostgreSQL with Docker

From the repository root:

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan
docker compose up -d postgres
docker ps
```

Expected container:

```txt
wordup-postgres
```

## 2. Run the Backend

Open a terminal:

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan\backend\wordup-api
pnpm install
Copy-Item .env.example .env
```

Recommended backend `.env` values:

```env
DATABASE_URL="postgresql://wordup:wordup123@localhost:5432/wordup_db?schema=public"
JWT_SECRET="change-this-secret"
JWT_EXPIRES_IN="7d"
PORT=3000
FRONTEND_URL="http://localhost:5173"
```

Initialize Prisma and seed:

```powershell
pnpm prisma:generate
pnpm exec prisma migrate deploy
pnpm prisma:seed
```

Start backend:

```powershell
pnpm start:dev
```

Health check:

```powershell
Invoke-WebRequest http://localhost:3000/health
```

## 3. Run the Frontend

Open another terminal:

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan\frontend\wordup-web
pnpm install
Copy-Item .env.example .env
```

Frontend `.env`:

```env
VITE_API_BASE_URL="http://localhost:3000"
```

Start frontend:

```powershell
pnpm dev
```

Open:

```txt
http://localhost:5173
```

## 4. Quick Verification Checklist

1. Open `http://localhost:5173`.
2. Login with `student@example.com / 123456`.
3. Confirm student pages load and `/student/ai-assistant` can call the mock AI endpoint.
4. Logout.
5. Login with `admin@wordup.local / Admin123!`.
6. Confirm `/admin/dashboard` and `/admin/users` load.
7. Open Swagger at `http://localhost:3000/api/docs`.

## 5. Common Notes

1. The frontend now expects `VITE_API_BASE_URL` from env and no longer falls back to a hardcoded backend URL.
2. `pnpm prisma:seed` uses the local seed accounts above.
3. If the database was reset, rerun `pnpm exec prisma migrate deploy` and `pnpm prisma:seed`.
