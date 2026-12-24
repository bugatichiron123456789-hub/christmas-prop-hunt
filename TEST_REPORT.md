# Báo cáo kiểm thử (chỉ ghi điều đã thật sự chạy)
| Hạng mục | Cách thử | Kết quả |
|---|---|---|
| Luật + AI (16 test) | `npm test`, cả trên GitHub Actions | Đạt |
| Trận đấu 2 vai × 2 bản đồ, màn ngang/dọc | Chromium headless (WebGL phần mềm) | Chạy, không lỗi console |
| Chơi khi tắt mạng | Chromium: tải, service worker, tắt mạng, tải lại, vào game | Đạt |
| Dựng APK | GitHub Actions (Capacitor + Gradle) | Dựng thành công, file ~9,9 MB |
| Nhìn kết quả hiển thị | Ảnh chụp màn hình các màn chính | Đã xem |

## Chưa kiểm thử (không được coi là xong)
- Cài và chơi APK trên điện thoại Android thật; hiệu năng thực (fps) trên máy thật.
- iPhone/Safari (không có môi trường WebKit ở đây); trang iPhone cần bật GitHub Pages.
- Windows (chưa có bản đóng gói EXE).
- Nghe thử âm thanh thật (kiểm tra mới ở mức không lỗi mã).
- Cân bằng AI: mới đo bằng mô phỏng (Santa thắng khoảng 1/16 Dễ, 4/16 Bình thường, 7/16 Khó với 5 đồ vật), chưa có người chơi thật.
