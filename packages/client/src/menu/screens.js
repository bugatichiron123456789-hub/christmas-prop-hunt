// Các màn hình phụ của menu: chọn chế độ → bản đồ → độ khó, hướng dẫn, cài đặt, giới thiệu.
// Mỗi màn hình là một "bảng gỗ" trong lớp phủ (đơn vị CSS thật, tự co theo màn hình).
import { settings, stats } from '../settings.js';
import { vi } from '../i18n/vi.js';
import { FOUNDER_LINE, GAME_TITLE, GAME_TITLE_VI } from '../i18n/vi.js';
import { ICON } from './icons.js';
import { sfx } from './sfx.js';
import { art, badge } from './art.js';
import { VERSION } from './config.js';

export const t = (k) => vi[k] ?? k;
export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
// Nút gỗ dùng trong bảng.
export function woodBtn(label, color, onClick, { icon = '', cls = '' } = {}) {
  const b = h('button', { class: `m-wb ${color} ${cls}`, type: 'button' },
    h('span', { class: 'face' }), h('span', { class: 'cap' }),
    icon ? h('span', { class: 'ico', html: ICON[icon] }) : null, h('span', { class: 'lbl' }, label));
  b.addEventListener('click', (e) => { sfx('menu.click'); onClick(e); });
  b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sfx('menu.hover'); });
  return b;
}
function panel(title, { onBack, onClose, wide = false } = {}) {
  const head = h('div', { class: 'p-head' },
    onBack ? h('button', { class: 'p-icon', type: 'button', 'aria-label': t('menu.back'), onclick: () => { sfx('menu.back'); onBack(); }, html: ICON.back }) : h('span', { class: 'p-icon ghost' }),
    h('h2', { class: 'p-title' }, title),
    onClose ? h('button', { class: 'p-icon', type: 'button', 'aria-label': t('menu.close'), onclick: () => { sfx('menu.back'); onClose(); }, html: ICON.close }) : h('span', { class: 'p-icon ghost' }));
  const body = h('div', { class: 'p-body' });
  const foot = h('div', { class: 'p-foot' });
  const el = h('section', { class: `m-panel ${wide ? 'wide' : ''}`, role: 'dialog', 'aria-label': title }, h('div', { class: 'p-cap' }), head, body, foot);
  return { el, body, foot };
}
const seg = (options, value, onPick) => {
  const wrap = h('div', { class: 'm-seg', role: 'group' });
  options.forEach(([v, label]) => {
    const b = h('button', { class: `s ${v === value ? 'on' : ''}`, type: 'button', onclick: () => { sfx('menu.click'); [...wrap.children].forEach((c) => c.classList.remove('on')); b.classList.add('on'); onPick(v); } }, label);
    wrap.append(b);
  });
  return wrap;
};
const slider = (min, max, step, value, onInput, fmt) => {
  const out = h('output', null, fmt ? fmt(value) : value);
  const i = h('input', { type: 'range', min, max, step, value, class: 'm-range' });
  const paint = () => { i.style.setProperty('--p', `${((i.value - min) / (max - min)) * 100}%`); };
  i.addEventListener('input', () => { paint(); out.textContent = fmt ? fmt(+i.value) : i.value; onInput(+i.value); });
  i.addEventListener('change', () => sfx('menu.tick')); paint();
  return h('div', { class: 'm-slider' }, i, out);
};

