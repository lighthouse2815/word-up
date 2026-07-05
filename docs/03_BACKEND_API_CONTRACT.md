# 03 - Backend API Contract

## Backend Stack

```txt
NestJS + TypeScript + Prisma + PostgreSQL
```

## Common Response Format

```json
{
  "success": true,
  "message": "OK",
  "data": {}
}
```

## Auth API

```txt
POST /auth/register
POST /auth/login
GET  /auth/me
```

Register body:

```json
{
  "fullName": "Linh",
  "email": "student@example.com",
  "password": "123456"
}
```

Login body:

```json
{
  "email": "student@example.com",
  "password": "123456"
}
```

## Users API

```txt
GET   /users/me
PATCH /users/me
PATCH /users/me/password
```

Student social profile view:

```txt
GET /social/profiles/:userId
```

## Topics API

Public:

```txt
GET /topics
GET /topics/:id
GET /topics/:id/vocabularies
```

Admin:

```txt
POST   /admin/topics
PATCH  /admin/topics/:id
DELETE /admin/topics/:id
```

## Vocabularies API

Public:

```txt
GET /vocabularies?keyword=&topicId=&level=&page=&limit=
GET /vocabularies/:id
```

Admin:

```txt
POST   /admin/vocabularies
PATCH  /admin/vocabularies/:id
DELETE /admin/vocabularies/:id
```

Vocabulary detail must return word, phonetic, partOfSpeech, vietnameseMeaning, englishDefinition, audioUrl, imageUrl, level, difficulty, topic and examples.

## Learning API

```txt
GET  /learning/today
POST /learning/submit
GET  /learning/history?from=&to=
```

GET `/learning/today` should return words based on user's dailyGoal. Prioritize words the user has never learned. If not enough, include words with status `LEARNING` or `DIFFICULT`.

POST `/learning/submit` body:

```json
{
  "vocabularyId": "uuid",
  "status": "REMEMBERED",
  "isCorrect": true
}
```

Effects:

- Create or update `UserVocabularyProgress`.
- Update correct/wrong/review counts.
- Update today's `StudyLog`.
- Add XP.

GET `/learning/history?from=&to=` returns the logged-in user's study history from `StudyLog`.

Each item should include:

- `date`
- `newWordsLearned`
- `wordsReviewed`
- `quizzesDone`
- `gamesPlayed`
- `xpEarned`

## Reviews API

```txt
GET  /reviews/due
POST /reviews/submit
```

POST `/reviews/submit` body:

```json
{
  "vocabularyId": "uuid",
  "result": "GOOD"
}
```

Review schedule:

| Result | Next Review |
|---|---|
| HARD | +1 day |
| GOOD | +3 days |
| EASY | +7 days |

## Favorites API

```txt
GET    /favorites
POST   /favorites/:vocabularyId
DELETE /favorites/:vocabularyId
PATCH  /favorites/:vocabularyId/note
```

## Quizzes API

```txt
GET  /quizzes
GET  /quizzes/:id
POST /quizzes/:id/submit
```

Submit body:

```json
{
  "answers": [
    {
      "questionId": "uuid",
      "selectedAnswer": "B"
    }
  ],
  "durationSeconds": 120
}
```

## Games API

```txt
GET  /games/matching
GET  /games/matching/:id
POST /games/matching/:id/submit
```

## Progress API

```txt
GET /progress/overview
GET /progress/calendar
GET /progress/topics
GET /progress/achievements
GET /progress/leaderboard
```

Overview response should include totalLearnedWords, rememberedWords, difficultWords, favoriteWords, currentStreak, totalXp, quizAccuracy and todayGoalProgress.

GET `/progress/achievements` can be the MVP endpoint for the student achievements page. It should return:

- all available achievements
- which achievements the current user has earned
- earned date if available

GET `/progress/leaderboard` should rank active students by:

1. `totalXp` desc
2. `currentStreak` desc
3. `createdAt` asc

Response should include top users plus the current user's own rank.

## Social API

All social APIs require login.

```txt
GET   /social/users?keyword=&limit=
GET   /social/profiles/:userId
GET   /social/friends
GET   /social/friend-requests
POST  /social/friend-requests/:targetUserId
PATCH /social/friend-requests/:connectionId
GET   /social/chat/world?limit=
POST  /social/chat/world
GET   /social/chat/direct/:friendId?limit=
POST  /social/chat/direct/:friendId
```

Friend request rules:

- user cannot send request to self
- user cannot send request if already friends
- one normalized pair should be reused for resend/accept/decline
- only the receiving side can accept or decline a pending request

World chat rules:

- latest messages first or oldest-first after service normalization, but response order must be consistent
- message must be validated and trimmed
- only active logged-in users can post

Direct chat rules:

- sender and recipient must already be friends
- user can only read/send messages in conversations involving themself
- response should include friend summary and message list

## Admin API

All admin routes require role `ADMIN`.

```txt
GET    /admin/users
GET    /admin/statistics
POST   /admin/topics
PATCH  /admin/topics/:id
DELETE /admin/topics/:id
POST   /admin/vocabularies
PATCH  /admin/vocabularies/:id
DELETE /admin/vocabularies/:id
POST   /admin/quizzes
PATCH  /admin/quizzes/:id
DELETE /admin/quizzes/:id
```

## AI API

MVP can return mock responses. Later connect real AI through backend only.

```txt
POST /ai/explain-word
POST /ai/generate-examples
POST /ai/generate-quiz
POST /ai/study-suggestion
```

Never expose AI API keys in frontend.
