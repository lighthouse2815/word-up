# MOBILE TEST CHECKLIST

## Setup verification

- [ ] `mobile/wordup-mobile` exists
- [ ] Expo app starts with `npm run start`
- [ ] `npm run typecheck` passes
- [ ] `.env` is configured with reachable backend base URL

## Auth flow

- [ ] Login screen opens first when there is no stored session
- [ ] Register screen is reachable from login
- [ ] Student login works with `student@example.com / 123456`
- [ ] Access token is saved in SecureStore after login
- [ ] App restores student session after restart
- [ ] Invalid token causes logout on `401`
- [ ] Admin login is blocked in mobile MVP

## Student shell

- [ ] Bottom tabs render: Home, Topics, Review, Favorites, Profile
- [ ] Dashboard loads `learning/today`
- [ ] Dashboard loads `progress/overview`
- [ ] Topics screen loads `topics`
- [ ] Topic detail loads `topics/:id` and `topics/:id/vocabularies`
- [ ] Vocabulary detail loads `vocabularies/:id`
- [ ] Review screen loads `reviews/due`
- [ ] Favorites screen loads `favorites`
- [ ] Quizzes screen loads `quizzes`
- [ ] Quiz detail loads `quizzes/:id`
- [ ] Matching game screen loads `games/matching`
- [ ] Progress screen loads overview + topics + achievements
- [ ] Achievements screen loads `progress/achievements`
- [ ] AI Assistant screen posts to `ai/explain-word`

## UI quality

- [ ] Notebook/pastel palette is visible on all key screens
- [ ] Rounded paper cards render consistently
- [ ] Loading state is visible while queries are pending
- [ ] Empty state is visible when APIs return empty lists
- [ ] Error state is visible and readable when API calls fail
- [ ] Layout remains usable on narrow mobile screens

## Next-step regression targets

- [ ] Add submit flows without breaking auth bootstrap
- [ ] Keep backend API contract unchanged
- [ ] Keep scope inside `mobile/wordup-mobile` unless a real blocker appears
