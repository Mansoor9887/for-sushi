// Love notes widget for Scriptable (iPhone). Loaded by a small starter script.
const PAGE = 'https://mansoor9887.github.io/for-sushi/100/';
const TOPIC = 'mns-8346c95c91c6525a435b';
const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), 'lovenotes');
if (!fm.fileExists(dir)) fm.createDirectory(dir);
const pics = () => fm.listContents(dir).filter(f => /\.jpg$/.test(f)).sort();

function shrink(img) {
  const m = 1100, s = Math.min(1, m / Math.max(img.size.width, img.size.height));
  const w = Math.round(img.size.width * s), h = Math.round(img.size.height * s);
  const dc = new DrawContext();
  dc.size = new Size(w, h); dc.respectScreenScale = false; dc.opaque = true;
  dc.drawImageInRect(img, new Rect(0, 0, w, h));
  return dc.getImage();
}
async function addPhotos() {
  while (true) {
    let img;
    try { img = await Photos.fromLibrary(); } catch (e) { break; }
    fm.write(fm.joinPath(dir, Date.now() + '.jpg'), Data.fromJPEG(shrink(img)));
    const a = new Alert();
    a.title = pics().length + ' photo' + (pics().length > 1 ? 's' : '') + ' added';
    a.message = 'The widget shows a different one through the day.';
    a.addAction('Add another'); a.addCancelAction('Done');
    if ((await a.presentAlert()) === -1) break;
  }
}
async function missesToday() {
  try {
    const r = new Request('https://ntfy.sh/' + TOPIC + '/json?poll=1&since=24h');
    r.timeoutInterval = 8;
    const txt = await r.loadString();
    const k = new Date(Date.now() + 5 * 36e5);
    const start = (Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) - 5 * 36e5) / 1000;
    let n = 0, last = 0;
    for (const line of txt.split('\n')) {
      if (!line.trim()) continue;
      let m; try { m = JSON.parse(line); } catch (e) { continue; }
      const t = m.tags || [];
      if (t.indexOf('miss') >= 0 && t.indexOf('m') >= 0 && m.time >= start) { n++; if (m.time > last) last = m.time; }
    }
    return { n, last };
  } catch (e) { return null; }
}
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
  const w = new ListWidget();
  w.url = PAGE;
  w.setPadding(14, 14, 14, 14);
  const list = pics();
  if (list.length) {
    const i = Math.floor(Date.now() / (20 * 60e3)) % list.length;
    w.backgroundImage = fm.readImage(fm.joinPath(dir, list[i]));
  } else {
    const g = new LinearGradient();
    g.colors = [new Color('#c0466b'), new Color('#5a1830')]; g.locations = [0, 1];
    w.backgroundGradient = g;
  }
  const top = w.addText('MOHAMMAD ♥ SUSHI');
  top.font = Font.semiboldSystemFont(small ? 9 : 11); top.textColor = Color.white(); top.textOpacity = 0.92;
  top.shadowColor = new Color('#000', 0.6); top.shadowRadius = 4;
  w.addSpacer();
  const box = w.addStack();
  box.layoutVertically();
  box.backgroundColor = new Color('#3a0a1c', 0.55);
  box.cornerRadius = 16;
  box.setPadding(small ? 8 : 12, small ? 10 : 14, small ? 8 : 12, small ? 10 : 14);
  const d = daysLeft();
  const l1 = box.addText(d > 0 ? d + (d === 1 ? ' day' : ' days') : 'Finally 🤍');
  l1.font = Font.boldRoundedSystemFont(small ? 24 : big ? 44 : 32); l1.textColor = Color.white(); l1.minimumScaleFactor = 0.6; l1.lineLimit = 1;
  const l2 = box.addText(d > 0 ? "until I'm finally there" : 'no more countdowns');
  l2.font = Font.mediumSystemFont(small ? 11 : big ? 16 : 14); l2.textColor = new Color('#ffd6e2');
  if (!small) {
    box.addSpacer(6);
    const ms = await missesToday();
    let s = 'Your husband is thinking of you 🩷';
    if (ms && ms.n > 0) s = 'He missed you ' + ms.n + (ms.n === 1 ? ' time' : ' times') + ' today 🩷 last ' + ago(ms.last);
    const l3 = box.addText(s);
    l3.font = Font.semiboldSystemFont(big ? 15 : 13); l3.textColor = Color.white(); l3.minimumScaleFactor = 0.7; l3.lineLimit = 2;
    const l4 = box.addText("Tap for today's note 💌");
    l4.font = Font.systemFont(big ? 12 : 11); l4.textColor = new Color('#ffd6e2'); l4.textOpacity = 0.9;
  }
  w.refreshAfterDate = new Date(Date.now() + 15 * 60e3);
  return w;
}
if (config.runsInWidget) {
  Script.setWidget(await build());
} else {
  if (!pics().length) {
    const a = new Alert();
    a.title = 'Love notes widget 🤍';
    a.message = 'Choose a few photos of us for the widget. They stay on this phone.';
    a.addAction('Choose photos');
    await a.presentAlert();
    await addPhotos();
  } else {
    const a = new Alert();
    a.title = 'Love notes widget 🤍';
    a.addAction('Preview'); a.addAction('Add more photos'); a.addDestructiveAction('Start over with new photos'); a.addCancelAction('Close');
    const r = await a.presentAlert();
    if (r === 1) await addPhotos();
    if (r === 2) { for (const f of pics()) fm.remove(fm.joinPath(dir, f)); await addPhotos(); }
  }
  const w = await build();
  await w.presentLarge();
}
Script.complete();
