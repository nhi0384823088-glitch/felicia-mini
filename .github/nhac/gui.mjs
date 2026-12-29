// Sends one daily push to the phone. NHAC_HOC (repository secret) = base64url JSON {s: push subscription, k: {x,y,d}} made by the app. Nothing from it is ever printed.
import { createCipheriv, createECDH, createHmac, createPrivateKey, randomBytes, sign } from 'node:crypto';
const b = t => Buffer.from(t, 'base64url'), code = (process.env.NHAC_HOC || '').trim();
if (!code) { console.log("NHAC_HOC is not set yet, nothing to send."); process.exit(process.env.GIO ? 0 : 1); } // a hand-started test should show red
let s, k; try { ({ s, k } = JSON.parse(b(code).toString())); if (!s.endpoint || !k.d) throw 0; } catch { console.error('NHAC_HOC cannot be read. Copy the code from the app again.'); process.exit(1); }
const url = new URL(s.endpoint); if (url.protocol !== 'https:' && !process.env.THU) { console.error('Bad endpoint.'); process.exit(1); }
if (process.env.GIO) { // wait for the exact time (Vietnam, UTC+7); GitHub starts scheduled jobs early here and often late
  const [h, m] = process.env.GIO.split(':').map(Number), now = new Date(), at = new Date(now); at.setUTCHours(h - 7, m, 0, 0);
  const ms = at - now; if (ms > 0 && ms < 90 * 60e3) { console.log('Waiting ' + Math.round(ms / 60e3) + ' min.'); await new Promise(r => setTimeout(r, ms)); }
}
// VAPID
const j = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const head = j({ typ: 'JWT', alg: 'ES256' }) + '.' + j({ aud: url.origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://nhi0384823088-glitch.github.io/felicia-mini/' });
const key = createPrivateKey({ key: { kty: 'EC', crv: 'P-256', x: k.x, y: k.y, d: k.d }, format: 'jwk' });
const jwt = head + '.' + sign('sha256', Buffer.from(head), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
const pub = Buffer.concat([Buffer.from([4]), b(k.x), b(k.y)]).toString('base64url');
// RFC 8291 + 8188 (aes128gcm)
const hm = (a, x) => createHmac('sha256', a).update(x).digest();
const ua = b(s.keys.p256dh), dh = createECDH('prime256v1'), as = dh.generateKeys(), salt = randomBytes(16);
const ikm = hm(hm(b(s.keys.auth), dh.computeSecret(ua)), Buffer.concat([Buffer.from('WebPush: info\0'), ua, as, Buffer.from([1])]));
const prk = hm(salt, ikm), cek = hm(prk, Buffer.from('Content-Encoding: aes128gcm\0\x01')).subarray(0, 16), iv = hm(prk, Buffer.from('Content-Encoding: nonce\0\x01')).subarray(0, 12);
const c = createCipheriv('aes-128-gcm', cek, iv), ct = Buffer.concat([c.update(Buffer.from('{"nhac":1}\x02')), c.final(), c.getAuthTag()]);
const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
const body = Buffer.concat([salt, rs, Buffer.from([as.length]), as, ct]);
for (let i = 1; ; i++) {
  let st = 0; try { st = (await fetch(s.endpoint, { method: 'POST', body, headers: { Authorization: `vapid t=${jwt}, k=${pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '10800', Urgency: 'high', Topic: 'nhac' } })).status; } catch { /* network */ }
  if (st >= 200 && st < 300) { console.log('Sent (' + st + ').'); break; }
  if (st === 404 || st === 410) { console.error('The phone no longer accepts this code (' + st + '). Turn notifications on again in the app and replace NHAC_HOC.'); process.exit(1); }
  if (i === 4) { console.error('Could not send (' + st + ').'); process.exit(1); }
  await new Promise(r => setTimeout(r, i * 15e3));
}
