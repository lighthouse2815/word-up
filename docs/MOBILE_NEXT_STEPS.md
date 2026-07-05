# MOBILE NEXT STEPS

## Immediate follow-up

- Repeat the same device checklist on at least one Android emulator
- Repeat the same checklist on one smaller-screen device or simulator, not just the login screen
- Re-run the `Review` screen when the backend returns a naturally empty due-list so the true empty-from-API state is also verified

## Reliability follow-up

- Keep backend uptime visible during device demos because a stopped backend caused the main false-negative in this run
- Consider adding a lightweight backend status banner or preflight health probe before login/demo sessions
- Keep the current `15s` request timeout and clear network error messages so device failures are diagnosable

## Demo readiness follow-up

- Use the current run guide to refresh `.env` whenever the PC LAN IP changes
- Before each demo, verify both:
  - `http://127.0.0.1:3000/health`
  - `http://<PC_LAN_IP>:3000/health`
- Demo on the same tested path first:
  - physical Android phone
  - Expo Go
  - backend running on port `3000`
