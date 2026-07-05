# 06 - Code Review Report

## Overall Status

```txt
PASS WITH MINOR WARNINGS
```

No blocking issue remains after the final integration patch. The review found three real integration bugs and they were fixed during this pass.

## 1. Database Review

| Priority | File | Problem | Resolution |
|---|---|---|---|
| Medium | `backend/wordup-api/.env.example` | Example `DATABASE_URL` did not match `docker-compose.yml`, which could break first-time local setup. | Updated the example URL to `postgresql://wordup:wordup123@localhost:5432/wordup_db?schema=public`. |
| Low | `backend/wordup-api/prisma/schema.prisma` | No schema-level issue found in this review pass. | `prisma migrate status` reported the database as up to date and `pnpm prisma:seed` completed successfully. |

## 2. Backend Review

| Priority | File | Problem | Resolution |
|---|---|---|---|
| High | `backend/wordup-api/src/common/filters/http-exception.filter.ts` | Error responses did not include the required `data` field, so the shared response contract was inconsistent on failures. | Added `data: null` to exception responses while preserving the existing diagnostics. |
| Low | `backend/wordup-api/src/auth/auth.module.ts`, `backend/wordup-api/src/auth/strategies/jwt.strategy.ts` | Review check only. | Verified `JWT_SECRET` is loaded from env via `ConfigService.getOrThrow(...)`, not hardcoded. |
| Low | `backend/wordup-api/src/**/admin-*.controller.ts`, `backend/wordup-api/src/admin/admin.controller.ts`, `backend/wordup-api/src/achievements/achievements.controller.ts`, `backend/wordup-api/src/users/admin-users.controller.ts` | Review check only. | Verified admin APIs use `JwtAuthGuard`, `RolesGuard`, and `@Roles(Role.ADMIN)`. |
| Low | `backend/wordup-api/src/auth/auth.service.ts`, `backend/wordup-api/src/auth/strategies/jwt.strategy.ts`, `backend/wordup-api/src/users/users.service.ts` | Review check only. | Verified `passwordHash` is stripped from returned user payloads. |

## 3. Frontend Review

| Priority | File | Problem | Resolution |
|---|---|---|---|
| High | `frontend/wordup-web/src/services/baseApi.ts` | API base URL still had a hardcoded localhost fallback, which violated the env-only requirement and could mask bad configuration. | Removed the hardcoded fallback and now read `VITE_API_BASE_URL` directly from env. |
| Medium | `frontend/wordup-web/src/pages/admin/AdminSettingsPage.tsx` | Admin settings page still displayed a hardcoded backend URL fallback. | Replaced it with env-driven output and an explicit missing-config message. |
| Low | `frontend/wordup-web/src/routes/AppRoutes.tsx`, `frontend/wordup-web/src/components/layout/ProtectedRoute.tsx`, `frontend/wordup-web/src/components/layout/AdminRoute.tsx`, `frontend/wordup-web/src/features/auth/authSlice.ts`, `frontend/wordup-web/src/services/baseApi.ts` | Review check only. | Verified protected routing, session persistence, logout cleanup, and 401 auto-logout behavior in the browser. |

## 4. Security Review

- [x] Password uses bcrypt.
- [x] JWT secret is not hardcoded.
- [x] Password hash is never returned.
- [x] Admin APIs use role guard.
- [x] AI keys are not in frontend.
- [x] CORS is configured in `src/main.ts`.
- [x] Inputs are validated with DTO validators.

## 5. Build/Test Result

### Backend

```txt
Command: pnpm build
Result: PASS
Errors: None
```

Additional verification:

```txt
pnpm exec prisma migrate status -> Database schema is up to date
pnpm prisma:seed -> PASS
/health -> 200
/api/docs -> 200
```

### Frontend

```txt
Command: pnpm build
Result: PASS
Errors: None
Warning: One production chunk is 842.70 kB after minification
```

## 6. Remaining Warnings

1. Vite still warns that the main frontend chunk is larger than 500 kB. The likely cause is that public, student, and admin routes are bundled together. A safe follow-up is route splitting with `React.lazy` and `Suspense`.
2. Prisma prints a deprecation warning for the `package.json#prisma` seed configuration. This does not break the current build or seed flow, but it should be migrated to the newer Prisma config format later.

## 7. Next Fix Prompt

```txt
Optimize frontend bundle size without changing behavior. Introduce route-level lazy loading for public, student, and admin route groups with React.lazy/Suspense, keep existing auth/redirect behavior unchanged, and verify pnpm build still passes.
```