// -------------------- Bộ điều hướng các màn hình --------------------
export function createScreens(host, ctx) {
  const dim = h('div', { class: 'm-dim' });
  const stack = []; let current = null;
  host.append(dim);
  const sel = { mode: settings.get().mode === 'prop' ? 'prop' : 'santa', map: settings.get().mapId === 'workshop' ? 'workshop' : 'village', diff: ['easy', 'normal', 'hard'].includes(settings.get().difficulty) ? settings.get().difficulty : 'normal', bots: settings.get().bots ?? 5, time: settings.get().duration ?? 240 };

  function show(node, { replace = false } = {}) {
    if (current) { const old = current; old.classList.add('out'); setTimeout(() => old.remove(), 180); }
    current = node; node.classList.add('m-screen'); host.append(node); host.classList.add('open');
  }
  function closeAll() { stack.length = 0; if (current) { const old = current; old.classList.add('out'); setTimeout(() => old.remove(), 180); current = null; } host.classList.remove('open'); ctx.onClosed?.(); }
  function go(name, props) { stack.push({ name, props }); render(name, props); }
  function back() { stack.pop(); const top = stack[stack.length - 1]; if (top) render(top.name, top.props); else closeAll(); }
  function render(name, props) { show(builders[name](props || {})); }

  const card = ({ title, desc, media, active, onPick, extra }) => {
    const c = h('button', { class: `m-card ${active ? 'on' : ''}`, type: 'button' },
      h('div', { class: 'media' }, media), h('div', { class: 'ctext' }, h('h3', null, title), h('p', null, desc), extra || null));
    c.addEventListener('click', () => { sfx('menu.select'); onPick(); });
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sfx('menu.hover'); });
    return c;
  };

  const builders = {
    mode() {
      const p = panel(t('menu.mode.title'), { onBack: back, wide: true });
      const pick = (m) => { sel.mode = m; go('map'); };
      p.body.append(h('div', { class: 'm-cards two' },
        card({ title: t('menu.mode.santa'), desc: t('menu.mode.santa.desc'), media: art.modeSanta(), active: sel.mode === 'santa', onPick: () => pick('santa') }),
        card({ title: t('menu.mode.prop'), desc: t('menu.mode.prop.desc'), media: art.modeProp(), active: sel.mode === 'prop', onPick: () => pick('prop') })));
      p.foot.append(h('p', { class: 'p-note' }, t('menu.offline')));
      return p.el;
    },
    map() {
      const p = panel(t('menu.map.title'), { onBack: back, wide: true });
      const pick = (m) => { sel.map = m; go('diff'); };
      p.body.append(h('div', { class: 'm-cards two' },
        card({ title: t('menu.map.village'), desc: t('menu.map.village.desc'), media: art.mapVillage(), active: sel.map === 'village', onPick: () => pick('village') }),
        card({ title: t('menu.map.workshop'), desc: t('menu.map.workshop.desc'), media: art.mapWorkshop(), active: sel.map === 'workshop', onPick: () => pick('workshop') })));
      return p.el;
    },
    diff() {
      const p = panel(t('menu.diff.title'), { onBack: back, wide: true });
      const cards = h('div', { class: 'm-cards three' });
      const summary = h('p', { class: 'p-summary' });
      const upd = () => {
        [...cards.children].forEach((c) => c.classList.toggle('on', c.dataset.v === sel.diff));
        summary.textContent = `${t('menu.diff.summary')}: ${t(sel.mode === 'santa' ? 'menu.mode.santa' : 'menu.mode.prop')} · ${t(sel.map === 'village' ? 'menu.map.village' : 'menu.map.workshop')} · ${t(`menu.diff.${sel.diff}`)} · ${sel.bots} bot · ${Math.round(sel.time / 60 * 10) / 10} ${t('menu.diff.minutes')}`;
      };
      ['easy', 'normal', 'hard'].forEach((d) => {
        const c = card({ title: t(`menu.diff.${d}`), desc: t(`menu.diff.${d}.desc`), media: badge(d), active: sel.diff === d, onPick: () => { sel.diff = d; upd(); } });
        c.dataset.v = d; c.classList.add('badge-card'); cards.append(c);
      });
      const opts = h('div', { class: 'm-opts' },
        h('label', null, h('span', null, t('menu.diff.bots')), slider(1, 11, 1, sel.bots, (v) => { sel.bots = v; upd(); })),
        h('label', null, h('span', null, t('menu.diff.time')), slider(60, 480, 30, sel.time, (v) => { sel.time = v; upd(); }, (v) => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`)));
      p.body.append(cards, opts, summary); upd();
      p.foot.append(woodBtn(t('menu.start'), 'green', () => ctx.startMatch({ ...sel }), { icon: 'play', cls: 'big' }));
      return p.el;
    },
    howto(props) {
      const p = panel(t('menu.howto.title'), { onClose: closeAll });
      const tabs = ['rules', 'controls', 'skills'];
      let cur = props.tab || 'rules';
      const content = h('div', { class: 'howto' });
      const tabBar = h('div', { class: 'm-tabs', role: 'tablist' });
      const draw = () => {
        [...tabBar.children].forEach((b) => b.classList.toggle('on', b.dataset.v === cur));
        content.replaceChildren();
        if (cur === 'rules') content.append(h('ol', { class: 'rules' }, t('menu.howto.rules').map((r) => h('li', null, r))));
        if (cur === 'controls') {
          const keys = (rows) => h('table', { class: 'keys' }, rows.map(([k, d]) => h('tr', null, h('th', null, ...k.split(' / ').flatMap((x, i) => [i ? h('em', null, '/') : null, h('kbd', null, x)])), h('td', null, d))));
          content.append(h('div', { class: 'two-col' }, h('div', null, h('h4', null, t('menu.howto.controls.pc')), keys(t('menu.howto.pc'))), h('div', null, h('h4', null, t('menu.howto.controls.touch')), h('table', { class: 'keys touch' }, t('menu.howto.touch').map(([k, d]) => h('tr', null, h('th', null, k), h('td', null, d)))))));
        }
        if (cur === 'skills') {
          const list = (rows) => h('dl', { class: 'skills' }, rows.map(([n, d]) => [h('dt', null, n), h('dd', null, d)]));
          content.append(h('div', { class: 'two-col' }, h('div', null, h('h4', null, t('menu.howto.skills.santa')), list(t('menu.howto.santaSkills'))), h('div', null, h('h4', null, t('menu.howto.skills.prop')), list(t('menu.howto.propSkills')))));
        }
      };
      tabs.forEach((v) => tabBar.append(h('button', { class: 'tab', type: 'button', 'data-v': v, role: 'tab', onclick: () => { sfx('menu.click'); cur = v; draw(); } }, t(`menu.howto.tab.${v}`))));
      p.body.append(tabBar, content); draw();
      p.foot.append(woodBtn(t('menu.close'), 'brown', closeAll));
      settings.set({ seenHelp: true });
      return p.el;
    },
    settings(props = {}) { return settingsPanel(props.onClose || closeAll, props.nested); },
    about() {
      const p = panel(t('menu.about.title'), { onClose: closeAll });
      p.body.append(h('div', { class: 'about' },
        h('div', { class: 'a-title' }, GAME_TITLE), h('div', { class: 'a-sub' }, GAME_TITLE_VI), h('div', { class: 'a-founder' }, FOUNDER_LINE),
        h('p', null, t('menu.about.greeting')), h('p', { class: 'small' }, `${t('menu.about.version')} ${VERSION}`), h('p', { class: 'small' }, t('menu.offline')), h('p', { class: 'small' }, t('menu.about.credits'))));
      p.foot.append(woodBtn(t('menu.close'), 'brown', closeAll));
      return p.el;
    },
  };
  return { open(name, props) { stack.length = 0; go(name, props); }, closeAll, sel, get isOpen() { return host.classList.contains('open'); }, builders, show, back };
}

// Bảng cài đặt dùng chung (menu chính và tạm dừng).
export function settingsPanel(onClose) {
  const s = settings.get();
  const p = panel(t('menu.settings.title'), { onClose });
  const toggle = (key) => {
    const b = h('button', { class: `m-switch ${s[key] ? 'on' : ''}`, type: 'button', role: 'switch', 'aria-checked': String(!!s[key]) }, h('i'), h('span', null, s[key] ? t('menu.settings.on') : t('menu.settings.off')));
    b.addEventListener('click', () => { const v = !settings.get()[key]; settings.set({ [key]: v }); b.classList.toggle('on', v); b.setAttribute('aria-checked', String(v)); b.lastChild.textContent = v ? t('menu.settings.on') : t('menu.settings.off'); sfx('menu.click'); });
    return b;
  };
  const pct = (v) => `${Math.round(v * 100)}%`;
  const st = stats.get();
  const rows = [
    h('h4', null, t('menu.settings.audio')),
    h('div', { class: 'row' }, h('span', null, t('menu.settings.music')), toggle('musicOn'), slider(0, 1, 0.05, s.musicVol, (v) => settings.set({ musicVol: v }), pct)),
    h('div', { class: 'row' }, h('span', null, t('menu.settings.sfx')), toggle('sfxOn'), slider(0, 1, 0.05, s.sfxVol, (v) => settings.set({ sfxVol: v }), pct)),
    h('h4', null, t('menu.settings.video')),
    h('div', { class: 'row' }, h('span', null, t('menu.settings.quality')), seg([['auto', t('menu.settings.q.auto')], ['high', t('menu.settings.q.high')], ['low', t('menu.settings.q.low')]], s.quality, (v) => settings.set({ quality: v }))),
    h('p', { class: 'hint' }, t('menu.settings.q.hint')),
    h('h4', null, t('menu.settings.keys')), h('p', { class: 'hint' }, t('menu.settings.keys.hint')),
    h('h4', null, t('menu.settings.stats')),
    h('div', { class: 'stats' }, [['menu.settings.stat.games', st.games], ['menu.settings.stat.wins', st.wins], ['menu.settings.stat.captures', st.captures], ['menu.settings.stat.best', st.bestScore]].map(([k, v]) => h('div', null, h('b', null, v), h('span', null, t(k))))),
  ];
  p.body.append(...rows);
  let armed = false; const reset = woodBtn(t('menu.settings.reset'), 'red', () => {
    if (!armed) { armed = true; reset.querySelector('.lbl').textContent = t('menu.settings.reset.confirm'); setTimeout(() => { armed = false; reset.querySelector('.lbl').textContent = t('menu.settings.reset'); }, 3500); return; }
    try { localStorage.removeItem('cph.stats.v1'); localStorage.removeItem('cph.settings.v1'); } catch { /* bị chặn */ }
    reset.querySelector('.lbl').textContent = t('menu.settings.reset.done'); setTimeout(() => location.reload(), 500);
  }, { cls: 'small' });
  p.foot.append(reset, woodBtn(t('menu.close'), 'brown', onClose));
  return p.el;
}
export { panel };
