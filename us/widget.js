// "Us" live widget for Scriptable. Started by a short private starter script that sets PW and ME.
const BASE = 'https://mansoor9887.github.io/for-sushi/us/';
const TOPIC = 'mns-8346c95c91c6525a435b';
const WHO = (typeof ME !== 'undefined' && ME === 'm') ? 'm' : 's', OT = WHO === 's' ? 'm' : 's';
const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), 'us-widget');
if (!fm.fileExists(dir)) fm.createDirectory(dir);
const idxPath = fm.joinPath(dir, 'index.json');
const readIdx = () => { try { return JSON.parse(fm.readString(idxPath)) || []; } catch (e) { return []; } };

const VER = 'v6';
const KEYNAME = 'us-widget-key';
const sleep = ms => new Promise(r => Timer.schedule(ms, false, r));
// AES-256-GCM decrypt without the tag check (CTR part only). Input: bytes = iv(12) + ciphertext + tag(16).
function makeAes(key) {
  const S = new Uint8Array(256), T0 = new Uint32Array(256), T1 = new Uint32Array(256), T2 = new Uint32Array(256), T3 = new Uint32Array(256);
  let p = 1, q = 1;
  do {
    p = p ^ ((p << 1) & 255) ^ ((p & 128) ? 0x1b : 0);
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 0x09;
    const x = q ^ ((q << 1) | (q >> 7)) ^ ((q << 2) | (q >> 6)) ^ ((q << 3) | (q >> 5)) ^ ((q << 4) | (q >> 4));
    S[p] = (x ^ 0x63) & 255;
  } while (p !== 1);
  S[0] = 0x63;
  for (let i = 0; i < 256; i++) {
    const s = S[i], s2 = ((s << 1) ^ ((s & 128) ? 0x11b : 0)) & 255, s3 = s2 ^ s;
    T0[i] = ((s2 << 24) | (s << 16) | (s << 8) | s3) >>> 0;
    T1[i] = ((s3 << 24) | (s2 << 16) | (s << 8) | s) >>> 0;
    T2[i] = ((s << 24) | (s3 << 16) | (s2 << 8) | s) >>> 0;
    T3[i] = ((s << 24) | (s << 16) | (s3 << 8) | s2) >>> 0;
  }
  const W = new Uint32Array(60);
  for (let i = 0; i < 8; i++) W[i] = ((key[4 * i] << 24) | (key[4 * i + 1] << 16) | (key[4 * i + 2] << 8) | key[4 * i + 3]) >>> 0;
  let rc = 1;
  for (let i = 8; i < 60; i++) {
    let t = W[i - 1];
    if (i % 8 === 0) { t = ((S[(t >>> 16) & 255] << 24) | (S[(t >>> 8) & 255] << 16) | (S[t & 255] << 8) | S[t >>> 24]) ^ (rc << 24); rc = ((rc << 1) ^ ((rc & 128) ? 0x11b : 0)) & 255; }
    else if (i % 8 === 4) t = (S[t >>> 24] << 24) | (S[(t >>> 16) & 255] << 16) | (S[(t >>> 8) & 255] << 8) | S[t & 255];
    W[i] = (W[i - 8] ^ t) >>> 0;
  }
  return function (a, b, c, d, out, o) {
    let s0 = a ^ W[0], s1 = b ^ W[1], s2 = c ^ W[2], s3 = d ^ W[3], t0, t1, t2, t3, k = 4;
    for (let r = 1; r < 14; r++) {
      t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ W[k++];
      t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ W[k++];
      t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ W[k++];
      t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ W[k++];
      s0 = t0; s1 = t1; s2 = t2; s3 = t3;
    }
    t0 = ((S[s0 >>> 24] << 24) | (S[(s1 >>> 16) & 255] << 16) | (S[(s2 >>> 8) & 255] << 8) | S[s3 & 255]) ^ W[k++];
    t1 = ((S[s1 >>> 24] << 24) | (S[(s2 >>> 16) & 255] << 16) | (S[(s3 >>> 8) & 255] << 8) | S[s0 & 255]) ^ W[k++];
    t2 = ((S[s2 >>> 24] << 24) | (S[(s3 >>> 16) & 255] << 16) | (S[(s0 >>> 8) & 255] << 8) | S[s1 & 255]) ^ W[k++];
    t3 = ((S[s3 >>> 24] << 24) | (S[(s0 >>> 16) & 255] << 16) | (S[(s1 >>> 8) & 255] << 8) | S[s2 & 255]) ^ W[k++];
    out[o] = t0 >>> 24; out[o + 1] = (t0 >>> 16) & 255; out[o + 2] = (t0 >>> 8) & 255; out[o + 3] = t0 & 255;
    out[o + 4] = t1 >>> 24; out[o + 5] = (t1 >>> 16) & 255; out[o + 6] = (t1 >>> 8) & 255; out[o + 7] = t1 & 255;
    out[o + 8] = t2 >>> 24; out[o + 9] = (t2 >>> 16) & 255; out[o + 10] = (t2 >>> 8) & 255; out[o + 11] = t2 & 255;
    out[o + 12] = t3 >>> 24; out[o + 13] = (t3 >>> 16) & 255; out[o + 14] = (t3 >>> 8) & 255; out[o + 15] = t3 & 255;
  };
}
function gcmDecrypt(key, bytes) {
  const blk = makeAes(key), n = bytes.length - 28, out = new Uint8Array(n), ks = new Uint8Array(16);
  const a = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0, b = ((bytes[4] << 24) | (bytes[5] << 16) | (bytes[6] << 8) | bytes[7]) >>> 0, c = ((bytes[8] << 24) | (bytes[9] << 16) | (bytes[10] << 8) | bytes[11]) >>> 0;
  let ctr = 2;
  for (let i = 0; i < n; i += 16) {
    blk(a, b, c, ctr++, ks, 0);
    const m = Math.min(16, n - i);
    for (let j = 0; j < m; j++) out[i + j] = bytes[12 + i + j] ^ ks[j];
  }
  return out;
}
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function toB64(u) {
  const parts = [];
  for (let i = 0; i < u.length; i += 3000) {
    let s = '';
    const e = Math.min(u.length, i + 3000);
    for (let j = i; j < e; j += 3) {
      const x = u[j], y = j + 1 < u.length ? u[j + 1] : 0, z = j + 2 < u.length ? u[j + 2] : 0;
      s += B64[x >> 2] + B64[((x & 3) << 4) | (y >> 4)] + (j + 1 < u.length ? B64[((y & 15) << 2) | (z >> 6)] : '=') + (j + 2 < u.length ? B64[z & 63] : '=');
    }
    parts.push(s);
  }
  return parts.join('');
}
function fromB64(s) {
  const m = {}; for (let i = 0; i < 64; i++) m[B64[i]] = i;
  s = s.replace(/[^A-Za-z0-9+/]/g, '');
  const out = new Uint8Array(Math.floor(s.length * 3 / 4));
  let o = 0;
  for (let i = 0; i < s.length; i += 4) {
    const a = m[s[i]], b = m[s[i + 1]], c = s[i + 2] === undefined ? -1 : m[s[i + 2]], d = s[i + 3] === undefined ? -1 : m[s[i + 3]];
    out[o++] = (a << 2) | (b >> 4);
    if (c >= 0) out[o++] = ((b & 15) << 4) | (c >> 2);
    if (d >= 0) out[o++] = ((c & 3) << 6) | d;
  }
  return out.subarray(0, o);
}
function utf8(u) { let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode.apply(null, u.subarray(i, i + 4096)); return decodeURIComponent(escape(s)); }

