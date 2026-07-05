# 01 - Project Overview

## Tên dự án

```txt
WordUp - English Vocabulary Learning Web
```

## Mục tiêu

Xây dựng website học từ vựng tiếng Anh theo phong cách notebook/cute/pastel/hand-drawn.

Người học có thể đăng ký, đăng nhập, học từ vựng mỗi ngày, học theo chủ đề, xem từ/phiên âm/nghĩa/ví dụ, nghe phát âm, lưu yêu thích, ôn flashcard, làm quiz, chơi game ghép đôi và xem tiến độ.

Admin có thể quản lý người dùng, chủ đề, từ vựng, ví dụ, quiz, game ghép đôi và thống kê.

## Actor

| Actor | Mô tả |
|---|---|
| Guest | Người chưa đăng nhập |
| Student | Người học từ vựng |
| Admin | Người quản lý hệ thống |
| AI Assistant | Hỗ trợ giải thích từ, tạo ví dụ, tạo quiz |
| System | Tự động tính tiến độ, lịch ôn, XP, streak |

## MVP Features

```txt
1. Đăng ký / đăng nhập
2. Phân quyền Student / Admin
3. Dashboard học viên
4. Chủ đề từ vựng
5. Danh sách từ vựng
6. Chi tiết từ vựng
7. Từ vựng hôm nay
8. Nghe phát âm
9. Lưu từ yêu thích
10. Flashcard
11. Ôn tập từ
12. Quiz
13. Game ghép đôi
14. Kế hoạch học hôm nay
15. Tiến độ học tập
16. Admin quản lý user/topic/vocabulary/quiz/game
```

## Later Features

```txt
1. AI giải thích từ
2. AI tạo ví dụ
3. AI tạo quiz
4. Luyện phát âm bằng micro
5. Import Excel
6. Xuất PDF
7. Bảng xếp hạng
8. Premium
```

## UI Concept

Phong cách đã chốt:

```txt
Notebook / cute / pastel / hand-drawn
```

Màn hình dashboard nên có sidebar trái, logo WordUp, menu icon vẽ tay, card streak, mèo đọc sách, header chào người dùng, card mục tiêu hôm nay, card từ vựng hôm nay, lịch mini, checklist, chủ đề phổ biến, game ghép đôi, yêu thích và mẹo học.

## Development Order

```txt
Docs → Database → Backend → Frontend → Admin → Connect API → Review
```
