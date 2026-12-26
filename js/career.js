import { SKILLS } from './sim.js';
import { VENUES, EVENTS, PADDLES, SHOES, SHOT_SKILL } from './data.js';
const KEY = 'kitchen-line-save-1';
export const fresh = () => ({ v: 1, at: 0, name: 'Player', look: { skin: 3, hair: 0, long: false, shirt: '#ff5a3c', shorts: '#16323a', cap: 1 }, sk: Object.fromEntries(SKILLS.map(k => [k, 14])), pts: 3, done: {}, stars: {}, paddle: 'wood', tech: {}, secs: 0, w: 0, l: 0, adapt: 5, met: false, best: {}, streak: 0, shots: 0, perfect: 0, longest: 0, custom: [], set: { view: 'chase', assist: 2, tempo: 1, talk: true, timing: true, taps: true, counts: true, slang: 'in', shoes: 'club', ballc: 'yellow', vol: .8, amb: .5, call: true, strict: false, gfx: 'high', ball: 'outdoor' } });
export let save = fresh(); let cloud = null, timer = 0;
const adopt = s => { const f = fresh(); save = { ...f, ...s, look: { ...f.look, ...s.look }, sk: { ...f.sk, ...s.sk }, set: { ...f.set, ...s.set } }; };
export function loadLocal() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) adopt(s); } catch { } return save; }
export async function connectCloud(onLoad) { // private per-person save, so a career follows you between devices
  try {
    if (!window.claude?.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/career'), snap = await doc.get(); if (snap.metadata?.fromCache && !snap.exists) return;
    if (snap.exists) { const s = JSON.parse(snap.data().json); if (s.v === 1 && s.at > save.at) { adopt(s); onLoad(save); } } cloud = doc; if (!snap.exists && save.at) persist();
  } catch (e) { console.warn('cloud save off', e?.code || e); }
}
export function persist() {
  save.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { }
  if (cloud) { clearTimeout(timer); timer = setTimeout(() => cloud.set({ json: JSON.stringify(save), at: save.at }).catch(() => { }), 1500); }
}
export const reset = () => { const k = { name: save.name, look: save.look, set: save.set, custom: save.custom }; adopt({ ...fresh(), ...k }); persist(); };
export const titles = () => VENUES.filter(v => save.done[v.id + '-final']).length;
export const unlockedVenue = i => i === 0 || !!save.done[VENUES[i - 1].id + '-final'];
export const eventsOf = id => EVENTS.filter(e => e.venue === id);
export function unlockedEvent(e) { const L = eventsOf(e.venue).filter(x => x.type !== 'lesson'), i = L.findIndex(x => x.id === e.id), vi = VENUES.findIndex(v => v.id === e.venue); return unlockedVenue(vi) && (e.type === 'lesson' || i === 0 || !!save.done[L[i - 1].id]); }
export const nextEvent = () => EVENTS.find(e => !save.done[e.id] && e.type !== 'lesson' && unlockedEvent(e)) || null;
export const rating = sk => Math.round((2 + Object.values(sk).reduce((a, b) => a + b, 0) / SKILLS.length / 100 * 6) * 100) / 100; // 2.0 to 8.0
export const gearOf = (id, sh) => { const a = { ...(PADDLES.find(p => p.id === id)?.gear || {}) }; for (const [k, v] of Object.entries(SHOES.find(s => s.id === sh)?.gear || {})) a[k] = (a[k] || 0) + v; return a; };
export function train(k, amt) { const o = save.sk[k], room = Math.max(.06, 1 - o / 104); save.sk[k] = Math.min(99, o + amt * room); return save.sk[k] - o; }
export function practise(stats, scale = 1) { // you get better at the shots you actually use
  const g = {}; for (const [t, [n, pf, w]] of Object.entries(stats.byShot)) { const k = SHOT_SKILL[t]; if (k) g[k] = (g[k] || 0) + train(k, Math.min(3.4, (n * .028 + pf * .036 + w * .09) * scale)); }
  g.foot = train('foot', Math.min(1.8, stats.hits * .014 * scale)); return g;
}
export function finish(ev, won, m, me) {
  const g = practise(me.stats, won ? 1.15 : 1); save.shots += me.stats.hits; save.perfect += me.stats.perfect; save.longest = Math.max(save.longest, m.longest); let pts = 0, first = false, gear = null;
  if (won) { save.w++; const t0 = titles(); first = !save.done[ev.id]; const margin = m.score[0] - m.score[1], st = margin >= 6 ? 3 : margin >= 4 ? 2 : 1; pts = first ? (ev.type.includes('final') ? 4 : 2) + (st === 3 ? 1 : 0) : 1; save.stars[ev.id] = Math.max(save.stars[ev.id] || 0, st); save.done[ev.id] = 1; if (titles() > t0) gear = PADDLES.find(p => p.need === titles()) || null; } else save.l++;
  save.pts += pts; persist(); return { g, pts, first, gear };
}
export function spend(k) { if (save.pts < 1 || save.sk[k] >= 99) return; save.pts--; save.sk[k] = Math.min(99, save.sk[k] + 2); persist(); }
