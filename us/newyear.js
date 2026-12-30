// New Year for us/ and 100/, from midnight in Karachi (31 Dec 2026, 19:00 UTC) through 1 Jan 2027.
// Nothing shows before that midnight: the evening with the sparkler ('night') is preview only, at Mohammad's ask.
// At midnight in Karachi both pages turn gold and 2026 turns into 2027 over her city, while his is still dark.
// At midnight in Riyadh, two hours later, his city lights up too.
// Outside those hours it does nothing. Preview with ?ny=night, ?ny=karachi or ?ny=riyadh (nothing is saved).
window.NewYear = (() => {
  const NIGHT = Date.UTC(2026, 11, 31, 13), KARACHI = Date.UTC(2026, 11, 31, 19), RIYADH = Date.UTC(2026, 11, 31, 21), END = Date.UTC(2027, 0, 1, 21);
  const PREVIEW = { night: NIGHT, karachi: KARACHI, riyadh: RIYADH }[new URLSearchParams(location.search).get('ny')];
  const stageAt = t => t < (PREVIEW ? NIGHT : KARACHI) || t >= END ? '' : t < KARACHI ? 'night' : t < RIYADH ? 'karachi' : 'riyadh';
  const stage = () => stageAt(PREVIEW || Date.now());

  // [title, line], by whose phone it is.
  const WORDS = {
    karachi: {
      s: ['Happy New Year, meri jaan', '2027 pehle aap ke paas aaya. Main do ghante peeche, hamesha ki tarah aap ke peeche peeche 😛'],
      m: ['Sushi is in 2027', 'Naya saal pehle aap ki biwi ke paas gaya. Smart saal 😛'],
    },
    riyadh: {
      s: ['Ab main bhi 2027 main', 'Naya saal, wahi pagal shauhar, aur poora ka poora aap ka 🩷'],
      m: ['Happy New Year, both of you', 'Dono shehar 2027 main. Same saal, same dil 🩷'],
    },
    late: {
      s: ['Happy New Year, meri jaan', 'Saal naya, shauhar wahi, obsession double 😘'],
      m: ['Happy New Year, both of you', 'Dono shehar 2027 main. Same saal, same dil 🩷'],
    },
  };
  const WISHES = [
    'Aatishbaazi aasman main, patakha meri biwi 🔥',
    'New year, same wife. Best decision, renewed for life 💍',
    'Mera resolution: aap ko itna pyaar ke aap kahein, bas karo 😘',
    'Calendar badal gaya, mera favourite chehra wahi 🩷',
    '2027 ki pehli dua, pehla khayal, pehli kiss. Sab aap ke naam 💋',
    'Saal badalte hain, badalne do,\nmeri har subah aap ke naam rehne do 🤍',
    'Sab ne aasman dekha, maine aap ko 😍',
    'Is saal ka plan simple hai: aap, aap, aur thori si aur aap 😛',
    'Naye saal ki pehli shararat bhi aap ke saath 😈',
    'Taare gin loon to neend aaye, aap ko dekh loon to urr jaye 🫠',
    'Mrs. Mohammad, 2027 looks very good on you 🥵',
    'Har rocket upar jaata hai, mera dil seedha aap ke paas 🚀',
  ];
  const SPARKLER = [
    'Sparkler bhi aap ke haath main sharma raha hai 😛',
    '2026 ka best part? Aap meri ho gayin 💍',
    'Itni roshni ki zaroorat nahi thi, aap jo ho ✨',
    'Aakhri raat 2026 ki, aur main pehle se zyada pagal 🫠',
    'Haath jal na jaye. Wo haath mera hai 😘',
    'Jo bhi likha, jawab haan hai 🩷',
  ];
  const PHOTOS = ['c_end', 'c_mintselfie', 'z_couplesofa', 'c_night', 'c_nikahlaugh', 'r_stage', 'c_mintgarden', 'c_mintrest', 'n_sher3', 'z_nikahwalk', 'c_bouquet', 'n_sher2', 'c_ring', 'c_gift', 'n_sher1'];
  // The photo in the heart, and where the two of us are in it (centre x, centre y, half width).
  const FIRST = { karachi: ['c_mintselfie', .41, .45, .4], riyadh: ['c_end', .48, .25, .21] };
  const HEART = 'M50 90C20 66 2 48 2 27 2 12 14 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c13 0 25 10 25 25 0 21-18 39-48 63Z';
  const GOLD = ['#ffd98a', '#ffe9b8', '#ffb35c'], PINK = ['#ff3d81', '#ff7aa8', '#ffd98a'], RED = ['#ff4055', '#ff8a6a', '#ffe9b8'];
  const SERIF = 'Fraunces,Georgia,"Times New Roman",serif', BODY = 'Jost,-apple-system,"Segoe UI",sans-serif';

  // Riyadh on the left (Kingdom Centre, Al Faisaliah), Karachi on the right (Mazar-e-Quaid, Habib Bank Plaza).
  const RUH = 'M0 100V74h10v-8h9v12h7V60h10v18h6V22c0 14 4 22 9 22s9-8 9-22v56h7V64h9v14h7L90 26l7 52h8v-9h11v13h9v-7h10v25Z';
  const KHI = 'M0 100V80h9v-9h11v12h8V56h12v27h8v-7h7V50c0-13 9-20 19-22 10 2 19 9 19 22v26h7V34h4v-6h10v6h4v46h8V66h11v13h8v21Z';

  const CSS = `
#ny{position:fixed;inset:0;z-index:9000;overflow:hidden;opacity:0;transition:opacity .5s;color:#fff;text-align:center;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;background:radial-gradient(ellipse 130% 60% at 50% 108%,#5a0a2c,transparent 70%),linear-gradient(#070109,#1a0415 60%,#32081f)}
#ny.on{opacity:1}
#ny>canvas{position:absolute;inset:0;width:100%;height:100%}
#ny .city{position:absolute;bottom:0;width:49%;height:min(17vh,130px)}
#ny .city svg{position:absolute;inset:0;width:100%;height:100%}
#ny .city path{fill:#0a0208;stroke:#5b2036;stroke-width:.8;transition:stroke 1.6s;vector-effect:non-scaling-stroke}
#ny .city.lit path{stroke:#ffd98a}
#ny .ruh{left:0}#ny .khi{right:0}
#ny .city span{position:absolute;left:0;right:0;bottom:max(8px,env(safe-area-inset-bottom));font:500 12px ${BODY};letter-spacing:.08em;color:#c08a9b;transition:color 1.6s}
#ny .city.lit span{color:#ffd98a}
#ny .hw{position:absolute;left:50%;top:44%;width:min(60vw,31vh,280px);transform:translate(-50%,-50%) scale(0);filter:drop-shadow(0 0 24px rgba(255,61,129,.7))}
#ny .hw svg{display:block;width:100%;overflow:visible}
#ny.open .hw{animation:nyO .8s cubic-bezier(.2,1.6,.4,1) forwards,nyB 1.5s ease-in-out .8s infinite}
#ny.play .hw{opacity:0;transition:opacity .4s}
@keyframes nyO{to{transform:translate(-50%,-50%) scale(1)}}
@keyframes nyB{0%,100%{transform:translate(-50%,-50%) scale(1)}14%{transform:translate(-50%,-50%) scale(1.05)}28%{transform:translate(-50%,-50%) scale(1)}42%{transform:translate(-50%,-50%) scale(1.035)}}
#ny .tx{position:absolute;left:24px;right:24px;top:62%;opacity:0;transform:translateY(12px);transition:opacity .6s,transform .6s;pointer-events:none}
#ny.say .tx{opacity:1;transform:none}
#ny h3{margin:0 0 8px;font:italic 400 30px/1.15 ${SERIF};color:#ffd98a;text-shadow:0 2px 16px #12030a}
#ny h3:empty{display:none}
#ny p{margin:0 auto;max-width:360px;font:400 19px/1.42 ${BODY};white-space:pre-line;text-shadow:0 1px 10px #12030a}
#ny small{display:block;margin-top:10px;font:400 14px ${BODY};color:#ff9cbd}
#ny .x{position:absolute;right:14px;top:max(14px,calc(env(safe-area-inset-top) + 8px));width:44px;height:44px;border:1px solid rgba(255,217,138,.45);border-radius:50%;background:rgba(18,3,10,.6);color:#ffe9b8;font:400 20px/1 ${BODY};padding:0;z-index:3}
#ny .pol{position:absolute;padding:7px 7px 22px;background:#fdf3ec;border-radius:4px;box-shadow:0 0 34px rgba(255,180,110,.55);pointer-events:none;animation:nyP 4.2s ease-out forwards}
#ny .pol img{display:block;width:100%;height:auto;border-radius:2px}
@keyframes nyP{0%{opacity:0;transform:translate(-50%,-50%) rotate(var(--r)) scale(.1)}10%{opacity:1;transform:translate(-50%,-50%) rotate(var(--r)) scale(1.06)}16%,82%{opacity:1;transform:translate(-50%,-48%) rotate(var(--r)) scale(1)}100%{opacity:0;transform:translate(-50%,-34%) rotate(var(--r)) scale(.96)}}
#nyChip{display:block;width:fit-content;margin:12px auto 0;border:1px solid #ffd98a;border-radius:99px;padding:11px 20px;background:linear-gradient(120deg,#3a0a1c,#6d1030);color:#ffe9b8;font:600 15px ${BODY};box-shadow:0 0 22px rgba(255,205,120,.35)}
body.ny27 .panel{border-color:rgba(255,217,138,.7);box-shadow:0 0 40px -8px rgba(255,205,120,.6)}
body.ny27{--b1:#ffd98a;--b2:rgba(255,217,138,.55);--gl:rgba(255,205,120,.6)}
#nyDust{position:fixed;inset:0;pointer-events:none;z-index:4;overflow:hidden}
#nyDust i{position:absolute;font:normal 14px/1 serif;color:#ffd98a;opacity:0;animation:nyT 3.6s ease-in-out infinite}
@keyframes nyT{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:.85;transform:scale(1) rotate(40deg)}}
@media (prefers-reduced-motion:reduce){#ny.open .hw{animation:none;transform:translate(-50%,-50%)}#nyDust i{animation:none;opacity:.5}}`;

  let page = null, sky = null, worn = '';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const rnd = (a, b) => a + Math.random() * (b - a), any = list => list[Math.floor(Math.random() * list.length)];
  const seen = k => { try { return localStorage.getItem('ny27' + k); } catch (e) { return null; } };
  const mark = k => { if (!PREVIEW) try { localStorage.setItem('ny27' + k, '1'); } catch (e) {} };
  // Goes through a whole list in random order before anything repeats.
  const bag = list => { let left = []; return () => (left.length ? left : left = [...list].sort(() => Math.random() - .5)).pop(); };

  // Points along a word, for writing it in sparks.
  function letters(word, width, step) {
    const c = make('canvas', { width: 600, height: 220 }), g = c.getContext('2d'), out = [];
    g.font = `600 200px Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 300, 115, 590);
    const d = g.getImageData(0, 0, 600, 220).data;
    for (let y = 0; y < 220; y += step) for (let x = 0; x < 600; x += step) if (d[(y * 600 + x) * 4 + 3] > 128) out.push([(x - 300) * width / 600, (y - 110) * width / 600]);
    return out;
  }
  const SHAPES = {
    round: n => Array.from({ length: n }, () => { const a = rnd(0, 7), v = Math.sqrt(Math.random()); return [Math.cos(a) * v, Math.sin(a) * v]; }),
    ring: n => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, v = i % 4 ? 1 : .5; return [Math.cos(a) * v, Math.sin(a) * v]; }),
    heart: n => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; }),
    M: () => letters('M', 3.4, 12), S: () => letters('S', 3.4, 11),
  };

  function open(mode) {
    if (sky) return;
    addCss();
    const both = mode === 'riyadh', hers = page.who === 's', root = make('div', { id: 'ny' });
    root.innerHTML = `<canvas></canvas><div class="city ruh"><svg viewBox="0 0 135 100" preserveAspectRatio="none"><path d="${RUH}"/></svg><span></span></div><div class="city khi"><svg viewBox="0 0 135 100" preserveAspectRatio="none"><path d="${KHI}"/></svg><span></span></div>
<div class="hw"><svg viewBox="0 0 100 92"><defs><clipPath id="nyClip"><path d="${HEART}"/></clipPath></defs><path d="${HEART}" fill="#a00f35"/><g clip-path="url(#nyClip)"></g><path d="${HEART}" fill="none" stroke="#ffd98a" stroke-width="1.6"/></svg></div>
<div class="tx"><h3></h3><p></p><small></small></div><button class="x" aria-label="close">✕</button>`;
    document.body.append(root);
    const $ = q => root.querySelector(q), canvas = $('canvas'), g = canvas.getContext('2d');
    const dp = Math.min(devicePixelRatio || 1, 2);
    let W, H, live = true, sparks = [], rockets = [], dust = [], stars = [], trail = [], last = 0, finger = null, ready = false, talkT = 0;
    const timers = [], later = (ms, fn) => timers.push(setTimeout(() => live && fn(), ms));
    const size = () => {
      W = innerWidth; H = innerHeight; canvas.width = W * dp; canvas.height = H * dp;
      stars = Array.from({ length: 70 }, () => [rnd(0, W), rnd(0, H * .75), rnd(.4, 1.3), rnd(0, 7)]);
    };
    size(); addEventListener('resize', size);

    const city = (name, lit) => {
      $('.' + name).classList.toggle('lit', lit);
      $('.' + name + ' span').textContent = (name === 'ruh' ? 'Riyadh ' : 'Karachi ') + (lit ? '2027' : '2026');
    };
    const say = (title, line, small = '') => {
      root.classList.remove('say'); clearTimeout(talkT);
      talkT = setTimeout(() => { $('h3').textContent = title; $('p').textContent = line; $('small').textContent = small; root.classList.add('say'); }, 250);
    };
    // The year in gold dust. Writing a new one sends the same dust to new places.
    const year = text => {
      const to = letters(text, Math.min(W * .74, 330), 9);
      while (dust.length < to.length) dust.push({ x: rnd(0, W), y: rnd(H * .1, H * .5), vx: 0, vy: 0, t: rnd(0, 7) });
      dust.length = to.length;
      dust.forEach((p, i) => { p.to = to[i]; if (text === '2027' && !calm) { p.vx = rnd(-9, 9); p.vy = rnd(-9, 5); } });
    };
    const burst = (x, y, kind, colours, power) => {
      const shape = SHAPES[kind](kind === 'round' ? 90 : 72), plain = kind === 'round';
      for (const [a, b] of shape) sparks.push({ x, y, vx: a * power, vy: b * power, l: 1, d: rnd(.011, plain ? .02 : .014), c: any(colours), s: rnd(1.1, 2.2) });
      if (sparks.length > 900) sparks.splice(0, sparks.length - 900);
    };
    const launch = (from, x, y, then) => {
      const X = W * (from === 'ruh' ? .2 : .8), Y = H - Math.min(H * .15, 110);
      if (calm) { then && then(); return; }
      rockets.push({ x: X, y: Y, X, Y, x2: x, y2: y, t: 0, then });
    };

    function frame(now) {
      if (!live) return;
      requestAnimationFrame(frame);
      const k = Math.min(3, last ? (now - last) / 16.7 : 1); last = now;
      g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, W, H);
      g.fillStyle = '#ffe9e0';
      for (const [x, y, r, p] of stars) { g.globalAlpha = .35 + .3 * Math.sin(now / 900 + p); g.fillRect(x, y, r, r); }
      g.globalCompositeOperation = 'lighter';
      for (const p of dust) {
        const tx = W / 2 + p.to[0], ty = H * .18 + p.to[1];
        p.vx = (p.vx + (tx - p.x) * .012 * k) * Math.pow(.86, k); p.vy = (p.vy + (ty - p.y) * .012 * k) * Math.pow(.86, k);
        p.x += p.vx * k; p.y += p.vy * k;
        g.globalAlpha = .6 + .4 * Math.sin(now / 240 + p.t); g.fillStyle = GOLD[Math.floor(p.t) % 3]; g.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4);
      }
      for (const r of rockets) {
        r.t += .021 * k; const t = Math.min(1, r.t), e = 1 - (1 - t) ** 2;
        r.x = r.X + (r.x2 - r.X) * e + Math.sin(t * 9) * 3; r.y = r.Y + (r.y2 - r.Y) * e;
        sparks.push({ x: r.x, y: r.y, vx: rnd(-.4, .4), vy: rnd(.3, 1.2), l: .6, d: .03, c: any(GOLD), s: 1.4 });
        if (t === 1) { r.done = true; r.then && r.then(); }
      }
      rockets = rockets.filter(r => !r.done);
      // What the sparkler wrote stays for a while, still crackling.
      trail = trail.filter(p => now - p.at < 6500);
      for (const p of trail) {
        const old = (now - p.at) / 6500;
        g.globalAlpha = (1 - old) * rnd(.55, 1); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(p.x, p.y, 2.6 - old * 1.4, 0, 7); g.fill();
        if (Math.random() < .012) sparks.push({ x: p.x, y: p.y, vx: rnd(-1, 1), vy: rnd(-1, 1), l: .5, d: .03, c: '#ffe9b8', s: 1 });
      }
      if (finger) for (let i = 0; i < 5; i++) { const a = rnd(0, 7), v = rnd(1.5, 5.5); sparks.push({ x: finger.x, y: finger.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(.4, .8), d: .045, c: any(GOLD), s: rnd(.8, 1.7) }); }
      g.lineCap = 'round';
      for (const p of sparks) {
        const drag = Math.pow(.962, k);
        p.vx *= drag; p.vy = p.vy * drag + .032 * k; p.x += p.vx * k; p.y += p.vy * k; p.l -= p.d * k;
        if (p.l <= 0) continue;
        g.globalAlpha = Math.min(1, p.l * 1.6); g.strokeStyle = p.c; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 2.6, p.y - p.vy * 2.6); g.stroke();
      }
      sparks = sparks.filter(p => p.l > 0);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }

    const heartPhoto = ([name, cx, cy, half]) => {
      const put = url => new Promise((ok, no) => {
        const im = new Image();
        im.onload = () => {
          let w = 100 / Math.min(1, half * 2.5), h = w * im.height / im.width; const cover = Math.max(1, 92 / h); w *= cover; h *= cover;
          const keep = (v, full, room) => Math.min(0, Math.max(room - full, v));
          const el = document.createElementNS('http://www.w3.org/2000/svg', 'image');
          for (const [k, v] of Object.entries({ href: url, width: w, height: h, x: keep(50 - cx * w, w, 100), y: keep(38 - cy * h, h, 92) })) el.setAttribute(k, v);
          $('g').replaceChildren(el); ok();
        };
        im.onerror = no; im.src = url;
      });
      return page.src('t', name).then(put).catch(() => {}).then(() => page.src('f', name)).then(put).catch(() => {});
    };

    const nextPhoto = bag(PHOTOS.filter(page.has)), nextWish = bag(WISHES), nextShape = bag(['heart', 'M', 'S', 'ring', 'round']), nextLine = bag(SPARKLER);
    const pics = {}, pic = n => pics[n] = pics[n] || page.src('f', n).catch(() => page.src('t', n));
    let waiting = null, shots = 0;
    const line = () => { if (!waiting) { waiting = nextPhoto(); if (waiting) pic(waiting).catch(() => {}); } return waiting; };

    // Every tap sends one up, and it opens into one of our photos.
    function shoot(x, y) {
      root.classList.add('play');
      y = Math.max(H * .3, Math.min(H * .5, y)); x = Math.max(W * .34, Math.min(W * .66, x));
      const n = line(); waiting = null; line();
      const from = both && shots % 2 ? 'ruh' : 'khi'; shots++;
      launch(from, x, y, () => {
        burst(x, y, nextShape(), any([GOLD, PINK, RED]), rnd(6.2, 7.6));
        say('', nextWish());
        if (!n) return;
        pic(n).then(url => {
          const im = new Image();
          im.onload = () => {
            if (!live) return;
            const old = root.querySelectorAll('.pol'); if (old.length > 1) old[0].remove();
            const wide = Math.min(W * .56, H * .3 * im.width / im.height, 270), el = make('div', { className: 'pol' });
            el.style.cssText = `left:${x}px;top:${y}px;width:${wide}px;--r:${rnd(-7, 7)}deg`;
            el.append(im); root.insertBefore(el, $('.tx')); setTimeout(() => el.remove(), 4200);
          };
          im.src = url;
        }).catch(() => {});
      });
    }

    function midnight(late) {
      mode = both ? 'riyadh' : 'karachi'; ready = false; finger = null;
      city('khi', both); city('ruh', false);
      root.classList.remove('say', 'open', 'play');
      heartPhoto(FIRST[mode]); line();
      const words = WORDS[late ? 'late' : mode][page.who], go = calm ? 0 : 1500;
      year(both ? '2027' : '2026');
      later(go, () => launch(both ? 'ruh' : 'khi', W / 2, H * .42, () => {
        year('2027'); city('khi', true); if (both) city('ruh', true);
        if (!calm) { burst(W / 2, H * .42, 'heart', PINK, 9); burst(W / 2, H * .42, 'round', GOLD, 8); }
        try { navigator.vibrate && navigator.vibrate([30, 50, 30, 50, 80]); } catch (e) {}
        root.classList.add('open'); say(words[0], words[1]);
        if (!calm) for (let i = 0; i < 8; i++) later(500 + i * 430, () => {
          const from = both && i % 2 ? 'ruh' : 'khi', x = rnd(W * .1, W * .9), y = rnd(H * .08, H * .32);
          launch(from, x, y, () => burst(x, y, nextShape(), any([GOLD, PINK, RED]), rnd(3.6, 5.6)));
        });
        later(2600, () => { ready = true; $('small').textContent = 'tap the sky 🎆'; });
      }));
    }

    function sparkler() {
      city('khi', false); city('ruh', false); year('2026');
      say('2026 ki aakhri raat', hers ? 'Aasman aap ka, sparkler aap ka, aur main bhi 🩷' : 'Aasman aap dono ka 🩷', 'write on the sky with your finger ✨');
    }

    const at = e => ({ x: e.clientX, y: e.clientY });
    let far = 0;
    root.addEventListener('pointerdown', e => {
      if (e.target.closest('.x')) return;
      if (mode === 'night') { finger = at(e); far = 0; root.setPointerCapture(e.pointerId); trail.push({ ...finger, at: performance.now() }); }
      else if (ready) shoot(e.clientX, e.clientY);
    });
    root.addEventListener('pointermove', e => {
      if (!finger) return;
      const p = at(e), d = Math.hypot(p.x - finger.x, p.y - finger.y), n = Math.ceil(d / 4), now = performance.now();
      for (let i = 1; i <= n; i++) trail.push({ x: finger.x + (p.x - finger.x) * i / n, y: finger.y + (p.y - finger.y) * i / n, at: now });
      if (trail.length > 1400) trail.splice(0, trail.length - 1400);
      far += d; finger = p;
    });
    const lift = () => { if (finger && far > 60) say('', nextLine()); finger = null; };
    root.addEventListener('pointerup', lift); root.addEventListener('pointercancel', lift);

    const close = () => {
      live = false; timers.forEach(clearTimeout); clearTimeout(talkT); removeEventListener('resize', size);
      sky = null; root.classList.remove('on'); setTimeout(() => root.remove(), 500);
    };
    $('.x').onclick = close;
    sky = { mode: () => mode, close };
    void root.offsetWidth; root.classList.add('on'); requestAnimationFrame(frame);
    if (mode === 'night') sparkler(); else midnight(both && !PREVIEW && !seen('karachi'));
  }

  function addCss() {
    if (!document.getElementById('nyCss')) document.head.append(make('style', { id: 'nyCss', textContent: CSS }));
  }

  // The page itself: gold edges, a few stars, a greeting and a button back to the sky.
  function wear(now) {
    if (worn === now) return;
    worn = now;
    document.body.classList.toggle('ny27', !!now);
    if (!now) { document.getElementById('nyChip')?.remove(); document.getElementById('nyDust')?.remove(); return; }
    addCss();
    let chip = document.getElementById('nyChip');
    if (!chip) { chip = make('button', { id: 'nyChip', type: 'button', onclick: () => open(stage() || 'riyadh') }); page.before.before(chip); }
    chip.textContent = now === 'night' ? 'Light a sparkler with me 🎇' : 'Our 2027 sky 🎆';
    if (!document.getElementById('nyDust')) {
      const d = make('div', { id: 'nyDust' });
      for (let i = 0; i < 12; i++) { const s = make('i', { textContent: '✦' }); s.style.cssText = `left:${rnd(3, 95)}%;top:${rnd(6, 48)}%;font-size:${rnd(9, 18)}px;animation-delay:${rnd(-3.6, 0)}s`; d.append(s); }
      document.body.append(d);
    }
    if (page.greet) page.greet.textContent = now === 'night' ? '2026 ki aakhri raat, aur main sirf aap ka ✨' : 'Naya saal mubarak, meri jaan 🎆';
  }

  // Never cut into a game, an open note, or our glass. It waits until they are closed.
  const busy = () => document.hidden || document.querySelector('#gate,#insync,#glass,.gm.on,.modal.on,#lb.on,#book.on,#mz.on');
  function tick() {
    const now = stage();
    wear(now);
    if (!now || now === 'night' || busy() || seen(now)) return;
    if (sky && sky.mode() === now) return;
    if (sky) { sky.close(); return; } // the next tick opens the new one
    open(now); mark(now); if (now === 'riyadh') mark('karachi');
  }

  function init(p) {
    page = p;
    if (p.off) return;
    if (PREVIEW) { setTimeout(() => { wear(stage()); if (stage() !== 'night') open(stage()); }, 900); return; }
    setTimeout(() => { tick(); setInterval(tick, 1000); }, 900);
  }
  return { init };
})();
