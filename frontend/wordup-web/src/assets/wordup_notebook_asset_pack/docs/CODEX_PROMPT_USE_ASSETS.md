Bạn là senior frontend UI/UX developer. Hãy áp dụng asset pack WordUp vào dashboard student để giao diện giống mockup đã duyệt nhất có thể.

Asset pack đã được thêm vào dự án tại:
`frontend/wordup-web/src/assets/wordup-ui/`

Các asset quan trọng:
- `stickers/wordup-logo.svg`: logo sidebar
- `backgrounds/notebook-paper.svg`: nền giấy notebook
- `decorations/sparkles.svg`: trang trí sparkle
- `decorations/bookmark-pink.svg`: tab bookmark
- `decorations/tape-pink.svg`, `decorations/tape-green.svg`: tape dán card
- `decorations/spiral-rings.svg`: vòng xoắn notebook cho hero card
- `stickers/streak-note.svg`: sticker 3 ngày streak
- `stickers/xp-note.svg`: sticker 225 XP
- `stickers/lightbulb-tip.svg`: icon mẹo học
- `ui-tokens/wordup-theme.css`: màu, radius, shadow, paper background

Yêu cầu:
1. Copy/import `wordup-theme.css` vào global CSS hoặc merge tokens vào Tailwind/global style.
2. Background toàn trang dùng `notebook-paper.svg` hoặc class `.wordup-paper-bg`.
3. Sidebar dùng logo SVG thay vì text đơn giản.
4. Hero card thêm `spiral-rings.svg`, `bookmark-pink.svg`, `sparkles.svg`, `streak-note.svg`, `xp-note.svg`.
5. Tip card dùng `lightbulb-tip.svg`.
6. Card dùng border beige, radius 24-28px, shadow mềm.
7. CTA chính màu navy, secondary pastel blue/yellow.
8. Giữ responsive:
   - desktop: sidebar + main + right rail
   - tablet/mobile: stack/drawer/bottom nav nếu đã có pattern hiện tại
9. Không sửa backend, không đổi API contract.
10. Sau khi sửa chạy `npm run typecheck` và `npm run build`.

Style target:
- Notebook / cute / pastel / hand-drawn
- Sạch hơn ảnh hiện tại
- Giống mockup UI mới nhất: sidebar trái, header trên, hero notebook, today word card lớn, right rail progress/calendar/checklist.
