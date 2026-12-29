// Web Push without libraries: VAPID (RFC 8292) + aes128gcm (RFC 8291, 8188)
const E = new TextEncoder();
export const un = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const en = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const cat = (...l) => { const o = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
const P = { name: 'ECDH', namedCurve: 'P-256' }, S = { name: 'ECDSA', namedCurve: 'P-256' };

export async function newKey() {
  const k = await crypto.subtle.generateKey(S, true, ['sign', 'verify']), { x, y, d } = await crypto.subtle.exportKey('jwk', k.privateKey);
  return { x, y, d, pub: en(cat(new Uint8Array([4]), un(x), un(y))) };
}
async function hkdf(salt, ikm, info, n) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, n * 8));
}
async function seal(keys, text) {
  const ua = un(keys.p256dh), me = await crypto.subtle.generateKey(P, true, ['deriveBits']), as = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey));
  const z = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, P, false, []) }, me.privateKey, 256));
  const ikm = await hkdf(un(keys.auth), z, cat(E.encode('WebPush: info\0'), ua, as), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, E.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(salt, ikm, E.encode('Content-Encoding: nonce\0'), 12);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), cat(E.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, as.length]), as, ct);
}
/** Returns the push service's HTTP status, 0 when it could not be reached. */
export async function send(sub, vapid, data, site) {
  const j = o => en(E.encode(JSON.stringify(o)));
  const head = j({ typ: 'JWT', alg: 'ES256' }) + '.' + j({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: site });
  const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: vapid.x, y: vapid.y, d: vapid.d }, S, false, ['sign']);
  const sig = en(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, E.encode(head)));
  try {
    const r = await fetch(sub.endpoint, { method: 'POST', body: await seal(sub.keys, JSON.stringify(data)), headers: { Authorization: `vapid t=${head}.${sig}, k=${vapid.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '10800', Urgency: 'high', Topic: 'nhac' } });
    await r.body?.cancel(); return r.status;
  } catch { return 0; }
}
