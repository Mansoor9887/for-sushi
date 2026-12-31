// The Us page's daily mood. Used by us/index.html only. The daily task adds one mood here each day.
// Days change at midnight in Karachi.
// A mood with on:'YYYY-MM-DD' is worn on that day. Any other day takes the next one from the moods without a date, in order.
// Add new moods at the end, with a date, and keep the old ones. Preview one with ?mood=<its number, from 0>.
// g = glow and lines, a = button, h = heart, p = panel, t = tint at the top, f = lettering, edge = neon/double/soft/dash/foil, fx = [what drifts, how many, seconds, emojis], em = what flies up on a tap, say = greeting.
window.Moods=(()=>{
 const MOODS=[
 {n:'cherry kisses 🍒',g:'255,64,85',c:'#ff5a6b',r:'#ff8a95',a:['#ff4055','#b80d28'],h:['#ffd0cf','#ff3347','#8a0618'],p:'32,7,10',t:'rgba(150,8,28,.42)',f:'Palatino,"Palatino Linotype",Georgia,serif',edge:'',fx:['rise',7,9,['🍒','💋']],em:['🍒','💋','❤️','😘'],say:'Aaj ka mood: cherry aap, chor main 🍒'},
 {n:'velvet night ❤️‍🔥',g:'227,30,66',c:'#ff5570',r:'#f2a58f',a:['#e3173e','#7d0a35'],h:['#ffc4b5','#e3173e','#5f0424'],p:'38,6,14',t:'rgba(143,11,38,.45)',f:'Baskerville,Georgia,serif',edge:'double',fx:['drape',2,9],em:['❤️‍🔥','🍷','🖤','💋'],say:'Parda uthao, aaj ka show sirf aap ka 🍷'},
 {n:'neon nights ⚡',g:'255,46,160',c:'#ff4aa8',r:'#ff8ccb',a:['#ff2e93','#8f1296'],h:['#ffd0f0','#ff2e9f','#750a7a'],p:'26,6,30',t:'rgba(150,15,120,.42)',f:'"Avenir Next","Segoe UI",sans-serif',edge:'neon',fx:['bokeh',9,8],em:['⚡','💗','😈','🖤'],say:'Sheher ki saari battiyan aap se bijli leti hain ⚡'},
 {n:'rose garden 🌹',g:'255,72,112',c:'#ff6288',r:'#ffa3b5',a:['#f0305f','#8d0f33'],h:['#ffd9df','#f2386a','#7d0b2c'],p:'30,8,15',t:'rgba(120,14,44,.4)',f:'Cochin,Georgia,serif',edge:'soft',fx:['fall',9,11,['🌹','🥀','🩷']],em:['🌹','🩷','🤍','💐'],say:'Aaj har pankhuri pe aap ka naam hai 🌹'},
 {n:'chai and cuddles ☕',g:'235,96,92',c:'#ff8279',r:'#f6b89c',a:['#e24a4f','#8a2230'],h:['#ffe0cf','#e9545a','#7b1a2a'],p:'36,14,14',t:'rgba(120,48,28,.42)',f:'Georgia,serif',edge:'soft',fx:['steam',6,8],em:['☕','🫂','🤍','🩷'],say:'Chai garam, dil naram, aur khayal aap ka ☕'},
 {n:'midnight wine 🌙',g:'224,70,150',c:'#ff62a8',r:'#dba6cc',a:['#d92678','#5e1160'],h:['#ffd2ea','#d92678','#460c4f'],p:'24,9,32',t:'rgba(66,16,92,.5)',f:'Baskerville,Georgia,serif',edge:'',fx:['star',20,4],em:['🌙','✨','🍷','🩷'],say:'Chaand upar hai, par meri wali zyada haseen 🌙'},
 {n:'filmi heroine 🎬',g:'255,54,78',c:'#ff5a6e',r:'#ffb59c',a:['#f02846','#93101f'],h:['#ffdccb','#f02846','#6d0612'],p:'30,8,8',t:'rgba(90,10,18,.3)',f:'Didot,"Bodoni 72",Georgia,serif',edge:'dash',fx:['beam',1,9],em:['🎬','⭐','💃🏻','❤️'],say:'Lights, camera, aur meri heroine ki entry 🎬'},
 {n:'candlelight 🕯️',g:'255,110,80',c:'#ff7a68',r:'#ffb48c',a:['#ff5140','#b01240'],h:['#ffe2bd','#ff5a48','#94102c'],p:'36,11,8',t:'rgba(140,50,16,.4)',f:'Cochin,Georgia,serif',edge:'',fx:['ember',14,7],em:['🔥','❤️','🥵','🤍'],say:'Mombatti kam jal rahi hai, main zyada 🕯️'},
 {n:'baarish aur aap 🌧️',g:'240,80,135',c:'#ff72a2',r:'#e8b3c8',a:['#e63573','#6e1546'],h:['#ffe0ec','#e63f7c','#5d0f3b'],p:'27,11,24',t:'rgba(70,24,54,.5)',f:'Palatino,"Palatino Linotype",Georgia,serif',edge:'soft',fx:['rain',26,2],em:['💦','🌧️','🩷','☕'],say:'Baarish ka plan simple hai: aap, main, ek chhatri 🌧️'},
 {n:'full obsessed 🩷',g:'255,61,129',c:'#ff3d81',r:'#ff7aa8',a:['#ff3d81','#d4145a'],h:['#ffc2d1','#ff3d81','#a00f45'],p:'27,9,17',t:'rgba(150,14,66,.4)',f:'Georgia,serif',edge:'',fx:['rise',9,8,['🩷','🤍','💋']],em:['🩷','❤️','💋','🤍','🔥'],say:'Obsession level aaj: doctor bhi haath jod gaye 🩷'},
 {n:'shaer mood ✒️',g:'214,48,92',c:'#f0567d',r:'#e3a0b0',a:['#c91f4f','#4d0a20'],h:['#f7c9d2','#c91f4f','#3a0616'],p:'18,8,11',t:'rgba(40,6,18,.55)',f:'"Hoefler Text",Baskerville,Georgia,serif',edge:'double',fx:['star',11,6],em:['🥀','🖤','✨','🤍'],say:'Aap samne, qalam haath main, ab ghazal khud likhegi 🥀'},
 {n:'long drive 🚗',g:'255,70,110',c:'#ff6a8c',r:'#ffa99a',a:['#f53b62','#7b1240'],h:['#ffd3cd','#f53b62','#650d33'],p:'28,9,16',t:'rgba(96,18,44,.42)',f:'"Avenir Next","Segoe UI",sans-serif',edge:'',fx:['bokeh',12,11],em:['🚗','🌃','🎧','❤️'],say:'Raasta lamba ho, gaana slow ho, aur haath aap ka 🎧'},
 {n:'shooting stars 💫',g:'255,80,170',c:'#ff6cb4',r:'#f0a9d6',a:['#f5368e','#6a1470'],h:['#ffe0f4','#f5368e','#560c62'],p:'25,8,29',t:'rgba(80,14,84,.48)',f:'Baskerville,Georgia,serif',edge:'',fx:['shoot',5,10],em:['💫','✨','🩷','🌙'],say:'Tara toota, maine wish hi nahi ki. Aap already meri ho 💫'},
 {on:'2027-01-01',n:'jashn aap ka 🎊',g:'255,112,98',c:'#ff9d8a',r:'#ffd0a8',a:['#e8274b','#6b0f2e'],h:['#ffe6c9','#e8274b','#5c0a26'],p:'36,9,15',t:'rgba(132,26,40,.46)',f:'Optima,Candara,"Gill Sans",sans-serif',edge:'foil',fx:['foil',16,10],em:['🎊','🩷','✨','😘'],say:'Calendar badal gaya, meri nazar aap se nahi hati 🎊'}
];
  const CSS=`/* today's mood: colours, lettering and what drifts over the photo (MOODS in the script) */
#mfx{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;background:radial-gradient(ellipse 120% 42% at 50% 0,var(--tint),transparent 70%)}
#mfx i{position:absolute;font-style:normal;left:var(--x);animation:var(--t) linear var(--w) infinite both}
#mfx .rise{bottom:30%;font-size:var(--s);animation-name:mRise}@keyframes mRise{0%{transform:translate(0,40px) scale(.7);opacity:0}15%{opacity:.75}70%{opacity:.5}100%{transform:translate(var(--d),-62vh) rotate(18deg);opacity:0}}
#mfx .fall{top:-6%;font-size:var(--s);animation-name:mFall}@keyframes mFall{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:.8}75%{opacity:.55}100%{transform:translate(var(--d),66vh) rotate(260deg);opacity:0}}
#mfx .star{top:var(--y);width:var(--z);height:var(--z);border-radius:50%;background:#fff;box-shadow:0 0 9px 2px rgb(var(--g));animation-name:mStar;animation-timing-function:ease-in-out}@keyframes mStar{0%,100%{opacity:.08;transform:scale(.6)}50%{opacity:.95;transform:scale(1.15)}}
#mfx .ember{bottom:30%;width:var(--z);height:var(--z);border-radius:50%;background:#ffc58a;box-shadow:0 0 10px 3px rgba(var(--g),.8);animation-name:mRise}
#mfx .bokeh{top:var(--y);width:calc(var(--z)*13);height:calc(var(--z)*13);border-radius:50%;background:rgba(var(--g),.24);border:1px solid rgba(var(--g),.4);filter:blur(1.5px);animation-name:mBok;animation-timing-function:ease-in-out}@keyframes mBok{0%,100%{transform:translate(0,0);opacity:.2}50%{transform:translate(var(--d),-24px);opacity:.75}}
#mfx .rain{top:-12%;width:1.5px;height:54px;background:linear-gradient(transparent,rgba(255,214,228,.6));animation-name:mRain}@keyframes mRain{0%{transform:translateY(0);opacity:0}10%{opacity:1}100%{transform:translateY(74vh);opacity:.1}}
#mfx .steam{bottom:36%;width:46px;height:120px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,226,.3),transparent);filter:blur(7px);animation-name:mRise}
#mfx .beam{top:-12%;left:50%;width:46vw;height:84vh;margin-left:-23vw;transform-origin:50% 0;background:linear-gradient(rgba(255,226,214,.34),transparent 86%);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);filter:blur(6px);animation-name:mBeam;animation-timing-function:ease-in-out}@keyframes mBeam{0%,100%{transform:rotate(-17deg)}50%{transform:rotate(17deg)}}
#mfx .shoot{top:var(--y);left:100%;width:92px;height:2px;border-radius:2px;background:linear-gradient(90deg,#fff,rgba(var(--g),.8),transparent);animation-name:mShoot}@keyframes mShoot{0%{transform:rotate(-24deg) translateX(0);opacity:0}2%{opacity:1}14%{transform:rotate(-24deg) translateX(-130vw);opacity:0}100%{transform:rotate(-24deg) translateX(-130vw);opacity:0}}
#mfx .drape{top:0;bottom:0;left:auto;width:12vw;background:repeating-linear-gradient(90deg,rgba(var(--g),.42) 0,rgba(30,2,10,.72) 13px,rgba(var(--g),.42) 26px);-webkit-mask:linear-gradient(#000 52%,transparent 76%);mask:linear-gradient(#000 52%,transparent 76%);animation-name:mDrape;animation-timing-function:ease-in-out}#mfx .drape.l{left:0;transform-origin:0 0}#mfx .drape.r{right:0;transform-origin:100% 0}@keyframes mDrape{0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.13)}}
#mfx .foil{top:-6%;width:5px;height:11px;border-radius:1px;background:linear-gradient(160deg,#ffe9cf,#e9a07c 55%,#b8574f);animation-name:mFoil}#mfx .foil:nth-child(3n){background:linear-gradient(160deg,#ff9db0,#d11f48)}#mfx .foil:nth-child(4n){width:7px;height:7px;border-radius:50%}@keyframes mFoil{0%{transform:translate(0,0) rotate3d(1,.4,.2,0deg);opacity:0}8%{opacity:.9}78%{opacity:.6}100%{transform:translate(var(--d),66vh) rotate3d(1,.4,.2,1080deg);opacity:0}}
body[data-edge="neon"] .panel{animation:mNeon 5s linear infinite}@keyframes mNeon{0%,41%,44%,100%{box-shadow:0 0 34px 0 rgba(var(--g),.85),inset 0 0 16px rgba(var(--g),.3)}42%,43%{box-shadow:0 0 6px 0 rgba(var(--g),.3)}}
body[data-edge="double"] .panel{outline:1px solid rgba(var(--g),.4);outline-offset:-7px}
body[data-edge="soft"] .panel{border-radius:34px;border-color:transparent}
body[data-edge="dash"] .panel{border-style:dashed}
body[data-edge="foil"] .panel{border-color:#e9a07c;border-radius:14px 30px 14px 30px;box-shadow:0 0 34px -8px rgba(var(--g),.6),inset 0 1px 0 rgba(255,233,207,.55)}
@media (prefers-reduced-motion:reduce){#mfx i{display:none}}`;
  const el=document.createElement('style');el.textContent=CSS;document.head.appendChild(el);
  const api={now:null};
  api.wear=()=>{const day=new Date(Date.now()+5*36e5).toISOString().slice(0,10),q=new URLSearchParams(location.search).get('mood'),free=MOODS.filter(m=>!m.on),k=Math.round((Date.parse(day)-Date.UTC(2026,11,30))/864e5);
  const m=(q!==null&&MOODS[+q])||MOODS.find(m=>m.on===day)||free[((k%free.length)+free.length)%free.length];if(m===api.now)return;api.now=m;
  const st=document.documentElement.style,set=(a,b)=>st.setProperty('--'+a,b);set('g',m.g);set('pink',m.c);set('rose',m.r);set('a1',m.a[0]);set('a2',m.a[1]);m.h.forEach((x,i)=>set('h'+i,x));set('p',m.p);set('tint',m.t);set('line',m.f);
  document.body.dataset.edge=m.edge;document.getElementById('mood').textContent="today's mood: "+m.n;
  const [kind,n,sec,em]=m.fx,fx=document.getElementById('mfx');fx.textContent='';for(let i=0;i<n;i++){const e=document.createElement('i');e.className=kind+(kind==='drape'?(i?' r':' l'):'');if(em)e.textContent=em[i%em.length];
    const v={x:(i+.2+Math.random()*.6)/n*96+'%',y:4+Math.random()*48+'%',s:14+Math.random()*10+'px',z:2+Math.random()*3+'px',d:Math.random()*70-35+'px',t:sec*(.8+Math.random()*.5)+'s',w:-Math.random()*sec*1.3+'s'};
    if(kind==='rise'||kind==='fall')v.w=-(i+Math.random())*sec*1.1/n+'s';for(const a in v)e.style.setProperty('--'+a,v[a]);fx.appendChild(e)}};
  return api;
})();
