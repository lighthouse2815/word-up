# Request Flow

## Login Request Flow

```txt
User enters email/password
  ↓
LoginPage validates form with Zod
  ↓
authApi.login mutation
  ↓
POST /auth/login
  ↓
AuthController
  ↓
AuthService validates password
  ↓
JWT generated
  ↓
Frontend stores token/user in authSlice
  ↓
Navigate by role:
  STUDENT → /student/dashboard
  ADMIN → /admin/dashboard
```

## Protected API Flow

```txt
RTK Query request
  ↓
baseApi reads token
  ↓
Authorization: Bearer <token>
  ↓
NestJS JwtAuthGuard
  ↓
Controller → Service → PrismaService
```

## Daily Learning Flow

```txt
Student opens dashboard
  ↓
GET /learning/today
  ↓
LearningService finds words
  ↓
Return vocabulary cards
  ↓
Student submits status
  ↓
POST /learning/submit
  ↓
Update progress, study log, XP
```

## Review Flow

```txt
Student opens review page
  ↓
GET /reviews/due
  ↓
Return words with nextReviewAt <= now
  ↓
Student marks HARD / GOOD / EASY
  ↓
POST /reviews/submit
  ↓
Update nextReviewAt
```

## Admin Vocabulary CRUD Flow

```txt
Admin opens vocabularies page
  ↓
GET /vocabularies
  ↓
Admin opens form
  ↓
POST/PATCH /admin/vocabularies
  ↓
RolesGuard checks ADMIN
  ↓
Service → PrismaService
  ↓
RTK Query invalidates cache
```

## AI Flow

MVP: return mock response.

Production later: frontend calls backend; backend calls AI provider using secret key from server environment.
