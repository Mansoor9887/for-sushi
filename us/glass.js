// Our glass: one foggy glass on two phones, live. Each finger wipes it on both,
// and where the two fingertips meet, it sparks. Opened by sync.js.
window.Glass = (() => {
  const NAME = { s: 'Sushi', m: 'Mohammad' }, COLOUR = { s: '#ff5c9a', m: '#ff1f4b' };
  const BRUSH = .085, NEAR = .16;        // parts of the screen's width
  const COLS = 18, ROWS = 32, ENOUGH = .5; // how much must be wiped before all of it clears
  const SPARK = ['Chhoo liya aap ko 🔥', 'Current laga? Mujhe bhi 🥵', 'Riyadh se Karachi, ek touch main ⚡', 'Ungliyan mil gayi, ab kiss bhi 💋', 'Haath mat hatana 🫠', 'Sheesha garam ho gaya hai 😛'];
  const CLEAR = ['Do ungliyan, ek sheesha, aur beech main sirf pyaar 🩷', 'Fog humne mitayi, faasla bhi mita denge 🤍', 'Sheesha bhi pighal gaya, ab mera kya hoga 🥵', 'Is taraf main, us taraf aap, beech main current ⚡', 'Itni fog thi, phir bhi nazar sirf aap pe thi 😍', 'Jahan aap ne chhua, wahan sheesha sharma gaya 😛'];
  const CSS = `
#glass{position:fixed;inset:0;z-index:10000;background:#12030a;overflow:hidden;opacity:0;transition:opacity .5s;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;color:#fff;font-family:Jost,-apple-system,sans-serif}
#glass.on{opacity:1}
#glass img,#glass canvas{position:absolute;left:0;top:0;pointer-events:none}
#glass img{max-width:none}
#glass canvas{width:100%;height:100%}
#glass .fog{transition:opacity 1.6s}
#glass.clear .fog{opacity:0}
#glass .top{position:absolute;top:calc(env(safe-area-inset-top) + 16px);left:64px;right:64px;text-align:center;font-size:15px;line-height:1.35;text-shadow:0 1px 8px #000;pointer-events:none}
#glass .say{position:absolute;left:24px;right:24px;bottom:calc(env(safe-area-inset-bottom) + 96px);text-align:center;font:italic 400 27px/1.25 Fraunces,Georgia,serif;text-shadow:0 2px 14px #000,0 0 26px #ff3d81;opacity:0;transition:opacity .4s;pointer-events:none}
#glass .say.on{opacity:1}
#glass button{position:absolute;border:0;color:#fff;font:500 16px Jost,-apple-system,sans-serif}
#glass .x{top:calc(env(safe-area-inset-top) + 8px);right:12px;width:44px;height:44px;border-radius:50%;background:rgba(20,3,10,.55);font-size:18px}
#glass .again{left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 30px);padding:13px 22px;border-radius:99px;background:linear-gradient(120deg,#ff3d81,#a00f35);box-shadow:0 0 24px rgba(255,61,129,.6);display:none}
#glass.clear .again{display:block}
#glass.clear .top{display:none}`;

  function open({ who, src, photo, demo, closed }) {
    const other = who === 's' ? 'm' : 's';
    if (!document.getElementById('glassCss')) {
      const st = document.createElement('style'); st.id = 'glassCss'; st.textContent = CSS; document.head.append(st);
    }
    const root = document.createElement('div');
    root.id = 'glass';
    root.innerHTML = '<img alt=""><canvas class="fog"></canvas><canvas class="fx"></canvas><div class="top"></div><div class="say"></div><button class="again">Fog it up again 💨</button><button class="x" aria-label="Close">✕</button>';
    document.body.append(root);
    const [img, fog, fx, top, say] = ['img', '.fog', '.fx', '.top', '.say'].map(q => root.querySelector(q));
    const w = root.clientWidth, h = root.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    for (const c of [fog, fx]) { c.width = w * dpr; c.height = h * dpr; }
    const f = fog.getContext('2d'), c = fx.getContext('2d');
    f.scale(dpr, dpr); c.scale(dpr, dpr);

    const finger = { s: null, m: null };   // where each finger is now, in pixels
    let bits = [], wiped = new Set(), touched = new Set(), marks = [], round = { n: 0, id: 0, clear: false };
    let here = false, alive = true, ws = null, sayTimer = 0, lastSpark = 0, sparks = 0, stroke = [], sentAt = 0, painted = 0;

    const speak = (text, stay = 2600) => { say.textContent = text; say.classList.add('on'); clearTimeout(sayTimer); if (stay) sayTimer = setTimeout(() => say.classList.remove('on'), stay); };
    const status = () => {
      top.textContent = here ? `${NAME[other]} is on the other side of the glass 🩷`
        : touched.has(other) ? `${NAME[other]} touched the glass here 🤍` : `Leave a mark on the glass for ${NAME[other]} 🤍`;
    };

    // ----- Photo and fog -----
    function place(el) {
      const [, cx, cy] = photo(round.n), k = Math.max(w / el.naturalWidth, h / el.naturalHeight), W = el.naturalWidth * k, H = el.naturalHeight * k;
      const x = Math.min(0, Math.max(w - W, w / 2 - cx * W)), y = Math.min(0, Math.max(h - H, h * .42 - cy * H));
      return [x, y, W, H];
    }
    function paintFog(el) {
      f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, w, h);
      f.fillStyle = '#3b1022'; f.fillRect(0, 0, w, h);
      if (el) {
        // Shrinking and stretching blurs it; Safari has no canvas blur filter.
        const s = document.createElement('canvas'); s.width = 14; s.height = Math.round(14 * h / w);
        const g = s.getContext('2d'), [x, y, W, H] = place(el), q = s.width / w;
        g.drawImage(el, x * q, y * q, W * q, H * q);
        f.imageSmoothingEnabled = true; f.imageSmoothingQuality = 'high'; f.globalAlpha = .75; f.drawImage(s, 0, 0, w, h); f.globalAlpha = 1;
      }
      const mist = f.createLinearGradient(0, 0, 0, h);
      mist.addColorStop(0, 'rgba(110,14,50,.55)'); mist.addColorStop(.5, 'rgba(214,70,122,.34)'); mist.addColorStop(1, 'rgba(70,6,30,.72)');
      f.fillStyle = mist; f.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) {
        const r = Math.random() ** 3 * 3.4 + .5;
        f.beginPath(); f.arc(Math.random() * w, Math.random() * h, r, 0, 7); f.fillStyle = `rgba(255,255,255,${.05 + Math.random() * .16})`; f.fill();
      }
      f.globalCompositeOperation = 'destination-out';
    }
    function wipe(a, b) {
      const R = BRUSH * w, steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (R * .3)));
      for (let i = 0; i <= steps; i++) {
        const x = a[0] + (b[0] - a[0]) * i / steps, y = a[1] + (b[1] - a[1]) * i / steps, g = f.createRadialGradient(x, y, R * .35, x, y, R);
        g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        f.fillStyle = g; f.beginPath(); f.arc(x, y, R, 0, 7); f.fill();
        for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) {
          const gx = Math.floor((x + u * R * .7) / w * COLS), gy = Math.floor((y + v * R * .7) / h * ROWS);
          if (gx >= 0 && gy >= 0 && gx < COLS && gy < ROWS) wiped.add(gy * COLS + gx);
        }
      }
    }
    const px = p => [p[0] * w, p[1] * h];
    const redraw = el => { paintFog(el); wiped = new Set(); for (const m of marks) m.points.forEach((p, i) => wipe(px(m.points[Math.max(0, i - 1)]), px(p))); };
    function show(next) {
      round = next; marks = next.marks.slice(); touched = new Set(marks.map(m => m.who)); finger.s = finger.m = null;
      root.classList.toggle('clear', round.clear);
      if (!round.clear) say.classList.remove('on');
      const turn = ++painted;
      redraw(null); status();
      const set = url => new Promise((ok, no) => {
        const el = new Image();
        el.onload = () => {
          if (turn !== painted || !alive) return ok();
          const [x, y, W, H] = place(el);
          img.src = url; Object.assign(img.style, { left: x + 'px', top: y + 'px', width: W + 'px', height: H + 'px' });
          redraw(el); ok();
        };
        el.onerror = no; el.src = url;
      });
      const name = photo(round.n)[0];
      src('t', name).then(set).catch(() => {}).then(() => src('f', name)).then(set).catch(() => {});
    }
    function clear() {
      if (round.clear) return;
      round.clear = true; root.classList.add('clear');
      speak(CLEAR[(Math.floor(round.id / 1000) + round.n) % CLEAR.length], 0);
      burst(w / 2, h * .45, 26);
    }

    // ----- Fingers -----
    function move(name, p, start) {
      const at = px(p), from = start || !finger[name] ? at : finger[name];
      if (!round.clear) wipe(from, at);
      finger[name] = at; touched.add(name);
      // It only clears when both have touched it.
      if (!round.clear && touched.size === 2 && wiped.size / (COLS * ROWS) > ENOUGH) { clear(); send({ t: 'clear' }); }
    }
    function burst(x, y, n) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 7, v = 1 + Math.random() * 5;
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 1, e: i % 3 ? '' : ['💋', '🔥', '❤️', '🩷'][Math.floor(Math.random() * 4)], r: 1 + Math.random() * 2.6 });
      }
    }
    function meet(a, b, now) {
      if (now - lastSpark < 260) return;
      if (now - lastSpark > 2500) speak(SPARK[(Math.floor(round.id / 1000) + sparks++) % SPARK.length]);
      lastSpark = now; burst((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 9);
      try { navigator.vibrate && navigator.vibrate(30); } catch (e) {}
    }
    (function frame(now) {
      if (!alive) return;
      c.clearRect(0, 0, w, h);
      const { s, m } = finger, near = s && m ? Math.hypot(s[0] - m[0], s[1] - m[1]) / w : 1;
      if (near < .45) { // a current between the two fingertips, stronger as they get close
        c.save(); c.globalAlpha = 1 - near / .45; c.strokeStyle = '#fff'; c.shadowColor = '#ff3d81'; c.shadowBlur = 22; c.lineWidth = 2.5; c.beginPath(); c.moveTo(...s);
        for (let i = 1; i < 8; i++) c.lineTo(s[0] + (m[0] - s[0]) * i / 8 + (Math.random() - .5) * 16, s[1] + (m[1] - s[1]) * i / 8 + (Math.random() - .5) * 16);
        c.lineTo(...m); c.stroke(); c.restore();
      }
      for (const name of ['s', 'm']) if (finger[name]) {
        const [x, y] = finger[name], R = w * (near < NEAR ? .17 : .1) * (1 + Math.sin(now / 130) * .08), g = c.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, '#fff'); g.addColorStop(.25, COLOUR[name]); g.addColorStop(1, 'rgba(255,40,100,0)');
        c.globalAlpha = .8; c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.globalAlpha = 1;
        if (name === other) { c.font = '500 14px Jost,-apple-system,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.shadowColor = '#000'; c.shadowBlur = 6; c.fillText(NAME[name], x, y - R - 6); c.shadowBlur = 0; }
      }
      if (near < NEAR) meet(s, m, now);
      bits = bits.filter(b => b.life > 0);
      for (const b of bits) {
        b.x += b.vx; b.y += b.vy; b.vy += .05; b.life -= .018; c.globalAlpha = Math.max(0, b.life);
        if (b.e) { c.font = '26px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(b.e, b.x, b.y); }
        else { c.fillStyle = '#ffd0e0'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }
      }
      c.globalAlpha = 1;
      requestAnimationFrame(frame);
    })(performance.now());

    const send = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
    const spot = e => [+(e.clientX / w).toFixed(4), +(e.clientY / h).toFixed(4)];
    let held = null;
    root.addEventListener('pointerdown', e => {
      if (e.target.tagName === 'BUTTON' || held !== null) return;
      held = e.pointerId; const p = spot(e); stroke = [p]; sentAt = performance.now();
      move(who, p, true); send({ t: 'move', p, start: true });
    });
    root.addEventListener('pointermove', e => {
      if (e.pointerId !== held) return;
      const p = spot(e), now = performance.now();
      move(who, p);
      if (now - sentAt > 35) { sentAt = now; send({ t: 'move', p }); if (stroke.length < 150) stroke.push(p); }
    });
    const lift = e => {
      if (e.pointerId !== held) return;
      held = null; finger[who] = null; send({ t: 'up', points: stroke }); marks.push({ who, points: stroke });
    };
    root.addEventListener('pointerup', lift); root.addEventListener('pointercancel', lift);

    // ----- The other phone -----
    let wait = 800, theirs = [];
    function hear(m) {
      if (m.t === 'glass') { here = m.here.includes(other); show(m); }
      else if (m.t === 'move') { here = true; if (m.start) theirs = []; theirs.push(m.p); move(other, m.p, m.start); }
      else if (m.t === 'up') { finger[other] = null; if (theirs.length) marks.push({ who: other, points: theirs }); theirs = []; }
      else if (m.t === 'here') { here = true; speak(`${NAME[other]} is here 🩷`); }
      else if (m.t === 'gone') { here = false; finger[other] = null; }
      else if (m.t === 'clear') clear();
      if (m.t !== 'glass') status();
    }
    async function connect() {
      try {
        const mine = await Alerts.glass(who);
        if (!alive) { mine.close(); return; }
        ws = mine;
        const beat = setInterval(() => ws === mine && mine.readyState === 1 && mine.send('ping'), 20000);
        mine.onopen = () => { wait = 800; };
        mine.onmessage = e => { if (e.data !== 'pong') hear(JSON.parse(e.data)); };
        mine.onclose = () => { clearInterval(beat); if (!alive || ws !== mine) return; here = false; finger[other] = null; status(); retry(); };
      } catch (e) { retry(); }
    }
    const retry = () => { if (alive) setTimeout(connect, wait = Math.min(wait * 2, 15000)); };

    // Preview: a pretend finger that wanders, and comes to yours when you touch.
    function pretend() {
      let at = [.5, .3], begun = false, t = 0;
      const timer = setInterval(() => {
        if (!alive) { clearInterval(timer); return; }
        t += .04;
        const mine = finger[who], to = mine ? [mine[0] / w + .05, mine[1] / h] : [.5 + Math.sin(t * 1.3) * .36, .45 + Math.sin(t * .74) * .34];
        at = [at[0] + (to[0] - at[0]) * .12, at[1] + (to[1] - at[1]) * .12];
        hear({ t: 'move', p: at, start: !begun }); begun = true;
      }, 40);
    }

    root.querySelector('.again').onclick = () => demo ? hear({ t: 'glass', id: round.id, n: round.n + 1, clear: false, marks: [], here: [other] }) : send({ t: 'fog' });
    root.querySelector('.x').onclick = () => {
      alive = false; if (ws) ws.close();
      root.classList.remove('on'); setTimeout(() => root.remove(), 500); closed();
    };
    show({ n: 0, id: 0, clear: false, marks: [] });
    void root.offsetWidth; root.classList.add('on');
    if (demo) { hear({ t: 'glass', id: Date.now(), n: 0, clear: false, marks: [], here: [other] }); setTimeout(pretend, 1200); } else connect();
  }
  return { open };
})();
