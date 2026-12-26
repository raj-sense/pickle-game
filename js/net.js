// Online play. Each player's own page decides that player's hits; the host's page keeps score and runs the bots.
// Everything travels as presence (latest state wins), so a lost message repairs itself.
import { PeerRoom, voice, loadPeer } from './peer.js';
let room = null; const inClaude = () => !!window.claude?.use; export const isPublic = () => !inClaude();
export async function lobby() { if (room) return room; if (!inClaude()) { try { await loadPeer(); return room = { peer: true }; } catch { return null; } } try { room = window.claude?.use ? await Promise.race([claude.use('room'), new Promise(r => setTimeout(() => r(null), 12000))]) : null; } catch { room = null; } return room; }
export const newCode = () => Array.from({ length: 4 }, () => 'BCDFGHJKLMNPQRSTVWXZ'[Math.floor(Math.random() * 20)]).join('');
const r2 = v => Math.round(v * 1000) / 1000, num = (v, d = 0) => Number.isFinite(v) ? v : d, clamp = (v, a, b) => Math.max(a, Math.min(b, num(v, a)));
export class Session {
  constructor(r, code, host, me) { this.r = r; this.code = code; this.host = host; this.sent = 0; this.peers = []; this.onChange = () => { }; this.r.onPeers(c => { this.peers = c.peers; this.onChange(); }, e => { this.dead = true; this.why = e?.code; this.onChange(); }); this.r.presence({ me: { ...me, at: Date.now(), host } }); }
  static async open(code, host, me, pre) { const l = await lobby(); if (!l) throw new Error('offline'); const r = pre || (l.peer ? await PeerRoom.open(code, host) : await l.join('kl-' + code.toLowerCase())); if (r instanceof PeerRoom) voice.attach(r); return new Session(r, code, host, me); }
  get self() { return this.peers.find(p => p.sameTab); }
  players() { return this.peers.filter(p => p.kind === 'viewer' && p.presence.me).sort((a, b) => (b.presence.me.host === true) - (a.presence.me.host === true) || num(a.presence.me.at) - num(b.presence.me.at) || (a.peer < b.peer ? -1 : 1)); }
  hostPeer() { return this.players().find(p => p.presence.me.host); }
  set(p) { this.r.presence(p).catch(() => { }); }
  leave() { this.r.leave().catch(() => { }); }
  // --- in match
  push(m, mine, now) {
    if (now - this.sent < 45) return; this.sent = now; const p = m.P[mine], d = { mv: { x: r2(p.x), z: r2(p.z), h: p.in.hold || p.armed ? 1 : 0 } };
    const h = m.lastLocal; if (h && h !== this.lastH) { this.lastH = h; d.hit = { ...h, p: h.p.map(r2), v: h.v.map(r2), w: h.w.map(r2), q: r2(h.q), g: this.game }; }
    if (this.host) d.S = { g: this.game, pt: m.pt, ph: m.phase, sc: m.score, T: m.servT, I: m.servI, N: m.servNum, ps: m.pos, sr: m.sideRight, r: m.phase === 'dead' ? { ...m.result } : null, ov: m.over, wn: m.winner ?? -1, ai: m.P.filter(q => q.ctrl === 'ai').map(q => [q.i, r2(q.x), r2(q.z)]) };
    this.set(d);
  }
  pull(m, slots, mine) {
    for (const pr of this.players()) {
      if (pr.sameTab) continue; const i = slots[pr.peer], d = pr.presence; const isH = d.me.host === true;
      if (i !== undefined && d.mv && m.P[i] && i !== mine) m.P[i].net = { x: clamp(d.mv.x, -7, 7), z: clamp(d.mv.z, -11, 11), hold: !!d.mv.h };
      if (isH && !this.host && d.S && d.S.g === this.game) {
        const S = d.S; for (const [k, x, z] of S.ai || []) if (m.P[k] && k !== mine) m.P[k].net = { x: clamp(x, -7, 7), z: clamp(z, -11, 11) };
        if (S.pt > m.pt || (S.pt === m.pt && !this.synced)) { this.synced = true; m.score = [num(S.sc[0]), num(S.sc[1])]; m.servT = S.T ? 1 : 0; m.servI = S.I ? 1 : 0; m.servNum = num(S.N, 1); if (Array.isArray(S.ps)) m.pos = S.ps.map(a => [a[0] ? 1 : 0, a[1] ? 1 : 0]); m.pt = S.pt - 1; m.lastLocal = null; m.setup(); }
        if (S.r && S.pt === m.pt && m.phase !== 'dead') { m.phase = 'dead'; m.wait = 2; m.score = [num(S.sc[0]), num(S.sc[1])]; m.servT = S.T ? 1 : 0; m.servNum = num(S.N, 1); m.servI = S.I ? 1 : 0; m.msg = String(S.r.why).slice(0, 30); m.result = S.r; m.over = !!S.ov; if (m.over) m.winner = S.wn; m.ev('point', { ...S.r, why: m.msg, who: m.P[S.r.who] || m.P[0], done: m.over }); }
      }
      const h = d.hit; if (h && h.g === this.game && h.pt === m.pt && h.n > m.hitN && m.P[h.i] && h.i !== mine && (h.i === i || isH) && Array.isArray(h.p) && Array.isArray(h.v) && Array.isArray(h.w)) m.applyHit({ n: h.n | 0, pt: h.pt, i: h.i, p: h.p.map(v => clamp(v, -12, 12)), v: h.v.map(v => clamp(v, -40, 40)), w: h.w.map(v => clamp(v, -400, 400)), type: String(h.type), q: clamp(h.q, 0, 1) }, false);
    }
  }
}
