# Module Dependency

## Backend Modules

```txt
AppModule
 ├── ConfigModule
 ├── PrismaModule
 ├── AuthModule
 ├── UsersModule
 ├── TopicsModule
 ├── VocabulariesModule
 ├── LearningModule
 ├── ReviewsModule
 ├── FavoritesModule
 ├── QuizzesModule
 ├── GamesModule
 ├── ProgressModule
 ├── AdminModule
 └── AiModule
```

## Allowed Backend Dependencies

- Feature modules can depend on `PrismaModule`.
- `AuthModule` can depend on `UsersModule` if needed.
- `AdminModule` can call feature services or use PrismaService directly for admin CRUD.
- Avoid circular dependency.

## Frontend Modules

```txt
App
 ├── routes
 ├── store
 ├── services/baseApi
 ├── features/auth
 ├── features/topics
 ├── features/vocabularies
 ├── features/learning
 ├── features/favorites
 ├── features/quizzes
 ├── features/games
 ├── features/progress
 ├── components
 └── pages
```

## Allowed Frontend Flow

```txt
pages → components → RTK Query hooks → baseApi
```

Avoid:

```txt
components → direct axios call
pages → duplicated fetch logic
```
