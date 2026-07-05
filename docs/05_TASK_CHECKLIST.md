# 05 - Task Checklist

## Phase 1 - Planning

- [ ] Create/update `AGENTS.md`
- [ ] Review docs
- [ ] Create `.codex/skills/*/SKILL.md`

## Phase 2 - Backend Setup

- [ ] Create NestJS project in `backend/wordup-api`
- [ ] Install backend packages
- [ ] Configure ConfigModule, CORS, Helmet, Swagger, ValidationPipe
- [ ] Create PrismaModule and PrismaService
- [ ] Create common response format and exception filter

## Phase 3 - Database

- [ ] Create `prisma/schema.prisma`
- [ ] Add all required models/enums/relations/constraints
- [ ] Create `.env.example`
- [ ] Create `prisma/seed.ts`
- [ ] Seed admin, student, topics, vocabulary, examples, quizzes, matching game
- [ ] Run Prisma generate/migrate/seed

## Phase 4 - Backend Features

- [ ] Auth + User
- [ ] Topic + Vocabulary
- [ ] Learning + Review + Favorite
- [ ] Quiz + Game + Progress
- [ ] Admin APIs
- [ ] AI mock APIs
- [x] Social APIs (public profile, friends, chats, leaderboard)

## Phase 5 - Frontend Setup

- [ ] Create Vite React TS app
- [ ] Install Tailwind and UI packages
- [ ] Install Redux Toolkit + RTK Query
- [ ] Create store/baseApi/authSlice/API slices
- [ ] Create ProtectedRoute/AdminRoute

## Phase 6 - Frontend Student

- [ ] Login/Register
- [ ] StudentLayout
- [ ] Dashboard notebook UI
- [ ] Topics
- [ ] Vocabulary detail
- [ ] Flashcards
- [ ] Review
- [ ] Quiz
- [ ] Matching game
- [ ] Favorites
- [ ] Study plan
- [ ] Progress
- [ ] Profile
- [ ] AI mock chat
- [x] Community + public profile
- [x] World chat + private friend chat
- [x] Leaderboard

## Phase 7 - Frontend Admin

- [ ] AdminLayout
- [ ] Admin dashboard
- [ ] Users management
- [ ] Topics CRUD
- [ ] Vocabularies CRUD
- [ ] Quizzes CRUD
- [ ] Games CRUD
- [ ] Statistics

## Phase 8 - Integration

- [ ] Configure backend/frontend env
- [ ] Test register/login
- [ ] Test student learning flow
- [ ] Test favorites/quiz/game/progress
- [ ] Test admin CRUD
- [ ] Fix CORS/token/type/build issues

## Phase 9 - Review

- [ ] Run backend build
- [ ] Run frontend build
- [ ] Review schema/security/responsive/code structure
- [ ] Create `docs/06_CODE_REVIEW_REPORT.md`
