# Code Graph

Use this file if CodeGraph is not available.

## Backend Dependency Direction

```txt
Controller → Service → PrismaService → PostgreSQL
```

Backend modules:

```txt
AuthModule
UsersModule
TopicsModule
VocabulariesModule
LearningModule
ReviewsModule
FavoritesModule
QuizzesModule
GamesModule
ProgressModule
AdminModule
AiModule
```

## Frontend Dependency Direction

```txt
Page → Component → RTK Query Hook → baseApi → Backend API
```

## Auth Flow

```txt
LoginPage → authApi.login → POST /auth/login → accessToken + user → authSlice → ProtectedRoute → baseApi Bearer token
```

## Learning Flow

```txt
StudentDashboardPage → learningApi.getToday → GET /learning/today → TodayWordCard → learningApi.submit → POST /learning/submit → Progress update
```

## Admin CRUD Flow

```txt
AdminVocabularyPage → AdminFormModal → RTK mutation → Admin backend route → PrismaService → PostgreSQL
```
