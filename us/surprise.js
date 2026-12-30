// Spontaneous surprises on the Us page. One pops up by itself at a random moment, a different one each day.
// The first open of the day (Karachi time) always gets that day's surprise; later opens sometimes get another.
// The daily task adds one here each day: give it on:'YYYY-MM-DD' to be that day's surprise. Keep the old ones, they stay in the shuffle.
// Preview one with ?sur=<its number, from 0>.
window.Surprise=(()=>{
  const CSS=`
#sur{position:fixed;inset:0;z-index:44;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(8,2,5,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:surIn .35s ease;text-align:center;color:var(--ink);overflow:hidden}
@keyframes surIn{from{opacity:0}}#sur .c{width:100%;max-width:330px;position:relative}
#sur .ln{font:italic 700 23px/1.32 var(--serif);color:#fff;text-shadow:0 0 22px rgba(var(--g),.7)}
#sur .sm{font:600 13px var(--body);color:var(--soft);margin-top:12px}#sur .x{position:absolute;right:16px;top:calc(env(safe-area-inset-top) + 14px);border:0;background:rgba(0,0,0,.4);color:#fff;border-radius:50%;width:36px;height:36px;font-size:16px;z-index:3}
#sur .big{font-size:110px;line-height:1.1;border:0;background:none;padding:0;display:block;margin:0 auto 14px;animation:surW 1.5s ease-in-out infinite}@keyframes surW{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg) scale(1.05)}}
#sur .pap{background:#fff4ec;color:#7a132f;padding:18px 16px;border-radius:4px;font:italic 700 20px/1.35 var(--serif);transform:rotate(-2deg);box-shadow:0 12px 30px rgba(0,0,0,.6);animation:surP .5s cubic-bezier(.2,1.5,.5,1)}@keyframes surP{from{transform:scaleX(.05)}}
#sur .bt{border:0;border-radius:999px;padding:14px 22px;color:#fff;font:700 15px var(--body);background:linear-gradient(135deg,var(--a1),var(--a2))}
#sur .av{width:118px;height:118px;border-radius:50%;object-fit:cover;object-position:50% 25%;margin:0 auto 14px;display:block;border:3px solid var(--pink);animation:surR 1.3s ease-out infinite}@keyframes surR{0%{box-shadow:0 0 0 0 rgba(var(--g),.7)}100%{box-shadow:0 0 0 38px rgba(var(--g),0)}}
#sur .two{display:flex;justify-content:space-between;margin:42px 18px 0}#sur .two button{width:72px;height:72px;border-radius:50%;border:0;font-size:29px;color:#fff}
#sur .bub{max-width:84%;width:fit-content;margin:0 0 8px;padding:11px 14px;border-radius:18px 18px 18px 5px;background:rgb(var(--p));border:1px solid rgba(var(--g),.45);text-align:left;font:500 16px/1.35 var(--body);animation:surIn .3s}
#sur .reel{display:flex;justify-content:center;gap:10px;margin-bottom:18px}#sur .reel b{width:84px;height:98px;line-height:98px;border-radius:16px;font-size:50px;background:#fff4ec;box-shadow:inset 0 0 18px rgba(122,19,47,.45)}
#sur canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:20px;touch-action:none}#sur .scr{position:relative;border-radius:20px;overflow:hidden;aspect-ratio:3/4;background:#2a0b16}#sur .scr img{width:100%;height:100%;object-fit:cover;object-position:50% 25%;display:block}#sur .scr .ln{position:absolute;left:0;right:0;bottom:0;padding:44px 14px 18px;background:linear-gradient(transparent,rgba(8,2,5,.9));font-size:20px}
#sur .tk{border-radius:18px;padding:24px 18px;background:linear-gradient(135deg,var(--a1),var(--a2));-webkit-mask:radial-gradient(circle 13px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 13px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 13px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 13px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;animation:surP .5s}
#sur .ecg{width:100%;height:110px}#sur .ecg path{fill:none;stroke:var(--pink);stroke-width:3;stroke-dasharray:700;stroke-dashoffset:700;filter:drop-shadow(0 0 6px rgb(var(--g)));animation:surE 2.4s linear forwards}@keyframes surE{to{stroke-dashoffset:0}}
#sur .drop{position:absolute;top:-34vh;width:31vw;max-width:150px;aspect-ratio:3/4;object-fit:cover;border:5px solid #fff4ec;border-bottom-width:18px;border-radius:4px;animation:surD var(--t) linear var(--w) both}@keyframes surD{to{transform:translateY(145vh) rotate(var(--r))}}
#surN{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top) + 62px);z-index:44;background:linear-gradient(90deg,#b80d28,#7d0a35);color:#fff;display:flex;align-items:center;overflow:hidden;box-shadow:0 8px 26px rgba(0,0,0,.6);animation:surIn .4s}#surN b{flex:none;background:#fff;color:#b80d28;font:800 13px var(--body);padding:13px 10px;z-index:1}#surN span{white-space:nowrap;font:600 16px var(--body);padding-left:100%;animation:surT 15s linear forwards}@keyframes surT{to{transform:translateX(-100%)}}`;
  const H=['g_msmile','h_goldmirror','x_hblackmirror','h_black','x_hdinner'],HER=['c_mintselfie','c_end','z_couplesofa','r_stage','n_sher3','c_nikahlaugh'];
  let cx={names:[],src:()=>Promise.reject(),buzz(){},hearts(){}},timers=[];
  const wait=(f,ms)=>{timers.push(setTimeout(f,ms))};
  const close=()=>{timers.forEach(clearTimeout);timers=[];document.querySelectorAll('#sur,#surN').forEach(e=>e.remove())};
  const open=html=>{close();const s=document.createElement('div');s.id='sur';s.innerHTML='<button class="x" aria-label="close">✕</button><div class="c">'+html+'</div>';s.querySelector('.x').onclick=close;document.body.appendChild(s);cx.buzz([15,30,15]);return s.querySelector('.c')};
  const pic=(im,pool)=>{const l=pool.filter(n=>cx.names.includes(n)),n=(l.length?l:cx.names)[Math.floor(Math.random()*(l.length||cx.names.length))];if(n)cx.src(n).then(u=>im.src=u).catch(()=>{})};
  const text=(el,t)=>{el.textContent=t;return el};
  const done=(c,t)=>{c.innerHTML='<div class="ln"></div><div class="sm"></div>';text(c.querySelector('.ln'),t);text(c.querySelector('.sm'),'bas itna hi kehna tha 🤍');cx.hearts(8)};

  // Each surprise: n = name, l = its lines (one per visit, no repeats until all are used), run(line) = what happens.
  const LIST=[
    {n:'who loves more',l:['System ne check kiya: Mohammad, 100 se zero 😛','Recount bhi kar liya. Phir se main jeeta 🏆','Sushi wala button chhutti pe hai. Pyaar main main hi aage 😘'],run(line){
      const c=open('<div class="ln">Kaun zyada pyaar karta hai?</div><div style="height:190px;position:relative;margin-top:26px"><button class="bt a" style="position:absolute;left:4%;top:40px">Mohammad</button><button class="bt b" style="position:absolute;left:62%;top:40px;transition:all .22s;background:#3a1722">Sushi</button></div>');
      const b=c.querySelector('.b'),run=e=>{e.preventDefault();b.style.left=Math.random()*62+'%';b.style.top=(Math.random()<.5?Math.random()*20-20:100+Math.random()*50)+'px';cx.buzz(15)};b.addEventListener('pointerdown',run);b.onclick=run;c.querySelector('.a').onclick=()=>done(c,line)}},
    {n:'incoming call',l:['Kuch kaam nahi tha. Bas aap ki yaad ne dial kar diya 🩷','Hello, customer care? Meri biwi itni pyaari kyun hai, complaint likh lein 😛','Main sirf yeh batane aaya: aaj bhi aap meri favourite ho 🤍'],run(line){
      const c=open('<img class="av" alt=""><div class="ln">Obsessed Husband 🩷</div><div class="sm">is calling, phir se…</div><div class="two"><button class="n" style="background:#a3122e">✕</button><button class="y" style="background:#1d9b57">📞</button></div>');pic(c.querySelector('img'),H);cx.buzz([200,100,200,100,200]);
      c.querySelector('.y').onclick=()=>done(c,line);c.querySelector('.n').onclick=()=>done(c,'Call kaat di? Koi baat nahi, dil ki line hamesha on hai 😛')}},
    {n:'fortune cookie',l:['Aap ki kismat main likha hai: ek clingy shauhar, lifetime warranty ke saath','Aaj koi aap ko bohat yaad karega. Hint: uska naam M se shuru hota hai','Lucky number: 23. Lucky colour: red. Lucky aadmi: main'],run(line){
      const c=open('<button class="big">🥠</button><div class="sm">psst… cookie main kuch hai</div>');c.querySelector('.big').onclick=()=>{cx.buzz([30,20,50]);c.innerHTML='<div class="pap"></div><div class="sm">fortune cookies kabhi jhoot nahi bolti 😌</div>';text(c.querySelector('.pap'),line+' 💋');cx.hearts(6)}}},
    {n:'dil ka checkup',l:['Diagnosis: severe Suhaira-itis. Ilaaj: koi nahi, aur chahiye bhi nahi 🩺','ECG normal thi, phir kisi ne aap ka naam le liya 💓','Report: dil 100% occupied. Tenant: Sushi. Lease: forever 🩺'],run(line){
      const c=open('<div class="ln">Doctor sahiba, mera report aa gaya</div><svg class="ecg" viewBox="0 0 330 110"><path d="M0 60H60l8-10 8 10h20l8 10 12-62 12 88 9-36h34l8-10 8 10h20l8 10 12-62 12 88 9-36h82"/></svg><div class="sm">scanning…</div>');wait(()=>done(c,line),2700)}},
    {n:'breaking news',l:['Riyadh main ek shauhar apni biwi ki photo dekh kar phir muskura diya. Aankhon dekha haal: woh abhi bhi muskura raha hai 😍','Mausam: aaj Karachi main husn ki lehar, wajah Suhaira. Shauhar ne bahar nikalne se inkaar kar diya, screen ke aage baitha hai 🌡️','Sports desk: Mohammad ne aaj phir dil haar diya, aur jashan bhi manaya 🏆'],run(line){
      close();const n=document.createElement('div');n.id='surN';n.innerHTML='<b>BREAKING</b><span></span>';text(n.querySelector('span'),line);n.onclick=close;document.body.appendChild(n);cx.buzz([40,40,40]);wait(close,15500)}},
    {n:'photo rain',l:['Baarish ka forecast tha, par hum baras gaye 🌧️🤍','Memory full hai, dil phir bhi kehta hai aur 📸','Itni tasveerein, aur har ek main dil wahin ka wahin 🩷'],run(line){
      const c=open('');const s=c.parentNode;for(let i=0;i<11;i++){const im=new Image();im.className='drop';im.style.cssText=`left:${(i*37)%72}%;--t:${3.2+Math.random()*1.6}s;--w:${i*.32}s;--r:${Math.random()*60-30}deg`;pic(im,cx.names);s.insertBefore(im,c)}wait(()=>done(c,line),6200)}},
    {n:'jackpot',l:['Jackpot! Inaam: ek shauhar, thora pagal, poora aap ka 🎰','Teen dil ek line main. Machine bhi samajh gayi 🎰','Har baar jeet aap ki, kyunki game maine set ki hai 😛'],run(line){
      const c=open('<div class="reel"><b>❔</b><b>❔</b><b>❔</b></div><button class="bt">Kismat ghumao 🎰</button>'),R=[...c.querySelectorAll('.reel b')],E=['🍒','🌹','☕','💋','🍪','🔥'];
      c.querySelector('.bt').onclick=e=>{e.target.disabled=true;R.forEach((r,i)=>{let k=0;const go=()=>{if(k++<10+i*7){r.textContent=E[Math.floor(Math.random()*E.length)];wait(go,80)}else{r.textContent='🩷';cx.buzz(30);if(i===2)wait(()=>{e.target.remove();const d=text(document.createElement('div'),line);d.className='ln';c.appendChild(d);cx.hearts(10)},450)}};go()})}}},
    {n:'scratch card',l:['Scratch kiya aur jeet gayin: lifetime supply of main 🩷','Inaam yahi hai: hum 🤍','Card ke neeche bhi hum, dil ke andar bhi hum 😘'],run(line){
      const c=open('<div class="scr"><img alt=""><div class="ln"></div><canvas></canvas></div>');text(c.querySelector('.ln'),line);pic(c.querySelector('img'),HER);const v=c.querySelector('canvas'),b=v.getBoundingClientRect(),g=v.getContext('2d');v.width=b.width;v.height=b.height;
      const q=g.createLinearGradient(0,0,b.width,b.height);q.addColorStop(0,'#ff3d81');q.addColorStop(1,'#7d0a35');g.fillStyle=q;g.fillRect(0,0,b.width,b.height);g.fillStyle='#fff';g.font='700 20px sans-serif';g.textAlign='center';g.fillText('ungli se kharcho 😏',b.width/2,b.height/2);g.globalCompositeOperation='destination-out';let n=0,on=false;
      const rub=e=>{if(!on)return;const r=v.getBoundingClientRect();g.beginPath();g.arc(e.clientX-r.left,e.clientY-r.top,32,0,7);g.fill();if(++n===45){v.style.transition='opacity .6s';v.style.opacity=0;v.style.pointerEvents='none';cx.hearts(8);cx.buzz([20,30,20])}};
      v.onpointerdown=e=>{on=true;rub(e)};v.onpointermove=rub;v.onpointerup=v.onpointercancel=()=>on=false}},
    {n:'husband voucher',l:['1 x head massage. Valid: hamesha. Terms: neend aa jaye toh meri zimmedari 😌','1 x lambi si jhappi. Expiry date: kabhi nahi 🫂','1 x har larai main aap ki jeet. Transferable: bilkul nahi 😛'],run(line){
      const c=open('<div class="tk"><div style="font:800 12px var(--body);letter-spacing:.28em;margin-bottom:12px">HUSBAND VOUCHER</div><div class="ln"></div></div><div class="sm">mere dil main save hai 🤍</div>');text(c.querySelector('.ln'),line);cx.hearts(6)}},
    {n:'typing',l:['Kuch nahi|Bas|Aap pyaari ho|Bohat|Theek hai main phone rakhta hoon|Nahi rakh sakta 🫠','Suno|Nahi rehne do|Achha suno|I love you|Ab kaam pe focus karunga|Jhoot bola 😛','Ek sawaal|Itni cute kyun ho?|Jawab nahi chahiye|Bas shikayat thi 😘'],run(line){
      const c=open('<div class="sm" style="text-align:left;margin:0 0 12px">Mohammad 🩷 <i>typing…</i></div>'),m=line.split('|');m.forEach((t,i)=>wait(()=>{const b=text(document.createElement('div'),t);b.className='bub';c.appendChild(b);cx.buzz(12);if(i===m.length-1){c.querySelector('i').textContent='online, aap ke liye hamesha';cx.hearts(6)}},900+i*1350))}},
  ];

  const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const show=i=>{const s=LIST[i],used=get('surL',{}),k=((used[s.n]??-1)+1)%s.l.length;used[s.n]=k;put('surL',used);put('surLast',s.n);s.run(s.l[k])};
  // Only over the bare cover: never on top of the New Year night, the in-sync moment, the songs or the scrapbook.
  const free=()=>{if(document.hidden||document.querySelector('#bg.win'))return false;return [[.5,.35],[.5,.8]].every(([x,y])=>{const e=document.elementFromPoint(innerWidth*x,innerHeight*y);return e&&e.closest('#app,#bg')})};
  function init(c){
    cx=c;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    const q=new URLSearchParams(location.search).get('sur');if(q!==null&&LIST[+q]){setTimeout(()=>show(+q),2500);return}
    const day=new Date(Date.now()+5*36e5).toISOString().slice(0,10),first=get('surDay','')!==day;
    if(!first&&Math.random()>.4)return;
    let i=LIST.findIndex(s=>s.on===day);
    if(!first||i<0){const pool=LIST.map((s,j)=>j).filter(j=>(!LIST[j].on||LIST[j].on<=day)&&LIST[j].n!==get('surLast',''));
      const k=Math.round((Date.parse(day)-Date.UTC(2026,11,30))/864e5),old=LIST.map((s,j)=>j).filter(j=>!LIST[j].on);i=first?old[((k%old.length)+old.length)%old.length]:pool[Math.floor(Math.random()*pool.length)]}
    let tries=0;const go=()=>{if(free()){if(first)put('surDay',day);show(i)}else if(++tries<20)setTimeout(go,6000)};
    setTimeout(go,first?9000+Math.random()*16000:15000+Math.random()*45000);
  }
  return {init};
})();
