// Rings the other phone when one of us taps "I miss you".
// The pages call this worker, and it sends a Web Push straight to Apple / Google.
// It keeps one row per phone, its own signing key, and only the latest result of
// each step (for /status, to find out why a phone did not ring).
import { DurableObject } from 'cloudflare:workers';

const SITE = 'https://mansoor9887.github.io';
// SHA-256 of the token that the pages derive after our password unlocks them.
const TOKEN_HASH = 'ce16befafc03b4d64b6383a07ed5a7149d00cb34ca3264da7babc4a6b2336821';
// SHA-256 of the private word at the end of the /status/ address.
const STATUS_HASH = '158bd3abd8863d76070b6f64383759b35e2935a268b6067767116fbd5e5e0d4e';
const PUSH_HOSTS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const NAME = { s: 'Sushi', m: 'Mohammad' };
const TEXT = {
  miss: who => [`${NAME[who]} is missing you 🤍`, 'Open the app 💓'],
  note: who => [`${NAME[who]} opened your love note 💌`, 'Just now 🩷'],
  sync: who => ['Same second, same dil 💞', `You and ${NAME[who === 's' ? 'm' : 's']} missed each other at the same moment. Open it 🔥`],
  newyear: () => ['Happy New Year, meri jaan 🎆', 'Ek sushi bar abhi abhi khula hai. Guest sirf ek: aap 🍣'],
  hello: () => ['Alerts are on 🩷', 'This is how your phone will ring.'],
};
// Many taps in a row ring once: Apple drops senders that flood a phone.
const BURST_MS = 5000;
const MAX_PHONES = 4;
// Both tapping within this time counts as "in sync". It then rests, so it stays special.
const SYNC_MS = 2 * 60e3;
const SYNC_REST_MS = 30 * 60e3;
// How long our glass stays open after an in-sync moment, and how many marks it keeps.
const GLASS_MS = 24 * 3600e3;
const MAX_MARKS = 400;

// Midnight in Karachi, when the New Year sushi bar opens (us/newyear.js). Rings Sushi's phones once.
const NEW_YEAR = Date.UTC(2026, 11, 31, 19);
const NEW_YEAR_LATEST = NEW_YEAR + 30 * 60e3;

const enc = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
};

async function hkdf(salt, secret, info, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

// RFC 8291 (message encryption for Web Push), one aes128gcm record.
export async function encrypt(text, p256dh, auth) {
  const theirs = unb64u(p256dh);
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const ours = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const theirKey = await crypto.subtle.importKey('raw', theirs, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: theirKey }, pair.privateKey, 256));
  const ikm = await hkdf(unb64u(auth), shared, join(enc.encode('WebPush: info\0'), theirs, ours), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, ours.length]), ours, body);
}

const sha = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');

const validSub = s => {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === 'https:' && PUSH_HOSTS.test(u.hostname) && s.endpoint.length < 2000
      && unb64u(s.keys.p256dh).length === 65 && unb64u(s.keys.auth).length === 16;
  } catch { return false; }
};

