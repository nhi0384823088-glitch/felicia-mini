import { DurableObject } from 'cloudflare:workers';
import { newKey, send, un } from './push.js';

const DAY = 864e5, MIN = 6e4;
/** Next moment (ms) when the clock shows minute `g` of the day at `o` minutes east of UTC. */
export const next = (now, g, o) => { const local = now + o * MIN, day = Math.floor(local / DAY) * DAY; let t = day + g * MIN - o * MIN; if (t <= now + 1000) t += DAY; return t; };
// only real push services, so nobody can use this server to call other addresses
const HOST = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com)$/;
function goodSub(s, env) {
  try {
    const u = new URL(s.endpoint); if (s.endpoint.length > 1200) return false;
    if (!(u.protocol === 'https:' && !u.port && HOST.test(u.hostname)) && !(env.THU && u.origin === env.THU)) return false;
    return un(s.keys.p256dh).length === 65 && un(s.keys.auth).length === 16;
  } catch { return false; }
}
const int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;

/** The one key that signs every push. Made on first use, never leaves the server. */
export class Khoa extends DurableObject {
  async lay() { let k = await this.ctx.storage.get('k'); if (!k) { k = await newKey(); await this.ctx.storage.put('k', k); } return k; }
}

/** One device: its push address, time and its own daily alarm. */
export class May extends DurableObject {
  khoa() { return this.env.KHOA.get(this.env.KHOA.idFromName('khoa')).lay(); }
  gui(sub, data) { return this.khoa().then(k => send(sub, k, data, this.env.TRANG + '/felicia-mini/')); }
  async bat(sub, g, o) {
    const old = await this.ctx.storage.get('m');
    if (!old) { const st = await this.gui(sub, { k: 'chao' }); if (st < 200 || st > 299) return { ok: false, st }; } // a real device answers the hello
    await this.ctx.storage.put('m', { sub, g, o, thu: old?.thu || 0 }); await this.ctx.storage.setAlarm(next(Date.now(), g, o)); return { ok: true, moi: !old };
  }
  async tat() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); return { ok: true }; }
  async thu() {
    const m = await this.ctx.storage.get('m'); if (!m) return { ok: false, st: 404 }; if (Date.now() - m.thu < 20e3) return { ok: false, st: 429 };
    m.thu = Date.now(); await this.ctx.storage.put('m', m); const st = await this.gui(m.sub, { k: 'nhac' }); if (st === 404 || st === 410) await this.tat(); return { ok: st >= 200 && st < 300, st };
  }
  async alarm() {
    const m = await this.ctx.storage.get('m'); if (!m) return;
    const st = await this.gui(m.sub, { k: 'nhac' });
    if (st === 404 || st === 410) return this.tat(); // the person removed the app or blocked notifications
    const lai = (!st || st === 429 || st > 499) && (m.lai || 0) < 6; // busy or unreachable: again in 1, 2, 4… minutes, then wait for tomorrow
    m.lai = lai ? (m.lai || 0) + 1 : 0; await this.ctx.storage.put('m', m);
    await this.ctx.storage.setAlarm(lai ? Date.now() + 2 ** (m.lai - 1) * MIN : next(Date.now(), m.g, m.o));
  }
}

export default {
  async fetch(q, env) {
    const at = new URL(q.url).pathname, org = q.headers.get('Origin') || '', ok = org === env.TRANG || (env.THU_TRANG && org === env.THU_TRANG);
    const H = { 'Access-Control-Allow-Origin': ok ? org : env.TRANG, Vary: 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    const out = (b, s = 200) => Response.json(b, { status: s, headers: H });
    if (at === '/' && q.method === 'GET') return new Response('Máy chủ nhắc học Hey Feli đang chạy. Chép địa chỉ trang này gửi cho Claude là xong.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    if (!ok) return out({ ok: false }, 403);
    if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...H, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    try {
      if (at === '/khoa' && q.method === 'GET') return out({ k: (await env.KHOA.get(env.KHOA.idFromName('khoa')).lay()).pub });
      if (q.method !== 'POST' || !['/bat', '/tat', '/thu'].includes(at)) return out({ ok: false }, 404);
      const t = await q.text(); if (t.length > 4000) return out({ ok: false }, 413);
      let b; try { b = JSON.parse(t); } catch { return out({ ok: false }, 400); }
      const e = at === '/bat' ? b?.s?.endpoint : b?.e; if (typeof e !== 'string' || !e || e.length > 1200) return out({ ok: false }, 400);
      const may = env.MAY.get(env.MAY.idFromName(e));
      if (at === '/tat') return out(await may.tat());
      if (at === '/thu') return out(await may.thu());
      if (!goodSub(b.s, env) || !int(b.g, 0, 1439) || !int(b.o, -720, 840)) return out({ ok: false }, 400);
      return out(await may.bat({ endpoint: e, keys: { p256dh: b.s.keys.p256dh, auth: b.s.keys.auth } }, b.g, b.o));
    } catch (x) { console.error(x?.message); return out({ ok: false }, 500); }
  },
};
