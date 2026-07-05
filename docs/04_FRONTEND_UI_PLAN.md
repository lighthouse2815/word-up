# 04 - Frontend UI Plan

## Frontend Stack

```txt
React + TypeScript + Vite + Tailwind CSS
Redux Toolkit + RTK Query
React Router
Framer Motion
Lucide Icons
React Hook Form + Zod
Sonner
```

## UI Style

```txt
Notebook / cute / pastel / hand-drawn
```

## Color Direction

```txt
Cream paper: #FFF9EC
Yellow pastel: #FFE89A
Pink pastel: #FFB6C8
Blue pastel: #B8DDF8
Green pastel: #BEE8C5
Navy text: #17324D
Brown line: #B78B5E
```

## Routes

Public:

```txt
/
/login
/register
/forgot-password
```

Student:

```txt
/student/dashboard
/student/topics
/student/topics/:id
/student/vocabularies/:id
/student/flashcards
/student/review
/student/quizzes
/student/quizzes/:id
/student/games/matching
/student/favorites
/student/study-plan
/student/progress
/student/achievements
/student/profile
/student/community
/student/community/:id
/student/chat
/student/leaderboard
/student/ai-assistant
```

Admin:

```txt
/admin/dashboard
/admin/users
/admin/topics
/admin/vocabularies
/admin/quizzes
/admin/games
/admin/achievements
/admin/statistics
/admin/settings
```

## Frontend Folder Structure

```txt
src/
  app/
    store.ts
    hooks.ts
  services/
    baseApi.ts
  features/
    auth/
    topics/
    vocabularies/
    learning/
    favorites/
    quizzes/
    games/
    progress/
    achievements/
    social/
  components/
    common/
    layout/
    dashboard/
    vocabulary/
    flashcard/
    quiz/
    admin/
  pages/
    public/
    student/
    admin/
  routes/
    AppRoutes.tsx
  types/
    requests.ts
    responses.ts
```

## Dashboard Layout

The dashboard should visually match the selected notebook-style reference, but it must be built with real components.

### Left Sidebar

- Logo WordUp.
- Menu: Trang chủ, Chủ đề, Kế hoạch học, Yêu thích, Mẹo học, Trò chơi, Thành tích, Từ của tôi.
- Streak card.
- Cat reading illustration.

### Header

- Greeting: `Chào bạn, Linh!`
- Short motivational text.
- Books/plant/cup illustration.
- Today's goal card.
- User avatar.

### Main Center

- `Từ vựng hôm nay` card.
- Word, phonetic, part of speech, Vietnamese meaning.
- Speaker button.
- English-Vietnamese examples.
- Buttons: Đã biết, Chưa nhớ, Lưu yêu thích.

### Right Panel

- Study plan card.
- Mini calendar.
- Today's checklist.

### Bottom Cards

- Popular topics.
- Matching game.
- Favorite words.
- Study tips.

## Social / Community Pages

Routes:

- `/student/community`: discover users, friend requests, friends list.
- `/student/community/:id`: public profile page for another student.
- `/student/chat`: world chat + direct chat with friends.
- `/student/leaderboard`: XP ranking and current-user rank card.

UI expectations:

- Reuse notebook/paper cards instead of a separate visual system.
- Community page should expose obvious CTA buttons: view profile, add friend, accept, decline, open chat.
- Chat page can use polling-based RTK Query in MVP; websocket is not required for this phase.
- Leaderboard should feel celebratory but still readable on mobile.

## Achievements Page

Route: `/student/achievements`

MVP scope:

- Show the full achievement list.
- Show which achievements the current user has earned.
- Show earned date when available.

Preferred API:

- `GET /progress/achievements`

## Responsive Rules

Desktop: sidebar + main + right panel.

Tablet: collapsed sidebar + 2-column content.

Mobile: bottom navigation + vertical cards.

## API Connection

- Use `baseApi.ts` with RTK Query.
- Attach Bearer token automatically.
- If status is 401, logout user.
- Use `.env`: `VITE_API_BASE_URL=http://localhost:3000`.

## UI Rules

- Do not use screenshot as a full background.
- Use CSS background for paper lines.
- Use SVG/PNG assets only as decoration.
- Prefer SVG for sharp zoom.
- Use Framer Motion subtly.
