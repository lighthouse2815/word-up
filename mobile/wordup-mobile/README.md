# WordUp Mobile

Expo + React Native student app for WordUp, scoped to `mobile/wordup-mobile`.

## Current status

- Student MVP screens are implemented:
  - Login
  - Register
  - Dashboard
  - Topics
  - Topic detail
  - Vocabulary detail
  - Flashcards
  - Review
  - Quizzes
  - Quiz detail
  - Matching game
  - Favorites
  - Progress
  - Achievements
  - Profile
  - AI Assistant
- State/data stack:
  - Redux Toolkit
  - RTK Query
  - React Navigation
  - Expo SecureStore session persistence
  - `expo-speech`
- Auth behavior:
  - login/register store session in SecureStore
  - app restores session on restart
  - any API `401` triggers logout and clears stored auth state
- API base URL:
  - mobile source now reads `EXPO_PUBLIC_API_BASE_URL` from env
  - no `localhost` fallback is hardcoded in source

## Run

1. Start the backend first.
2. Create `.env` inside `mobile/wordup-mobile`:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.x.x:3000
```

3. Install and verify:

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan\mobile\wordup-mobile
npm install
npm run typecheck
```

4. Start Expo:

```powershell
npx expo start
```

If Expo port `8081` is busy:

```powershell
npx expo start --port 8083
```

## Important mobile networking note

- Do not use `localhost` or `127.0.0.1` from a physical phone.
- Android emulator can use `http://10.0.2.2:3000` if you want emulator-only testing.
- Physical Android/iPhone devices should use your computer LAN IP, for example:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.23:3000
```

## Demo account

- `student@example.com / 123456`

## Related docs

- [docs/MOBILE_RUN_GUIDE.md](D:/english-vocabulary-app/wordup_codex_plan/docs/MOBILE_RUN_GUIDE.md)
- [docs/MOBILE_FINAL_REPORT.md](D:/english-vocabulary-app/wordup_codex_plan/docs/MOBILE_FINAL_REPORT.md)
- [docs/MOBILE_NEXT_STEPS.md](D:/english-vocabulary-app/wordup_codex_plan/docs/MOBILE_NEXT_STEPS.md)
- [docs/MOBILE_API_USAGE.md](D:/english-vocabulary-app/wordup_codex_plan/docs/MOBILE_API_USAGE.md)
