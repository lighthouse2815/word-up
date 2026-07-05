# AGENTS.md

## Project

WordUp is an English vocabulary learning web app with a notebook/cute/pastel/hand-drawn UI.

## Required Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Redux Toolkit
- RTK Query
- React Router
- Framer Motion
- Lucide Icons
- React Hook Form
- Zod
- Sonner

### Backend

- NestJS
- TypeScript
- Prisma
- PostgreSQL
- JWT
- bcrypt
- Swagger
- class-validator
- class-transformer

## Architecture Rules

### Backend

Backend must follow:

```txt
Controller → Service → PrismaService → PostgreSQL
```

Rules:

- Do not put business logic inside controllers.
- Controllers only receive requests, validate access, and call services.
- Services contain business logic.
- PrismaService is the only database access layer in MVP.
- Use DTOs with class-validator.
- Use JWT guard for protected APIs.
- Use RolesGuard for admin APIs.
- Never return `passwordHash` to frontend.
- Never hardcode secrets.
- Use Swagger decorators.
- Use consistent API response format:

```json
{
  "success": true,
  "message": "OK",
  "data": {}
}
```

### Frontend

- Use Redux Toolkit for auth state.
- Use RTK Query for API calls and cache.
- Do not call APIs directly in components if an RTK Query endpoint exists.
- Use React Router.
- Use ProtectedRoute for logged-in pages.
- Use AdminRoute for admin-only pages.
- Avoid `any` unless absolutely necessary.
- Keep components small and reusable.
- Use real UI components, not a single screenshot background.

### UI Rules

- Notebook / cute / pastel / hand-drawn.
- Cream paper background.
- Subtle notebook lines.
- Soft rounded paper cards.
- Sticky notes.
- Tape decorations.
- Hand-drawn style icons.
- Cute illustrations.
- Light motion with Framer Motion.
- Responsive desktop/tablet/mobile.

### Asset Rules

- Prefer SVG assets when available.
- Use PNG 4K only when SVG is unavailable.
- Place assets under `assets/wordup_notebook_asset_pack`.
- If an asset is missing, create a CSS placeholder and add TODO comment.

### Workflow Rules

1. Read relevant docs in `docs/`.
2. Update docs first if requirements changed.
3. Implement backend endpoint.
4. Test endpoint in Swagger.
5. Add RTK Query endpoint.
6. Build frontend page/component.
7. Connect UI to real API.
8. Run lint/build if available.
9. Update task checklist.