// Ask the helper page for something and wait for its answer. Only plain strings cross over.
async function ask(wv, expr, timeout) {
  await wv.evaluateJavaScript('window.__r=null;try{(' + expr + ').then(function(v){window.__r=JSON.stringify({ok:v})}).catch(function(e){window.__r=JSON.stringify({err:String(e)})})}catch(e){window.__r=JSON.stringify({err:String(e)})};"go"');
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const r = await wv.evaluateJavaScript('String(window.__r||"")');
    if (r) { const o = JSON.parse(r); if (o.err) throw new Error(o.err); return o.ok; }
    await sleep(250);
  }
  throw new Error('timed out');
}
// One time, inside the app: turn the password into the photo key and keep it in the phone's Keychain.
async function fetchKey() {
  const wv = new WebView();
  await wv.loadURL(BASE + 'w.html?' + Date.now());
  let ready = '';
  for (let i = 0; i < 40 && ready !== 'function'; i++) { ready = await wv.evaluateJavaScript('String(typeof init)'); if (ready !== 'function') await sleep(250); }
  if (ready !== 'function') throw new Error('The helper page did not load (' + ready + ').');
  try { await ask(wv, 'init(' + JSON.stringify(String(PW)) + ')', 60000); }
  catch (e) { throw new Error('Could not unlock the photos: ' + e.message); }
  const k = await ask(wv, 'Promise.resolve(window.RAWB64)', 5000);
  if (!k) throw new Error('No key came back.');
  Keychain.set(KEYNAME, k);
  return k;
}
const getKey = () => { try { return Keychain.contains(KEYNAME) ? fromB64(Keychain.get(KEYNAME)) : null; } catch (e) { return null; } };
async function getBin(url) {
  const r = new Request(url); r.timeoutInterval = 12;
  const d = await r.load();
  return fromB64(d.toBase64String());
}
// Picks a photo from the whole catalogue, fresh from the site, and returns {img, cap}.
async function livePhoto(key) {
  const listPath = fm.joinPath(dir, 'list.json'), lastPath = fm.joinPath(dir, 'last.jpg'), lastCap = fm.joinPath(dir, 'last.txt');
  let list = null;
  try {
    const raw = gcmDecrypt(key, await getBin(BASE + 'd.bin?' + Math.floor(Date.now() / 36e5)));
    list = JSON.parse(utf8(raw)).w; fm.writeString(listPath, JSON.stringify(list));
  } catch (e) { try { list = JSON.parse(fm.readString(listPath)); } catch (e2) {} }
  if (list && list.length) {
    const slot = Math.floor(Date.now() / (15 * 60e3)), i = ((slot * 2654435761) >>> 0) % list.length, it = list[i];
    try {
      const jpg = gcmDecrypt(key, await getBin(BASE + '../100/enc/' + it[0] + '.bin'));
      const data = Data.fromBase64String(toB64(jpg));
      const img = Image.fromData(data);
      if (img) {
        const cs = it[1] || [], cap = cs.length ? cs[(kDayNum() + i) % cs.length] : '';
        fm.write(lastPath, data); fm.writeString(lastCap, cap);
        return { img, cap };
      }
    } catch (e) {}
  }
  if (fm.fileExists(lastPath)) return { img: fm.readImage(lastPath), cap: fm.fileExists(lastCap) ? fm.readString(lastCap) : '' };
  return null;
}
// Counts today's miss-you taps of both. ntfy keeps 12 hours, so taps already seen are remembered on the phone for the rest of the day.
async function missesToday() {
  const k = new Date(Date.now() + 5 * 36e5);
  const start = (Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) - 5 * 36e5) / 1000;
  const tp = fm.joinPath(dir, 'miss.json');
  let st = { d: start, ids: {} }, live = false;
  try { const o = JSON.parse(fm.readString(tp)); if (o.d === start) st = o; } catch (e) {}
  try {
    const r = new Request('https://ntfy.sh/' + TOPIC + '/json?poll=1&since=12h');
    r.timeoutInterval = 8;
    const txt = await r.loadString();
    for (const line of txt.split('\n')) {
      if (!line.trim()) continue;
      let m; try { m = JSON.parse(line); } catch (e) { continue; }
      const t = m.tags || [];
      if (m.event === 'message' && t[0] === 'miss' && (t[1] === 'm' || t[1] === 's') && m.time >= start) st.ids[m.id] = [t[1], m.time];
    }
    live = true;
    try { fm.writeString(tp, JSON.stringify(st)); } catch (e) {}
  } catch (e) {}
  const out = { n: 0, last: 0, mine: 0, live };
  for (const id in st.ids) { const v = st.ids[id]; if (v[0] === OT) { out.n++; if (v[1] > out.last) out.last = v[1]; } else out.mine++; }
  return out;
}
const kDayNum = () => Math.floor((Date.now() + 5 * 36e5) / 864e5);
function daysLeft() {
  const k = new Date(Date.now() + 5 * 36e5);
  return Math.round((Date.UTC(2027, 3, 2) - Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate())) / 864e5);
}
function ago(sec) {
  const m = Math.max(1, Math.round((Date.now() / 1000 - sec) / 60));
  return m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago';
}
async function build() {
  const fam = config.widgetFamily || 'large', small = fam === 'small', big = fam === 'large' || fam === 'extraLarge';
  const PINK = new Color('#ff3d81'), SOFT = new Color('#ff9cbd');
  const w = new ListWidget();
  w.url = BASE + (WHO === 'm' ? '?me=m' : '');
  w.setPadding(14, 16, 14, 16);
  w.backgroundColor = new Color('#0d0408');
  let cap = '';
  const key = getKey();
  let live = null;
  if (key) { try { live = await livePhoto(key); } catch (e) {} }
  if (live) { w.backgroundImage = live.img; cap = live.cap; }
  else {
    const idx = readIdx();
    if (idx.length) {
      const i = Math.floor(Date.now() / (15 * 60e3)) % idx.length, it = idx[i];
      const p = fm.joinPath(dir, it.f);
      if (fm.fileExists(p)) w.backgroundImage = fm.readImage(p);
      const cs = it.caps || [];
      if (cs.length) cap = cs[(kDayNum() + i) % cs.length];
    }
  }
  const top = w.addText('MOHAMMAD ♥ SUSHI');
  top.font = Font.boldSystemFont(small ? 9 : 11); top.textColor = PINK;
  top.shadowColor = new Color('#000000', 0.8); top.shadowRadius = 4;
  w.addSpacer();
  if (cap && !small) {
    const c = w.addText(cap);
    c.font = Font.italicSystemFont(big ? 17 : 14); c.textColor = Color.white(); c.lineLimit = 2; c.minimumScaleFactor = 0.75;
    c.shadowColor = new Color('#000000', 0.9); c.shadowRadius = 5;
    w.addSpacer(big ? 8 : 5);
  }
  const d = daysLeft();
  const row = w.addStack(); row.bottomAlignContent();
  const l1 = row.addText(d > 0 ? String(d) : '🤍');
  l1.font = Font.boldRoundedSystemFont(small ? 34 : big ? 58 : 40); l1.textColor = Color.white();
  l1.shadowColor = new Color('#ff2d78', 0.9); l1.shadowRadius = 10;
  row.addSpacer(8);
  const col = row.addStack(); col.layoutVertically();
  const l2 = col.addText(d > 0 ? (d === 1 ? 'day until' : 'days until') : 'Finally.');
  l2.font = Font.semiboldSystemFont(small ? 11 : big ? 15 : 13); l2.textColor = SOFT;
  const l2b = col.addText(d > 0 ? "I'm finally there" : 'No more countdowns');
  l2b.font = Font.semiboldSystemFont(small ? 11 : big ? 15 : 13); l2b.textColor = SOFT;
  col.addSpacer(small ? 6 : big ? 10 : 7);
  if (!small) {
    w.addSpacer(big ? 8 : 5);
    const ms = await missesToday();
    const he = OT === 'm' ? 'He' : 'She', hus = OT === 'm' ? 'Your husband' : 'Your wife';
    let s = (OT === 'm' ? "He's" : "She's") + ' thinking of you 🩷';
    if (ms.n > 0 && Date.now() / 1000 - ms.last < 6 * 3600) s = he + ' missed you ' + ago(ms.last) + ' 🩷';
    const pill = w.addStack();
    pill.backgroundColor = new Color('#ff3d81', 0.92); pill.cornerRadius = 12; pill.setPadding(6, 10, 6, 10);
    const l3 = pill.addText(s);
    l3.font = Font.boldSystemFont(big ? 14 : 12); l3.textColor = Color.white(); l3.lineLimit = 1; l3.minimumScaleFactor = 0.7;
  }
  w.refreshAfterDate = new Date(Date.now() + 5 * 60e3);
  return w;
}
if (config.runsInWidget) {
  Script.setWidget(await build());
} else {
  let msg = '';
  try {
    await fetchKey();
    msg = 'All set. The widget now picks a fresh photo from the whole collection by itself, about every 15 minutes.';
  } catch (e) {
    msg = getKey() ? 'Already set up. The widget keeps picking fresh photos by itself.' : String(e.message || e);
  }
  const a = new Alert(); a.title = 'Us widget 🩷 ' + VER; a.message = msg; a.addAction('Preview');
  await a.presentAlert();
  const w = await build();
  await w.presentLarge();
}
Script.complete();
