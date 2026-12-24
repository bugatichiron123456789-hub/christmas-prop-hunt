// CẦU NỐI giữa giao diện (HTML/CSS/Canvas, luồng menu) và trận đấu (Phaser, luồng game).
//
// Menu → game:   GameBridge.batDau({ vaiTro:'santa'|'dovat', banDo:'lang'|'xuong',
//                                    doKho:'de'|'thuong'|'kho', soBot, thoiGian })
//                GameBridge.tamDung() / tiepTuc() / choiLai() / veMenu()
// Game → menu:   GameBridge.on(sựKiện, hàm)
//   'san-sang'  : động cơ game đã nạp xong (có thể gọi batDau)
//   'bat-dau'   : trận đã bắt đầu (menu nên ẩn lớp giao diện)
//   'tam-dung'  : người chơi bấm nút tạm dừng/ESC trong trận → menu hiện bảng TẠM DỪNG
//   'tiep-tuc'  : trận chạy lại
//   'ket-thuc'  : kết quả (xem KetQua bên dưới) → menu hiện màn hình kết quả
//   've-menu'   : trận đã dừng hẳn, quay về menu
//
// KetQua = { thang:boolean, vaiTro:'santa'|'dovat', nguoiThang:'santa'|'dovat', thoiGian:giây đã chơi,
//            soLanBat, soSongSot, tongDoVat, diem, thoiGianSong (khi là đồ vật),
//            chiTiet:[{ ten, vaiTro, songSot, thoiGianSong, soLanBat }], thanhTich:[string] }
const handlers = new Map();
let scene = null;
let readyFlag = false;

export const GameBridge = {
  get sanSang() { return readyFlag; },
  on(ev, fn) { if (!handlers.has(ev)) handlers.set(ev, new Set()); handlers.get(ev).add(fn); return () => this.off(ev, fn); },
  off(ev, fn) { handlers.get(ev)?.delete(fn); },
  emit(ev, data) { handlers.get(ev)?.forEach((fn) => { try { fn(data); } catch (e) { console.error('GameBridge', ev, e); } }); },
  batDau(opts = {}) { if (!scene) { console.warn('Game chưa sẵn sàng'); return false; } scene.beginMatch(opts); return true; },
  tamDung() { scene?.pauseMatch(false); },
  tiepTuc() { scene?.resumeMatch(); },
  choiLai() { scene?.restartMatch(); },
  veMenu() { scene?.leaveMatch(); },
  // --- nội bộ: Game scene đăng ký ---
  _attach(s) { scene = s; readyFlag = true; this.emit('san-sang'); },
};
