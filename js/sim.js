// Rally engine: ball flight, rules, opponents. No graphics here, so it also runs in Node for testing.
// Units are metres, seconds, radians. Net at z=0. Team 0 plays at z>0, team 1 at z<0.
export const C = { HL: 6.705, HW: 3.048, K: 2.134, NC: .864, NS: .914, POST: 3.353, R: .037, G: 9.81 };
export const BALLS = {
  outdoor: { name: 'Outdoor 40-hole', note: 'Harder, quicker off the paddle, truer in wind', m: .0252, cd: .33, e: .64, mu: .36, pace: 1 },
  indoor: { name: 'Indoor 26-hole', note: 'Softer, bigger holes, slower and spinnier', m: .0228, cd: .43, e: .61, mu: .46, pace: .93 },
};
export const SKILLS = ['serve', 'drive', 'drop', 'dink', 'reset', 'hands', 'lob', 'smash', 'foot', 'tricks'];
// shot -> skill it uses, spread of errors (radians: elevation, direction; fraction: speed)
const SHOT = {
  serve: { sk: 'serve', el: .021, az: .034, sp: .034 }, drive: { sk: 'drive', el: .024, az: .046, sp: .035 },
  drop: { sk: 'drop', el: .046, az: .036, sp: .034 }, dink: { sk: 'dink', el: .062, az: .055, sp: .036 },
  reset: { sk: 'reset', el: .066, az: .06, sp: .045 }, lob: { sk: 'lob', el: .042, az: .04, sp: .042 },
  speedup: { sk: 'hands', el: .032, az: .06, sp: .03 }, smash: { sk: 'smash', el: .034, az: .07, sp: .03 },
  erne: { sk: 'tricks', el: .035, az: .07, sp: .03 }, atp: { sk: 'tricks', el: .02, az: .009, sp: .03 },
};
const cl = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return (u - 3) * 1.414; };
export const netH = x => C.NC + (C.NS - C.NC) * Math.min(1, Math.abs(x) / C.HW);

export class Ball {
  constructor(spec) { this.spec = spec; this.p = [0, 1, 0]; this.v = [0, 0, 0]; this.w = [0, 0, 0]; this.k = .5 * 1.21 * Math.PI * C.R ** 2 / spec.m; }
  clone() { const b = new Ball(this.spec); b.p = [...this.p]; b.v = [...this.v]; b.w = [...this.w]; return b; }
  // returns 'bounce' | 'net' | 'tape' | null
  step(dt, wind = 0) {
    const { p, v, w, k, spec } = this, rx = v[0] - wind, sp = hyp(rx, v[1], v[2]) || 1e-6, om = hyp(...w);
    const d = k * spec.cd * sp; let ax = -d * rx, ay = -C.G - d * v[1], az = -d * v[2];
    if (om > 1) {
      const lift = k * Math.min(.32, .6 * C.R * om / sp) * sp / om;
      ax += lift * (w[1] * v[2] - w[2] * v[1]); ay += lift * (w[2] * v[0] - w[0] * v[2]); az += lift * (w[0] * v[1] - w[1] * v[0]);
    }
    v[0] += ax * dt; v[1] += ay * dt; v[2] += az * dt;
    const oz = p[2], oy = p[1], ox = p[0];
    p[0] += v[0] * dt; p[1] += v[1] * dt; p[2] += v[2] * dt;
    let ev = null;
    if (oz * p[2] < 0 || (oz !== 0 && p[2] === 0)) {
      const f = oz / (oz - p[2]), y = oy + (p[1] - oy) * f, x = ox + (p[0] - ox) * f, h = netH(x);
      if (Math.abs(x) < C.POST && y < h + C.R) {
        if (y > h - .022) { v[2] *= .62; v[0] *= .7; v[1] = Math.max(.7, v[1] * .3 + .8); p[1] = h + C.R + .01; ev = 'tape'; }
        else { p[2] = Math.sign(oz) * .05; v[2] *= -.1; v[0] *= .25; v[1] *= .2; w[0] = w[1] = w[2] = 0; ev = 'net'; }
      }
    }
    if (p[1] < C.R && v[1] < 0) {
      p[1] = C.R; const vy = -v[1], ux = v[0] + C.R * w[2], uz = v[2] - C.R * w[0], u = hyp(ux, uz);
      if (u > 1e-4) {
        const J = Math.min(spec.mu * (1 + spec.e) * vy, .4 * u), nx = ux / u, nz = uz / u;
        v[0] -= J * nx; v[2] -= J * nz; w[0] += 1.5 / C.R * J * nz; w[2] -= 1.5 / C.R * J * nx;
      }
      v[1] = vy * spec.e; w[1] *= .7; ev = 'bounce';
    }
    return ev;
  }
}
const DT = 1 / 120;
// Shooting method: find the launch velocity that lands on target at time T with drag and spin on.
function solve(spec, p, tgt, T, w) {
  let v = [(tgt[0] - p[0]) / T, (tgt[1] - p[1]) / T + C.G * T / 2, (tgt[2] - p[2]) / T], net = null;
  const n = Math.max(4, Math.round(T / DT)), h = T / n;
  for (let it = 0; it < 7; it++) {
    const b = new Ball(spec); b.p = [...p]; b.v = [...v]; b.w = [...w]; net = null;
    const { k } = b;
    for (let i = 0; i < n; i++) {
      const { v: q, p: r } = b, sp = hyp(...q) || 1e-6, om = hyp(...w), d = k * spec.cd * sp; let ax = -d * q[0], ay = -C.G - d * q[1], az = -d * q[2];
      if (om > 1) { const L = k * Math.min(.32, .6 * C.R * om / sp) * sp / om; ax += L * (w[1] * q[2] - w[2] * q[1]); ay += L * (w[2] * q[0] - w[0] * q[2]); az += L * (w[0] * q[1] - w[1] * q[0]); }
      q[0] += ax * h; q[1] += ay * h; q[2] += az * h; const oz = r[2], oy = r[1], ox = r[0];
      r[0] += q[0] * h; r[1] += q[1] * h; r[2] += q[2] * h;
      if (oz * r[2] <= 0 && oz !== 0 && !net) { const f = oz / (oz - r[2]); net = [ox + (r[0] - ox) * f, oy + (r[1] - oy) * f]; }
    }
    for (let a = 0; a < 3; a++) v[a] += (tgt[a] - b.p[a]) / T;
  }
  return { v, net };
}
const spinFor = (p, tgt, top, side = 0) => { const dx = tgt[0] - p[0], dz = tgt[2] - p[2], l = hyp(dx, dz) || 1; return [top * dz / l, side, -top * dx / l]; };
export function launch(spec, p, tgt, { speed, T, clr = .12, top = 0, side = 0, around = false }) {
  const w = spinFor(p, tgt, top, side), dist = hyp(tgt[0] - p[0], tgt[2] - p[2]);
  T = T || Math.max(.16, dist / speed * (1 + dist * .018)); let r;
  for (let i = 0; i < 22; i++) {
    r = solve(spec, p, tgt, T, w);
    if (!r.net || around || Math.abs(r.net[0]) > C.POST + .06 || r.net[1] > netH(r.net[0]) + C.R + clr) break; T *= 1.07;
  }
  return { v: r.v, w, T, net: r.net };
}