export class Phones extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS phones (dev TEXT PRIMARY KEY, who TEXT, sub TEXT, seen INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS marks (seq INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT, points TEXT)');
    this.last = {};
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      let jwk = await ctx.storage.get('vapid');
      if (!jwk) {
        const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
        jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
        await ctx.storage.put('vapid', jwk);
      }
      this.signKey = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
      this.publicKey = b64u(join(new Uint8Array([4]), unb64u(jwk.x), unb64u(jwk.y)));
      if (Date.now() < NEW_YEAR && await ctx.storage.getAlarm() !== NEW_YEAR) await ctx.storage.setAlarm(NEW_YEAR);
    });
  }

  key() { return this.publicKey; }

  note(step, detail) { return this.ctx.storage.put('last:' + step, { at: new Date().toISOString(), ...detail }); }

  // If Apple takes none of them, it tries again each minute for half an hour.
  async alarm() {
    const now = Date.now();
    if (now > NEW_YEAR_LATEST || await this.ctx.storage.get('newyear')) return;
    if (now < NEW_YEAR) return this.ctx.storage.setAlarm(NEW_YEAR);
    const phones = this.sql.exec("SELECT dev, sub FROM phones WHERE who = 's'").toArray();
    const sent = await this.push(phones, 'newyear', 'm');
    await this.note('newyear', { phones: phones.length, sent });
    if (sent) await this.ctx.storage.put('newyear', now);
    else await this.ctx.storage.setAlarm(now + 60e3);
  }

  async status() {
    const phones = this.sql.exec('SELECT who, sub, seen FROM phones').toArray()
      .map(p => ({ who: p.who, via: new URL(JSON.parse(p.sub).endpoint).hostname, seen: new Date(p.seen).toISOString() }));
    const alarm = await this.ctx.storage.getAlarm();
    return { phones, alarm: alarm && new Date(alarm).toISOString(), last: Object.fromEntries(await this.ctx.storage.list({ prefix: 'last:' })) };
  }

  async save(who, dev, sub) {
    const old = this.sql.exec('SELECT who, sub FROM phones WHERE dev = ?', dev).toArray()[0];
    const text = JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } });
    this.sql.exec('INSERT OR REPLACE INTO phones VALUES (?, ?, ?, ?)', dev, who, text, Date.now());
    this.sql.exec('DELETE FROM phones WHERE who = ? AND dev NOT IN (SELECT dev FROM phones WHERE who = ? ORDER BY seen DESC LIMIT ?)', who, who, MAX_PHONES);
    // A new phone rings once straight away, so it is clear that alerts work.
    if (old && old.who === who) return { sent: 0, isNew: false };
    return { sent: await this.push([{ dev, sub: text }], 'hello', who), isNew: true };
  }

  async ping(who, kind) {
    const now = Date.now(), slot = who + kind, other = who === 's' ? 'm' : 's';
    const together = kind === 'miss' && await this.together(who, other, now);
    if (together) return { sent: await this.pushSync(), sync: together };
    if (now - (this.last[slot] || 0) < BURST_MS) return { sent: 0, merged: true };
    this.last[slot] = now;
    const phones = this.sql.exec('SELECT dev, sub FROM phones WHERE who = ?', other).toArray();
    const sent = await this.push(phones, kind, who);
    await this.note(`${kind} from ${who}`, { phones: phones.length, sent });
    return { sent };
  }

  // The time of this sync if the tap completes one. Only each one's latest tap is kept.
  async together(who, other, now) {
    const store = this.ctx.storage;
    const [theirs = 0, last = 0] = await Promise.all([store.get('tap:' + other), store.get('sync')]);
    if (now - last < SYNC_REST_MS) return null;
    if (now - theirs > SYNC_MS) { await store.put('tap:' + who, now); return null; }
    await store.put('sync', now);
    await store.delete(['tap:s', 'tap:m']);
    return now;
  }

  async pushSync() {
    const phones = this.sql.exec('SELECT dev, who, sub FROM phones').toArray();
    const sent = await Promise.all(phones.map(p => this.push([p], 'sync', p.who)));
    const total = sent.reduce((a, b) => a + b, 0);
    await this.note('sync', { phones: phones.length, sent: total });
    return total;
  }

  async lastSync() { return { sync: await this.ctx.storage.get('sync') || null }; }

  // ----- Our glass: both phones share one foggy glass, live. -----
  // Marks stay on it, so whoever comes later sees where the other one touched.
  async fetch(request) {
    const sync = await this.ctx.storage.get('sync') || 0;
    if (Date.now() - sync > GLASS_MS) return new Response('no glass', { status: 404 });
    let glass = await this.ctx.storage.get('glass');
    if (!glass || glass.id !== sync) glass = await this.freshGlass(sync, 0);
    const who = new URL(request.url).searchParams.get('who');
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [who]);
    server.send(this.view(glass));
    this.tell(who, { t: 'here' });
    return new Response(null, { status: 101, webSocket: client, headers: { 'Sec-WebSocket-Protocol': request.headers.get('Sec-WebSocket-Protocol') } });
  }

  async freshGlass(id, n) {
    const glass = { id, n, clear: false };
    this.sql.exec('DELETE FROM marks');
    await this.ctx.storage.put('glass', glass);
    return glass;
  }

  view(glass) {
    const marks = this.sql.exec('SELECT who, points FROM marks ORDER BY seq').toArray().map(m => ({ who: m.who, points: JSON.parse(m.points) }));
    return JSON.stringify({ t: 'glass', ...glass, marks, here: Object.keys(NAME).filter(w => this.ctx.getWebSockets(w).some(ws => ws.readyState === 1)) });
  }

  // To the other one's phones.
  tell(who, message) {
    const text = JSON.stringify(message);
    for (const ws of this.ctx.getWebSockets(who === 's' ? 'm' : 's')) try { ws.send(text); } catch {}
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 4000) return;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    const [who] = this.ctx.getTags(ws), spot = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
    if (m.t === 'move' && spot(m.p)) this.tell(who, { t: 'move', p: m.p, start: !!m.start });
    else if (m.t === 'up') {
      this.tell(who, { t: 'up' });
      const full = this.sql.exec('SELECT COUNT(*) AS n FROM marks').one().n >= MAX_MARKS;
      if (!full && Array.isArray(m.points) && m.points.length && m.points.every(spot)) this.sql.exec('INSERT INTO marks (who, points) VALUES (?, ?)', who, JSON.stringify(m.points));
    } else if (m.t === 'clear' || m.t === 'fog') {
      let glass = await this.ctx.storage.get('glass');
      if (!glass || glass.clear === (m.t === 'clear')) return;
      if (m.t === 'clear') { glass.clear = true; await this.ctx.storage.put('glass', glass); }
      else glass = await this.freshGlass(glass.id, glass.n + 1);
      for (const w of this.ctx.getWebSockets()) try { w.send(m.t === 'clear' ? '{"t":"clear"}' : this.view(glass)); } catch {}
    }
  }

  webSocketClose(ws) {
    const [who] = this.ctx.getTags(ws);
    if (!this.ctx.getWebSockets(who).some(w => w !== ws && w.readyState === 1)) this.tell(who, { t: 'gone' });
  }

  webSocketError(ws) { this.webSocketClose(ws); }

  // Rings Mohammad's phones only.
  test() {
    return this.push(this.sql.exec("SELECT dev, sub FROM phones WHERE who = 'm'").toArray(), 'hello', 'm');
  }

  async push(phones, kind, who) {
    const [title, message] = TEXT[kind](who);
    const text = JSON.stringify({ message: { id: kind + Date.now(), title, message } });
    const results = await Promise.all(phones.map(async ({ dev, sub }) => {
      try {
        const { endpoint, keys } = JSON.parse(sub);
        const r = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: await this.vapid(endpoint),
            'Content-Encoding': 'aes128gcm',
            'Content-Type': 'application/octet-stream',
            TTL: '86400',
            Urgency: 'high',
          },
          body: await encrypt(text, keys.p256dh, keys.auth),
        });
        // The phone removed the app or turned alerts off.
        if (r.status === 404 || r.status === 410) this.sql.exec('DELETE FROM phones WHERE dev = ?', dev);
        await this.note(`push ${dev.slice(0, 6)}`, { kind, status: r.status, reason: r.ok ? '' : (await r.text()).slice(0, 200) });
        return r.ok;
      } catch (e) { await this.note(`push ${dev.slice(0, 6)}`, { kind, reason: e.message }); return false; }
    }));
    return results.filter(Boolean).length;
  }

  async vapid(endpoint) {
    const part = o => b64u(enc.encode(JSON.stringify(o)));
    const head = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE });
    const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, this.signKey, enc.encode(head));
    return `vapid t=${head}.${b64u(sig)}, k=${this.publicKey}`;
  }
}

