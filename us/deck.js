// Shared by us/ and 100/: which photo or video comes next, and which line goes with it.
// Kept in localStorage so nothing repeats, across visits and both pages, until everything has been shown.
const Deck=(()=>{
  const mem={},EVERY=4,GAP=30;
  const get=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?(k in mem?mem[k]:d):JSON.parse(v)}catch(e){return k in mem?mem[k]:d}};
  const put=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const isV=n=>n.indexOf('v_')===0;
  // a name not shown yet, with a video every fourth turn; mark() it once it is on screen
  function pick(names){
    if(!names.length)return null;
    let seen=get('dkSeen',[]),left=names.filter(n=>!seen.includes(n));
    if(!left.length){seen=seen.slice(-Math.min(GAP,names.length>>1));put('dkSeen',seen);left=names.filter(n=>!seen.includes(n))}
    const want=get('dkN',0)%EVERY===1,kind=left.filter(n=>isV(n)===want),pool=kind.length?kind:left;
    return pool[Math.floor(Math.random()*pool.length)];
  }
  function mark(n){const seen=get('dkSeen',[]).filter(x=>x!==n);seen.push(n);put('dkSeen',seen);put('dkN',get('dkN',0)+1)}
  // Today's lines for every photo, from the one file that both pages and the daily update share (us/lines.bin).
  // The page carries its own copy too, which is used until this arrives. Lines are only ever added at the end.
  let fresh={},got=0;
  const src=document.currentScript&&document.currentScript.src;
  const load=()=>{got=Date.now();return fetch(new URL('lines.bin',src),{cache:'no-cache'}).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>dec(new Uint8Array(b))).then(p=>{fresh=JSON.parse(new TextDecoder().decode(p))||{}}).catch(()=>{got=0})};
  const keyed=()=>typeof MKEY!=='undefined'&&MKEY;
  if(src){const t=setInterval(()=>{if(keyed()){clearInterval(t);load()}},100);setTimeout(()=>clearInterval(t),6e5);
    // a page kept open on the phone asks for new lines again when she comes back to it
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&keyed()&&Date.now()-got>6e5)load()})}
  // an older line that says the same thing as a newer one of that photo waits until the others have had their turn,
  // or it looks as if nothing changed
  const STOP=new Set('aap aur bas bhi her his hai hain hoon jab kar koi main mein mera mere meri par phir sab toh tha the thi that this was wali wala woh yeh you your and for'.split(' '));
  const words=t=>new Set((t.toLowerCase().match(/[a-z']+/g)||[]).filter(w=>w.length>2&&!STOP.has(w)));
  const alike=(a,b)=>{let k=0;a.forEach(w=>{if(b.has(w))k++});return k>1&&k/Math.min(a.size,b.size)>=.5};
  const inTurn=v=>{const w=v.map(words),re=v.map((t,i)=>w.some((x,j)=>j>i&&alike(w[i],x)));return v.filter((t,i)=>re[i]).concat(v.filter((t,i)=>!re[i]))};
  // Every showing gets a line of its own: the newest this phone has not shown yet; once all have been shown, the one
  // shown longest ago. Call it once each time a photo or video comes up, also when it comes up again on the same visit.
  const id=t=>{let h=7;for(const c of t)h=(h*31+c.codePointAt(0))>>>0;return h.toString(36)};
  function line(n,lines){
    const f=[].concat(fresh[n]||[]),all=f.length?f:[].concat(lines),v=inTurn(all),ids=v.map(id);
    // remembered by the text itself, because the pages carry only each photo's last few lines
    const at=get('dkSaid',{}),old=get('dkLine',{});
    const s=(at[n]||(n in old&&old[n]<all.length?[id(all[old[n]])]:[])).filter(x=>ids.includes(x));let i=v.length-1;
    while(i>=0&&s.includes(ids[i]))i--;
    if(i<0)i=ids.indexOf(s[0]);
    at[n]=s.filter(x=>x!==ids[i]).concat(ids[i]);put('dkSaid',at);
    return v[i];
  }
  return {pick,mark,line,isV};
})();
