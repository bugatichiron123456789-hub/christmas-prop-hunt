#!/usr/bin/env python3
"""Cắt ảnh do luồng hình ảnh giao (art/raw) thành từng khung đúng kích thước/điểm chân của game.
Chạy: python3 tools/game-art/slice_assets.py [thư_mục_raw]. Ảnh nào chưa có thì bỏ qua (game dùng hình tự dựng)."""
import sys, os, json
import numpy as np
from PIL import Image

RAW = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/christmas-prop-hunt/art/raw'
OUT = os.path.join(os.path.dirname(__file__), '../../packages/client/public/assets/art')
PROP_SETS = {
    'props-christmas-set-01.png': ['gift_red', 'gift_blue', 'gift_gold', 'snowman', 'tree'],
    'props-christmas-set-02.png': ['sock', 'cane', 'bell', 'bear', 'bauble'],
    'props-christmas-set-03.png': ['star', 'candle', 'sack', 'wreath', 'sleigh'],
}
K = 160  # điểm ảnh mỗi ô
# (rộng ô, cao ô, y chân, rộng tối đa, cao tối đa phía trên chân)
PROP_FRAME = (1.5, 1.7, 1.55, 1.34, 1.46)
SANTA_FRAME = (1.9, 2.5, 2.3, 1.8, 2.22)

def groups(im, n):
    a = np.array(im)[:, :, 3] > 8
    cols = a.any(axis=0)
    xs = np.where(cols)[0]
    # các khoảng trống giữa hai cột có vật; chọn n-1 khoảng rộng nhất làm ranh giới
    gaps = [(xs[i + 1] - xs[i], xs[i], xs[i + 1]) for i in range(len(xs) - 1) if xs[i + 1] - xs[i] > 1]
    gaps = sorted(sorted(gaps, reverse=True)[: n - 1], key=lambda g: g[1])
    cuts = [0] + [(g[1] + g[2]) // 2 for g in gaps] + [im.width]
    return [im.crop((cuts[i], 0, cuts[i + 1], im.height)) for i in range(len(cuts) - 1)]

def grid(im, ncols, nrows):
    a = np.array(im)[:, :, 3] > 8
    rows = np.where(a.any(axis=1))[0]
    gaps = sorted(sorted([(rows[i + 1] - rows[i], rows[i], rows[i + 1]) for i in range(len(rows) - 1) if rows[i + 1] - rows[i] > 1], reverse=True)[: nrows - 1], key=lambda g: g[1])
    cuts = [0] + [(g[1] + g[2]) // 2 for g in gaps] + [im.height]
    out = []
    for i in range(nrows):
        band = im.crop((0, cuts[i], im.width, cuts[i + 1]))
        out += groups(band, ncols)
    return out

def trim_save(cell, name, maxside, done):
    c = cell.crop(cell.getbbox()); s = min(1.0, maxside / max(c.size))
    c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
    c.save(f'{OUT}/{name}.png'); done.append(name)

def frame(cell, spec):
    fw, fh, ay, mw, mh = spec
    bb = cell.getbbox()
    if not bb: raise SystemExit('ô trống')
    c = cell.crop(bb)
    s = min(mw * K / c.width, mh * K / c.height)
    c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
    out = Image.new('RGBA', (round(fw * K), round(fh * K)), (0, 0, 0, 0))
    out.paste(c, (round((fw * K - c.width) / 2), round(ay * K - 0.04 * K - c.height)), c)
    return out

def main():
    os.makedirs(OUT, exist_ok=True)
    done = []
    for fn, types in PROP_SETS.items():
        p = os.path.join(RAW, fn)
        if not os.path.exists(p): print('thiếu', fn); continue
        cells = groups(Image.open(p).convert('RGBA'), len(types))
        if len(cells) != len(types): print('SAI số ô', fn, len(cells)); continue
        for t, c in zip(types, cells):
            frame(c, PROP_FRAME).save(f'{OUT}/prop_{t}.png'); done.append(f'prop_{t}')
    p = os.path.join(RAW, 'santa-directions.png')
    if os.path.exists(p):
        for name, c in zip(['front', 'back', 'side'], groups(Image.open(p).convert('RGBA'), 3)):
            frame(c, SANTA_FRAME).save(f'{OUT}/santa_{name}.png'); done.append(f'santa_{name}')
    p = os.path.join(RAW, 'gameplay-icons.png')
    if os.path.exists(p):
        im = Image.open(p).convert('RGBA'); a = np.array(im)[:, :, 3] > 8
        rows = np.where(a.any(axis=1))[0]; cut = rows[np.argmax(np.diff(rows))] + 1 if len(rows) > 1 else im.height // 2
        names = ['capture', 'pulse', 'sprint', 'scan', 'dash', 'lure', 'snow', 'pause']
        i = 0
        for band in (im.crop((0, 0, im.width, cut)), im.crop((0, cut, im.width, im.height))):
            for c in groups(band, 4):
                bb = c.getbbox(); c = c.crop(bb); side = max(c.size)
                sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(c, ((side - c.width) // 2, (side - c.height) // 2), c)
                sq.resize((192, 192), Image.LANCZOS).save(f'{OUT}/ui_icon_{names[i]}.png'); done.append(f'ui_icon_{names[i]}'); i += 1
    for fn, cols, rows, names, mx in [
        ('village-houses.png', 4, 1, ['art_house_0', 'art_house_1', 'art_house_2', 'art_house_3'], 560),
        ('village-props.png', 3, 3, ['art_tree_big', 'art_tree_mid', 'art_tree_small', 'art_lamp', 'art_fence', 'art_sled', 'art_bench', 'art_mailbox', 'art_gifts'], 520),
        ('workshop-props.png', 3, 3, ['art_w_toyshelf', 'art_w_giftshelf', 'art_w_conveyor', 'art_w_wrapper', 'art_w_toymaker', 'art_w_bench', 'art_w_crate', 'art_w_fireplace', 'art_w_gifts'], 480)]:
        p = os.path.join(RAW, fn)
        if not os.path.exists(p): continue
        cells = grid(Image.open(p).convert('RGBA'), cols, rows)
        if len(cells) != len(names): print('SAI số ô', fn, len(cells)); continue
        for n, c in zip(names, cells): trim_save(c, n, mx, done)
    json.dump(done, open(f'{OUT}/manifest.json', 'w'))
    print('đã cắt', len(done), 'ảnh:', ', '.join(done))
main()