export const makePlayer = o => ({
  x: 0, z: 0, vx: 0, vz: 0, tx: 0, tz: 0, ctrl: 'ai', style: { aggr: .5, soft: .6, lob: .1 }, gear: {}, focus: 0, unleashed: 0, seed: Math.random(),
  in: { x: 0, y: 0, hold: null, rel: null, special: false }, stats: { hits: 0, perfect: 0, winners: 0, errors: 0, aces: 0, byShot: {} }, ...o, sk: Object.fromEntries(SKILLS.map(k => [k, (o.sk && o.sk[k]) ?? o.level ?? 30])),
});

export class Match {
  constructor(o) {
    Object.assign(this, { target: 11, scoring: 'sideout', ball: 'outdoor', wind: 0, assist: 2, strict: false, role: 'solo', drill: null, tempo: 1, onEvent: () => { } }, o);
    this.spec = BALLS[this.ball]; this.b = new Ball(this.spec); this.t = 0;
    this.P = o.players; this.P.forEach((p, i) => { p.i = i; p.s = p.team ? -1 : 1; });
    this.T = [this.P.filter(p => !p.team), this.P.filter(p => p.team)]; this.doubles = this.T[0].length > 1;
    this.score = [0, 0]; this.servT = o.firstServe ?? (Math.random() < .5 ? 0 : 1); this.pos = [[0, 1], [0, 1]]; this.servNum = this.doubles ? 2 : 1; this.servI = 0;
    this.pt = 0; this.hitN = 0; this.rally = 0; this.longest = 0; this.msg = ''; this.over = false; this.path = []; this.prompt = null;
    this.setup();
  }
  ev(type, d = {}) { this.onEvent({ type, ...d }); }
  get server() { return this.T[this.servT][this.doubles ? this.servI : 0]; }
  get receiver() { const R = 1 - this.servT; return this.doubles ? this.T[R][this.pos[R][this.sideRight ? 0 : 1]] : this.T[R][0]; }
  setup() {
    this.pt++; this.hitN = 0; this.bn = 0; this.path = []; this.pending = null; this.taker = null; this.prompt = null; this.lastHit = null; this.wait = .8; this.meter = null;
    this.P.forEach(p => { Object.assign(p, { plan: null, swing: null, armed: null, leap: null, anim: null }); p.in.rel = null; p.in.hold = null; p.in.special = false; p.hasServed = false; });
    if (this.drill) return this.setupDrill();
    this.phase = 'serve';
    const S = this.servT; this.sideRight = this.doubles ? this.pos[S][0] === this.servI : this.score[S] % 2 === 0;
    const place = (p, x, z) => { p.x0 = p.x = x; p.z0 = p.z = z; p.vx = p.vz = 0; };
    const sv = this.server, rc = this.receiver, sx = sv.s * (this.sideRight ? 1 : -1);
    place(sv, sx * 1.1, sv.s * (C.HL + .3)); place(rc, -sx * 1.7, rc.s * (C.HL + .45));
    if (this.doubles) { const sp = this.T[S].find(p => p !== sv), rp = this.T[1 - S].find(p => p !== rc); place(sp, -sx * 1.7, sp.s * (C.HL + .2)); place(rp, sx * 1.5, rp.s * (C.K + .3)); }
    this.P.forEach(p => { p.tx = p.x; p.tz = p.z; }); this.holdBall();
    this.ev('ready');
  }
  holdBall() { const s = this.server; this.b.p = [s.x + s.s * .2, .86, s.z - s.s * .42]; this.b.v = [0, 0, 0]; this.b.w = [0, 0, 0]; }
  setupDrill() {
    const d = this.drill, h = this.P[0], f = this.P[1], v = () => (Math.random() - .5) * 2;
    h.x = h.tx = d.at[0]; h.z = h.tz = d.at[1]; h.vx = h.vz = 0; f.x = f.tx = d.from[0]; f.z = f.tz = d.from[1]; this.servT = 0; this.sideRight = this.pt % 2 === 1;
    if (d.serve) { this.phase = 'serve'; h.x = h.tx = (this.sideRight ? 1 : -1) * 1.1; h.z = h.tz = C.HL + .3; this.holdBall(); return; }
    this.phase = 'feed'; this.wait = .85; this.b.p = [f.x, .95, f.z]; this.b.v = [0, 0, 0]; this.feedTo = [d.to[0] + v() * d.vary, C.R, d.to[1] + v() * d.vary * .5];
  }
  feed() {
    const d = this.drill, p = [...this.b.p]; if (d.high) p[1] = d.high;
    const L = launch(this.spec, p, this.feedTo, { speed: d.speed, T: d.T, clr: d.clr ?? .2, top: d.top || 0 });
    this.phase = 'rally'; this.hitN = 3; this.bn = 0; this.b.p = p; this.b.v = L.v; this.b.w = L.w; this.lastHit = { by: this.P[1], type: 'feed' }; this.P[1].anim = { type: 'dink', t: this.t, x: p[0], y: p[1], z: p[2] }; this.replan(); this.ev('hit', { by: this.P[1], shot: 'feed', power: .4, q: .5, p });
  }
  // ---------- flight prediction ----------
  replan() {
    const b = this.b.clone(), out = []; let bn = this.bn, land = null;
    for (let i = 0; i < 420 && bn < 2; i++) {
      const e = b.step(DT, this.wind); if (e === 'bounce') { bn++; if (!land) land = [b.p[0], b.p[2]]; }
      if (e === 'net') break;
      if (i % 2) out.push({ t: this.t + (i + 1) * DT, x: b.p[0], y: b.p[1], z: b.p[2], b: bn, sp: hyp(...b.v), vy: b.v[1] });
    }
    this.path = out; this.land = land;
    const rt = this.lastHit.by.team ^ 1, team = this.T[rt]; this.P.forEach(p => { p.plan = null; p.swing = null; });
    this.outBall = land && this.bn === 0 && (Math.abs(land[0]) > C.HW + .05 || Math.abs(land[1]) > C.HL + .05);
    if (this.hitN === 1) this.taker = this.receiver;
    else {
      const c = team.map(p => { const pl = this.intercept(p); return [p, pl ? pl.cost + (pl.lack > 0 ? 4 + pl.lack * 6 : 0) : 99]; }).sort((a, b) => a[1] - b[1]); this.taker = c[0][0];
    }
    for (const p of team) if (p === this.taker) p.plan = this.intercept(p);
    const k = this.taker; if (k && k.plan) { k.plan.react = this.t + (.34 - .2 * k.sk.foot / 100 + cl(((this.lastHit.sp || 9) - 9) / 60, 0, .14)) * (k.ctrl === 'ai' ? 1 : .5); k.leave = k.ctrl === 'ai' && this.outBall && this.hitN > 1 && Math.random() < .45 + k.sk.foot / 200; }
  }
  legal(p, q, guard = true) {
    if (q.b > 1 || q.y < .1 || q.y > 2.65) return false; if (q.z * p.s < -.02) return false;
    if (q.b === 0 && this.hitN < 3 && guard) return false; return true;
  }
  window(p) { return .1 + .05 * p.sk.hands / 100 + .09 * (p.ease || 0); } // how far from the ideal moment still counts as perfect
  maxSpeed(p) { return (3.5 + 1.9 * p.sk.foot / 100) * (1 + (p.gear.foot || 0)); }
  reach(p) { return 1.02 + .2 * p.sk.foot / 100; }
  stance(p, q) {
    const fh = p.lefty ? -1 : 1, off = .52, lx = p.x - q.x; // stand beside the ball, on whichever side is nearer
    const side = lx * p.s * fh < .12 ? -1 : 1; let x = q.x + side * fh * p.s * off * (side < 0 ? 1 : .85), z = q.z + p.s * .28;
    if (q.b === 0) z = p.s * Math.max(C.K + .16, z * p.s); else z = p.s * Math.max(.35, z * p.s); return [x, z];
  }
  intercept(p) {
    const sp = this.maxSpeed(p), R = this.reach(p); let best = null, near = null;
    for (let i = 0; i < this.path.length; i += 2) {
      const q = this.path[i], dt = q.t - this.t; if (dt < .07 || !this.legal(p, q)) continue;
      const [x, z] = this.stance(p, q), gap = hyp(x - q.x, z - q.z); if (gap > R) continue;
      const d = hyp(x - p.x, z - p.z), lack = Math.max(0, d - R * .45) / sp + .16 - dt, high = q.b === 0 && q.y > 1.05;
      let cost = Math.abs(q.y - (high ? 1.35 : .85)) * 1.15 + d * .22 + dt * .45 + (q.b === 0 ? (q.y < .62 ? 1.0 : high ? -.7 : .12) : 0) + (q.b === 1 && q.vy < 0 && q.y < .35 ? .5 : 0) + gap * .3;
      if (q.b === 0 && q.y > 1.8 && q.y < 2.5 && Math.abs(q.z) < 5.4) cost = d * .22 + dt * .2 - .9; if (q.b === 0 && Math.abs(q.z) > 5.6) cost += .8;
      const c = { q, x, z, lack, cost };
      if (lack <= 0) { if (!best || cost < best.cost) best = c; } else if (!near || lack < near.lack) near = c;
    }
    return best || near;
  }
  // ---------- hitting ----------
  shotName(p, key, q) {
    const az = Math.abs(p.z), n = this.hitN;
    if (key === 'drive') return n === 1 ? 'Return' : q.y > 1.85 ? 'smash' : n === 2 ? 'Third-shot drive' : 'Drive';
    return key;
  }
  resolveType(p, key, q) { // turn the four buttons into the right pickleball shot
    const az = Math.abs(p.z);
    if (key === 'soft') return az > 3.9 ? 'drop' : q.sp > 8.5 ? 'reset' : 'dink';
    if (key === 'attack') return q.y > 1.7 ? 'smash' : 'speedup';
    if (key === 'drive') return q.y > 1.8 ? 'smash' : az < 3.3 ? 'speedup' : 'drive';
    return key;
  }
  strike(p, type, ax, ad, power, quality, q) {
    const S = SHOT[type], s = p.s, sk = cl((p.sk[S.sk] + (p.gear[S.sk] || 0) * 100) / 100, 0, 1), un = p.unleashed > this.t, dn = -s, P = [q.x, q.y, q.z], pace = this.spec.pace * (1 + (p.gear.power || 0));
    let tx = 0, dz = 4, o = {};
    if (this.kind && p.ctrl === 'human') quality = Math.max(quality, .62); /* a newcomer's first match: no shot is hopeless */
    if (un) quality = 1;
    if (type === 'serve') {
      const bx = -Math.sign(p.x) || 1; tx = bx * cl(1.52 + ax * bx * 1.12, .35, 2.78); dz = ad; o = power === 'soft' ? { T: .98, clr: .35 } : power === 'lob' ? { T: 1.5, clr: 1 } : { speed: (12 + 6 * sk) * pace, clr: .16, top: 70 + 90 * sk };
    } else if (type === 'drive') {
      const ret = this.hitN === 1; tx = ax * 2.45; dz = 5.35 + ad * .75; o = { speed: (ret ? 10.5 + 5 * power : 12.5 + 5.5 * sk + 4 * power) * pace * (un ? 1.12 : 1), clr: ret ? .42 : .13, top: 60 + 130 * sk };
    } else if (type === 'drop') { tx = ax * 2.35; dz = 1.42 + ad * .35; o = { T: .92 + .03 * Math.abs(P[2]), clr: .16, top: 25 * sk }; }
    else if (type === 'dink') { tx = ax * 2.72; dz = 1.35 + ad * .42; o = { T: .56 + .035 * hyp(tx - P[0], dz + Math.abs(P[2])), clr: .07, top: power > .6 ? 50 : -15 }; }
    else if (type === 'reset') { tx = ax * 1.9; dz = 1.3; o = { T: .74 + .03 * Math.abs(P[2]), clr: .1, top: -20 }; }
    else if (type === 'lob') { tx = ax * 1.9; dz = 5.75 + ad * .3; o = { T: 1.65 + .1 * power, clr: 1.7, top: 40 * sk }; }
    else if (type === 'speedup') { tx = ax * 2.2; dz = 4.6 + ad * .8; o = { speed: (11.5 + 5 * sk + 3.5 * power + (P[1] > 1.15 ? 3 : 0)) * pace, clr: .07, top: 50 + 110 * sk }; }
    else if (type === 'smash') { tx = ax * 2.4; dz = 4.4 + ad * .9; o = { speed: (16 + 6 * sk + 3 * power) * pace, clr: .1, top: 40 }; }
    else if (type === 'erne') { tx = ax * 2.5; dz = 3.1 + ad * .6; o = { speed: 17 + 6 * sk, clr: .06, top: 90 }; }
    else if (type === 'atp') { const g = Math.sign(P[0]); tx = g * 2.82; dz = 4.9; o = { speed: 11 + 4 * sk, clr: 0, top: 60, around: true }; }
    let L = launch(this.spec, P, [tx, C.R, dn * dz], o);
    if (type === 'atp') for (let i = 0; i < 6 && (!L.net || Math.abs(L.net[0]) < C.POST + .15); i++) { dz = Math.min(6.35, dz + .3); tx += Math.sign(P[0]) * .02; L = launch(this.spec, P, [cl(tx, -2.92, 2.92), C.R, dn * dz], o); }
    // execution error: skill, timing, stretch and incoming pace
    const stretch = cl((hyp(q.x - p.x, q.z - p.z) - .7) / .6, 0, 1), soft = type === 'dink' || type === 'drop' || type === 'reset', rush = soft ? cl((q.sp - 7) / 12, 0, 1) * (type === 'reset' ? .55 : 1.1) : cl((q.sp - 10.5) / 9, 0, 1.1);
    let e = (1.55 - 1.2 * sk) * (1.75 - 1.25 * quality) * (1 + .7 * stretch + rush) * (un ? .35 : 1) * (this.errScale || 1);
    if (p.ctrl === 'ai') e *= .97; e *= 1 + Math.max(0, this.hitN - 12) * .03; if (p.ctrl === 'human' && type !== 'serve') e *= ([.9, .95, 1][this.assist] ?? 1) * (1 - .5 * (p.ease || 0)); if (this.kind) e *= p.ctrl === 'human' ? .4 : 1 + .07 * this.hitN;
    const sp = hyp(...L.v), az = Math.atan2(L.v[0], L.v[2]) + gauss() * S.az * e, el = Math.asin(L.v[1] / sp) + gauss() * S.el * e + (soft ? .026 * e : .008 * e), v = sp * (1 + gauss() * S.sp * e);
    const vel = [Math.sin(az) * Math.cos(el) * v, Math.sin(el) * v, Math.cos(az) * Math.cos(el) * v];
    this.applyHit({ n: this.hitN + 1, pt: this.pt, i: p.i, p: P, v: vel, w: L.w, type, q: quality }, true);
  }
  applyHit(h, local) {
    if (h.pt !== this.pt || h.n <= this.hitN || (this.phase !== 'rally' && this.phase !== 'serve')) return false;
    const p = this.P[h.i]; if (!p) return false; const volley = h.n > 1 && this.bn === 0;
    this.phase = 'rally'; this.hitN = h.n; this.pending = null; this.b.p = [...h.p]; this.b.v = [...h.v]; this.b.w = [...h.w]; this.bn = 0; this.rally = h.n; this.longest = Math.max(this.longest, h.n);
    this.lastHit = { by: p, type: h.type, q: h.q, sp: hyp(...h.v) }; p.anim = { type: h.type, t: this.t, x: h.p[0], y: h.p[1], z: h.p[2] }; p.armed = null; p.in.rel = null; p.in.hold = null; p.leap = p.leap && { ...p.leap, done: this.t };
    if (local) this.lastLocal = h;
    p.stats.hits++; const bs = p.stats.byShot[h.type] = p.stats.byShot[h.type] || [0, 0, 0]; bs[0]++; if (h.q > .85) { p.stats.perfect++; bs[1]++; }
    if (p.ctrl === 'human') p.focus = cl(p.focus + (h.q > .85 ? .13 : h.q > .55 ? .05 : .01), 0, 1);
    this.prompt = null; this.ev('hit', { by: p, shot: h.type, power: cl(hyp(...h.v) / 22, .1, 1), q: h.q, volley, n: h.n, p: h.p, sp: hyp(...h.v) });
    if (volley && this.role !== 'client') { // rules on volleys
      if (h.n <= 3) return this.fault(p.team, 'Two-bounce rule', p), true;
      if (h.type !== 'erne' && Math.abs(p.z) < C.K + .04 && Math.abs(p.x) < C.HW) return this.fault(p.team, 'Kitchen volley', p), true;
    }
    this.replan(); this.advance(p, h.type); return true;
  }
  // ---------- rules ----------
  onBounce() {
    const [x, , z] = this.b.p, h = this.lastHit, ht = h.by.team; this.bn++;
    this.ev('bounce', { p: [...this.b.p], sp: Math.abs(this.b.v[1]), n: this.bn });
    if (this.bn === 1) {
      const side = z > 0 ? 0 : 1; if (side === ht) return this.fault(ht, this.netted ? 'Net' : 'Short', h.by);
      const inn = Math.abs(x) <= C.HW + C.R && Math.abs(z) <= C.HL + C.R;
      if (this.hitN === 1) {
        const bx = this.sideRight ? -h.by.s : h.by.s; // diagonal box
        if (Math.abs(z) <= C.K + C.R) return this.fault(ht, 'Serve in kitchen', h.by); if (!inn || x * bx < -C.R) return this.fault(ht, 'Serve out', h.by);
      } else if (!inn) return this.fault(ht, 'Out', h.by);
      if (this.drill && ht === 0) return this.drillDone(true, x, z);
    } else if (this.bn === 2) this.fault(1 - ht, this.hitN === 1 ? 'Ace' : 'Winner', h.by, true);
  }
  fault(team, why, who, winner) {
    if (this.role === 'client' || this.phase !== 'rally') return;
    if (this.drill) return this.drillDone(false, this.b.p[0], this.b.p[2], why, team);
    const recv = this.T[1 - this.lastHit.by.team], remote = recv.some(p => p.ctrl === 'remote');
    if (remote && !this.pending && why !== 'Kitchen volley' && why !== 'Two-bounce rule') { this.pending = { at: this.t + .55, a: [team, why, who, winner] }; return; }
    this.point(1 - team, why, who, winner);
  }
  point(win, why, who, winner) {
    this.phase = 'dead'; this.wait = this.rest || 1.75; this.pending = null; this.P.forEach(p => { p.in.rel = null; p.in.aim = p.in.ch = null; }); const S = this.servT; this.P.forEach(p => { p.swing = null; p.armed = null; if (p.team === win && p.ctrl === 'human') p.focus = cl(p.focus + .08, 0, 1); });
    if (winner) { who.stats.winners++; (who.stats.byShot[this.lastHit.type] || [0, 0, 0])[2]++; if (why === 'Ace') who.stats.aces++; } else who.stats.errors++;
    let scored = true;
    if (this.scoring === 'rally') {
      this.score[win]++; if (win !== S) { this.servT = win; }
      if (this.doubles) { this.servI = this.pos[win][this.score[win] % 2]; }
    } else if (win === S) { this.score[S]++; if (this.doubles) this.pos[S].reverse(); }
    else { scored = false; if (this.doubles && this.servNum === 1) { this.servNum = 2; this.servI = 1 - this.servI; } else { this.servT = 1 - S; this.servNum = 1; this.servI = this.pos[1 - S][0]; } }
    const a = this.score[win], b = this.score[1 - win], done = scored && a >= this.target && a - b >= (this.by || 2);
    this.msg = why; this.result = { win, why, who: who.i, winner: !!winner, scored, sideout: !scored && (this.servT !== S), rally: this.rally };
    if (done) { this.over = true; this.winner = win; }
    this.ev('point', { ...this.result, who, done });
  }
  drillDone(ok, x, z, why, team) {
    if (this.phase !== 'rally') return; this.phase = 'dead'; this.wait = .8; const h = this.lastHit, d = this.drill; let good = false, close = false;
    if (ok) { const zt = d.zones, a = Math.abs(z); good = a >= zt[0] && a <= zt[1] && Math.abs(x) >= (zt[2] || 0) && Math.abs(x) <= (zt[3] || C.HW + .04) && (!d.want || d.want.includes(h.type)); close = !good; }
    this.ev('drill', { good, close, why: ok ? (good ? 'On target' : d.want && !d.want.includes(h.type) ? 'Wrong shot' : 'In, off target') : h.by.team ? 'Missed it' : why, shot: h.type, q: h.q || 0 });
  }
  // ---------- per-frame ----------
  update(dt) {
    dt *= this.tempo; let left = Math.min(dt, .1);
    while (left > 1e-6) { const h = Math.min(DT, left); left -= h; this.tick(h); }
  }
  tick(h) {
    this.t += h;
    if (this.phase === 'dead') { this.flight(h, true); this.wait -= h; if (this.wait <= 0 && !this.over && this.role !== 'client') this.setup(); this.moveAll(h); return; }
    if (this.phase === 'feed') { this.wait -= h; this.moveAll(h); if (this.wait <= 0) this.feed(); return; }
    if (this.phase === 'serve') { this.wait -= h; this.serveTick(h); this.moveAll(h); return; }
    if (this.phase === 'rally') {
      this.flight(h); if (this.phase !== 'rally') return;
      if (this.pending && this.t > this.pending.at) { const a = this.pending.a; this.point(1 - a[0], a[1], a[2], a[3]); return; }
      for (const p of this.P) { if (p.ctrl === 'human') this.humanTick(p, h); else if (p.ctrl === 'ai') this.aiTick(p, h); if (this.phase !== 'rally') break; }
      this.moveAll(h);
    }
  }
  flight(h, dead) {
    const e = this.b.step(h, this.wind); if (this.b.p[1] > 30) this.b.p[1] = 30;
    if (dead) { if (e === 'bounce' && Math.abs(this.b.v[1]) > .6) this.ev('bounce', { p: [...this.b.p], sp: Math.abs(this.b.v[1]), n: 9 }); if (e === 'bounce') { this.b.v[0] *= .8; this.b.v[2] *= .8; } return; }
    if (e === 'net') { this.netted = true; this.ev('net', { p: [...this.b.p] }); } else if (e === 'tape') this.ev('tape', { p: [...this.b.p] });
    if (e === 'bounce') { if (!this.pending) this.onBounce(); this.netted = false; }
  }
  serveTick() {
    const s = this.server; if (this.wait < .5) this.holdBall(); else this.holdBall();
    if (this.wait > 0) { s.in.rel = null; return; }
    if (s.ctrl === 'ai') {
      if (this.wait < -.25 - s.seed * .4 && !s.hasServed) { s.hasServed = true; const q = cl(.55 + s.sk.serve / 260 + gauss() * .18, 0, 1), risk = s.sk.serve / 100; this.doServe(s, Math.random() < .12 ? 'lob' : 'drive', (Math.random() * 2 - 1) * (.35 + .55 * risk) * 1, 5.1 + .75 * risk * Math.random(), q); }
    } else if (s.ctrl === 'human') {
      const k = s.in, ez = s.ease || 0; if (s.tapServe && !k.hold && !k.rel && !this.meter) this.meter = { t: this.t, key: 'drive', auto: 1 }; if (this.meter?.auto) { const u = (this.t - this.meter.t) / 1.25, f = u % 2; this.meter.v = f > 1 ? 2 - f : f; }
      if (k.hold) { if (!this.meter) this.meter = { t: this.t, key: k.hold }; const u = (this.t - this.meter.t) / .95, f = u % 2; this.meter.v = f > 1 ? 2 - f : f; }
      if (k.rel && this.meter) {
        const v = this.meter.v, half = .055 + .05 * s.sk.serve / 100 + .07 * ez, off = Math.max(0, Math.abs(v - .8) - half), q = cl(1 - off * 2.6, .1, 1), type = { soft: 'soft', lob: 'lob' }[this.meter.key] || 'drive';
        let dz = v > .8 + half ? 6.05 + off * 6.5 : v < .8 - half ? Math.max(1.9, 5.8 - off * 5.2) : 6.0; if (ez > .3) dz = cl(dz, 3.9, 6.25); /* newcomers never fault a serve */ k.rel = null; this.meter = null; this.ev('timing', { by: s, label: off <= 0 ? 'Perfect' : v > .8 ? 'Too hard' : 'Too soft', q, shot: 'serve', n: 1 }); this.doServe(s, type, (k.x || k.aim || 0) * s.s, type === 'soft' ? Math.min(dz, 4.1) : dz, q);
      }
    }
  }
  doServe(s, kind, ax, dz, q) { this.netted = false; const p = this.b.p; this.strike(s, 'serve', ax, dz, kind, q, { x: p[0], y: p[1], z: p[2], sp: 0 }); }
  sampleAt(t) { const p = this.path; if (!p.length) return null; const i = Math.round((t - p[0].t) / (2 * DT)); return p[cl(i, 0, p.length - 1)]; }
  bestFor(p) { // closest legal moment for where this player is standing right now
    let best = null; const R = this.reach(p) + .12;
    for (const q of this.path) {
      if (q.t < this.t - .2 || !this.legal(p, q, !this.strict) || q.t > this.t + 1.4) continue; if (q.b === 0 && Math.abs(p.z) < C.K + .04 && !this.strict) continue;
      const d = hyp(q.x - p.x, q.z - p.z - (-p.s) * .22); if (d > R) continue; const c = d + Math.abs(q.y - 1) * .28 + (p.plan && Math.abs(q.t - p.plan.q.t) < .1 ? -.25 : 0) + (q.b === 0 && q.y < .55 ? .3 : 0); if (!best || c < best.c) best = { q, c, d };
    }
    return best;
  }
  humanTick(p) {
    const I = p.in; if (I.unleash) { I.unleash = false; if (p.focus >= 1) { p.focus = 0; p.unleashed = this.t + 7; this.ev('unleash', { by: p }); } }
    if (this.lastHit.by.team === p.team) { I.rel = null; p.ideal = p.seen = null; this.setPrompt(p, null); if (p.ctrl === 'human' && !I.hold) p.chargeT = null; return; }
    const trick = this.trickFor(p); this.setPrompt(p, trick);
    if (I.special && trick && !p.leap) { this.startTrick(p, trick); } I.special = false;
    if (p.leap) { if (!p.leap.done && this.t >= p.leap.q.t) { const q = this.now(p.leap.q); this.strike(p, p.leap.kind, I.x * p.s || (Math.random() - .5), 0, .8, cl(.62 + p.sk.tricks / 260, 0, 1), q); } return; }
    if (I.hold && !p.chargeT) p.chargeT = this.t; if (!I.hold && !I.rel) p.chargeT = null;
    const b = this.bestFor(p), seen = p.seen; p.seen = b; p.ideal = b ? b.q.t : null; const late = .1 + .09 * (p.ease || 0);
    if (I.rel || p.armed) {
      if (I.rel && p.armed && !p.armed.again && p.tapServe && !(p.armed.lock && p.armed.lock.q.t - p.armed.t < this.window(p))) p.armed = null, p.redo = 1; /* a phone player who went too early gets one more try */
      if (!p.armed) p.armed = { again: p.redo, key: I.rel, t: this.t, ch: cl((this.t - (p.chargeT || this.t)) / .55, 0, 1), ax: I.aim ?? I.x, ay: I.y, au: I.rel === 'auto' && I.aim == null }; if (I.ch != null) p.armed.ch = I.ch; if (!p.armed.lock) p.armed.lock = [b, seen].find(k => k && Math.abs(this.t - k.q.t) < this.window(p) + .06) || null; /* tapped on time: the swing keeps to the moment they saw */ p.redo = 0; I.rel = null; I.aim = I.ch = null; p.chargeT = null; const B = p.armed.lock || b;
      if (B && this.t >= B.q.t - DT) { const err = Math.max(0, this.t - p.armed.t < .0001 ? this.t - B.q.t : B.q.t - p.armed.t), win = this.window(p), ez = p.ease || 0; this.humanHit(p, p.armed, err <= win ? 1 : cl(1 - (err - win) / (.42 + .4 * ez), .12 + .4 * ez, .84), p.armed.t - B.q.t); }
    } else if (I.hold && b && this.t > b.q.t + late) { this.humanHit(p, { key: I.hold, ch: cl((this.t - (p.chargeT || this.t)) / .55, 0, 1), ax: I.x, ay: I.y }, .3, this.t - b.q.t); }
    else if ((p.ease || 0) > .55 && (p.saves ?? 99) > 0 && b && this.t > b.q.t + late) { if (p.saves) p.saves--; this.humanHit(p, { key: 'soft', ch: .3, ax: 0, ay: 0, saved: 1 }, .5, this.t - b.q.t); } // a helping hand: the ball still goes back, just softly
  }
  now(q) { const b = this.b; return { ...q, x: b.p[0], y: b.p[1], z: b.p[2], sp: hyp(...b.v) }; }
  humanHit(p, a, quality, off = 0) {
    const q = this.now({ b: this.bn }); if (a.key === 'auto') { const z = Math.abs(p.z), o = this.P.find(o => o.team !== p.team && o === this.T[1 - p.team][0]); a.key = q.y > 1.3 && z < 4.8 ? 'attack' : z < 3.3 ? 'soft' : 'drive'; if (a.au) a.ax = (o && o.x > 0 ? -.5 : .5) * p.s; } const type = this.resolveType(p, a.key, q), ax = cl(p.in.hold || p.in.x ? p.in.x : a.ax, -1, 1), n = quality > .85 ? 'Perfect' : quality > .55 ? 'Good' : off > 0 ? 'Late' : quality > .32 ? 'Early' : 'Too early';
    this.ev('timing', { by: p, saved: a.saved, label: n, q: quality, off, shot: type, key: a.key, n: this.hitN + 1 }); this.strike(p, type, ax * p.s, a.ay || p.in.y, a.ch, quality, q);
  }
  setPrompt(p, k) { if (p.promptK !== k) { p.promptK = k; this.ev('prompt', { by: p, kind: k }); } }
  trickFor(p) {
    if (this.hitN < 3 || p.leap || (p.locked && p.locked.tricks)) return null; const sp = this.maxSpeed(p) * 1.25;
    for (let i = 0; i < this.path.length; i += 2) {
      const q = this.path[i], dt = q.t - this.t; if (dt < .24 || dt > 1.1 || q.z * p.s < 0) continue; const g = Math.sign(q.x);
      if (q.b === 0 && Math.abs(q.z) < C.K - .1 && Math.abs(q.z) > .25 && Math.abs(q.x) > 1.75 && q.y > .92 && q.y < 2.2 && Math.abs(p.z) < 3.7) { const d = hyp(g * (C.HW + .32) - p.x, p.s * .95 - p.z); if (d < sp * dt + .7 && d < 3.1) return this.trick = { kind: 'erne', q, x: g * (C.HW + .32), z: p.s * Math.max(.5, Math.abs(q.z)) }, 'erne'; }
      if (q.b === 1 && Math.abs(q.x) - (Math.abs(q.x) - 2.92) * Math.abs(q.z) / (Math.abs(q.z) + 6.2) > C.POST + .19 && Math.abs(q.z) < 3.8 && q.y > .16 && q.y < 1.1) { const x = q.x + g * .42, z = q.z + p.s * .35, d = hyp(x - p.x, z - p.z); if (d < sp * dt + .6) return this.trick = { kind: 'atp', q, x, z }, 'atp'; }
    }
    return null;
  }
  startTrick(p, kind) { const k = this.trick; p.leap = { ...k, t0: this.t, x0: p.x, z0: p.z }; p.armed = null; this.ev('trick', { by: p, kind }); }
  aiTick(p) {
    if (p !== this.taker || this.lastHit.by.team === p.team || p.leave) return;
    if (p.leap) { if (!p.leap.done && this.t >= p.leap.q.t) this.strike(p, p.leap.kind, Math.random() * 2 - 1, 0, .8, cl(.5 + p.sk.tricks / 220, 0, 1), this.now(p.leap.q)); return; }
    if (p.sk.tricks > 45 && !p.triedAt?.[this.hitN + '-' + this.pt]) { const k = this.trickFor(p); if (k) { p.triedAt = { [this.hitN + '-' + this.pt]: 1 }; if (Math.random() < p.sk.tricks / 190) { this.startTrick(p, k); return; } } }
    const pl = p.plan; if (!pl || this.t < pl.q.t - DT / 2) return;
    const d = hyp(this.b.p[0] - p.x, this.b.p[2] - p.z); if (d > this.reach(p) + .1) { if (this.t > pl.q.t + .04 || d > 2) { const n = this.intercept(p); if (n && n.lack < .2 && n.q.t > this.t + .06) p.plan = { ...n, react: 0 }; } return; }
    const q = this.now(pl.q), s = this.decide(p, q), lv = p.sk[SHOT[s.type].sk] / 100, qual = cl(.36 + .5 * lv + gauss() * .17, .05, 1); this.strike(p, s.type, s.ax, s.ad, s.pow, qual, q);
  }
  decide(p, q) {
    const az = Math.abs(p.z), st = p.style, op = this.T[1 - p.team], sk = p.sk, R = Math.random, opNet = op.filter(o => Math.abs(o.z) < 3.4).length === op.length, y = q.y, iq = (sk.dink + sk.hands) / 200;
    let type;
    if (this.hitN === 1) type = 'drive';
    else if (y > 1.8) type = az > 5.5 && R() < .4 ? 'drive' : 'smash';
    else if (this.hitN === 2) type = R() < .22 + .55 * st.soft * (.4 + sk.drop / 100) ? 'drop' : 'drive';
    else if (az < 3.5) {
      if (y > 1.08) type = 'speedup'; else if (q.sp > 9) type = R() < .3 + .5 * st.aggr && y > .75 ? 'speedup' : 'reset';
      else if (y > .6 && R() < .08 + .2 * st.aggr) type = 'speedup'; else if (opNet && R() < st.lob * .45) type = 'lob'; else type = 'dink';
    } else if (y > 1.15) type = 'drive'; else if (opNet) type = R() < .3 + .5 * st.soft ? (q.sp > 11 && az < 5 ? 'reset' : 'drop') : R() < st.lob ? 'lob' : 'drive'; else type = 'drive';
    let best = null; const span = type === 'dink' ? .95 : .85;
    for (let i = 0; i < 5; i++) {
      const ax = (R() * 2 - 1) * span, tx = ax * 2.5; let d = 9; for (const o of op) d = Math.min(d, Math.abs(o.x - tx)); if (type === 'dink' || type === 'drop') d *= .5;
      const sc = Math.min(d, 2.4) * (.3 + iq) - Math.max(0, Math.abs(ax) - (.45 + .4 * iq)) * 2.2 + R() * .9; if (!best || sc > best.sc) best = { ax, sc };
    }
    return { type, ax: best.ax, ad: R() * .8 - .2, pow: .3 + .6 * R() };
  }
  advance(p, type) { // where a team goes after hitting
    const T = this.T[p.team], O = this.T[1 - p.team], n = this.hitN; const net = C.K + .33;
    const set = (q, z) => { q.wantZ = z; };
    if (n === 1) { T.forEach(q => set(q, C.HL + .25)); O.forEach(q => { if (q !== this.receiver) set(q, net); else set(q, C.HL + .2); }); }
    else if (n === 2) T.forEach(q => set(q, net));
    else if (type === 'drop' || type === 'dink' || type === 'reset' || type === 'erne' || type === 'atp') T.forEach(q => set(q, net));
    else if (type === 'drive') T.forEach(q => set(q, Math.min(q.wantZ || 6, Math.abs(p.z) > 5 ? 4.7 : net)));
    else if (type === 'speedup' || type === 'smash') T.forEach(q => set(q, Math.max(net, Math.min(Math.abs(q.z), 3.4))));
    else if (type === 'lob') { T.forEach(q => set(q, net + .5)); }
    if (type === 'lob') O.forEach(q => set(q, 5.4)); else if (type === 'smash') O.forEach(q => set(q, 5.6));
  }
  homeOf(p) {
    const bx = this.b.p[0], z = p.s * (p.wantZ || Math.abs(p.z)); let x;
    if (this.doubles) { const m = this.T[p.team].find(q => q !== p), right = p.x === m.x ? p.i < m.i : p.x > m.x; x = (right ? 1.45 : -1.45) + bx * .22; } else x = cl(bx * .34, -1.1, 1.1);
    return [x, z];
  }
  moveAll(h) {
    for (const p of this.P) {
      if (p.ctrl === 'remote') { if (p.net) { const k = 1 - Math.exp(-h * 14), ox = p.x, oz = p.z; p.x += (p.net.x - p.x) * k; p.z += (p.net.z - p.z) * k; p.vx = (p.x - ox) / h; p.vz = (p.z - oz) / h; } continue; }
      if (p.leap) {
        const L = p.leap; if (!L.done || this.t < L.done + .22) { const T = Math.max(.2, L.q.t - L.t0), u = cl((this.t - L.t0) / T, 0, 1), k = u * u * (3 - 2 * u), ox = p.x, oz = p.z; p.x = L.x0 + (L.x - L.x0) * k; p.z = L.z0 + (L.z - L.z0) * k; p.vx = (p.x - ox) / h; p.vz = (p.z - oz) / h; continue; } p.leap = null;
      }
      const max = this.maxSpeed(p); let gx = 0, gz = 0, sp = max, auto = p.ctrl === 'ai';
      if (this.phase === 'rally' && this.lastHit) {
        const mine = p === this.taker && this.lastHit.by.team !== p.team && p.plan && !p.leave && this.t > p.plan.react; let tx, tz; if (mine) { tx = p.plan.x; tz = p.plan.z; } else[tx, tz] = this.homeOf(p);
        if (p.ctrl === 'human') {
          const I = p.in, moving = hyp(I.x, I.y) > .2, busy = I.hold || p.armed;
          if (moving && !busy) { const l = Math.max(1, hyp(I.x, I.y)); p.vx += (I.x * p.s / l * max - p.vx) * Math.min(1, h * 11); p.vz += (-I.y * p.s / l * max - p.vz) * Math.min(1, h * 11); p.manual = this.t; this.integrate(p, h); continue; }
          auto = this.assist === 2 ? this.t - (p.manual || -9) > .16 : this.assist === 1 && mine; if (!mine && this.t - (p.manual || -9) < .9) auto = false; sp = max * (this.assist === 2 ? 1 : .72); if (busy && !auto) { p.vx *= 1 - 6 * h; p.vz *= 1 - 6 * h; }
        }
        if (auto) { const dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz), v = Math.min(sp, d * 7); if (d > .03) { gx = dx / d * v; gz = dz / d * v; } }
      } else if (this.phase === 'dead' || this.phase === 'serve') { if (this.phase === 'serve' && p.ctrl === 'human' && p === this.receiver) { gx = p.in.x * p.s * 2; } }
      p.vx += (gx - p.vx) * Math.min(1, h * 9); p.vz += (gz - p.vz) * Math.min(1, h * 9); this.integrate(p, h);
    }
  }
  integrate(p, h) { p.x = cl(p.x + p.vx * h, -6, 6); p.z += p.vz * h; p.z = p.s * cl(p.z * p.s, .3, 10); }
}
