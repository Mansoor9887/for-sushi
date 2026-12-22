// "Us" live widget for Scriptable. Started by a short private starter script that sets PW and ME.
const BASE = 'https://mansoor9887.github.io/for-sushi/us/';
const TOPIC = 'mns-8346c95c91c6525a435b';
const WHO = (typeof ME !== 'undefined' && ME === 'm') ? 'm' : 's', OT = WHO === 's' ? 'm' : 's';
const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), 'us-widget');
if (!fm.fileExists(dir)) fm.createDirectory(dir);
const idxPath = fm.joinPath(dir, 'index.json');
const readIdx = () => { try { return JSON.parse(fm.readString(idxPath)) || []; } catch (e) { return []; } };

const VER = 'v3';
const sleep = ms => new Promise(r => Timer.schedule(ms, false, r));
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
async function loadPhotos(count) {
  const wv = new WebView();
  await wv.loadURL(BASE + 'w.html?' + Date.now());
  let ready = '';
  for (let i = 0; i < 40 && ready !== 'function'; i++) { ready = await wv.evaluateJavaScript('String(typeof init)'); if (ready !== 'function') await sleep(250); }
  if (ready !== 'function') throw new Error('The helper page did not load (' + ready + ').');
  let total;
  try { total = await ask(wv, 'init(' + JSON.stringify(String(PW)) + ')', 60000); }
  catch (e) { throw new Error('Could not unlock the photos: ' + e.message); }
  if (!(total > 0)) throw new Error('No photos found.');
  const idx = [];
  let lastErr = '';
  for (let i = 0; i < Math.min(count, total); i++) {
    let r = null;
    try { r = await ask(wv, 'card(' + i + ')', 30000); } catch (e) { lastErr = e.message; }
    if (!r || !r.b64) continue;
    const f = 'p' + idx.length + '.jpg';
    fm.write(fm.joinPath(dir, f), Data.fromBase64String(r.b64));
    idx.push({ f, caps: r.caps });
  }
  if (!idx.length) throw new Error('No photo could be loaded: ' + lastErr);
  fm.writeString(idxPath, JSON.stringify(idx));
  return idx.length;
}
async function missesToday() {
  try {
    const r = new Request('https://ntfy.sh/' + TOPIC + '/json?poll=1&since=12h');
    r.timeoutInterval = 8;
    const txt = await r.loadString();
    const k = new Date(Date.now() + 5 * 36e5);
    const start = (Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) - 5 * 36e5) / 1000;
    let n = 0, last = 0;
    for (const line of txt.split('\n')) {
      if (!line.trim()) continue;
      let m; try { m = JSON.parse(line); } catch (e) { continue; }
      const t = m.tags || [];
      if (t[0] === 'miss' && t[1] === OT && m.time >= start) { n++; if (m.time > last) last = m.time; }
    }
    return { n, last };
  } catch (e) { return null; }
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
  const idx = readIdx();
  let cap = '';
  if (idx.length) {
    const i = Math.floor(Date.now() / (15 * 60e3)) % idx.length, it = idx[i];
    const p = fm.joinPath(dir, it.f);
    if (fm.fileExists(p)) w.backgroundImage = fm.readImage(p);
    const cs = it.caps || [];
    if (cs.length) cap = cs[(kDayNum() + i) % cs.length];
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
    let s = hus + ' is thinking of you 🩷';
    if (ms && ms.n > 0) s = he + ' missed you ' + ms.n + (ms.n === 1 ? ' time' : ' times') + ' today 🩷 last ' + ago(ms.last);
    const pill = w.addStack();
    pill.backgroundColor = new Color('#ff3d81', 0.92); pill.cornerRadius = 12; pill.setPadding(6, 10, 6, 10);
    const l3 = pill.addText(s);
    l3.font = Font.boldSystemFont(big ? 14 : 12); l3.textColor = Color.white(); l3.lineLimit = 1; l3.minimumScaleFactor = 0.7;
  }
  w.refreshAfterDate = new Date(Date.now() + 15 * 60e3);
  return w;
}
if (config.runsInWidget) {
  Script.setWidget(await build());
} else {
  let msg = '';
  try {
    const n = await loadPhotos(36);
    msg = n + ' photos loaded. Now add the large Scriptable widget to your Home Screen and choose this script.';
  } catch (e) {
    msg = readIdx().length ? 'Could not refresh the photos right now, keeping the old ones.' : String(e.message || e);
  }
  const a = new Alert(); a.title = 'Us widget 🩷 ' + VER; a.message = msg; a.addAction('Preview');
  await a.presentAlert();
  const w = await build();
  await w.presentLarge();
}
Script.complete();
