# Cài game trên điện thoại (miễn phí)

## iPhone / iPad (bản PWA, không cần App Store, không cần tiền)
1. Mở địa chỉ game (GitHub Pages) bằng **Safari**.
2. Bấm nút Chia sẻ → **Thêm vào Màn hình chính**.
3. Mở game từ biểu tượng mới; lần đầu cần mạng để tải, sau đó chơi được khi tắt mạng.
Lưu ý: không có file IPA (cần tài khoản Apple trả phí 99 USD/năm). Chưa thử trên iPhone thật.

## Android
- Cách 1 (APK): vào mục Actions của kho GitHub → "Dựng APK Android" → Run workflow → tải `SanDoVat-android-apk` → cài file `app-debug.apk` (cho phép cài từ nguồn không rõ).
- Cách 2 (PWA): mở địa chỉ game bằng Chrome → menu ⋮ → **Cài đặt ứng dụng**.

## Nguồn
Mọi workflow nằm ở `.github/workflows/`. Đăng game tự chạy khi đẩy code lên nhánh `main`.