export default {
  async fetch(request, env) {
    const cors = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'content-type, x-token', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Max-Age': '86400' };
    const reply = (body, status = 200) => Response.json(body, { status, headers: cors });
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    const path = new URL(request.url).pathname;
    if (path === '/') return new Response('The alert sender is running. Copy this page\'s address and send it to Claude.', { headers: cors });

    const phones = env.PHONES.get(env.PHONES.idFromName('us'));
    const [, page, word, action] = path.split('/');
    if (page === 'status' && await sha(word || '') === STATUS_HASH) {
      if (action === 'test') await phones.test();
      return reply(await phones.status().catch(e => ({ failed: `${e.name}: ${e.message}` })));
    }
    if (path === '/glass') {
      // A browser can't add headers to a WebSocket, so the token comes as its protocol.
      const allowed = request.headers.get('Origin') === SITE && await sha(request.headers.get('Sec-WebSocket-Protocol') || '') === TOKEN_HASH;
      if (!allowed || !Object.hasOwn(NAME, new URL(request.url).searchParams.get('who'))) return reply({ error: 'locked' }, 403);
      if (request.headers.get('Upgrade') !== 'websocket') return reply({ error: 'not found' }, 404);
      return phones.fetch(request);
    }
    if (await sha(request.headers.get('x-token') || '') !== TOKEN_HASH) return reply({ error: 'locked' }, 403);

    if (path === '/key' && request.method === 'GET') return reply({ key: await phones.key() });
    if (path === '/sync' && request.method === 'GET') return reply(await phones.lastSync());
    if (request.method !== 'POST') return reply({ error: 'not found' }, 404);
    const body = await request.json().catch(() => null);
    if (!body || !Object.hasOwn(NAME, body.who)) return reply({ error: 'bad request' }, 400);
    if (path === '/phone') {
      if (!/^[\w-]{8,64}$/.test(body.dev) || !validSub(body.sub)) return reply({ error: 'bad phone' }, 400);
      return reply(await phones.save(body.who, body.dev, body.sub));
    }
    if (path === '/trouble') {
      await phones.note(`trouble ${body.who}`, { text: String(body.text).slice(0, 200) });
      return reply({ ok: true });
    }
    if (path === '/ping') {
      if (body.kind !== 'miss' && body.kind !== 'note') return reply({ error: 'bad kind' }, 400);
      return reply(await phones.ping(body.who, body.kind));
    }
    return reply({ error: 'not found' }, 404);
  },
};
