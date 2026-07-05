# MOBILE APP PLAN

## Goal

Add a student-focused WordUp mobile app in `mobile/wordup-mobile` without changing backend or web unless strictly required.

## Locked scope for this step

- Create Expo project
- Setup TypeScript app structure
- Setup Redux Toolkit store
- Setup RTK Query base API
- Setup React Navigation
- Setup SecureStore auth persistence
- Setup auth flow skeleton
- Setup student navigation shell
- Setup notebook/cute/pastel mobile UI direction
- Write mobile docs

## Explicitly out of scope in this step

- Admin mobile
- Backend changes
- Web frontend changes
- Full student feature completion
- Full quiz/game/review submission flows
- Polish animation pass

## Implemented now

- Expo app scaffolded under `mobile/wordup-mobile`
- Style tokens for notebook/pastel mobile UI
- Auth bootstrap from SecureStore
- RTK Query `baseApi` with JWT header injection and 401 logout handling
- Auth screens:
  - Login
  - Register
- Student shell:
  - Tabs: Dashboard, Topics, Review, Favorites, Profile
  - Stack: Topic detail, Vocabulary detail, Flashcards, Quizzes, Quiz detail, Matching game, Progress, Achievements, AI Assistant
- Read-only/early-stage API wiring for the main student surfaces

## Next recommended implementation order

1. Finish vocabulary learning actions:
   - `POST /learning/submit`
   - favorite toggle from dashboard/detail
2. Build flashcard session UX
3. Build review submit flow
4. Build quiz submit flow
5. Build matching game play flow
6. Add progress calendar + achievements polish
7. Add profile edit + password change
8. Add mobile visual polish and assets

## UI direction

- Cream paper background
- Pastel yellow, pink, blue, green accents
- Rounded paper cards
- Clear loading / empty / error states
- Mobile-first spacing and navigation
- Same spirit as web, not 1:1 clone
