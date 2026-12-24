// Hằng số luật chơi. Đơn vị: ô (tile), giây.
export const PROP_TYPES = [
  'gift_red', 'gift_blue', 'gift_gold', 'snowman', 'tree', 'sock', 'cane', 'bell',
  'bear', 'bauble', 'star', 'candle', 'sack', 'wreath', 'sleigh',
];

export const PROP_NAMES_VI = {
  gift_red: 'Hộp quà đỏ', gift_blue: 'Hộp quà xanh', gift_gold: 'Hộp quà vàng', snowman: 'Người tuyết mini',
  tree: 'Cây thông mini', sock: 'Tất Giáng sinh', cane: 'Kẹo gậy', bell: 'Chuông vàng', bear: 'Gấu bông',
  bauble: 'Quả châu', star: 'Ngôi sao Noel', candle: 'Nến trang trí', sack: 'Túi quà Santa',
  wreath: 'Vòng nguyệt quế', sleigh: 'Xe tuần lộc đồ chơi',
};

// Kiểu chuyển động của từng đồ vật (client dùng để làm hoạt ảnh và chọn âm thanh)
export const PROP_MOTION = {
  gift_red: 'slide', gift_blue: 'slide', gift_gold: 'slide', snowman: 'wobble', tree: 'shake', sock: 'swing',
  cane: 'hop', bell: 'tinkle', bear: 'waddle', bauble: 'roll', star: 'float', candle: 'sway', sack: 'drag',
  wreath: 'roll', sleigh: 'slide',
};

export const DEFAULT_CONFIG = {
  maxPlayers: 8,
  prepTime: 20,
  searchTime: 240,
  santaSpeed: 3.2,
  propSpeed: 3.0,
  santaSprintSpeed: 4.6,
  staminaMax: 100,
  staminaDrain: 25,
  staminaRegen: 12,
  staminaRegenDelay: 1.0,
  captureRange: 1.3,
  captureLagTolerance: 0.3,
  captureCooldown: 0.8,
  missStun: 1.2,
  decoyStun: 3.0,
  formCooldown: 15,
  formRange: 1.7,
  hideAfter: 1.0, // đứng yên bao lâu thì hóa thành đồ trang trí
  campWarnAfter: 40,
  pulseCooldown: 25, pulseRadius: 8, pulseMemory: 4,
  dashCooldown: 20, dashDuration: 1.8, dashMult: 1.6,
  lureCooldown: 25, lureMinDist: 6, lureMaxDist: 10,
  santaRadius: 0.5,
  propRadius: 0.42,
};

export const DIFFICULTY = {
  easy: { vision: 5.5, inspect: 1.9, react: 0.8, mistake: 0.45, pulse: false, noiseReact: 0.4, mismatchRange: 2.4,
          propFlee: 0.3, propRestless: 0.3, propDash: 0.1, propLure: 0.02, propMatch: 0.5 },
  normal: { vision: 8, inspect: 2.4, react: 0.45, mistake: 0.25, pulse: true, noiseReact: 0.8, mismatchRange: 4.5,
            propFlee: 0.6, propRestless: 0.12, propDash: 0.5, propLure: 0.2, propMatch: 0.85 },
  hard: { vision: 10, inspect: 2.8, react: 0.22, mistake: 0.08, pulse: true, noiseReact: 1.0, mismatchRange: 6.5,
          propFlee: 0.85, propRestless: 0.06, propDash: 0.85, propLure: 0.5, propMatch: 1.0 },
};
