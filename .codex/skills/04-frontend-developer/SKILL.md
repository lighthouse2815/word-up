# Skill: Frontend Developer

## Khi nào dùng

Dùng khi công việc liên quan đến vai trò `Frontend Developer` trong dự án WordUp.

## Input cần đọc

- `README_START_HERE.md`
- `AGENTS.md`
- Các file liên quan trong `docs/`

## Nhiệm vụ chính

- Làm đúng phạm vi của skill.
- Cập nhật docs nếu thay đổi yêu cầu lớn.
- Giữ code clean, rõ ràng, dễ mở rộng.
- Không phá vỡ kiến trúc đã chốt.
- Bám sát các quyết định mới trong docs về relation, MVP scope và workflow thay thế CodeGraph.

## Quy tắc chung

- Backend: Controller → Service → PrismaService → PostgreSQL.
- Frontend: Page → Component → RTK Query → API.
- `MatchingGame.topicId` là nullable và relation với `Topic` là optional.
- `Notification.userId` là nullable và relation với `User` là optional.
- `GET /learning/history?from=&to=` thuộc MVP.
- `/student/achievements` thuộc phase student MVP.
- Nếu repo chưa có `.codegraph`, không bắt buộc cài CodeGraph thật; dùng `docs/CODE_GRAPH.md`, `docs/MODULE_DEPENDENCY.md`, `docs/REQUEST_FLOW.md`.
- Không dùng ảnh screenshot làm background nguyên tấm.
- Không dùng `any` bừa bãi.
- Không hardcode secret/API key.
- Không trả `passwordHash` về frontend.

## Output cần tạo

- File code/tài liệu đúng yêu cầu task.
- Danh sách file đã tạo/sửa.
- Lỗi còn tồn tại nếu có.
- Cách test.

## Checklist hoàn thành

- [ ] Đã đọc docs liên quan.
- [ ] Đã làm đúng phạm vi.
- [ ] Đã test tối thiểu.
- [ ] Đã cập nhật checklist/docs nếu cần.
- [ ] Đã báo rõ việc đã làm và việc còn lại.
