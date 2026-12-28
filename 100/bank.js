// Husband Bank: opens once, right after Sushi closes the 30 December love note.
// It never asks for, stores or sends any bank detail. The last button only opens WhatsApp with a blank form for her to fill in there.
window.HusbandBank=(function(){
const K='husbandBank',$=(s,r)=>(r||document).querySelector(s);
const get=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const CSS=`
#hbk{position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;color:#ffe9ef;font-family:var(--body,"Jost",system-ui,sans-serif);font-weight:400;background:radial-gradient(ellipse 120% 50% at 50% -5%,#7a0f35,transparent 65%),radial-gradient(ellipse 110% 45% at 50% 108%,#5c0a26,transparent 62%),#0d0408;overflow:hidden}
#hbk.on{display:flex;animation:hbkin .45s ease}
@keyframes hbkin{from{opacity:0;transform:translateY(40px)}}
#hbk .top{display:flex;align-items:center;justify-content:space-between;padding:calc(14px + env(safe-area-inset-top)) 18px 6px}
#hbk .brand{font-weight:500;letter-spacing:.2em;font-size:12px;color:#ff9dbb}
#hbk .x{border:0;background:rgba(255,255,255,.1);color:#fff;width:40px;height:40px;border-radius:50%;font-size:16px}
#hbk .bar{display:flex;gap:6px;padding:4px 18px 0}#hbk .bar i{flex:1;height:4px;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}
#hbk .bar i.f{background:linear-gradient(90deg,#ff3d81,#ff7aa8)}
#hbk .hst{flex:1;overflow-y:auto;display:flex;flex-direction:column;align-items:center;padding:16px 22px calc(22px + env(safe-area-inset-bottom));text-align:center}
#hbk .hst>*{flex:none}#hbk .hst:before,#hbk .hst:after{content:"";flex:1 0 0}
#hbk h2{font-family:var(--serif,"Fraunces",Georgia,serif);font-weight:400;font-style:italic;font-size:35px;line-height:1.1;margin:0 0 10px;color:#ff6b9d}
#hbk p{margin:0 0 16px;font-size:17px;line-height:1.5;color:#ffd9e4;max-width:340px}
#hbk .go{border:0;border-radius:999px;padding:16px 28px;font:500 17px/1.2 var(--body,"Jost",sans-serif);color:#fff;background:linear-gradient(135deg,#ff3d81,#c4104f);box-shadow:0 10px 30px -8px rgba(255,61,129,.8);margin-top:8px;min-height:52px;text-decoration:none;display:inline-block}
#hbk .go.wa{background:linear-gradient(135deg,#25d366,#128c4b);box-shadow:0 10px 30px -8px rgba(37,211,102,.7)}
#hbk .hide{visibility:hidden}
#hbk .big{font-size:84px;line-height:1;margin-bottom:16px;animation:hbkb 2.4s ease-in-out infinite}@keyframes hbkb{50%{transform:translateY(-8px)}}
#hbk .form{width:100%;max-width:350px;background:#fff6f4;color:#3a1420;border-radius:16px;padding:18px;text-align:left;box-shadow:0 24px 50px -20px #000;position:relative;margin-bottom:14px}
#hbk .form h4{margin:0 0 8px;font-size:12px;font-weight:500;letter-spacing:.16em;color:#a81245}
#hbk .r{border-top:1px dashed #e5b9c5;padding:9px 0;opacity:0;transform:translateY(8px);transition:.4s}#hbk .r.on{opacity:1;transform:none}
#hbk .r small{display:block;font-size:12.5px;color:#8d5566}#hbk .r b{font-weight:500;font-size:17px}
#hbk .stamp{position:absolute;right:8px;top:4px;border:3px solid #d0104c;color:#d0104c;border-radius:10px;padding:5px 9px;font-weight:600;font-size:16px;letter-spacing:.06em;background:rgba(255,246,244,.92);transform:rotate(9deg) scale(3);opacity:0;transition:.3s cubic-bezier(.2,1.6,.5,1)}#hbk .stamp.on{opacity:1;transform:rotate(9deg)}
#hbk .scan{width:228px;height:284px;border-radius:26px;position:relative;overflow:hidden;background:#2a0b16 center/cover;border:2px solid #ff3d81;box-shadow:0 0 34px rgba(255,61,129,.45);margin-bottom:12px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#hbk .scan u{position:absolute;left:0;right:0;height:46px;top:-50px;background:linear-gradient(transparent,rgba(255,61,129,.6));border-bottom:2px solid #ff8db3}
#hbk .scan.go2 u{animation:hbks 1s linear infinite}@keyframes hbks{to{top:100%}}
#hbk .scan.bust{animation:hbkq .09s linear 9}@keyframes hbkq{25%{transform:translate(5px,-3px) rotate(1.2deg)}75%{transform:translate(-5px,3px) rotate(-1.2deg)}}
#hbk .pc{font-size:50px;font-weight:500;line-height:1.1;color:#ff6b9d;font-variant-numeric:tabular-nums}
#hbk .say{min-height:52px;margin:2px 0 8px}
#hbk .terms{list-style:none;margin:0 0 14px;padding:0;width:100%;max-width:340px;text-align:left}#hbk .terms li{background:rgba(255,255,255,.07);border-radius:14px;padding:12px 14px;margin-bottom:8px;font-size:16.5px;line-height:1.4}
#hbk .yn{position:relative;width:100%;max-width:340px;height:150px}#hbk .yn .go{position:absolute;left:0;top:0;width:160px;margin:0;transition:width .25s}
#hbk .no{position:absolute;left:190px;top:0;border:1px solid rgba(255,255,255,.35);background:#1b0a11;color:#ffd9e4;border-radius:999px;padding:0 20px;height:52px;font:400 16px var(--body,sans-serif);transition:.22s ease-out;white-space:nowrap}
#hbk .pad{width:100%;max-width:340px;height:210px;background:#fff6f4;border-radius:18px;position:relative;overflow:hidden;color:#8d5566;margin-bottom:12px;touch-action:manipulation;border:0;font:400 15px var(--body,sans-serif)}
#hbk .pad:after{content:"";position:absolute;left:24px;right:24px;bottom:48px;border-bottom:2px solid #d9a3b3}#hbk .pad span{position:absolute;left:0;right:0;bottom:18px}
#hbk .pad em{position:absolute;font-style:normal;font-size:86px;line-height:1;transform:translate(-50%,-50%) rotate(var(--a));animation:hbkk .35s cubic-bezier(.2,1.7,.5,1);z-index:2;pointer-events:none}@keyframes hbkk{from{opacity:0;transform:translate(-50%,-50%) rotate(var(--a)) scale(2.4)}}
#hbk .cw{width:100%;max-width:345px;aspect-ratio:1.586;perspective:1100px;margin-bottom:8px}
#hbk .cd{width:100%;height:100%;position:relative;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform .8s cubic-bezier(.3,1.3,.5,1);animation:hbkc 1s cubic-bezier(.2,1.2,.4,1)}@keyframes hbkc{from{transform:rotateY(-540deg) scale(.3)}}
#hbk .cd.fl{transform:rotateY(180deg)}
#hbk .fc{position:absolute;inset:0;border-radius:18px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(120deg,#3c0519,#9c0f3f 55%,#ff3d81);box-shadow:0 26px 50px -18px rgba(255,61,129,.6);text-align:left;color:#fff}
#hbk .bk{transform:rotateY(180deg);padding:52px 18px 12px;font-size:15px;line-height:1.5}#hbk .bk:before{content:"";position:absolute;left:0;right:0;top:16px;height:28px;background:#14040a}
#hbk .ph{position:absolute;right:0;top:0;bottom:0;width:52%;background:center/cover;-webkit-mask:linear-gradient(90deg,transparent,#000 55%);mask:linear-gradient(90deg,transparent,#000 55%)}
#hbk .sh{position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%);background-size:260% 100%;animation:hbkh 3.2s linear infinite}@keyframes hbkh{from{background-position:160% 0}to{background-position:-100% 0}}
#hbk .ct{position:absolute;left:18px;top:15px;font-weight:500;font-size:13px;letter-spacing:.13em;line-height:1.4}#hbk .ct small{display:block;font-size:12px;letter-spacing:.04em;color:#ffd0a8}
#hbk .cn{position:absolute;left:18px;bottom:46px;font-size:18px;letter-spacing:.07em;text-shadow:0 1px 5px rgba(0,0,0,.7)}
#hbk .cb{position:absolute;left:18px;bottom:13px;font-size:15px;text-shadow:0 1px 5px rgba(0,0,0,.7)}
#hbk .tip{font-size:14px;color:#e8a9bc;margin-bottom:12px}
#hbk .pop{position:absolute;font-size:30px;pointer-events:none;animation:hbkp 1.9s ease-out forwards;z-index:5}@keyframes hbkp{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
#hbkP{display:block;margin:14px auto 0;border:1px solid #ff3d81;border-radius:999px;background:rgba(255,61,129,.16);color:#ffd9e4;padding:13px 22px;font:500 15px var(--body,"Jost",sans-serif);min-height:46px}
@media (max-height:700px){#hbk .scan{width:190px;height:226px}#hbk h2{font-size:30px}#hbk .big{font-size:64px}}
@media (prefers-reduced-motion:reduce){#hbk *{animation-duration:.01s!important;animation-iteration-count:1!important}}`;
const MSG=`*HUSBAND BANK* 🏦\nAccount opening request\n\nCustomer: Mrs. Mansoor 👑\nCuteness: machine toot gayi 😛\nSigned with a kiss 💋\n\nAccount title: \nBank: \nIBAN: `;
let o={},root,st,step=0,tm=[];
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const later=(f,t)=>tm.push(setTimeout(f,t));
const put=v=>{if(!o.preview)localStorage.setItem(K,JSON.stringify(Object.assign(get(),v)))};
function burst(em,n){for(let i=0;i<n;i++){const e=document.createElement('div');e.className='pop';e.textContent=em[i%em.length];const a=Math.random()*6.28,d=130+Math.random()*230;e.style.cssText=`left:46%;top:42%;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;--r:${Math.random()*300-150}deg`;root.appendChild(e);setTimeout(()=>e.remove(),2000)}}
function pic(k,el){if(o.img)o.img(k).then(u=>{el.style.backgroundImage=`url(${u})`}).catch(()=>{})}
const next=()=>go(step+1);
const S=[
()=>{st.innerHTML=`<div class="big">🏦</div><h2>Mubarak ho, Sushi!</h2><p>You are pre-approved for the most exclusive account at <b>Husband Bank</b>.</p><p>Only branch: mera dil.<br>Total customers allowed: 1 😌</p><button class="go">Open my account 💋</button>`;$('.go',st).onclick=next},
()=>{const R=[['Occupation','Being cute, full time'],['Reason for opening account','Husband is obsessed 🫠'],['Nakhre limit','Unlimited 😛'],['Guarantor','Aapka husband, dil se 🤍']];
 st.innerHTML=`<h2>Filling your form…</h2><p>Aap bas baithein. Bank does all the work.</p><div class="form"><h4>ACCOUNT FORM</h4>${R.map(r=>`<div class="r"><small>${r[0]}</small><b>${r[1]}</b></div>`).join('')}<div class="stamp">APPROVED</div></div><button class="go hide">Next: cuteness check 😈</button>`;
 st.querySelectorAll('.r').forEach((e,i)=>later(()=>{e.classList.add('on');buzz(8)},350+i*550));later(()=>{$('.stamp',st).classList.add('on');buzz(40)},2800);later(()=>$('.go',st).classList.remove('hide'),3150);$('.go',st).onclick=next},
()=>{st.innerHTML=`<h2>Cuteness check</h2><div class="scan"><u></u></div><div class="pc">0%</div><p class="say">Press and hold your photo to scan 👆</p><button class="go hide">Continue 😌</button>`;
 const s=$('.scan',st),pc=$('.pc',st),say=$('.say',st);s.style.backgroundPosition='45% 30%';pic('f/x_tealselfie',s);let v=0,h=0,iv=0,end=0;
 const L=[[0,'Scanning smile… 😳'],[45,'Uff. Machine is blushing…'],[100,'Limit was 100. Haww.'],[400,'Garam ho gayi machine 🥵']];
 const tick=()=>{if(!h||end)return;v+=v<100?2.4:21;pc.textContent=Math.round(v)+'%';say.textContent=L.filter(l=>v>=l[0]).pop()[1];
  if(v>=900){end=1;clearInterval(iv);s.classList.remove('go2');s.classList.add('bust');pc.textContent='ERROR 💥';say.textContent='Machine toot gayi. Itni cute customer allowed hi nahi thi 🫠';buzz([60,40,60,40,120]);burst(['💥','💗','🔥','😘'],22);later(()=>$('.go',st).classList.remove('hide'),600)}};
 s.onpointerdown=e=>{e.preventDefault();if(end)return;h=1;s.classList.add('go2');clearInterval(iv);iv=setInterval(()=>s.isConnected?tick():clearInterval(iv),40)};
 s.onpointerup=s.onpointercancel=s.onpointerleave=()=>{if(end)return;h=0;clearInterval(iv);s.classList.remove('go2');if(v)say.textContent='Keep holding, almost there 😛'};s.oncontextmenu=e=>e.preventDefault();$('.go',st).onclick=next},
()=>{st.innerHTML=`<h2>Terms & conditions</h2><ul class="terms"><li>💋 Late replies are fined one kiss each</li><li>🥊 Pitayi allowed, but only pyaar wali</li><li>♾️ This account can never be closed. Neither can this marriage</li></ul><div class="yn"><button class="go">I agree 🤍</button><button class="no">No</button></div>`;
 const n=$('.no',st),y=$('.go',st),P=[[0,88],[150,96],[196,0],[40,92]],T=['Hain? 😳','Sochna bhi mat','Not allowed 😛','Nice try, biwi'];let c=0;
 n.onpointerdown=n.onclick=e=>{e.preventDefault();if(e.type==='click'&&e.detail)return;n.textContent=T[c%4];n.style.left=P[c%4][0]+'px';n.style.top=P[c%4][1]+'px';if(P[c%4][0]===196)n.style.left='186px';c++;buzz(12);if(c>=5){n.remove();y.style.width='100%';y.textContent='Chalo, I agree 🤍'}};y.onclick=next},
()=>{st.innerHTML=`<h2>Sign here, please</h2><p>Pens are not accepted at this bank. Kisses only 💋</p><button class="pad" aria-label="Sign with a kiss"><span>tap to leave your kiss</span></button><p class="say"></p><button class="go hide">Get my card 💳</button>`;
 let n=0;$('.pad',st).onclick=e=>{const r=e.currentTarget.getBoundingClientRect();if(n>=6)return;const k=document.createElement('em');k.textContent='💋';k.style.cssText=`left:${e.detail?e.clientX-r.left:r.width/2}px;top:${e.detail?e.clientY-r.top:r.height/2}px;--a:${Math.random()*40-20}deg`;e.currentTarget.appendChild(k);buzz(20);n++;
  $('.say',st).textContent=['Signature verified. Bank manager behosh 🫠','Extra kiss? Bank keeps it 😌','Manager wants these in person now 😈','Bas karein, bank is overheating 🥵','Okay don\'t stop','Full. Baaki kisses are owed to the manager 😘'][n-1];$('.go',st).classList.remove('hide')};$('.go',st).onclick=next},
()=>{const sent=get().sent&&!o.preview;st.innerHTML=`<h2>Welcome, Mrs. Mansoor 👑</h2><div class="cw"><div class="cd"><div class="fc"><div class="ph"></div><div class="sh"></div><div class="ct">HUSBAND BANK<small>VIP · Biwi Edition</small></div><div class="cn">2309 2026 ∞∞∞∞</div><div class="cb">Mrs. Mansoor &nbsp;·&nbsp; valid: hamesha</div></div><div class="fc bk"><b>Benefits</b><br>Unlimited hugs, zero interest in anyone else<br>If found, please return to husband immediately 😛</div></div></div><div class="tip">tap the card to flip it</div>
 <p>Last step to activate it: send the bank manager your real bank details on WhatsApp.<br><b>Kyun? Secret hai 🤫</b></p><a class="go wa" href="https://wa.me/?text=${encodeURIComponent(MSG)}" target="_blank" rel="noopener">${sent?'Send again on WhatsApp':'Send on WhatsApp 💚'}</a><p class="tip" style="margin:14px 0 0">The form is typed for you. Pick your husband's chat and add your account title, bank and IBAN. No PIN, no OTP, no card number, not even for a cute husband 😛</p>`;
 pic('f/w_redstudio',$('.ph',st));$('.ph',st).style.backgroundPosition='45% 18%';$('.cw',st).onclick=()=>$('.cd',st).classList.toggle('fl');if(!sent)later(()=>burst(['💋','❤️‍🔥','✨','👑'],20),700);
 $('.wa',st).onclick=()=>{put({sent:1});pill();later(()=>{$('.wa',st).textContent='Send again on WhatsApp';$('h2',st).textContent='Manager is waiting 👀'},900)}}
];
function go(i){tm.forEach(clearTimeout);tm=[];step=Math.max(0,Math.min(S.length-1,i));put({step});root.querySelectorAll('.bar i').forEach((e,k)=>e.classList.toggle('f',k<=step));st.scrollTop=0;S[step]()}
function build(){if(root)return;const c=document.createElement('style');c.textContent=CSS;document.head.appendChild(c);root=document.createElement('div');root.id='hbk';root.innerHTML=`<div class="top"><span class="brand">HUSBAND BANK</span><button class="x" aria-label="close">✕</button></div><div class="bar">${S.map(()=>'<i></i>').join('')}</div><div class="hst"></div>`;document.body.appendChild(root);st=$('.hst',root);$('.x',root).onclick=close}
function pill(){if(o.preview)return;const h=$('#hint');if(!h)return;let b=$('#hbkP');if(!b){b=document.createElement('button');b.id='hbkP';h.after(b);b.onclick=()=>open()}b.textContent=get().sent?'🏦 My Husband Bank card':'🏦 Finish my Husband Bank account'}
function open(){build();put({seen:1});root.classList.add('on');document.body.style.overflow='hidden';go(o.preview?0:get().step||0)}
function close(){tm.forEach(clearTimeout);tm=[];root.classList.remove('on');document.body.style.overflow='';pill()}
return{
 // init({img, preview, ready}): ready = the 30 December note is already open. Covers the case where she left before closing the note.
 init(x){o=x;if(o.preview)return;const g=get();if(g.seen){build();pill()}else if(o.ready)setTimeout(open,1500)},
 after(){if(o.preview||!get().seen)setTimeout(open,900)},open}
})();
