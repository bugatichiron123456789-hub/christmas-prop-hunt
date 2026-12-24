# Giáng Sinh – Cuộc Săn Đồ Vật (Christmas Prop Hunt) – bản OFFLINE

Nhà sáng lập: Nguyễn Quang Minh.

Game Giáng sinh chơi một mình với AI, không cần Internet sau khi mở lần đầu, không tài khoản, không máy chủ, không tốn phí.

- **SANTA HUNT**: bạn là Santa đi tìm đồ vật cải trang; AI là các đồ vật.
- **PROP ESCAPE**: bạn là đồ vật trốn Santa do AI điều khiển.
- 2 bản đồ (Làng Giáng Sinh, Xưởng Đồ Chơi của Santa), 15 loại đồ vật, 3 độ khó (Dễ/Bình thường/Khó). Độ khó đến từ hành vi thông minh hơn, AI không biết trước vị trí thật.
- Điều khiển: WASD/phím mũi tên, Shift chạy, Space/F bắt, E đổi dạng, Q/R kỹ năng, Esc tạm dừng; trên điện thoại có joystick bên trái, nút bên phải.

## Cài đặt
Xem [HUONG_DAN_CAI_DAT.md](HUONG_DAN_CAI_DAT.md) (Android APK, iPhone qua Safari, PWA).

## Chạy từ mã nguồn
```
npm install
npm test          # 16 bài test luật + AI
npm run dev       # chạy thử tại máy
npm run build     # bản dựng ở packages/client/dist
```
Cấu trúc: `packages/core` (luật, AI, bản đồ, thuần JS, có test), `packages/client` (Phaser 3 + Vite: cảnh trận đấu, HUD, menu, âm thanh), `tools/game-art` (cắt ảnh 3D vào game), `.github/workflows` (dựng APK, đăng trang iPhone).

Chế độ ONLINE đang tạm dừng theo yêu cầu; không có mã máy chủ trong bản này.
