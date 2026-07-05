# Codex Master Prompt

Copy prompt này vào Codex sau khi giải nén bộ file này vào root project.

```txt
Hãy đọc README_START_HERE.md, AGENTS.md, docs/ và .codex/skills/.

Bạn đang làm dự án WordUp - web học từ vựng tiếng Anh.

Stack:
- Backend: NestJS + TypeScript + Prisma + PostgreSQL
- Frontend: React + TypeScript + Vite + Tailwind CSS
- State: Redux Toolkit + RTK Query
- Auth: JWT + bcrypt
- API docs: Swagger
- UI: notebook/cute/pastel/hand-drawn
- Assets: dùng folder assets/wordup_notebook_asset_pack nếu có
- CodeGraph: nếu cài được thì cài; nếu không thì cập nhật docs/CODE_GRAPH.md

Quy trình bắt buộc:
Docs → Database → Backend → Frontend → Admin → Connect API → Review

Không làm full web một lần. Hãy làm theo docs/08_PROMPTS_STEP_BY_STEP.md.

Bây giờ bắt đầu với Prompt 1 trong docs/08_PROMPTS_STEP_BY_STEP.md:
- Tóm tắt mục tiêu, stack, database, backend modules, frontend pages, thứ tự triển khai.
- Không code ngay.
```
