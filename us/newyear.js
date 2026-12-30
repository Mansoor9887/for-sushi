// New Year for us/ and 100/: "Sushi bar, one guest only".
// At midnight in Karachi (31 Dec 2026, 19:00 UTC) a tiny sushi bar opens. The chef is Mohammad, as a bunny.
// Twelve covered plates go round on the belt, one for each month of 2027. Each hides a few-second game and a photo.
// At midnight in Riyadh, two hours later, a gold plate that is not on the menu joins the belt.
// Nothing shows before that first midnight or after 1 Jan. Preview (nothing is saved): ?ny=karachi or ?ny=riyadh.
window.NewYear = (() => {
  const KARACHI = Date.UTC(2026, 11, 31, 19), RIYADH = Date.UTC(2026, 11, 31, 21), END = Date.UTC(2027, 0, 1, 21);
  const PREVIEW = { karachi: KARACHI, riyadh: RIYADH }[new URLSearchParams(location.search).get('ny')];
  const stageAt = t => t < KARACHI || t >= END ? '' : t < RIYADH ? 'karachi' : 'riyadh';
  const stage = () => stageAt(PREVIEW || Date.now());
  const SERIF = 'Fraunces,Georgia,"Times New Roman",serif', BODY = 'Jost,-apple-system,"Segoe UI",sans-serif';

  let page = null, bar = null, worn = '', scene = 0;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('ny27' + k)) ?? d; } catch (e) { return d; } };
  const put = (k, v) => { if (!PREVIEW) try { localStorage.setItem('ny27' + k, JSON.stringify(v)); } catch (e) {} };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Goes through a whole list in random order before anything repeats.
  const bag = list => { let left = []; return () => (left.length ? left : left = shuffled(list)).pop(); };

  // ----- drawings -----
  const HEART = 'M0 9C-8 3-12-1-12-6c0-4 3-7 6.500-7C-3-13-1-11 0-9c1-2 3-4 5.500-4C9-13 12-10 12-6c0 5-4 9-12 15Z';
  const face = (y, shut) => (shut ? `<path d="M-13 ${y}q3 3 6 0M7 ${y}q3 3 6 0" fill="none" stroke="#2a0b16" stroke-width="2" stroke-linecap="round"/>` : `<g class="eye"><circle cx="-10" cy="${y}" r="2.400"/><circle cx="10" cy="${y}" r="2.400"/></g>`)
    + `<path d="M-3 ${y + 4}q3 3.500 6 0" fill="none" stroke="#2a0b16" stroke-width="1.800" stroke-linecap="round"/><circle cx="-16" cy="${y + 4}" r="3" fill="#ff7aa8" opacity=".7"/><circle cx="16" cy="${y + 4}" r="3" fill="#ff7aa8" opacity=".7"/>`;
  const rice = '<rect x="-30" y="-4" width="60" height="26" rx="12" fill="#fff8f1"/>';
  const nigiri = (a, b) => rice + `<path d="M-36-2c0-16 14-22 36-22s36 6 36 22c0 6-10 5-36 5s-36 1-36-5Z" fill="${a}"/><path d="M-20-20-26 0M-4-23-10 1M12-22 6 1M26-17 21 0" stroke="${b}" stroke-width="3" stroke-linecap="round"/>` + face(11);
  const maki = fill => `<ellipse cx="0" cy="12" rx="30" ry="12" fill="#12251d"/><rect x="-30" y="-12" width="60" height="24" fill="#1a3529"/><ellipse cx="0" cy="-12" rx="30" ry="12" fill="#1a3529"/><ellipse cx="0" cy="-12" rx="25" ry="9.500" fill="#fff8f1"/><ellipse cx="0" cy="-12" rx="11" ry="4.500" fill="${fill}"/><g transform="translate(0 2)"><g fill="#fff">${face(4).replaceAll('#2a0b16', '#fff')}</g></g>`;
  const gunkan = c => rice + '<path d="M-31-10h62v24c0 6-62 6-62 0Z" fill="#1a3529"/>' + [-22, -11, 0, 11, 22, -16, -5, 6, 17].map((x, i) => `<circle cx="${x}" cy="${i > 4 ? -18 : -12}" r="6.500" fill="${c}"/><circle cx="${x - 2}" cy="${i > 4 ? -20 : -14}" r="1.700" fill="#fff" opacity=".8"/>`).join('') + `<g fill="#fff">${face(6).replaceAll('#2a0b16', '#fff')}</g>`;
  const onigiri = '<path d="M0-30c8 0 36 38 32 48-3 6-61 6-64 0-4-10 24-48 32-48Z" fill="#fff8f1"/><rect x="-12" y="8" width="24" height="15" rx="2" fill="#1a3529"/>' + face(-4);
  const heartRoll = `<g transform="translate(0 2) scale(2.500)"><path d="${HEART}" fill="#1a3529"/></g><g transform="translate(0 1) scale(2.100)"><path d="${HEART}" fill="#fff8f1"/></g><g transform="translate(0 -9) scale(.9)"><path d="${HEART}" fill="#ff3d81"/></g>` + face(6);
  const PIECE = [nigiri('#ff8a5c', '#ffc2a3'), heartRoll, maki('#ff7aa8'), nigiri('#ff4d6d', '#ff93a6'), onigiri, nigiri('#ffb14a', '#ff7a3d'), maki('#7fd46a'), gunkan('#ff7a2d'), nigiri('#ffd45c', '#fff0b8'), maki('#ff8a5c'), gunkan('#e0123f'), nigiri('#f7a8b8', '#fff')];
  // A bunny: him with the chef's headband, her with a rose at the ear.
  const bunny = (her, shut) => `<g class="ears"><path d="M-16-26c-9-22-9-40-1-41 8 0 11 20 9 39Z" fill="#fff4f0"/><path d="M16-26c9-22 9-40 1-41-8 0-11 20-9 39Z" fill="#fff4f0"/><path d="M-15-32c-5-14-5-26-2-27 4 0 5 13 4 26ZM15-32c5-14 5-26 2-27-4 0-5 13-4 26Z" fill="#ffb3c7"/></g><ellipse cx="0" cy="0" rx="32" ry="28" fill="#fff4f0"/>`
    + (her ? '<text x="14" y="-18" font-size="20">🌹</text>' : `<path d="M-31-9c10-9 52-9 62 0v-8C20-27-20-27-31-17Z" fill="#fff"/><g transform="translate(0 -16) scale(.5)"><path d="${HEART}" fill="#ff1744"/></g><path d="M30-13l12-5-3 8 5 5-14-3Z" fill="#fff"/>`) + face(3, shut);
  const svg = (inner, box = '0 0 300 300') => `<svg viewBox="${box}">${inner}</svg>`;

  // ----- the twelve games; each calls win() once -----
  // run(): a frame loop that ends when its game is closed. at(): finger position in the 300x300 drawing.
  const run = fn => { const mine = scene; let last = 0, t = 0; requestAnimationFrame(function f(now) { if (mine !== scene) return; const dt = Math.min(50, last ? now - last : 16); last = now; t += dt; if (fn(t, dt) !== false) requestAnimationFrame(f); }); };
  const at = (el, e) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 300 / r.height]; };
  const drag = (el, move, up) => {
    let on = false;
    el.addEventListener('pointerdown', e => { on = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} move(...at(el, e), true); });
    el.addEventListener('pointermove', e => { if (on) move(...at(el, e), false); });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { if (on && up) up(); on = false; });
  };
  const put2 = (el, x, y, more = '') => el.setAttribute('transform', `translate(${x} ${y}) ${more}`);

  const MONTHS = [
    { m: 'January', hint: 'Tap before the biscuit falls in', em: '☕', photos: ['y_chai', 'w_cafeart', 'v_chai'], lines: ['Perfect dip. Seedha dil main, bilkul aap ki tarah 🤍', 'Naye saal ka pehla chai partner: aap. Aakhri bhi aap ☕'],
      play(s, win, say) {
        s.innerHTML = svg('<g class="b"><rect x="-24" y="-92" width="48" height="104" rx="10" fill="#d99a4e"/><rect class="wet" x="-24" y="2" width="48" height="10" rx="6" fill="#8a5423"/><g fill="#b87a35"><circle cx="-11" cy="-76" r="3"/><circle cx="11" cy="-76" r="3"/><circle cx="0" cy="-58" r="3"/><circle cx="-11" cy="-40" r="3"/><circle cx="11" cy="-40" r="3"/><circle cx="0" cy="-22" r="3"/></g></g><path d="M212 178c44-6 44 62-8 60" fill="none" stroke="#ff3d81" stroke-width="13"/><path d="M82 158h136l-12 96c-2 14-110 14-112 0Z" fill="#ff3d81"/><ellipse cx="150" cy="158" rx="68" ry="15" fill="#c98a55"/><path d="M82 158a68 15 0 0 0 136 0v14a68 15 0 0 1-136 0Z" fill="#ff3d81"/><g transform="translate(150 212) scale(1.700)"><path d="' + HEART + '" fill="#fff4f0"/></g>');
        const b = s.querySelector('.b'), wet = s.querySelector('.wet'); let y = 80, state = 0, gone = 0;
        run((t, dt) => {
          if (state === 0) { y += dt * .05; const w = clamp(y - 146, 0, 70); wet.setAttribute('height', 10 + w); wet.setAttribute('y', 2 - w); if (y > 222) { state = 2; buzz(60); win('Biscuit shaheed ho gaya. Main bhi aap ke liye bilkul aise hi gira tha 😛'); } }
          if (state === 1) y += (70 - y) * .16;
          if (state === 2) { gone += dt; y += dt * .12; b.setAttribute('opacity', Math.max(0, 1 - gone / 500)); }
          put2(b, 150, y, `rotate(${Math.sin(t / 260) * 3})`);
        });
        s.onpointerdown = () => { if (state) return; if (y < 158) { say('Abhi sookha hai. Thora sabr, jaan 😛'); return; } state = 1; win(); };
      } },
    { m: 'February', hint: 'Spin for your 2027 Valentine', em: '💘', photos: ['z_couplesofa', 'c_mintselfie', 'c_end'], lines: ['Itne options the, phir bhi main hi nikla. Kismat nahi, setting hai 😛', 'Wheel ne bhi maan liya: Valentine wahi, jo shauhar hai 💘'],
      play(s, win) {
        const N = ['Mohammad', 'Aap ka husband', 'Chef sahab', 'Mr. Obsessed', 'Glasses wala', 'Mohammad 2.0'], C = ['#ff3d81', '#7d0a35', '#e3173e', '#3d0c22', '#ff5570', '#a00f35'];
        const slice = i => { const p = a => [150 + 125 * Math.sin(a), 150 - 125 * Math.cos(a)], a = i * Math.PI / 3, [x, y] = p(a), [X, Y] = p(a + Math.PI / 3); return `<path d="M150 150 ${x} ${y}A125 125 0 0 1 ${X} ${Y}Z" fill="${C[i]}"/><text transform="rotate(${i * 60 + 30} 150 150) translate(150 73) rotate(-90)" text-anchor="middle" dominant-baseline="middle" font-size="12.500" font-weight="600" fill="#fff">${N[i]}</text>`; };
        s.innerHTML = svg(`<g class="w">${N.map((_, i) => slice(i)).join('')}</g><circle cx="150" cy="150" r="128" fill="none" stroke="#ffd98a" stroke-width="5"/><circle cx="150" cy="150" r="26" fill="#ffd98a"/><g transform="translate(150 152) scale(1.300)"><path d="${HEART}" fill="#e3173e"/></g><path d="M136 6h28l-14 28Z" fill="#fff"/>`);
        const w = s.querySelector('.w'); let on = false;
        s.onpointerdown = () => { if (on) return; on = true; const end = 1080 + rnd(0, 360); run(t => { const k = Math.min(1, t / 2300); w.setAttribute('transform', `rotate(${end * (1 - (1 - k) ** 3)} 150 150)`); if (k === 1) { buzz(30); setTimeout(win, 250); return false; } }); };
      } },
    { m: 'March', hint: 'Tap the candles, birthday girl', em: '🎂', photos: ['x_strawberry', 'w_rosesmell', 'v_strawberry'], lines: ['Candles aap ne bujhayi, jal main raha hoon. Itni pyaari koi hota hai? 🔥', 'March ka naam ab Sushi hai. Calendar ko bata diya hai 🎂'],
      play(s, win) {
        const xs = [92, 121, 150, 179, 208];
        s.innerHTML = svg('<rect x="62" y="158" width="176" height="86" rx="14" fill="#fff4f0"/><path d="M62 172c0-20 176-20 176 0v10c-14 0-14 20-29 20s-15-14-30-14-14 20-29 20-15-20-30-20-14 14-29 14-15-20-29-20Z" fill="#ff3d81"/><ellipse cx="150" cy="248" rx="112" ry="12" fill="#ffd98a"/><text x="150" y="232" text-anchor="middle" font-size="21" font-style="italic" font-family="Georgia,serif" fill="#a00f35">Suhaira</text>'
          + xs.map((x, i) => `<g class="c" data-i="${i}"><rect x="${x - 24}" y="60" width="44" height="110" fill="transparent"/><rect x="${x - 5}" y="112" width="10" height="50" rx="3" fill="#ffd98a"/><g class="f"><path d="M${x} 74c12 14 12 32 0 34-12-2-12-20 0-34Z" fill="#ff8a2d"/><path d="M${x} 88c5 7 5 17 0 18-5-1-5-11 0-18Z" fill="#fff0b8"/></g></g>`).join(''));
        let left = 5;
        s.querySelectorAll('.c').forEach(c => c.onpointerdown = () => { const f = c.querySelector('.f'); if (!f) return; f.remove(); c.insertAdjacentHTML('beforeend', `<text class="puff" x="${xs[c.dataset.i] - 10}" y="100" font-size="20">💨</text>`); buzz(10); if (!--left) win(); });
      } },
    { m: 'April', hint: 'Slide the doors open', em: '🤍', photos: ['r_stage', 'n_sher1', 'z_nikahwalk'], big: true, lines: ['April. Darwaza khula, saamne aap, aur main wahin khatam 🖤', 'Yahi stage, yahi aap, aur main zindagi bhar ke liye booked 💍'],
      play(s, win) {
        const door = x => `<g><rect x="${x}" y="30" width="115" height="240" fill="#8a1230" stroke="#ffd98a" stroke-width="3"/><path d="M${x + 14} 262V120c0-60 87-60 87 0v142Z" fill="none" stroke="#ffd98a" stroke-width="2.500"/><g transform="translate(${x + 57} 130) scale(1.600)"><path d="${HEART}" fill="#ffd98a"/></g></g>`;
        s.innerHTML = svg(`<rect x="35" y="30" width="230" height="240" fill="#fff0c9"/><circle cx="150" cy="150" r="80" fill="#fff"/><g class="couple"><g transform="translate(118 196)">${bunny(false)}</g><g transform="translate(184 200)">${bunny(true)}</g></g><g class="l">${door(35)}</g><g class="r">${door(150)}</g><g class="k"><circle cx="136" cy="150" r="6" fill="#fff"/><circle cx="164" cy="150" r="6" fill="#fff"/></g>`);
        const L = s.querySelector('.l'), R = s.querySelector('.r'), k = s.querySelector('.k'); let from = 0, o = 0, done = false;
        const set = v => { o = clamp(v, 0, 108); const q = 1 - o / 115; L.setAttribute('transform', `translate(${35 * (1 - q)} 0) scale(${q} 1)`); R.setAttribute('transform', `translate(${265 * (1 - q)} 0) scale(${q} 1)`); k.setAttribute('opacity', o ? 0 : 1); };
        const finish = () => { if (done) return; done = true; const a = o; run(t => { const u = Math.min(1, t / 500); set(a + (108 - a) * u); if (u === 1) { setTimeout(win, 500); return false; } }); };
        drag(s, (x, y, first) => { if (done) return; if (first) from = x; set(Math.abs(x - from) * 1.1); if (o > 55) finish(); }, () => { if (!done) { if (o < 8) finish(); else set(0); } });
      } },
    { m: 'May', hint: 'Head massage. Rub rub rub', em: '💆🏻‍♂️', photos: ['h_buzz', 'c_night', 'k_mgreenmirror'], lines: ['Head massage deal: pending tha, ab approved ✔️ Stamp bhi laga diya', 'Itne pyaar se karengi to chef kaam chhor dega 🫠'],
      play(s, win) {
        s.innerHTML = svg(`<g transform="translate(150 190) scale(2.300)" class="h">${bunny(false)}</g><rect x="60" y="272" width="180" height="12" rx="6" fill="#3d0c22"/><rect class="m" x="60" y="272" width="0" height="12" rx="6" fill="#ff3d81"/><text class="z" x="226" y="96" font-size="30" opacity="0">😌</text>`);
        const h = s.querySelector('.h'), m = s.querySelector('.m'), z = s.querySelector('.z'); let got = 0, px, py, half = false;
        drag(s, (x, y, first) => { if (!first && got < 900) { got += Math.hypot(x - px, y - py); m.setAttribute('width', Math.min(180, got / 5)); h.setAttribute('transform', `translate(${150 + Math.sin(got / 24) * 5} 190) rotate(${Math.sin(got / 24) * 4}) scale(2.300)`); if (got > 420 && !half) { half = true; h.innerHTML = bunny(false, true); z.setAttribute('opacity', 1); } if (got >= 900) win(); } px = x; py = y; });
      } },
    { m: 'June', hint: 'Do NOT touch the wasabi', em: '🔥', photos: ['u_redmirror', 'r_blackmirror', 'v_rosesedit'], lines: ['Mana kiya tha na? Aap aur rules, dono saath nahi chalte 😈', 'June ki garmi ka ilzaam sooraj pe. Asal wajah yeh photo hai 🥵'],
      play(s, win, say) {
        s.innerHTML = svg(`<ellipse cx="150" cy="222" rx="96" ry="22" fill="#fff4f0"/><g class="w"><path d="M-62 34c-6-34 18-40 26-62 8-20 28-34 44-12 10 14 6 22 24 34 24 16 34 40-94 40Z" fill="#7fc84a"/><path d="M-30 6c14 8 34 8 50-4M-16-16c10 5 20 4 28-3" stroke="#5a9c2e" stroke-width="4" fill="none" stroke-linecap="round"/>${`<g transform="translate(-4 14)">${face(0)}</g>`}</g><g transform="translate(150 56) rotate(-4)"><rect x="-78" y="-22" width="156" height="42" rx="8" fill="#e3173e" stroke="#fff" stroke-width="3"/><text y="7" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">DO NOT TOUCH</text></g>`);
        const w = s.querySelector('.w'); let n = 0; const T = ['Sushi. Nahi.', 'Main dekh raha hoon 👀'];
        run(t => put2(w, 150, 196, `rotate(${Math.sin(t / (n ? 45 : 300)) * (n ? 3 + n * 2 : 2)}) scale(${1 + n * .13})`));
        s.onpointerdown = () => { if (n > 2) return; n++; buzz(20 * n); s.parentNode.style.setProperty('--hot', n / 3); if (n < 3) say(T[n - 1]); else win(); };
      } },
    { m: 'July', hint: 'It is raining. Bring us together', em: '🌧️', photos: ['c_mintrest', 'c_mintselfie', 'c_night'], lines: ['Umbrella do the. Ek ghar chhor diya, jaan ke 😛', 'Baarish ka shukriya. Itna qareeb aane ka bahana chahiye tha 🌧️'],
      play(s, win) {
        s.innerHTML = svg(`<g class="rain" stroke="#9fd0ea" stroke-width="2.500" stroke-linecap="round" opacity=".75"></g><rect x="0" y="262" width="300" height="6" rx="3" fill="#ff7aa8" opacity=".5"/><g class="her" transform="translate(54 230)">${bunny(true)}</g><g class="him"><path d="M0-34V-104" stroke="#ffd98a" stroke-width="5"/><path d="M-74-92C-70-142 70-142 74-92c-12-10-26-10-37 0-11-10-26-10-37 0-11-10-26-10-37 0-11-10-25-10-37 0Z" fill="#e3173e"/>${bunny(false)}</g><text class="hrt" x="150" y="108" font-size="34" text-anchor="middle" opacity="0">❤️</text>`);
        const him = s.querySelector('.him'), rain = s.querySelector('.rain'), her = s.querySelector('.her'); let x = 238, off = 0, done = false; put2(him, x, 230);
        const drops = Array.from({ length: 34 }, () => [rnd(0, 300), rnd(0, 262)]);
        run(t => { rain.innerHTML = drops.map(([a, b]) => { const y = (b + t * .3) % 262; return Math.abs(a - x) < 72 && y > 130 ? '' : `<path d="M${a} ${y}l-3 12"/>`; }).join(''); if (done && x > 116) { x -= 1.5; put2(him, x, 230); } if (done) put2(her, 54, 230, 'rotate(6)'); });
        drag(s, (a, b, first) => { if (done) return; if (first) off = x - a; x = clamp(a + off, 100, 250); if (Math.abs(a - 54) < 40 && first) off = 0; put2(him, x, 230); if (x < 138) { done = true; s.querySelector('.hrt').setAttribute('opacity', 1); setTimeout(win, 500); } });
      } },
    { m: 'August', hint: 'Eat the cookie. All of it', em: '🍪', photos: ['x_crumblebox', 'v_cookie', 'x_crumblenote'], lines: ['Aakhri bite bhi aap ki. Isay kehte hain sacchi mohabbat 🍪', 'Cookies aap ke, Sushi mere liye. Deal purani hai 😛'],
      play(s, win) {
        const chips = [[-40, -40], [20, -56], [52, -8], [-8, 0], [-58, 14], [30, 40], [-22, 52]];
        s.innerHTML = svg(`<defs><mask id="nyBite"><rect width="300" height="300" fill="#fff"/></mask></defs><g mask="url(#nyBite)"><circle cx="150" cy="150" r="98" fill="#d99a4e"/><circle cx="150" cy="146" r="90" fill="#e8b06a"/>${chips.map(([x, y]) => `<ellipse cx="${150 + x}" cy="${150 + y}" rx="13" ry="11" fill="#5a2f16"/>`).join('')}<text x="150" y="256" font-size="0"></text></g>`);
        const mask = s.querySelector('mask'); let n = 0;
        s.onpointerdown = e => {
          if (n > 4) return; n++;
          // Bites go round the edge from where she taps, the last one takes the middle.
          const [x, y] = at(s, e), a = Math.atan2(y - 150, x - 150) + (n - 1) * 1.500, d = n < 5 ? 82 : 0, r = n < 5 ? 50 : 100, cx = 150 + Math.cos(a) * d, cy = 150 + Math.sin(a) * d;
          mask.insertAdjacentHTML('beforeend', [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${cx + Math.cos(i) * r * .5}" cy="${cy + Math.sin(i) * r * .5}" r="${r * .62}" fill="#000"/>`).join(''));
          burst(s, ['🍪', '·', '🤎'], 5, cx / 3, cy / 3); buzz(15); if (n === 5) win();
        };
      } },
    { m: 'September', hint: 'Tap when the ring is over your finger', em: '💍', photos: ['c_nikahlaugh', 'n_sher3', 'a_ringhand'], lines: ['Ungli main ring, dil main aap, aur main officially khatam 💍', 'Sab se acha faisla. Us ke baad bas aap ko dekha hai 🥹'],
      play(s, win, say) {
        s.innerHTML = svg('<path d="M124 300v-96c0-34 52-34 52 0v96Z" fill="#f3c4a6"/><path d="M132 206c0-22 36-22 36 0l-3 14c-6 5-24 5-30 0Z" fill="#a00f35"/><g class="r"><ellipse cx="0" cy="0" rx="34" ry="12" fill="none" stroke="#ffd98a" stroke-width="8"/><path d="M-12-14 0-34 12-14 0-4Z" fill="#dff4ff" stroke="#fff" stroke-width="2"/></g>');
        const r = s.querySelector('.r'); let x = 0, y = 70, state = 0, T = 0, miss = 0;
        run((t, dt) => { T += state ? 0 : dt; if (state === 0) { x = 150 + Math.sin(T / (460 + miss * 160)) * 105; y += (70 - y) * .2; } else if (state === 1) { y += dt * .42; if (y >= 246) { y = 246; state = 3; win(); } } else if (state === 2) { y += dt * .5; if (y > 330) { y = -30; state = 0; } } put2(r, x, y); });
        s.onpointerdown = () => { if (state) return; if (Math.abs(x - 150) < 26 + miss * 10) { x = 150; state = 1; } else { miss++; state = 2; say(['Nervous hoon, haath kaanp raha hai 😅', 'Yaarrr. Ek aur try 😛'][miss % 2]); } };
      } },
    { m: 'October', hint: 'Doctor sahiba, find my heartbeat', em: '🩺', photos: ['r_docmirror', 'k_coatmirror', 't_coatselfie'], lines: ['Report aa gayi, doctor sahiba. Marz: Sushi. Ilaaj: aur Sushi 🩺', 'Dil ne aap ka naam liya. ECG ne confirm bhi kar diya 💓'],
      play(s, win) {
        const hx = rnd(90, 210), hy = rnd(110, 200);
        s.innerHTML = svg(`<rect x="20" y="20" width="260" height="260" rx="26" fill="#1c0711" stroke="#5b2036" stroke-width="3"/><path class="e" fill="none" stroke="#ff3d81" stroke-width="3.500" stroke-linejoin="round"/><g class="hh" transform="translate(${hx} ${hy}) scale(2)" opacity="0"><path d="${HEART}" fill="#ff1744"/></g><g class="sc"><path d="M0-22C0-80 60-60 70-130" stroke="#9fb4c4" stroke-width="7" fill="none"/><circle r="24" fill="#dfe8ee"/><circle r="15" fill="#9fb4c4"/></g>`);
        const e = s.querySelector('.e'), hh = s.querySelector('.hh'), st = s.querySelector('.sc'); let x = 60, y = 235, near = 0, held = 0, done = false; put2(st, x, y);
        run((t, dt) => {
          near = clamp(1 - Math.hypot(x - hx, y - hy) / 130, 0, 1); hh.setAttribute('opacity', near ** 2);
          const b = Math.max(0, Math.sin(t / (170 - near * 60))) ** 6; hh.setAttribute('transform', `translate(${hx} ${hy}) scale(${2 + b * near})`);
          let d = 'M30 56'; for (let i = 0; i <= 60; i++) { const q = (i / 15 - t / 520) % 1, k = q < 0 ? q + 1 : q; d += `L${30 + i * 4} ${56 - (k > .45 && k < .5 ? 26 : k >= .5 && k < .55 ? -14 : 0) * (.12 + near)}`; } e.setAttribute('d', d);
          if (near > .78 && !done) { held += dt; if (held > 450) { done = true; buzz([30, 60, 30]); win(); } }
        });
        drag(s, (a, b) => { x = clamp(a, 30, 270); y = clamp(b, 84, 270); put2(st, x, y); });
      } },
    { m: 'November', hint: 'One rose for you. Tap it', em: '🌹', photos: ['w_rosesmell', 't_rosesmirror', 'v_roses'], lines: ['Sirf ek rose bhejna mujhe aata hi nahi 🌹', 'Roses sharma gaye. Un se khoobsurat koi kamre main aa gayi 🌹'],
      play(s, win, say) {
        s.innerHTML = '<div class="roses"></div>'; const box = s.firstChild; let n = 0;
        const add = k => { for (let i = 0; i < k; i++) { const e = make('i', { textContent: '🌹' }), one = n === 0; e.style.cssText = `left:${one ? 50 : rnd(4, 96)}%;top:${one ? 50 : rnd(4, 96)}%;font-size:${one ? 96 : rnd(38, 70)}px;--r:${one ? 0 : rnd(-40, 40)}deg;animation-delay:${one ? 0 : i * 12}ms`; box.append(e); } };
        add(1); s.onpointerdown = () => { if (n > 3) return; n++; buzz(10); add([0, 4, 14, 34, 60][n]); if (n < 4) say(['', 'Bas do char aur', 'Bas thore se aur', 'Florist ko mera number yaad hai 😛'][n]); else setTimeout(win, 700); };
      } },
    { m: 'December', hint: 'It is cold. Pull up the blanket', em: '🫠', photos: ['c_end', 'z_couplesofa', 'h_blanket'], lines: ['Kambal poora aap ka. Main bhi saath free 😘', 'Sardi ko pata nahi, aap ke paas apna personal heater hai 🔥'],
      play(s, win, say) {
        s.innerHTML = svg(`<rect x="24" y="96" width="252" height="176" rx="22" fill="#4d0a1c"/><rect x="38" y="112" width="106" height="60" rx="22" fill="#ff9cbd"/><rect x="156" y="112" width="106" height="60" rx="22" fill="#ff9cbd"/><g class="him" transform="translate(92 158)">${bunny(false)}</g><g transform="translate(208 160)">${bunny(true, true)}</g><g class="bl"><path class="bp" fill="#ff3d81" stroke="#ff9cbd" stroke-width="3"/><text class="hd" x="150" text-anchor="middle" font-size="26">🖐🏻</text></g>`);
        const p = s.querySelector('.bp'), hd = s.querySelector('.hd'), him = s.querySelector('.him'); let l = 262, r = 262, done = false, off = 0;
        const draw = () => { p.setAttribute('d', `M18 ${l}Q84 ${l - 10} 150 ${(l + r) / 2}T282 ${r}V290H18Z`); hd.setAttribute('y', (l + r) / 2 + 22); }; draw();
        run(t => { if (!done) put2(him, 92 + Math.sin(t / 30) * 1.200, 158); });
        drag(s, (x, y, first) => { if (done) return; if (first) off = r - y; r = clamp(y + off, 186, 262); l = r; draw(); if (r < 196) { done = true; say('Aap ne phir poora le liya 😂'); run(t => { const k = Math.min(1, t / 700); l = 190 + 76 * k; r = 190 - 6 * k; draw(); if (k === 1) { setTimeout(win, 900); return false; } }); } });
      } },
  ];
  const GOLD = { m: 'Menu se bahar', hint: 'Catch his kiss', em: '😘', photos: ['v_hcar'], big: true, lines: ['Ab main bhi 2027 main. Pehla kaam: aap ko kiss 😘\nRiyadh kitchen se, sirf aap ke liye'],
    play(s, win) {
      s.innerHTML = `<div class="roses"></div>${svg(`<g transform="translate(60 236)">${bunny(false)}</g>`)}<b class="kiss">💋</b>`;
      const k = s.querySelector('.kiss'); let ok = false;
      run(t => { if (ok) return false; const q = t / 900; k.style.left = 50 + Math.sin(q * 1.300) * 34 + '%'; k.style.top = 40 + Math.cos(q * 1.900) * 28 + '%'; });
      s.onpointerdown = e => { const r = k.getBoundingClientRect(); if (ok || Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) > 80) return; ok = true; k.classList.add('got'); burst(s, ['💋', '😘', '❤️'], 14, 50, 50); setTimeout(win, 450); };
    } };

  const QUIPS = ['Irasshaimase! Matlab: aa gayi meri jaan', 'Aaj ka special: aap', 'Wasabi kam, main zyada spicy 😈', 'Yaarrr, itni pyaari customer', 'Kitchen main pitayi mana hai 😛', 'Tip nahi chahiye. Smile de dein', 'Chef ko ghoorna allowed hai 😏', 'Sushi, sushi kha rahi hai. Main fida', 'Belt ghoomti hai. Main aap ke gird', 'Kitchen main sab kuch hai, dil aap ke paas hai', 'Koi bhi plate lein. Sab aap ki, main bhi'];

  const CSS = `
#ny{position:fixed;inset:0;z-index:9000;overflow:hidden;opacity:0;transition:opacity .45s;color:#fff;text-align:center;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:${BODY};background:radial-gradient(ellipse 120% 46% at 50% 24%,#6d0d2c,transparent 72%),linear-gradient(#17040c,#0d0206)}
#ny.on{opacity:1}#ny *{box-sizing:border-box}#ny svg{display:block;width:100%;height:100%;overflow:visible}#ny text{font-family:${BODY}}
#ny .x{position:absolute;right:12px;top:max(12px,calc(env(safe-area-inset-top) + 6px));width:44px;height:44px;border:1px solid rgba(255,217,138,.45);border-radius:50%;background:rgba(18,3,10,.7);color:#ffe9b8;font-size:19px;padding:0;z-index:30}
#ny .lan{position:absolute;top:0;width:38px;transform-origin:50% 0;animation:nySw 4s ease-in-out infinite}#ny .lan::before{content:"";display:block;width:2px;height:calc(env(safe-area-inset-top) + 5vh);margin:auto;background:#ffd98a}
#ny .lan b{display:grid;place-items:center;height:48px;border-radius:44%;background:radial-gradient(circle at 50% 55%,#ffb35c,#e3173e 70%);box-shadow:0 0 38px rgba(255,70,70,.75);font:italic 600 20px ${SERIF}}
@keyframes nySw{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
#ny .neon{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 3.500vh);font:italic 600 min(10.500vw,44px)/1 ${SERIF};color:#fff;text-shadow:0 0 6px #ff3d81,0 0 18px #ff3d81,0 0 42px #ff1744;pointer-events:none}
#ny .neon small{display:block;margin-top:8px;font:500 11px ${BODY};letter-spacing:.12em;text-transform:uppercase;color:#ffd98a;text-shadow:none}
#ny .chef{position:absolute;left:50%;top:20%;width:min(40vw,19vh);height:min(40vw,19vh);transform:translateX(-50%)}
#ny .chef .bob{animation:nyBob 1.900s ease-in-out infinite}@keyframes nyBob{50%{transform:translateY(3px)}}
#ny .eye{animation:nyBl 4.300s infinite;transform-box:fill-box;transform-origin:center}@keyframes nyBl{0%,94%,100%{transform:none}97%{transform:scaleY(.1)}}
#ny .quip{position:absolute;left:50%;top:14.500%;transform:translate(-50%,-20%);width:max-content;max-width:78vw;padding:9px 15px;border-radius:18px;background:#fff4f0;color:#3d0c22;font-size:15px;font-weight:500;line-height:1.300;transition:opacity .3s,transform .3s;z-index:3}
#ny .quip.off{opacity:0;transform:translate(-50%,10%) scale(.92)}
#ny .counter{position:absolute;left:0;right:0;top:37%;bottom:0;background:linear-gradient(#5b2036,#2a0b16 3%,#1c0711)}
#ny .belt{position:absolute;left:0;right:0;height:19%;background:repeating-linear-gradient(90deg,#2b1119 0 34px,#231017 34px 38px);border-block:4px solid #7a4a2a}
#ny .b1{top:43%}#ny .b2{top:65%}
#ny .pl{position:absolute;left:0;top:0;width:112px;height:112px;margin:-56px 0 0 -56px;border:0;background:none;padding:0;will-change:transform}
#ny .pl svg{pointer-events:none}#ny .pl .lid{transition:transform .35s,opacity .35s}
#ny .pl.gold .lid{filter:drop-shadow(0 0 12px #ffd98a)}
#ny .foot{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));height:9.500%;display:flex;align-items:center;justify-content:center;gap:12px;font-size:15px;color:#ffb3cb;z-index:4;padding:0 16px}
#ny .pile{display:flex;align-items:flex-end;padding-left:12px}#ny .pile i{width:19px;height:19px;margin-left:-6px;border-radius:50%;border:3px solid #fff4f0;background:#e3173e;box-shadow:0 2px 6px #0008;animation:nyPop .4s cubic-bezier(.2,1.800,.4,1)}
#ny .btn{border:1px solid #ffd98a;border-radius:99px;padding:12px 22px;background:linear-gradient(120deg,#e3173e,#ff3d81);color:#fff;font:600 16px ${BODY};box-shadow:0 0 26px rgba(255,61,129,.5)}
@keyframes nyPop{from{transform:scale(0)}}
#ny .door{position:absolute;inset:0;z-index:20;background:radial-gradient(ellipse 90% 40% at 50% 30%,#4a0a20,transparent),linear-gradient(#070109,#17040c);transition:opacity .6s .5s;cursor:pointer}
#ny .door .nor{position:absolute;top:36%;height:34%;width:25%;background:linear-gradient(#e3173e,#8f0b26);border:1px solid #5f0819;border-top:7px solid #7a4a2a;display:grid;place-items:center;font:italic 700 min(15vw,64px) ${SERIF};color:#fff4f0;transform-origin:50% 0;animation:nyN 3.200s ease-in-out infinite;transition:transform .7s,opacity .7s}
@keyframes nyN{50%{transform:skewX(2.500deg)}}
#ny .door .glow{position:absolute;left:0;right:0;top:36%;height:37%;background:linear-gradient(#a0341a 80%,#ffb35c 97%,transparent)}
#ny .door h2{position:absolute;left:0;right:0;top:12%;margin:0;font:italic 600 min(16vw,68px)/1 ${SERIF};color:#fff;text-shadow:0 0 6px #ff3d81,0 0 22px #ff3d81,0 0 52px #ff1744;animation:nyFl 1.500s both}
#ny .door h2 span{display:block;font-size:.72em;margin-top:6px;color:#ffe9b8;text-shadow:0 0 6px #ff8a2d,0 0 26px #ff5a2d}
@keyframes nyFl{0%,8%,14%,30%{opacity:.08}10%,18%{opacity:1}34%,100%{opacity:1}}
#ny .door .tx{position:absolute;left:20px;right:20px;top:75%}#ny .door .tx b{display:block;font:italic 400 28px/1.200 ${SERIF};color:#ffd98a}#ny .door .tx p{margin:8px 0 18px;font-size:17px;line-height:1.400}
#ny .door.go{opacity:0;pointer-events:none}#ny .door.go .nor{transform:translateY(-70%) scaleY(.2);opacity:0}
#ny .st{position:absolute;inset:0;z-index:12;background:radial-gradient(circle at 50% 46%,color-mix(in srgb,#5a0a24,#ff2a00 calc(var(--hot,0)*70%)),#14030a 78%);opacity:0;transform:scale(.9);transition:opacity .25s,transform .25s;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 20px) 18px max(24px,env(safe-area-inset-bottom))}
#ny .st.on{opacity:1;transform:none}
#ny .st h3{margin:0;font:italic 500 38px/1.100 ${SERIF};color:#ffd98a}#ny .st .hint{margin:8px 0 14px;min-height:27px;font-size:19px;font-weight:500}
#ny .ga{position:relative;width:min(86vw,46vh,380px);height:min(86vw,46vh,380px);cursor:pointer;transition:opacity .3s,transform .3s}
#ny .say{min-height:30px;margin-top:12px;font-size:17px;color:#ff9cbd}
#ny .st.won>:not(.card,.nx,.bit){opacity:0;pointer-events:none}
#ny .card{position:absolute;left:50%;top:50%;width:min(76vw,340px);transform:translate(-50%,-50%) rotate(-2deg);animation:nyCard .55s cubic-bezier(.2,1.500,.4,1)}
@keyframes nyCard{from{transform:translate(-50%,-30%) rotate(9deg) scale(.3);opacity:0}}
#ny .ph{padding:9px 9px 0;background:#fdf3ec;border-radius:6px 6px 0 0}#ny .ph img,#ny .ph video{display:block;width:100%;max-height:50vh;object-fit:cover;object-position:50% 25%;border-radius:3px;background:#2a0b16;min-height:180px}
#ny .card p{margin:0;padding:13px 14px 17px;border-radius:0 0 6px 6px;background:#fdf3ec;color:#3d0c22;font:500 18px/1.380 ${BODY};white-space:pre-line;box-shadow:0 22px 50px #000a}
#ny .nx{position:absolute;left:0;right:0;bottom:max(22px,env(safe-area-inset-bottom));color:#ffb3cb;font-size:15px;opacity:0;transition:opacity .4s}#ny .nx.on{opacity:1}
#ny .roses{position:absolute;inset:0}#ny .roses i{position:absolute;font-style:normal;line-height:1;transform:translate(-50%,-50%) rotate(var(--r));animation:nyRo .35s cubic-bezier(.2,1.700,.4,1) backwards}@keyframes nyRo{from{transform:translate(-50%,-50%) scale(0)}}
#ny .kiss{position:absolute;font-size:74px;line-height:1;transform:translate(-50%,-50%);filter:drop-shadow(0 0 18px #ff3d81)}#ny .kiss.got{transition:transform .4s,opacity .4s;transform:translate(-50%,-50%) scale(3.500);opacity:0}
#ny .puff{animation:nyUp .7s forwards}@keyframes nyUp{to{transform:translateY(-26px);opacity:0}}
#ny .bit{position:absolute;font-size:24px;line-height:1;pointer-events:none;z-index:5;animation:nyBit 1.100s ease-out forwards}@keyframes nyBit{from{transform:translate(-50%,-50%)}to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--r));opacity:0}}
#ny .bill{position:absolute;inset:0;z-index:14;background:rgba(10,2,6,.88);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .3s}#ny .bill.on{opacity:1}
#ny .pap{width:min(82vw,330px);padding:20px 20px 24px;background:#fffaf4;color:#2a0b16;font:400 14px/1.500 ui-monospace,Menlo,monospace;text-align:left;clip-path:polygon(0 0,100% 0,100% 98%,95% 100%,90% 98%,85% 100%,80% 98%,75% 100%,70% 98%,65% 100%,60% 98%,55% 100%,50% 98%,45% 100%,40% 98%,35% 100%,30% 98%,25% 100%,20% 98%,15% 100%,10% 98%,5% 100%,0 98%);animation:nyPr 1.300s steps(16) both;position:relative}
@keyframes nyPr{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}
#ny .pap h4{margin:0;text-align:center;font:italic 600 27px ${SERIF};color:#a00f35}#ny .pap .c{text-align:center}#ny .pap hr{border:0;border-top:2px dashed #b98a94;margin:10px 0}#ny .pap div.r{display:flex;justify-content:space-between;gap:10px;margin:3px 0}#ny .pap div.r span:last-child{flex:none;font-weight:700;text-align:right}
#ny .pap .t{font-size:19px;font-weight:700}#ny .pap .btn{display:block;width:100%;margin-top:14px}
#ny .paid{position:absolute;left:50%;top:52%;font-size:96px;transform:translate(-50%,-50%) rotate(-16deg);animation:nySt .35s cubic-bezier(.3,1.600,.5,1);filter:drop-shadow(0 4px 8px #0005)}@keyframes nySt{from{transform:translate(-50%,-50%) rotate(20deg) scale(3);opacity:0}}
#nyChip{display:block;width:fit-content;margin:12px auto 0;border:1px solid #ffd98a;border-radius:99px;padding:11px 20px;background:linear-gradient(120deg,#8f0b26,#e3173e);color:#fff;font:600 15px ${BODY};box-shadow:0 0 22px rgba(255,61,90,.5)}
body.ny27 .panel{border-color:rgba(255,217,138,.7);box-shadow:0 0 40px -8px rgba(255,80,80,.7)}
body.ny27{--b1:#ffd98a;--b2:rgba(255,217,138,.55)}
@media (prefers-reduced-motion:reduce){#ny .lan,#ny .nor,#ny .chef .bob,#ny .door h2{animation:none}}`;
  const addCss = () => { if (!document.getElementById('nyCss')) document.head.append(make('style', { id: 'nyCss', textContent: CSS })); };

  function burst(root, list, n, x, y) {
    for (let i = 0; i < n; i++) {
      const e = make('span', { className: 'bit', textContent: list[i % list.length] }), a = rnd(0, 6.300), d = rnd(60, 190);
      e.style.cssText = `left:${x}%;top:${y}%;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${rnd(-200, 200)}deg;color:#8a5423`;
      root.append(e); setTimeout(() => e.remove(), 1100);
    }
  }

  // ----- the bar -----
  const picks = {}, media = {};
  const load = n => media[n] = media[n] || page.src(n.startsWith('v_') ? 'v' : 'f', n).catch(() => page.src('t', n));
  const plateSvg = (i, state) => {
    const gold = i === 12, inside = state === 'eaten' ? '<text x="0" y="8" text-anchor="middle" font-size="26">💋</text>' : '';
    return svg(`<ellipse cx="0" cy="26" rx="50" ry="15" fill="#0007"/><ellipse cx="0" cy="18" rx="50" ry="16" fill="${gold ? '#ffd98a' : i % 3 === 0 ? '#e3173e' : i % 3 === 1 ? '#ff3d81' : '#fff4f0'}"/><ellipse cx="0" cy="16" rx="38" ry="11" fill="${gold ? '#fff0c9' : '#fdf3ec'}"/>${inside}`
      + (state === 'eaten' ? '' : `<g class="lid"><path d="M-40 14C-40-44 40-44 40 14c-8 9-72 9-80 0Z" fill="${gold ? '#ffcf6b' : '#c9c4cf'}"/><path d="M-28 8C-28-24-12-30-4-31c-8 6-14 18-14 40Z" fill="#fff" opacity=".45"/><circle cx="0" cy="-34" r="6.500" fill="${gold ? '#ffe9b8' : '#ece8f0'}"/>${gold ? '<text x="8" y="8" text-anchor="middle" font-size="22">✈️</text>' : '<text x="7" y="8" text-anchor="middle" font-size="22" font-weight="700" fill="#5a4a58">?</text>'}</g>`), '-56 -56 112 112');
  };

  function open(entrance) {
    if (bar) return;
    addCss();
    const root = make('div', { id: 'ny' }), hers = page.who === 's';
    let eaten = new Set(PREVIEW ? [] : get('Eat', [])), live = true, busyPlate = false, plates = [], billSeen = !PREVIEW && get('Bill', false);
    root.innerHTML = `<div class="lan" style="left:5%"><b>M</b></div><div class="lan" style="right:17%;animation-delay:-2s"><b>S</b></div><div class="neon">2027<small>table for one wife</small></div>
<div class="chef"><svg viewBox="-50 -72 100 120"><g class="bob">${bunny(false)}<path d="M-26 26c-14 6-18 14-18 26h88c0-12-4-20-18-26-14 8-38 8-52 0Z" fill="#fff"/><path d="M-8 30 0 44 8 30" fill="none" stroke="#e3173e" stroke-width="3"/></g></svg></div>
<div class="counter"></div><div class="belt b1"></div><div class="belt b2"></div><div class="quip off"></div><div class="foot"></div><button class="x" aria-label="close">✕</button>`;
    document.body.append(root);
    const $ = q => root.querySelector(q), timers = [], later = (ms, fn) => { const t = setTimeout(() => live && fn(), ms); timers.push(t); return t; };
    const quip = bag(QUIPS); let quipT = 0;
    const talk = text => { const q = $('.quip'); clearTimeout(quipT); q.classList.add('off'); later(280, () => { q.textContent = text; q.classList.remove('off'); }); quipT = later(5200, () => talk(quip())); };

    // Plates ride along the top belt to the right and come back along the lower one.
    const GAP = 128; let W, H, loop, offset = 0, last = 0;
    const size = () => { W = innerWidth; H = innerHeight; loop = Math.max(plates.length * GAP, 2 * (W + 130)); };
    const addPlate = (i, front) => {
      const b = make('button', { type: 'button', className: 'pl' + (i === 12 ? ' gold' : ''), innerHTML: plateSvg(i, eaten.has(i) ? 'eaten' : '') });
      b.dataset.i = i; b.setAttribute('aria-label', 'plate'); b.onclick = () => serve(i);
      root.insertBefore(b, $('.quip')); front ? plates.unshift({ i, b }) : plates.push({ i, b }); size();
    };
    shuffled([...Array(12).keys()]).forEach(i => addPlate(i));
    if (stage() === 'riyadh') addPlate(12, true);
    size(); addEventListener('resize', size);
    const spread = () => loop / plates.length;
    requestAnimationFrame(function ride(now) {
      if (!live) return;
      requestAnimationFrame(ride);
      const dt = Math.min(50, last ? now - last : 16); last = now;
      if (!busyPlate) offset += dt * (calm ? .02 : .05);
      const run1 = loop / 2, y1 = H * .53, y2 = H * .75;
      plates.forEach((p, k) => { const s = (offset + k * spread() + W * .5 + 65) % loop, top = s < run1, d = top ? s : s - run1; p.b.style.transform = `translate(${top ? d - 65 : W + 65 - d}px,${top ? y1 : y2}px)`; });
    });

    const foot = () => {
      const f = $('.foot'), n = [...eaten].filter(i => i < 12).length;
      f.innerHTML = n === 12 ? '<button class="btn" type="button">Bill please 🧾</button>' : `<span>${n ? '' : 'Pick any plate 🥢'}</span>${n ? `<span class="pile">${'<i></i>'.repeat(n)}</span><span>${n === 11 ? 'last one 👀' : 'yum'}</span>` : ''}`;
      const b = f.querySelector('.btn'); if (b) b.onclick = bill;
    };
    foot();

    function serve(i) {
      if (busyPlate) return;
      busyPlate = true; scene++;
      const g = i === 12 ? GOLD : MONTHS[i], p = plates.find(q => q.i === i);
      const pick = picks[i] = picks[i] || { photo: bag(g.photos.filter(page.has)), line: bag(g.lines) }, photo = pick.photo();
      if (photo) { load(photo).catch(() => {}); if (photo.startsWith('v_')) page.src('t', photo).catch(() => {}); }
      const lid = p.b.querySelector('.lid'); if (lid) { lid.style.transform = 'translateY(-46px) rotate(14deg)'; lid.style.opacity = 0; }
      buzz(12);
      const st = make('div', { className: 'st' });
      st.innerHTML = `<div style="width:92px;height:74px;margin:0 auto 4px">${svg(i === 12 ? heartRoll : PIECE[i], '-46 -38 92 74')}</div><h3>${g.m}</h3><div class="hint">${g.hint}</div><div class="ga"></div><div class="say"></div>`;
      later(260, () => {
        root.insertBefore(st, $('.x')); void st.offsetWidth; st.classList.add('on');
        const say = t => { st.querySelector('.say').textContent = t; }; let won = false;
        g.play(st.querySelector('.ga'), own => {
          if (won || !live) return; won = true; buzz([20, 40, 20]);
          later(550, () => reveal(st, i, g, photo, typeof own === 'string' ? own : pick.line()));
        }, say);
      });
    }

    function reveal(st, i, g, photo, text) {
      scene++; st.classList.add('won');
      const card = make('div', { className: 'card' }), ph = make('div', { className: 'ph' }), nx = make('div', { className: 'nx', textContent: 'tap for the belt 🥢' });
      card.append(ph, make('p', { textContent: text })); st.append(card, nx);
      burst(st, [g.em, '❤️', '✨'], 16, 50, 45);
      if (photo) {
        const still = make('img', { alt: '' }); ph.append(still);
        if (photo.startsWith('v_')) {
          page.src('t', photo).then(u => { still.src = u; }).catch(() => {});
          load(photo).then(u => { const v = make('video', { src: u, muted: true, loop: true, playsInline: true, autoplay: true }); v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.onplaying = () => still.replaceWith(v); v.play().then(() => still.isConnected && still.replaceWith(v)).catch(() => {}); }).catch(() => {});
        } else load(photo).then(u => { still.src = u; }).catch(() => {});
      }
      const p = plates.find(q => q.i === i), first = !eaten.has(i);
      eaten.add(i); put('Eat', [...eaten]); p.b.innerHTML = plateSvg(i, 'eaten'); foot();
      later(700, () => {
        nx.classList.add('on');
        st.onclick = () => {
          st.onclick = null; st.classList.remove('on'); setTimeout(() => st.remove(), 260); busyPlate = false;
          const n = [...eaten].filter(k => k < 12).length;
          if (first && n === 12 && !billSeen) later(500, bill);
          else talk(first && n === 6 ? 'Half menu done. Bhook lagi thi? 😛' : quip());
        };
      });
    }

    function bill() {
      if ($('.bill') || busyPlate) return;
      billSeen = true; put('Bill', true); busyPlate = true;
      const b = make('div', { className: 'bill' }), row = (a, c) => `<div class="r"><span>${a}</span><span>${c}</span></div>`;
      b.innerHTML = `<div class="pap"><h4>Sushi 2027</h4><div class="c">Guest: Mrs. Mohammad<br>Chef: her husband, obsessed</div><hr>${row('12 months together', 'free')}${row('Nakhre handling', 'on the house')}${row('Unlimited attention', 'included')}${row('Crumble cookies', 'refill')}${row('Head massage', 'approved')}${row('Pitayi', 'chef ka risk')}${row('Husband, 1 pc', 'non-refundable')}<hr><div class="r t"><span>TOTAL</span><span>1 kiss</span></div><div class="c" style="margin-top:8px">No cash. No card. Sirf chef se direct 😏</div><button class="btn" type="button">Pay with a kiss 💋</button></div>`;
      root.insertBefore(b, $('.x')); void b.offsetWidth; b.classList.add('on');
      b.querySelector('.btn').onclick = e => {
        e.stopPropagation(); e.target.remove(); const pap = b.querySelector('.pap'); pap.style.animation = 'none';
        pap.append(make('div', { className: 'paid', textContent: '💋' })); pap.insertAdjacentHTML('beforeend', '<div class="c" style="margin-top:14px;font-weight:700;color:#a00f35">PAID. Happy New Year, meri jaan.<br>Table hamesha aap ka 🤍</div>');
        burst(b, ['💋', '❤️', '🎆', '✨'], 26, 50, 45); buzz([30, 50, 80]);
        later(900, () => { b.onclick = () => { b.classList.remove('on'); setTimeout(() => b.remove(), 300); busyPlate = false; talk(plates.length > 12 && !eaten.has(12) ? 'Gold plate abhi baaki hai 👀' : 'Phir se kha lein. Har plate main kuch aur bhi hai'); }; });
      };
    }

    const close = () => { live = false; scene++; timers.forEach(clearTimeout); removeEventListener('resize', size); bar = null; root.classList.remove('on'); setTimeout(() => root.remove(), 460); };
    $('.x').onclick = close;
    bar = { close, gold() { if (plates.some(p => p.i === 12)) return; addPlate(12, true); if (!root.querySelector('.door')) talk('Chef bhi 2027 main aa gaya. Gold plate dekhein 👀'); } };

    const hello = () => talk(stage() === 'riyadh' && !eaten.has(12) ? 'Riyadh se ek gold plate aayi hai 👀' : eaten.size ? 'Welcome back, meri jaan' : 'Irasshaimase! Matlab: aa gayi meri jaan');
    if (entrance) {
      const d = make('div', { className: 'door' });
      d.innerHTML = `<div class="glow"></div>${['S', 'U', 'S', 'H', 'I'].map((c, k) => `<div class="nor" style="left:${k * 20}%;width:20%;animation-delay:${-k * .4}s">${c}</div>`).join('')}<h2>Happy<span>2027</span></h2><div class="tx"><b>${hers ? 'Happy New Year, meri jaan' : 'Happy New Year, chef'}</b><p>${hers ? 'Ek raat, ek guest, ek pagal chef.<br>12 plates, 12 mahine, sab aap ke' : 'Yeh Sushi ka table hai. Yahi dekhegi wo'}</p><button class="btn" type="button">Come in 🍣</button></div>`;
      root.insertBefore(d, $('.x'));
      d.onclick = () => { d.onclick = null; d.classList.add('go'); buzz(20); setTimeout(() => d.remove(), 1200); later(700, hello); };
    } else later(500, hello);
    void root.offsetWidth; root.classList.add('on');
  }

  // The page itself while the bar is open: warm edges, a greeting and a button.
  function wear(now) {
    if (worn === now) return;
    worn = now; document.body.classList.toggle('ny27', !!now);
    if (!now) { document.getElementById('nyChip')?.remove(); return; }
    addCss();
    if (!document.getElementById('nyChip')) page.before.before(make('button', { id: 'nyChip', type: 'button', textContent: 'Sushi bar is open 🍣', onclick: () => open(PREVIEW || !get('Open', false)) }));
    if (page.greet) page.greet.textContent = 'Naya saal mubarak, meri jaan 🎆';
  }

  // Never cut into a game, an open note, or our glass. It waits until they are closed.
  const busy = () => document.hidden || document.querySelector('#gate,#insync,#glass,.gm.on,.modal.on,#lb.on,#book.on,#mz.on');
  function tick() {
    const now = stage(); wear(now);
    if (!now) return;
    if (now === 'riyadh' && bar) { bar.gold(); put('Gold', true); return; }
    if (bar || busy()) return;
    if (!get('Open', false)) { open(true); put('Open', true); if (now === 'riyadh') put('Gold', true); }
    else if (now === 'riyadh' && !get('Gold', false)) { open(false); put('Gold', true); }
  }

  function init(p) {
    page = p;
    if (p.off) return;
    if (PREVIEW) { setTimeout(() => { wear(stage()); open(true); }, 900); return; }
    setTimeout(() => { tick(); setInterval(tick, 1000); }, 900);
  }
  return { init };
})();
