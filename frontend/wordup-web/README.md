# WordUp Web

Frontend foundation for Prompt 9 of the English Vocabulary App MVP.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Redux Toolkit + RTK Query
- React Router
- Framer Motion
- React Hook Form + Zod
- Sonner

## Environment

Copy `.env.example` to `.env.local` and adjust if needed:

```bash
VITE_API_BASE_URL="http://localhost:3000"
```

If the backend is running on another local port for your machine, update `.env.local` only. Do not hardcode that into source files.

## Scripts

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
```

Default dev URL:

```text
http://localhost:5173
```

## Prompt 9 scope

This setup currently includes:

- App shell with notebook-style base theme
- Public, student, and admin route trees
- `ProtectedRoute` and `AdminRoute`
- Redux store, typed hooks, auth slice, and persisted auth session
- RTK Query `baseApi` with bearer token attach and automatic logout on `401`
- API slice skeletons for auth, topics, vocabularies, learning, reviews, favorites, quizzes, games, progress, and admin
- Placeholder pages/layouts ready for Prompt 10+

Detailed screen implementation and real feature UIs are intentionally deferred to later prompts.
