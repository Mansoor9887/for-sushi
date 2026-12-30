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
  let fresh={};
  const src=document.currentScript&&document.currentScript.src;
  if(src){const t=setInterval(()=>{if(typeof MKEY==='undefined'||!MKEY)return;clearInterval(t);
    fetch(new URL('lines.bin',src),{cache:'no-cache'}).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>dec(new Uint8Array(b))).then(p=>{fresh=JSON.parse(new TextDecoder().decode(p))||{}}).catch(()=>{})},100);setTimeout(()=>clearInterval(t),6e5)}
  // the newest line this phone has not shown yet; once all have been shown, the one shown longest ago
  const now={};
  function line(n,lines){
    const own=[].concat(lines),f=[].concat(fresh[n]||[]),v=f.length>own.length?f:own;
    if(!(n in now)){
      const at=get('dkShown',{}),old=get('dkLine',{});
      let s=(at[n]||(n in old?[old[n]]:[])).filter(i=>i<v.length),i=v.length-1;
      while(i>=0&&s.includes(i))i--;
      if(i<0)i=s[0];
      at[n]=s.filter(x=>x!==i).concat(i);put('dkShown',at);now[n]=v[i];
    }
    return now[n];
  }
  return {pick,mark,line,isV};
})();
