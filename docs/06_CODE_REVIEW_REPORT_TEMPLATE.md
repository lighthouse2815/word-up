# 06 - Code Review Report Template

## Overall Status

```txt
PASS / NEEDS FIXES / BLOCKED
```

## 1. Database Review

| Priority | File | Problem | Suggested Fix |
|---|---|---|---|
| High | `prisma/schema.prisma` | ... | ... |

## 2. Backend Review

| Priority | File | Problem | Suggested Fix |
|---|---|---|---|
| High | `src/auth/auth.service.ts` | ... | ... |

## 3. Frontend Review

| Priority | File | Problem | Suggested Fix |
|---|---|---|---|
| Medium | `src/pages/student/DashboardPage.tsx` | ... | ... |

## 4. Security Review

- [ ] Password uses bcrypt.
- [ ] JWT secret is not hardcoded.
- [ ] Password hash is never returned.
- [ ] Admin APIs use role guard.
- [ ] AI keys are not in frontend.
- [ ] CORS is configured properly.
- [ ] Inputs are validated.

## 5. Build/Test Result

### Backend

```txt
Command:
Result:
Errors:
```

### Frontend

```txt
Command:
Result:
Errors:
```

## 6. Next Fix Prompt

```txt
Use this section to write the next prompt for Codex.
```
