# MOBILE API USAGE

## Base URL

Mobile app reads:

```env
EXPO_PUBLIC_API_BASE_URL
```

There is no `localhost` fallback hardcoded in mobile source anymore. Configure `.env` before running on emulator or device.

## Auth

- `POST /auth/register`
  - used by `RegisterScreen`
- `POST /auth/login`
  - used by `LoginScreen`
- `GET /auth/me`
  - used during auth bootstrap refresh after a stored session is restored

## Student content and learning

- `GET /learning/today`
  - used by `DashboardScreen`
  - used by `FlashcardsScreen`
- `POST /learning/submit`
  - used by `DashboardScreen`
  - used by `FlashcardsScreen`
- `GET /topics`
  - used by `TopicsScreen`
- `GET /topics/:id`
  - used by `TopicDetailScreen`
- `GET /topics/:id/vocabularies`
  - used by `TopicDetailScreen`
- `GET /vocabularies/:id`
  - used by `VocabularyDetailScreen`

## Review and favorites

- `GET /reviews/due`
  - used by `ReviewScreen`
- `POST /reviews/submit`
  - used by `ReviewScreen`
- `GET /favorites`
  - used by `DashboardScreen`
  - used by `VocabularyDetailScreen`
  - used by `FavoritesScreen`
- `POST /favorites/:vocabularyId`
  - used by `DashboardScreen`
  - used by `VocabularyDetailScreen`
- `DELETE /favorites/:vocabularyId`
  - used by `FavoritesScreen`
- `PATCH /favorites/:vocabularyId/note`
  - used by `FavoritesScreen`

## Quizzes and games

- `GET /quizzes`
  - used by `QuizzesScreen`
- `GET /quizzes/:id`
  - used by `QuizDetailScreen`
- `POST /quizzes/:id/submit`
  - used by `QuizDetailScreen`
- `GET /games/matching`
  - used by `MatchingGameScreen`
- `GET /games/matching/:id`
  - used by `MatchingGameScreen`
- `POST /games/matching/:id/submit`
  - used by `MatchingGameScreen`

## Progress and profile

- `GET /progress/overview`
  - used by `DashboardScreen`
  - used by `ProgressScreen`
- `GET /progress/calendar`
  - used by `ProgressScreen`
- `GET /progress/topics`
  - used by `ProgressScreen`
- `GET /progress/achievements`
  - used by `AchievementsScreen`
  - used by `ProgressScreen`
- `GET /users/me`
  - used by `ProfileScreen`
- `PATCH /users/me`
  - used by `ProfileScreen`
- `PATCH /users/me/password`
  - used by `ProfileScreen`

## AI

- `POST /ai/explain-word`
  - used by `AiAssistantScreen`

## Auth storage and failure handling

- Access token and user summary are persisted in Expo SecureStore.
- RTK Query attaches `Authorization: Bearer <token>` automatically.
- Any `401` response logs the user out and clears stored auth state.
