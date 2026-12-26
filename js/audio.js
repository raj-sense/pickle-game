// Real recordings, played through WebAudio with position and pitch variation.
const N = { pop: 7, soft: 5, bounce: 5, step: 4, smash: 4, squeak: 4, ooh: 6, cheer: 5, roar: 2 }, ONE = ['clap', 'clap2', 'whoosh', 'announcer'], LOOP = ['birds', 'sea', 'crickets', 'wind', 'bells', 'courtside', 'murmur'];
let ctx, master, wet, mur, tens = 0, ambG, buf = {}, beds = [], want = null, vol = .8, amb = .5; const last = {};
export async function start() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => { }); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const cmp = ctx.createDynamicsCompressor(); cmp.threshold.value = -9; cmp.ratio.value = 6; cmp.attack.value = .004; cmp.release.value = .16; cmp.connect(ctx.destination); master = ctx.createGain(); master.gain.value = vol; master.connect(cmp); // the court answering back: a few early reflections off fences and stands, then a short tail
  const L = Math.floor(ctx.sampleRate * .9), ir = ctx.createBuffer(2, L, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < L; i++) { const t = i / ctx.sampleRate; y += ((Math.random() * 2 - 1) - y) * Math.max(.12, .55 - t * .7); d[i] = t < .018 ? 0 : y * .32 * Math.exp(-t * 7.5); } for (const [t, a] of [[.021, .5], [.034, .38], [.052, .3], [.078, .2], [.117, .13]]) d[Math.floor((t + c * .0031) * ctx.sampleRate)] += a; }
  const cv = ctx.createConvolver(); cv.buffer = ir; wet = ctx.createGain(); const wg = ctx.createGain(); wg.gain.value = .5; wet.connect(cv); cv.connect(wg); wg.connect(master);
  ambG = ctx.createGain(); ambG.gain.value = amb; ambG.connect(master);
  const files = [...Object.entries(N).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => k + (i + 1))), ...ONE, ...LOOP];
  await Promise.all(files.map(async f => { try { const r = await fetch('audio/' + f + '.mp3'); buf[f] = await ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { console.warn('sound', f); } })); fetch('audio/voices.json').then(r => r.json()).then(j => { IX = j; need('grunts'); need('referee'); }).catch(() => { }); if (want) ambience(want);
}
export const out = () => ({ ctx, master });
export const setVol = (v, a) => { vol = v; amb = a; if (master) { master.gain.value = v; ambG.gain.value = a; } };
function play(f, { g = 1, rate = 1, pan = 0, lp = 0, eq = null, room = .16, delay = 0 } = {}) {
  const b = buf[f]; if (!ctx || !b) return; const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const v = ctx.createGain(); v.gain.value = g; let n = s; const fl = (t, f, G, Q = .9) => { const q = ctx.createBiquadFilter(); q.type = t; q.frequency.value = f; q.gain.value = G; q.Q.value = Q; n.connect(q); n = q; };
  if (eq) for (const e of eq) fl(...e); if (lp) fl('lowpass', lp, 0, .6); n.connect(v); const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.85, Math.min(.85, pan)); v.connect(p); p.connect(master); if (room) { const w = ctx.createGain(); w.gain.value = room; p.connect(w); w.connect(wet); } s.start(ctx.currentTime + delay); return s;
}
const pick = k => { let i; do i = 1 + Math.floor(Math.random() * N[k]); while (i === last[k]); last[k] = i; return k + i; }, R = (a, b) => a + Math.random() * (b - a);
// every paddle face has its own voice: ply is woody, raw carbon is dry and bright, thick cores are muted
const FACE = { wood: [.9, [['peaking', 420, 5], ['highshelf', 4200, -7]]], fade: [.97, [['highshelf', 3800, -4]]], bolt: [1.06, [['peaking', 1500, 3], ['highshelf', 5000, 3]]], carbon: [1.02, [['peaking', 2300, 4], ['lowshelf', 300, -2]]], stripe: [.95, [['peaking', 900, 3]]], wave: [.94, [['highshelf', 3600, -3], ['peaking', 600, 2]]], kitchen: [1, [['peaking', 1200, 3], ['highshelf', 5200, 2]]] };
export function hit(power, x, far, type, pad) {
  const big = power > .68 || type === 'smash' || type === 'atp', soft = !big && power < .42, [fr, eq] = FACE[pad?.art] || FACE.fade, o = { rate: fr * R(.965, 1.04) * (1 + (power - .5) * .06), pan: x / 6, eq, lp: far ? 6500 : 0, room: far ? .42 : .2, delay: far ? .03 : 0 };
  play(pick(big ? 'smash' : soft ? 'soft' : 'pop'), { ...o, g: (soft ? .5 + power * .6 : big ? .95 : .5 + power * .7) * (far ? .62 : 1) }); if (big) play('whoosh', { g: .3, rate: R(1, 1.3), pan: x / 6, room: 0 });
}
export const bounce = (sp, x, far) => play(pick('bounce'), { g: Math.min(.75, .1 + sp * .085) * (far ? .6 : 1), rate: R(.95, 1.06), pan: x / 6, room: far ? .35 : .15, lp: far ? 5200 : 0 });
export const net = x => { play(pick('bounce'), { g: .5, rate: .62, pan: x / 6, lp: 900 }); play('whoosh', { g: .3, rate: .7 }); };
export const tape = x => play(pick('soft'), { g: .5, rate: .7, pan: x / 6, lp: 2200 });
export const step = (x, g = .16) => { play(pick('step'), { g, rate: R(.9, 1.15), pan: x / 6, room: .1 }); if (g > .12 && Math.random() < .13) play(pick('squeak'), { g: .16, rate: R(.92, 1.2), pan: x / 6, room: .3 }); };
export function crowd(size, big) { if (size < 1) return; const g = Math.min(.8, .2 + size * .11), o = () => ({ rate: R(.95, 1.05), pan: R(-.35, .35), room: .12 });
  if (big) { if (size >= 4) play(pick('roar'), { ...o(), g: g * .75 }); play(pick('cheer'), { ...o(), g: g * .85 }); play(Math.random() < .5 ? 'clap' : 'clap2', { ...o(), g: g * .7, delay: .25 }); } else { play(Math.random() < .5 ? 'clap' : 'clap2', { ...o(), g: g * .75 }); if (Math.random() < .4) play(pick('cheer'), { ...o(), g: g * .4 }); } tension(0, size); }
