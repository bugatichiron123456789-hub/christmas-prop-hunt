// Hiển thị nhân vật: Santa và các đồ vật (người chơi, bot và vật mồi dùng chung cách vẽ).
import { PROP_MOTION } from '@cph/core';
import { T } from './world.js';
import { SANTA_W, SANTA_H, SANTA_AY } from './art/santa.js';
import { PROP_W, PROP_H, PROP_AY } from './art/props.js';

export const PROP_SCALE = 0.74;      // đồ vật hiển thị cao ~1.26 ô
export const SANTA_SCALE = 0.82;     // Santa cao ~2.05 ô

export class Actor {
  constructor(scene, p, human) {
    this.scene = scene; this.id = p.id; this.human = human; this.role = p.role;
    this.px = p.x; this.py = p.y; this.cx = p.x; this.cy = p.y;
    this.phase = Math.random() * 6.28; this.stepAcc = 0; this.angle = 0; this.lastType = null; this.dir = 'front'; this.dead = false;
    this.shadow = scene.add.image(0, 0, 'fx_shadow');
    this.sprite = scene.add.image(0, 0, p.role === 'santa' ? 'santa_front' : `prop_${p.type}`);
    if (p.role === 'santa') { this.sprite.setOrigin(0.5, SANTA_AY / SANTA_H); this.shadow.setDisplaySize(2.0 * T, 0.9 * T); }
    else { this.sprite.setOrigin(0.5, PROP_AY / PROP_H); this.shadow.setDisplaySize(1.3 * T, 0.6 * T); }
    if (human) {
      this.ghost = scene.add.image(0, 0, this.sprite.texture.key).setOrigin(this.sprite.originX, this.sprite.originY).setAlpha(0.3).setDepth(1e6);
      this.arrow = scene.add.image(0, 0, 'fx_arrow').setOrigin(0.5, 1).setDepth(1e6 + 1);
      this.arrow.setDisplaySize(0.5 * T, 0.42 * T);
    }
    this.apply(p, 1, 0, 0);
  }

  destroy() { [this.shadow, this.sprite, this.ghost, this.arrow].forEach((o) => o?.destroy()); }

  setType(type) {
    if (this.lastType === type) return;
    this.lastType = type; this.sprite.setTexture(`prop_${type}`); this.ghost?.setTexture(`prop_${type}`);
  }

