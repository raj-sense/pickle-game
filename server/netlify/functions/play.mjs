import { getStore } from '@netlify/blobs';
const n = (v, m) => Math.max(0, Math.min(m, Number(v) || 0)), t = (v, l = 30) => String(v ?? '').replace(/[^\w :.-]/g, '').slice(0, l);
export default async req => {
  if (req.method !== 'POST') return new Response('', { status: 405 });
  const raw = await req.text(); if (raw.length > 12000) return new Response('', { status: 413 });
  let s; try { s = JSON.parse(raw); } catch { return new Response('', { status: 400 }); }
  if (!/^[0-9a-f-]{36}$/.test(s?.id)) return new Response('', { status: 400 });
  const day = new Date().toISOString().slice(0, 10), store = getStore('plays');
  const scr = {}; for (const [k, v] of Object.entries(s.scr || {}).slice(0, 20)) scr[t(k, 16)] = n(v, 999);
  await store.setJSON(`${day}/${s.id}`, { back: !!s.back, touch: !!s.touch, invited: !!s.invited, load: n(s.load, 600), active: n(s.active, 86400), fps: n(s.fps, 240), scr, mic: !!s.mic, shared: !!s.shared, challenged: !!s.challenged, talk: n(s.talk, 999), last: t(s.last, 40),
    m: (Array.isArray(s.m) ? s.m : []).slice(0, 40).map(m => ({ k: t(m.k, 10), v: t(m.v, 10), ev: t(m.ev, 12), view: t(m.view, 8), sec: n(m.sec, 86400), pts: n(m.pts, 500), r: t(m.r, 5) })) });
  return new Response(null, { status: 204 });
};
export const config = { path: '/api/play', rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
