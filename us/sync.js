// The in-sync moment for us/ and 100/: both tapped "I miss you" within two minutes.
// Two heartbeats meet, a couple photo opens inside the heart, and each phone
// gets one line of the same couplet. Then our glass opens (glass.js).
// Add ?sync=1 to a page's address to preview it, with a pretend other finger.
window.InSync = (() => {
  const HERE = document.currentScript.src;
  // Photo, then where the two of us are in it (centre x, centre y, half width, as parts of its width/height).
  const PHOTOS = [['c_mintselfie', .41, .45, .4], ['c_end', .48, .25, .21], ['z_couplesofa', .525, .39, .37], ['c_night', .54, .275, .2],
    ['c_nikahlaugh', .5, .34, .19], ['r_stage', .435, .365, .15], ['c_mintgarden', .455, .41, .14], ['c_mintrest', .5, .315, .14], ['n_sher3', .4, .28, .28]];
  // [her phone, his phone]
  const COUPLETS = [
    ['Do sheher, do phone, ek hi lamha,', 'dil ne dil ko pehle hi bata diya tha 🩷'],
    ['Maine socha bas aap ko yaad kar loon,', 'pata chala aap bhi wahin baithi thin 😛'],
    ['Dhadkan idhar bhi wahi, udhar bhi wahi,', 'beech ka faasla bas naam ka hai 🤍'],
    ['Ittefaq ek baar hota hai, meri jaan,', 'baar baar ho to ishq kehte hain ❤️'],
    ['Idhar naam liya, udhar hichki aayi,', 'paani mat piyo, main hoon 😘'],
    ['Na message, na call, na koi ishara,', 'phir bhi dono ek saath, kamaal hai na 🫠'],
    ['Aaj ghadi ne hum dono ko pakad liya,', 'chori ek hi thi, ek doosre ka khayal 😛'],
    ['Same second, same dil, same pagalpan,', 'doctor sahiba, ilaaj sirf aap 🥵'],
    ['Dil mera, remote aap ke haath main,', 'button dabate hi dono on 🔥'],
    ['Chaand se poocha, kaun zyada yaad karta hai?', 'bola tie hai, ab kiss se faisla karo 💋'],
    ['Aankh band ki to aap nazar aayi,', 'aankh kholi to aap ka alert 😍'],
    ['Do dil ek beat pe aa gaye,', 'ab DJ bhi hum, gaana bhi hum 🎶'],
  ];
  const HEART = 'M50 90C20 66 2 48 2 27 2 12 14 2 27 2c10 0 18 6 23 14C55 8 63 2 73 2c13 0 25 10 25 25 0 21-18 39-48 63Z';
  const CSS = `
#insync{position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 40%,#3a0519,#12030a 62%,#080104);display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transition:opacity .35s;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overflow:hidden;color:#fff;text-align:center}
#insync.on{opacity:1}
#insync canvas{position:absolute;inset:0;width:100%;height:100%}
#insync .hw{position:relative;width:min(78vw,40vh,360px);transform:scale(0);filter:drop-shadow(0 0 26px rgba(255,61,129,.75))}
#insync.meet .hw{animation:isOpen .7s cubic-bezier(.2,1.6,.4,1) forwards,isBeat 1.1s ease-in-out .7s infinite}
#insync svg{display:block;width:100%;overflow:visible}
@keyframes isOpen{to{transform:scale(1)}}
@keyframes isBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.07)}28%{transform:scale(1)}42%{transform:scale(1.05)}60%{transform:scale(1)}}
#insync .tx{position:relative;margin-top:26px;padding:0 26px;opacity:0;transform:translateY(12px);transition:opacity .6s .35s,transform .6s .35s}
#insync.meet .tx{opacity:1;transform:none}
#insync h3{margin:0 0 12px;font:italic 400 32px/1.1 Fraunces,Georgia,serif;color:#ff8fb3}
#insync p{margin:0;font:400 20px/1.45 Jost,-apple-system,sans-serif}
#insync small{display:block;margin-top:12px;font:300 15px/1.4 Jost,-apple-system,sans-serif;color:#ffb3cb}
#insync .hint{position:absolute;bottom:max(26px,env(safe-area-inset-bottom));left:0;right:0;font:300 14px Jost,-apple-system,sans-serif;color:#d58aa3;opacity:0;transition:opacity .6s 1.6s}
#insync.meet .hint{opacity:1}
#insync .kiss{position:absolute;font-size:30px;pointer-events:none;animation:isUp 1.7s ease-out forwards}
@keyframes isUp{from{opacity:1;transform:translate(-50%,0) scale(.6)}to{opacity:0;transform:translate(calc(-50% + var(--dx)),-46vh) scale(1.3)}}
#isBack{position:fixed;right:14px;bottom:max(18px,env(safe-area-inset-bottom));z-index:60;border:0;border-radius:99px;padding:12px 18px;background:linear-gradient(120deg,#ff3d81,#a00f35);color:#fff;font:500 15px Jost,-apple-system,sans-serif;box-shadow:0 0 22px rgba(255,61,129,.55)}
@media (prefers-reduced-motion:reduce){#insync .hw,#insync.meet .hw{animation:none}#insync.meet .hw{transform:none}}`;
  const GLASS_BACK_MS = 2 * 3600e3;
  let page = null, open = false, glassJs = null;

  const addCss = () => {
    if (document.getElementById('insyncCss')) return;
    const st = document.createElement('style'); st.id = 'insyncCss'; st.textContent = CSS; document.head.append(st);
  };

  // The photos go in the same order on both phones.
  function openGlass(id, demo) {
    const photos = PHOTOS.filter(p => page.has(p[0])), seed = Math.floor(id / 1000);
    glassJs = glassJs || new Promise((ok, no) => {
      const el = document.createElement('script');
      el.src = new URL('glass.js', HERE); el.onload = ok; el.onerror = () => { glassJs = null; no(); };
      document.head.append(el);
    });
    document.getElementById('isBack')?.remove();
    open = true;
    return glassJs.then(() => Glass.open({ who: page.who, src: page.src, demo, photo: n => photos[(seed + 1 + n) % photos.length], closed: () => { open = false; backButton(id, demo); } }))
      .catch(() => { open = false; });
  }

  // A way back to the glass for a while after it was closed.
  function backButton(id, demo) {
    if (open || document.getElementById('isBack') || Date.now() - id > GLASS_BACK_MS) return;
    addCss();
    const b = document.createElement('button');
    b.id = 'isBack'; b.textContent = 'Our glass 🔥'; b.onclick = () => openGlass(id, demo);
    document.body.append(b);
  }

  // One heartbeat, x from 0 to 1, height from -1 to 1.
  const beat = x => {
    const bump = (at, wide, high) => high * Math.exp(-(((x - at) / wide) ** 2));
    return bump(.3, .035, .12) - bump(.42, .012, .2) + bump(.47, .016, 1) - bump(.525, .016, .42) + bump(.68, .05, .2);
  };

  function lines(canvas, done) {
    const scale = Math.min(devicePixelRatio || 1, 2), w = canvas.width = innerWidth * scale, h = canvas.height = innerHeight * scale;
    const c = canvas.getContext('2d'), mid = h * .42, start = performance.now(), LONG = 1700;
    let met = false;
    const draw = (from, colour, t, apart, fade) => {
      const reach = Math.min(1, t / .55) * w, wave = w * .5;
      c.beginPath();
      for (let i = 0; i <= reach; i += 3 * scale) {
        const x = from === 'left' ? i : w - i;
        // Each has its own rhythm until they meet.
        const phase = ((x / wave - t * 2.4 + (from === 'left' ? 0 : apart * .5)) % 1 + 1) % 1;
        const y = mid + (from === 'left' ? -1 : 1) * apart * h * .16 - beat(phase) * h * .085;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.globalAlpha = fade; c.strokeStyle = colour; c.lineWidth = 3 * scale; c.lineJoin = 'round';
      c.shadowColor = colour; c.shadowBlur = 16 * scale; c.stroke();
    };
    (function frame(now) {
      const t = (now - start) / LONG;
      if (!canvas.isConnected) return;
      c.clearRect(0, 0, w, h);
      if (t >= 1 && !met) { met = true; done(); }
      const apart = Math.max(0, 1 - Math.max(0, t - .3) / .6) ** 2, fade = t < 1 ? 1 : Math.max(0, 1 - (t - 1) * 2.5);
      if (!fade) return;
      draw('left', '#ff3d81', Math.max(0, t), apart, fade);
      draw('right', '#e0123f', Math.max(0, t), apart, fade);
      requestAnimationFrame(frame);
    })(start);
  }

  function kisses(root, x, y, n) {
    for (let i = 0; i < n; i++) {
      const k = document.createElement('div');
      k.className = 'kiss'; k.textContent = ['💋', '❤️', '🩷', '🔥'][Math.floor(Math.random() * 4)];
      k.style.left = x + (Math.random() - .5) * 60 + 'px'; k.style.top = y + 'px';
      k.style.setProperty('--dx', (Math.random() - .5) * 160 + 'px');
      root.append(k); setTimeout(() => k.remove(), 1700);
    }
  }

  // Both phones pick from the same number, so they show the same photo and couplet.
  function play(id, demo) {
    if (open || !page) return;
    open = true;
    const seed = Math.floor(id / 1000), couplet = COUPLETS[seed % COUPLETS.length];
    const photos = PHOTOS.filter(p => page.has(p[0])), photo = photos[seed % photos.length];
    const hers = page.who === 's', other = hers ? 'Mohammad' : 'Sushi';
    addCss();
    const root = document.createElement('div');
    root.id = 'insync';
    root.innerHTML = `<canvas></canvas><div class="hw"><svg viewBox="0 0 100 92"><defs><clipPath id="isClip"><path d="${HEART}"/></clipPath><linearGradient id="isFill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff3d81"/><stop offset="1" stop-color="#8a0a2e"/></linearGradient></defs><path d="${HEART}" fill="url(#isFill)"/><g clip-path="url(#isClip)"></g><path d="${HEART}" fill="none" stroke="#ff3d81" stroke-width="1.6"/></svg></div>
<div class="tx"><h3>Same second, same dil</h3><p></p><small></small></div><div class="hint">tap to touch the glass 🔥</div>`;
    root.querySelector('p').textContent = couplet[hers ? 0 : 1];
    root.querySelector('small').textContent = hers ? `The next line is on ${other}'s phone 😛` : `The first line is on ${other}'s phone 😛`;
    document.body.append(root);

    const show = url => new Promise((ok, no) => {
      const im = new Image();
      im.onload = () => {
        const [, cx, cy, half] = photo, box = 100, wide = box / Math.min(1, half * 2.5), tall = wide * im.height / im.width;
        const clamp = (v, size, room) => Math.min(0, Math.max(room - size, v));
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        const cover = Math.max(1, 92 / tall), W = wide * cover, H = tall * cover;
        for (const [k, v] of Object.entries({ href: url, width: W, height: H, x: clamp(50 - cx * W, W, 100), y: clamp(38 - cy * H, H, 92) })) el.setAttribute(k, v);
        root.querySelector('g').replaceChildren(el); ok();
      };
      im.onerror = no; im.src = url;
    });
    if (photo) page.src('t', photo[0]).then(show).catch(() => {}).then(() => page.src('f', photo[0])).then(show).catch(() => {});

    let gone = false;
    const goOn = () => {
      if (gone) return;
      gone = true;
      openGlass(id, demo).then(() => { root.classList.remove('on'); setTimeout(() => root.remove(), 350); });
    };
    // Leftover taps on "I miss you" must not skip it before it has been seen.
    let ready = false;
    root.addEventListener('click', () => { if (ready) goOn(); });

    void root.offsetWidth; root.classList.add('on');
    const meet = () => {
      root.classList.add('meet');
      kisses(root, innerWidth / 2, innerHeight * .5, 9);
      setTimeout(() => { ready = true; }, 1200);
      setTimeout(goOn, 6500);
    };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) meet(); else lines(root.querySelector('canvas'), meet);
  }

  // Plays each in-sync moment once per phone, up to a day later if the app was closed.
  function heard(r) {
    const id = r && r.sync;
    if (!id || !page || page.off || Date.now() - id > 864e5) return;
    if (+localStorage.getItem('syncSeen') >= id) { backButton(id); return; }
    localStorage.setItem('syncSeen', id);
    play(id);
  }
  const check = () => Alerts.lastSync().then(heard).catch(() => {});

  function init(p) {
    page = p;
    if (new URLSearchParams(location.search).get('sync')) { setTimeout(() => play(Date.now(), true), 600); return; }
    if (p.off) return;
    check();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'sync') check(); });
  }
  return { init, heard, check };
})();
