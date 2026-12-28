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
  // the newest line first, then a different one on every later visit
  const now={};
  function line(n,lines){
    const v=[].concat(lines);
    if(!(n in now)){const at=get('dkLine',{}),i=n in at?(at[n]+1)%v.length:v.length-1;at[n]=i;put('dkLine',at);now[n]=v[i]}
    return now[n];
  }
  return {pick,mark,line,isV};
})();