  // p: trạng thái lõi; a: hệ số nội suy; t: thời gian (s)
  apply(p, a, t, dt) {
    const x = this.px + (p.x - this.px) * a, y = this.py + (p.y - this.py) * a;
    this.cx = x; this.cy = y;
    const sp = this.sprite;
    let ox = 0, oy = 0, rot = 0, sx = 1, sy = 1;
    if (p.role === 'santa') {
      const fx = p.fx, fy = p.fy;
      let d = 'front', flip = false;
      if (Math.abs(fx) > Math.abs(fy) * 0.9) { d = 'side'; flip = fx < 0; } else if (fy < 0) d = 'back';
      if (d !== this.dir) { this.dir = d; sp.setTexture(`santa_${d}`); this.ghost?.setTexture(`santa_${d}`); }
      sp.setFlipX(flip); this.ghost?.setFlipX(flip);
      const sw = p.sprinting ? 17 : 11;
      if (p.moving) {
        const w = Math.sin(t * sw + this.phase);
        oy = -Math.abs(w) * 0.1; rot = w * 0.05; sy = 1 + Math.abs(w) * 0.025; sx = 1 - Math.abs(w) * 0.02;
      } else { const b = Math.sin(t * 2 + this.phase); sy = 1 + b * 0.012; sx = 1 - b * 0.008; }
      if (p.stun > 0) { rot = Math.sin(t * 22) * 0.1; sp.setTint(0xffd0d0); } else sp.clearTint();
      const k = SANTA_SCALE * T;
      sp.setPosition(x * T, (y + 0.5 + oy * 0.5) * T);
      sp.setRotation(rot);
      sp.setScale((SANTA_W * k / sp.width) * sx, (SANTA_H * k / sp.height) * sy);
      sp.setDepth((y + 0.5) * T);
      this.shadow.setPosition(x * T, (y + 0.5) * T).setDepth((y + 0.5) * T - 1);
    } else {
      const motion = PROP_MOTION[p.type] || 'slide';
      this.setType(p.type);
      const moving = p.moving;
      const f = this.phase;
      if (moving) {
        const dashing = p.dashT > 0 ? 1.6 : 1;
        switch (motion) {
          case 'slide': rot = Math.sin(t * 9 * dashing + f) * 0.03; sx = 1 + Math.sin(t * 9 * dashing) * 0.04; sy = 1 - Math.sin(t * 9 * dashing) * 0.03; break;
          case 'wobble': rot = Math.sin(t * 8 * dashing + f) * 0.2; oy = -Math.abs(Math.sin(t * 8 * dashing)) * 0.04; break;
          case 'shake': rot = Math.sin(t * 26 + f) * 0.05; sx = 1 + Math.sin(t * 20) * 0.03; break;
          case 'swing': rot = Math.sin(t * 7 * dashing + f) * 0.22; oy = -Math.abs(Math.sin(t * 7)) * 0.05; break;
          case 'hop': oy = -Math.abs(Math.sin(t * 7 * dashing + f)) * 0.42; sy = 1 + Math.sin(t * 14 * dashing + f) * 0.06; sx = 1 - Math.sin(t * 14 * dashing + f) * 0.04; break;
          case 'tinkle': rot = Math.sin(t * 13 + f) * 0.16; oy = -Math.abs(Math.sin(t * 6.5)) * 0.1; break;
          case 'waddle': rot = Math.sin(t * 8 * dashing + f) * 0.13; oy = -Math.abs(Math.sin(t * 8)) * 0.06; break;
          case 'roll': rot = Math.sin(t * 8 * dashing + f) * 0.4; oy = -Math.abs(Math.sin(t * 8)) * 0.1; break;
          case 'float': oy = -0.28 + Math.sin(t * 6 + f) * 0.07; rot = Math.sin(t * 5) * 0.06; break;
          case 'sway': rot = Math.sin(t * 4 + f) * 0.1; sx = 1 - Math.abs(Math.sin(t * 8)) * 0.03; break;
          case 'drag': sx = 1 + Math.sin(t * 6 + f) * 0.06; sy = 1 - Math.sin(t * 6 + f) * 0.05; rot = Math.sign(p.fx || 1) * 0.07; break;
          default: break;
        }
      } else { // đứng yên: hoạt ảnh thở giống hệt vật mồi
        const b = Math.sin(t * 1.6 + f);
        sy = 1 + b * 0.012; sx = 1 - b * 0.008;
      }
      if (this.dead) { sp.setAlpha(0); this.shadow.setAlpha(0); }
      const sc = PROP_SCALE * T;
      sp.setPosition(x * T, (y + 0.35 + oy * 0.5) * T);
      sp.setRotation(rot);
      sp.setScale((PROP_W * sc / sp.width) * sx, (PROP_H * sc / sp.height) * sy);
      sp.setDepth((y + 0.35) * T);
      this.shadow.setPosition(x * T, (y + 0.35) * T).setDepth((y + 0.35) * T - 1);
      this.shadow.setAlpha(1 + oy * 0.6);
    }
    if (this.ghost) {
      this.ghost.setPosition(sp.x, sp.y).setRotation(sp.rotation).setScale(sp.scaleX, sp.scaleY).setFlipX(sp.flipX);
      this.arrow.setPosition(sp.x, sp.y - (p.role === 'santa' ? 2.3 : 1.55) * T + Math.sin(t * 5) * 0.08 * T);
    }
  }

  commit(p) { this.px = p.x; this.py = p.y; }
}

// Vật mồi: cùng hình, cùng hoạt ảnh "đứng yên" như đồ vật đang ẩn nấp
export class Decoy {
  constructor(scene, d) {
    this.d = d; this.phase = d.phase * 6.28;
    this.shadow = scene.add.image(d.x * T, (d.y + 0.35) * T, 'fx_shadow').setDisplaySize(1.3 * T, 0.6 * T).setDepth((d.y + 0.35) * T - 1);
    this.sprite = scene.add.image(d.x * T, (d.y + 0.35) * T, `prop_${d.type}`).setOrigin(0.5, PROP_AY / PROP_H).setDepth((d.y + 0.35) * T);
    this.sc = PROP_SCALE * T;
    this.sprite.setScale(PROP_W * this.sc / this.sprite.width, PROP_H * this.sc / this.sprite.height);
    this.bx = this.sprite.scaleX; this.by = this.sprite.scaleY;
  }
  update(t) { const b = Math.sin(t * 1.6 + this.phase); this.sprite.setScale(this.bx * (1 - b * 0.008), this.by * (1 + b * 0.012)); }
  destroy() { this.sprite.destroy(); this.shadow.destroy(); }
}
