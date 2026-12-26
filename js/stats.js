// Anonymous play counts: which parts get played and where people stop. One short summary per visit, no name, voice, IP or location kept.
// Off in the Claude copy, when the browser asks not to be tracked, and when switched off in Settings.
const on = () => X.ok && X.want(), X = { ok: false, want: () => false }; let s = null, G = null, cur = null, dirty = false;
export function init(game, isPublic, want) { X.want = want; X.ok = isPublic && /(netlify\.app|raj-sense\.github\.io)$/.test(location.hostname) && !navigator.doNotTrack?.startsWith?.('1') && !navigator.globalPrivacyControl && !/^(127|localhost)/.test(location.hostname) && !/[?&]prof/.test(location.search) || !!window.__STATS; if (!X.ok) return; G = game;
  let back = false; try { back = !!localStorage.getItem('pg-seen'); localStorage.setItem('pg-seen', '1'); } catch { }
  s = { id: crypto.randomUUID(), back, touch: matchMedia('(pointer:coarse)').matches, invited: /^#join-/.test(location.hash), load: 0, active: 0, fps: 0, scr: {}, m: [], mic: false, shared: false, challenged: false, talk: 0, last: 'loading' };
  setInterval(() => { if (document.hidden) return; s.active += 5; if (G.fps && G.mode !== 'attract') s.fps = Math.round(G.fps); if (cur && !G.paused) cur.sec += 5; where(); if (s.active % 30 === 0) dirty = true; if (dirty) send(); }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { where(); send(); } }); addEventListener('pagehide', () => { where(); send(); }); send(); }
const where = () => { const m = G.m; s.last = !G.ready ? 'loading' : cur ? (G.paused ? 'paused: ' : 'playing: ') + cur.k : 'menu: ' + (G.scr || 'title'); if (cur && m) { cur.pts = m.pt; cur.score = [...m.score]; } };
// other addresses of the game report to the same counter
const API = /netlify\.app$/.test(location.hostname) ? '/api/play' : 'https://play-pickle-game.netlify.app/api/play';
const send = () => { if (!s || !on()) return; dirty = false; const b = JSON.stringify(s); try { navigator.sendBeacon(API, b) || fetch(API, { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }); } catch { } };
export const loaded = () => { if (s) { s.load = Math.round(performance.now() / 100) / 10; s.last = 'menu: title'; send(); } };
export function begin(cfg, view) { if (!s || cfg.mode === 'attract') { cur = null; return; } where(); cur = { k: cfg.mode, v: cfg.venue.custom ? 'custom' : cfg.venue.id, ev: cfg.tag || '', view, sec: 0, pts: 0, r: 'left' }; if (s.m.length < 40) s.m.push(cur); s.last = 'playing: ' + cur.k; send(); }
export function done(won) { if (!s || !cur) return; where(); cur.r = won ? 'won' : 'lost'; cur = null; send(); }
export function screen(n) { if (s) { s.scr[n] = (s.scr[n] || 0) + 1; dirty = true; } }
export function flag(k) { if (s) { s[k] = k === 'talk' ? s.talk + 1 : true; dirty = true; } }
