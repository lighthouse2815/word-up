# 07 - Deploy and Environment Plan

## Backend Environment Variables

Create `backend/wordup-api/.env.example`:

```txt
DATABASE_URL="postgresql://user:password@localhost:5432/wordup?schema=public"
JWT_SECRET="change-this-secret"
JWT_EXPIRES_IN="7d"
PORT=3000
FRONTEND_URL="http://localhost:5173"
AI_PROVIDER="mock"
AI_API_KEY=""
```

## Frontend Environment Variables

Create `frontend/wordup-web/.env.example`:

```txt
VITE_API_BASE_URL="http://localhost:3000"
```

## Suggested Deploy

```txt
Frontend: Cloudflare Pages / Vercel / Netlify
Backend: Render / Railway / Fly.io / Azure App Service
Database: Supabase / Neon / Railway PostgreSQL
Storage later: Cloudinary / S3
```

## Security Notes

- Do not expose `JWT_SECRET`.
- Do not expose `AI_API_KEY`.
- Do not put AI key in frontend env.
- Use HTTPS in production.
- Configure CORS with real frontend domain.
