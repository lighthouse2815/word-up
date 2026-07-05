# MOBILE FINAL REPORT

## Scope

- Repo scope tested: `mobile/wordup-mobile`
- No backend/web code changes were made for this round
- Only mobile-side runtime validation and a small mobile reliability fix were applied

## Test Environment

- Date: `2026-07-04`
- Device tested: physical Android phone `SM-G988B` via Expo Go
- ADB device id: `R5CN204E8QF`
- Backend URL used by mobile: `http://192.168.1.21:3000`
- Mobile `.env` used:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.21:3000
```

## Preparation Results

- Backend local health check: `PASS`
- Backend LAN health check from PC: `PASS`
- Phone browser opened `http://192.168.1.21:3000/health`: `PASS`
- Typecheck before device run: `PASS`
- Metro on `8083`: `PASS`

## Mobile Fixes Applied

### 1. Mobile network timeout

File:

- `mobile/wordup-mobile/src/services/baseApi.ts`

Change:

- Added RTK Query request timeout: `15000ms`

Reason:

- When backend is down or unreachable, the app should fail fast instead of leaving action buttons blocked for too long.

### 2. Clearer mobile API error messages

File:

- `mobile/wordup-mobile/src/utils/api-error.ts`

Change:

- Added explicit handling for:
  - `TIMEOUT_ERROR`
  - `FETCH_ERROR`

Reason:

- Device testing showed that backend/network issues were much easier to diagnose when the UI surfaced concrete LAN/backend/firewall guidance.

## Root Cause Found During Device Test

The main blocker seen early in the run was not a mobile POST bug. The backend process on the PC had stopped listening on port `3000`, which caused fresh login/mutation requests from the phone to fail. After restarting the backend, the mobile flows passed on the same physical device.

## Checklist Results

| # | Flow | Result | Notes |
|---|------|--------|-------|
| 1 | Login `student@example.com / 123456` | PASS | Login succeeded on physical device after backend was confirmed running |
| 2 | Dashboard load | PASS | Student dashboard rendered normally |
| 3 | Speaker button no crash | PASS | App stayed stable after tapping speaker |
| 4 | Submit `Da biet / Chua nho / Kho` | PASS | All 3 dashboard learning actions advanced to next words |
| 5 | Add favorite from dashboard | PASS | `Yeu thich` changed to `Da luu` |
| 6 | Topics load | PASS | Topics list loaded from API |
| 7 | Topic detail | PASS | Topic detail screen opened and loaded vocabulary list |
| 8 | Vocabulary detail | PASS | Vocabulary detail opened correctly |
| 9 | Favorite vocabulary from detail | PASS | `Luu favorite` changed to `Da luu` |
| 10 | Flashcards flip + submit | PASS | Card flipped and `Nho` submit advanced to next card |
| 11 | Review empty/due state no crash | PARTIAL | Due-state and completion-state passed; true empty-from-API state was not naturally available in this dataset |
| 12 | Quizzes load + submit | PASS | Quiz detail loaded and result card returned score/XP |
| 13 | Matching game pair + submit | PASS | Pair created and result card returned score/XP |
| 14 | Favorites update note/delete | PASS | Note updated and one favorite deleted successfully |
| 15 | Progress load | PASS | Overview/topic progress/study logs rendered |
| 16 | Achievements load | PASS | Achievements list rendered |
| 17 | Profile update | PASS | Profile PATCH succeeded; level was changed to `A9` then restored to `A1` |
| 18 | AI Assistant send word + receive response | PASS | Sent `forest` and received response card |
| 19 | Logout | PASS | Returned to login screen |
| 20 | Small-screen layout check | PARTIAL | Spot-check with `adb shell wm size 720x1280` on login screen showed no obvious break; full small-screen sweep across every screen was not repeated |

## Important Runtime Notes

- A failing login during this run was traced to backend downtime, not to a mobile-only API contract bug.
- Expo Go session remained stable across the tested flows once backend `3000` was available again.
- The device and PC were able to communicate over LAN correctly.

## Final Status

- Device tested: `SM-G988B` physical Android
- API base URL used: `http://192.168.1.21:3000`
- Typecheck: `PASS`
- Metro: `PASS`
- Mobile ready for demo: `CO`

Condition:

- Keep backend running on `http://0.0.0.0:3000` or `http://localhost:3000`
- Keep mobile `.env` pointed at the current PC LAN IP
