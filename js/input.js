// Keyboard, touch and gamepad, all feeding the same small input object on a player.
export const SETS = {
  solo: { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], drive: ['KeyJ', 'KeyZ'], soft: ['KeyK', 'KeyX'], lob: ['KeyL', 'KeyC'], attack: ['KeyI', 'KeyV'], special: ['Space'], unleash: ['KeyF', 'KeyU'] },
  p1: { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], drive: ['KeyF'], soft: ['KeyG'], lob: ['KeyH'], attack: ['KeyT'], special: ['KeyR'], unleash: ['KeyQ'] },
  p2: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], drive: ['KeyN'], soft: ['KeyM'], lob: ['Comma'], attack: ['Period'], special: ['Slash'], unleash: ['KeyL'] },
};
const SHOTS = ['drive', 'soft', 'lob', 'attack'], down = new Set(); export const touch = { x: 0, y: 0, hold: null };
let binds = [], onPause = () => { }; export let usedTouch = matchMedia('(pointer:coarse)').matches; const pads = {};
export const bind = (list, pause) => { binds = list; onPause = pause; down.clear(); touch.x = touch.y = 0; touch.hold = null; };
const press = (I, k) => { if (k === 'special') I.special = true; else if (k === 'unleash') I.unleash = true; else if (SHOTS.includes(k) && !I.hold) { I.hold = k; I.rel = null; } }, lift = (I, k) => { if (I.hold === k) { I.hold = null; I.rel = k; } };
const typing = e => /INPUT|SELECT|TEXTAREA/.test(e.target?.tagName || '');
addEventListener('keydown', e => { if (typing(e)) return; if (e.code === 'Escape' || e.code === 'KeyP') { if (binds.length) { e.preventDefault(); onPause(); } return; } if (!binds.length) return; let hit = false; for (const b of binds) for (const [k, codes] of Object.entries(b.set)) if (codes.includes(e.code)) { hit = true; if (!e.repeat) press(b.p.in, k); } if (hit) { e.preventDefault(); down.add(e.code); } });
addEventListener('keyup', e => { down.delete(e.code); for (const b of binds) for (const k of SHOTS) if (b.set[k].includes(e.code)) lift(b.p.in, k); });
addEventListener('blur', () => { down.clear(); binds.forEach(b => { b.p.in.hold = null; }); });
export function poll() {
  binds.forEach((b, n) => {
    const I = b.p.in, h = k => b.set[k].some(c => down.has(c)) ? 1 : 0; let x = h('right') - h('left'), y = h('up') - h('down'); if (n === 0 && (touch.x || touch.y)) { x = touch.x; y = touch.y; }
    try { const g = navigator.getGamepads?.()[n]; if (g?.connected) { const d = v => Math.abs(v) > .22 ? v : 0; if (d(g.axes[0]) || d(g.axes[1])) { x = d(g.axes[0]); y = -d(g.axes[1]); } const st = pads[n] ||= {};[['soft', 0], ['lob', 1], ['drive', 2], ['attack', 3], ['special', 5], ['unleash', 4]].forEach(([k, i]) => { const v = g.buttons[i]?.pressed; if (v && !st[i]) press(I, k); if (!v && st[i]) lift(I, k); st[i] = v; }); } } catch { }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } I.x = x; I.y = y;
  });
}
export function touchUI(root) {
  const st = root.querySelector('#stick'), nub = st.querySelector('i'); let id = null; const mv = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 46, y = (e.clientY - r.top - r.height / 2) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } touch.x = Math.abs(x) > .15 ? x : 0; touch.y = Math.abs(y) > .15 ? -y : 0; nub.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
  st.addEventListener('pointerdown', e => { id = e.pointerId; st.setPointerCapture(id); mv(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); const up = () => { id = null; touch.x = touch.y = 0; nub.style.transform = ''; }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  root.querySelectorAll('#pads button').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('d'); if (binds[0]) press(binds[0].p.in, k); }); const u = () => { b.classList.remove('d'); if (binds[0]) lift(binds[0].p.in, k); }; b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u); });
}
// One-thumb play: tap to hit, swipe to choose the shot and the side. The runner does the footwork.
export function swipeUI(el, state, coming = () => true) {
  let s = null, pre = null; const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), ln = document.createElementNS(svg.namespaceURI, 'path'); svg.id = 'trail'; svg.append(ln); el.prepend(svg);
  const say = (kind, ax) => el.dispatchEvent(new CustomEvent('shot', { detail: { kind, ax } }));
  const fire = (kind, ax, ch) => { const b = binds[0]; if (!b) return; const I = b.p.in; if (I.hold) return; if (kind === 'auto' && pre && performance.now() - pre.at < 3500) { kind = pre.kind; ax = pre.ax; ch = pre.ch; } pre = null; I.rel = kind; I.aim = ax; I.ch = ch; say(kind, ax); };
  // read a swipe: direction gives the shot and the side, a quicker flick hits harder
  const read = e => { const dx = e.clientX - s.x, dy = e.clientY - s.y, l = Math.hypot(dx, dy), v = l / Math.max(16, e.timeStamp - s.t), ax = Math.max(-1, Math.min(1, dx / Math.max(30, l) * 1.25)); return { l, kind: dy > Math.abs(dx) * .6 ? 'soft' : 'drive', ax: Math.abs(ax) < .22 ? 0 : ax, ch: Math.max(.5, Math.min(1, .45 + v * .35)) }; };
  const draw = () => { const P = s.p; ln.setAttribute('d', 'M' + P.map(p => p.join(' ')).join('L')); };
  el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); if (state() === 'serve') { fire('drive', 0, .5); s = null; return; } s = { x: e.clientX, y: e.clientY, id: e.pointerId, t: e.timeStamp, p: [[e.clientX, e.clientY]] }; try { el.setPointerCapture(e.pointerId); } catch { } svg.classList.remove('off'); draw(); });
  el.addEventListener('pointermove', e => {
    if (!s || e.pointerId !== s.id) return; s.p.push([e.clientX, e.clientY]); if (s.p.length > 14) s.p.shift(); draw(); const r = read(e); if (r.l < 20) return;
    if (!s.f) { s.f = r; if (coming()) fire(r.kind, r.ax, r.ch); else { pre = { ...r, at: performance.now() }; say(r.kind, r.ax); } return; }
    if (e.timeStamp - s.t > 260) return; // the rest of the flick sharpens the aim until the ball is struck
    const turn = r.kind !== s.f.kind || Math.abs(r.ax - s.f.ax) > .35; if (pre) pre = { ...r, at: pre.at }; else { const p = binds[0]?.p, I = p?.in; if (!I) return; if (p.armed) { p.armed.key = r.kind; p.armed.ax = r.ax; p.armed.ch = r.ch; } else if (I.rel) { I.rel = r.kind; I.aim = r.ax; I.ch = r.ch; } else return; } if (turn) { s.f = r; say(r.kind, r.ax); }
  });
  const end = (e, ok) => { if (!s || e.pointerId !== s.id) return; if (ok && !s.f) fire('auto', null, .4); s = null; svg.classList.add('off'); };
  el.addEventListener('pointerup', e => end(e, true)); el.addEventListener('pointercancel', e => end(e, false));
}
export const label = c => ({ Space: 'Space', Comma: ',', Period: '.', Slash: '/', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' })[c] || c.replace('Key', '');