export const announce = () => play('announcer', { g: .85, room: .5 });
export const ooh = size => { if (size >= 1) play(pick('ooh'), { g: Math.min(.7, .2 + size * .09), rate: R(.94, 1.05), pan: R(-.4, .4), room: .14 }); };
export function tension(n, size) { if (mur) mur.gain.setTargetAtTime(Math.min(.9, (.1 + size * .07) * (1 + Math.min(1.6, n * .09))), ctx.currentTime, n ? .5 : 1.4); }
export function ambience(list) {
  want = list; if (!ctx) return; const t = ctx.currentTime; beds.forEach(b => { b.g.gain.linearRampToValueAtTime(0, t + .8); b.s.stop(t + 1); }); beds = []; mur = null; if (list.length) list = [...new Set([...list, 'murmur'])];
  for (const f of list) { const b = buf[f]; if (!b) continue; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime({ bells: .14, courtside: .42, murmur: .22, wind: .4 }[f] || .5, t + 1.5); s.connect(g); g.connect(ambG); s.start(0, Math.random() * b.duration); beds.push({ s, g }); if (f === 'murmur') mur = g; }
}
export function say(text) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 1.05; u.pitch = .95; u.volume = Math.min(1, vol); speechSynthesis.speak(u); } catch { } }

// ---------- people: grunts, slang and the referee, each one file with an index of where every line sits
let IX = null; const sp = {}; const need = n => sp[n] ||= fetch('audio/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { sp[n].b = b; }).catch(() => { });
export const ready = r => { if (ctx && IX) need('slang_' + r); };
function clip(n, e, g, rate = 1, pan = 0) { const b = sp[n]?.b; if (!ctx || !b) return 0; const s = ctx.createBufferSource(), v = ctx.createGain(), p = ctx.createStereoPanner(), [t, d] = e.slice(-2); s.buffer = b; s.playbackRate.value = rate; v.gain.value = g; p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(v); v.connect(p); p.connect(master); s.start(0, t, d); return d; }
export function grunt(sex, g, seed, x) { if (!IX) return; const L = IX.grunt.filter(e => e[0] === sex); if (L.length) clip('grunts', L[Math.floor((seed * 7 + Math.random() * 3) % L.length)], g, .92 + seed * .18, x / 6); }
export function slang(reg, sex, kind, seed, x, g = .95, pick) { if (!IX) return null; need('slang_' + reg); const L = IX[reg]?.filter(e => e[0] === sex && e[1] === kind); if (!L?.length) return null; const i = pick ?? Math.floor(Math.random() * L.length), e = L[i % L.length]; const d = clip('slang_' + reg, e, g, .95 + seed * .1, x / 6); return { text: e[2], d: d || 1.2, i }; }
export function ref(words) { if (!IX || !sp.referee?.b) return false; let t = 0; for (const w of words) { const e = IX.ref.find(q => q[0] === String(w)); if (e) { setTimeout(() => clip('referee', e, .8), t * 1000); t += e[2] * .92; } } return true; }
