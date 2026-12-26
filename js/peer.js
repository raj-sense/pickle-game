// Internet rooms and voice for the public site: browsers talk to each other directly (WebRTC, introduced by the free PeerJS service).
// The host's page passes everyone's state on to everyone else. Same calls as Claude's shared room, so the game doesn't care which is used.
const PRE = 'kitchenline1-'; let lib = null; const OPT = () => window.KL_PEER || {};
export const loadPeer = () => lib ||= new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'js/peerjs.min.js'; s.onload = () => ok(); s.onerror = no; document.head.append(s); });
const wait = (t, e) => new Promise((_, no) => setTimeout(() => no(new Error(e)), t));
export class PeerRoom {
  constructor() { this.mine = {}; this.P = new Map(); this.C = new Map(); this.L = []; this.E = []; this.n = 0; this.snap = []; this.stamp = {}; }
  static async open(code, host) {
    await loadPeer(); const r = new PeerRoom(), id = PRE + code.toLowerCase(); r.isHost = host; r.pr = host ? new Peer(id, OPT()) : new Peer(OPT());
    await Promise.race([new Promise((ok, no) => { r.pr.on('open', ok); r.pr.on('error', e => no(new Error(e.type === 'unavailable-id' ? 'taken' : e.type))); }), wait(12000, 'timeout')]).catch(e => { r.pr.destroy(); throw e; }); r.id = r.pr.id;
    if (host) r.pr.on('connection', c => { c.on('open', () => { if (r.C.size >= 3 || r.closed) { c.send({ t: 'full' }); setTimeout(() => c.close(), 400); return; } r.link(c); for (const [p, s] of r.P) c.send({ t: 's', p, s, n: r.stamp[p] || 1 }); c.send({ t: 's', p: r.id, s: r.mine, n: ++r.n }); }); });
    else { const c = r.pr.connect(id, { reliable: false, serialization: 'json' }); await Promise.race([new Promise((ok, no) => { c.on('open', ok); c.on('error', no); r.pr.on('error', e => no(new Error(e.type === 'peer-unavailable' ? 'noroom' : e.type))); }), wait(12000, 'timeout')]).catch(e => { r.pr.destroy(); throw e; }); r.hostId = id; r.link(c); }
    r.pr.on('call', c => { c.answer(); c.on('stream', s => r.onVoice?.(c.peer, s)); }); r.pr.on('disconnected', () => { if (!r.gone) try { r.pr.reconnect(); } catch { } }); r.beat = setInterval(() => { r.flush(true); const t = Date.now(); for (const [p, c] of r.C) if (t - c._t > 9000) r.drop(p); }, 900); r.build(); return r;
  }
  link(c) { c._t = Date.now(); this.C.set(c.peer, c); c.on('data', d => { c._t = Date.now(); this.hear(d, c); }); c.on('close', () => this.drop(c.peer)); c.on('error', () => this.drop(c.peer)); }
  hear(d, c) { if (!d || typeof d !== 'object') return; if (d.t === 'full') { this.full = true; return this.die('full'); } if (d.t === 'x' && !this.isHost) { this.P.delete(d.p); return this.build(); } if (d.t !== 's' || !d.s || typeof d.s !== 'object') return; const p = this.isHost ? c.peer : String(d.p); if (p === this.id) return; if ((this.stamp[p] || 0) >= d.n) return; this.stamp[p] = d.n; const old = this.P.get(p); if (this.isHost && d.s.me) d.s.me.host = false; this.P.set(p, d.s); if (this.isHost) this.cast({ t: 's', p, s: d.s, n: d.n }, p); if (!old || JSON.stringify(old.me) !== JSON.stringify(d.s.me)) this.fresh?.(); this.build(); }
  cast(m, not) { for (const [p, c] of this.C) if (p !== not && c.open) try { c.send(m); } catch { } }
  drop(p) { if (!this.C.has(p)) return; const c = this.C.get(p); this.C.delete(p); this.P.delete(p); try { c.close(); } catch { } if (!this.isHost) return this.die('host'); this.cast({ t: 'x', p }); this.build(); }
  die(w) { if (this.gone) return; this.why = w; this.gone = true; clearInterval(this.beat); this.E.forEach(f => f({ code: w })); setTimeout(() => this.pr.destroy(), 200); }
  build() { this.snap = [{ peer: this.id, sameTab: true, isMe: true, kind: 'viewer', guest: false, presence: this.mine }, ...[...this.P].map(([peer, presence]) => ({ peer, sameTab: false, isMe: false, kind: 'viewer', guest: false, presence }))]; for (const f of this.L) f({ peers: this.snap }); }
  onPeers(f, e) { this.L.push(f); if (e) this.E.push(e); queueMicrotask(() => f({ peers: this.snap })); }
  async presence(p) { for (const k in p) p[k] === null ? delete this.mine[k] : this.mine[k] = p[k]; if (!this.q) this.q = setTimeout(() => { this.q = 0; this.flush(); }, p.hit || p.L ? 0 : 28); this.build(); }
  flush() { if (!this.gone) this.cast({ t: 's', p: this.id, s: this.mine, n: ++this.n + (this.t0 ||= Date.now()) }); }
  async leave() { this.gone = true; clearInterval(this.beat); voice.stop(); this.pr.destroy(); }
}
// ---------- voice
export const voice = { on: false, st: null, calls: new Map(), out: new Map(), can: () => !!navigator.mediaDevices?.getUserMedia && !window.claude?.use,
  attach(r) { this.r = r; r.onVoice = (p, s) => { let a = this.out.get(p); if (!a) { a = { el: new Audio() }; a.el.autoplay = true; this.out.set(p, a); } a.el.srcObject = s; a.el.play().catch(() => { }); try { this.ac ||= new AudioContext(); const n = this.ac.createAnalyser(); n.fftSize = 256; this.ac.createMediaStreamSource(s).connect(n); a.an = n; a.d = new Uint8Array(128); } catch { } }; r.fresh = () => this.ring(); },
  async start() { this.st ||= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); this.st.getTracks().forEach(t => t.enabled = true); this.on = true; this.ring(); },
  mute() { this.on = false; this.st?.getTracks().forEach(t => t.enabled = false); },
  ring() { if (!this.on || !this.r) return; for (const p of this.r.snap) if (!p.sameTab && !this.calls.has(p.peer)) { const c = this.r.pr.call(p.peer, this.st); if (c) { this.calls.set(p.peer, c); c.on('close', () => this.calls.delete(p.peer)); c.on('error', () => this.calls.delete(p.peer)); } } },
  stop() { this.on = false; this.st?.getTracks().forEach(t => t.stop()); this.st = null; this.calls.clear(); this.out.forEach(a => { a.el.srcObject = null; }); this.out.clear(); },
  talking() { const o = []; for (const [p, a] of this.out) { if (!a.an) continue; a.an.getByteFrequencyData(a.d); let s = 0; for (const v of a.d) s += v; if (s / 128 > 14) o.push(p); } return o; } };
// ---------- open matches with anyone: a handful of well-known tables; sit at one with a host waiting, or open the next free one
export async function anyone() { for (let i = 1; i <= 8; i++) { const code = 'OPEN' + i; try { const r = await PeerRoom.open(code, false); await new Promise(k => setTimeout(k, 700)); const h = [...r.P.values()].find(s => s.me?.host); if (r.gone || !h || h.S && !h.S.ov && h.L?.g) { r.leave(); continue; } return { code, host: false, r }; } catch (e) { if (e.message === 'noroom') { try { return { code, host: true, r: await PeerRoom.open(code, true) }; } catch (x) { if (x.message !== 'taken') throw x; i--; } } else if (e.message !== 'full' && e.message !== 'timeout') throw e; } } throw new Error('busy'); }
