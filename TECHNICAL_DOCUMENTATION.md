# Tài liệu kỹ thuật
- **core** (`packages/core/src`): `sim.js` mô phỏng bước cố định 30 Hz; `ai.js` bộ não Santa/đồ vật (cảm nhận tầm nhìn có chắn tường, nghe tiếng, nghi ngờ, tìm đường A* ở `nav.js`); `maps.js` + `map1.js`/`map2.js` dựng bản đồ; `config.js` hằng số, độ khó; mọi luật (bắt, kỹ năng, điểm) kiểm tra trong core, AI chỉ gửi input như người chơi.
- **client** (`packages/client/src`): `game/GameScene.js` vòng lặp, thế giới, hiệu ứng; `game/HUDScene.js` HUD + điều khiển; `game/art/*` vẽ ảnh bằng canvas, ảnh 3D thay thế qua `public/assets/art/manifest.json` (cùng tên khoá); `bridge.js` (GameBridge) nối menu và trận; `settings.js` lưu cục bộ; `audio/*` quản lý âm thanh.
- **Ảnh 3D**: `python3 tools/game-art/slice_assets.py` cắt ảnh từ `art/raw` thành khung đúng kích thước; ảnh thiếu thì game dùng hình tự vẽ.
- **Offline**: `vite.config.js` sinh `sw.js` liệt kê mọi tệp để lưu sẵn.
- **Đóng gói**: Pages (`.github/workflows/pages.yml`), APK (`android-apk.yml`, Capacitor, khoá màn ngang, toàn màn hình).
- Hiệu năng: chất lượng thấp tự chọn trên máy yếu, tự giảm tuyết khi fps thấp, tạm dừng khi ẩn tab.
