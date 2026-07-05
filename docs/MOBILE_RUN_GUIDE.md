# MOBILE RUN GUIDE

## 1. Start backend first

Run backend before opening the mobile app.

Backend repo:

- `backend/wordup-api`

Command:

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan\backend\wordup-api
npm run start:dev
```

Quick health checks:

```powershell
Invoke-WebRequest http://127.0.0.1:3000/health
Invoke-WebRequest http://192.168.x.x:3000/health
```

During the July 4, 2026 device run, the main false-negative came from backend `3000` not running anymore. Always verify health before blaming the mobile app.

## 2. Find the PC LAN IP

Windows:

```powershell
ipconfig
```

or:

```powershell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -like '192.168.*' -or $_.IPAddress -like '10.*'}
```

Use the IPv4 address of the PC hosting the backend.

Verified example from the latest physical-device run:

```text
192.168.1.21
```

## 3. Create or update `mobile/wordup-mobile/.env`

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan\mobile\wordup-mobile
Copy-Item .env.example .env -ErrorAction SilentlyContinue
```

Set:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.x.x:3000
```

Verified example:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.21:3000
```

## 4. Verify phone/emulator can reach backend

### Physical phone

- Phone and PC must be on the same Wi-Fi
- Open this URL in the phone browser:

```text
http://<PC_LAN_IP>:3000/health
```

- If browser cannot open it, do not continue to Expo yet

### Android emulator

- If you only test inside the emulator, `http://10.0.2.2:3000` can also work
- If you want the same setup as the physical phone, keep using the LAN IP

## 5. Run mobile app

```powershell
cd D:\english-vocabulary-app\wordup_codex_plan\mobile\wordup-mobile
npm install
npm run typecheck
npx expo start --port 8083
```

Latest verified run:

- `npm run typecheck`: `PASS`
- `npx expo start --port 8083`: `PASS`

## 6. Demo account

- `student@example.com / 123456`

## 7. Mobile runtime behavior to expect

- When backend/LAN is healthy, the student flows should work on device
- If backend becomes unreachable, mobile requests now time out after about `15s`
- Timeout/fetch errors now surface clearer UI messages instead of leaving actions ambiguous

## 8. Troubleshooting

### `Network request failed`

Check these in order:

1. Backend still running on port `3000`
2. `.env` uses the correct current LAN IP
3. Phone and PC are still on the same Wi-Fi
4. Windows Firewall is not blocking port `3000`

### Expo bundle opens but login fails

This happened once during the latest run because backend had stopped listening on `3000`.

Re-check:

```powershell
Invoke-WebRequest http://127.0.0.1:3000/health
```

If that fails, restart backend first.

### Expo Go opens but phone browser cannot open `/health`

Possible causes:

- wrong LAN IP
- phone not on the same Wi-Fi
- firewall blocking inbound traffic on `3000`

### Port `8083` already busy

Stop the old Expo process or rerun:

```powershell
npx expo start --port 8083
```
