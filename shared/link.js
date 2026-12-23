/* Two phones, one room: shared by escape/, labrats/ and clockhouse/.
   Handles room codes, the invite link (?r=CODE) and reconnecting after a phone sleeps or switches apps.
   Add ?bc to the address to test with two tabs of one browser and no internet. */
const Link=(()=>{
  const test=/[?&]bc\b/.test(location.search),AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let peer=null,conn=null,o=null,role=null,code='',seen=0,busy=0,gone=false;
  const status=(k,d)=>o&&o.onStatus&&o.onStatus(k,d);
  const invited=()=>{const m=/[?&]r=([A-Za-z0-9]{4})\b/.exec(location.search);return m?m[1].toUpperCase():''};
  const send=m=>{try{if(conn&&conn.open)conn.send(m)}catch(_){}};
  function use(c){const old=conn;conn=c;seen=Date.now();gone=false;if(old&&old!==c)try{old.close()}catch(_){}
    c.on('data',m=>{if(c!==conn)return;seen=Date.now();if(m&&m.t==='_p')return;o.onData(m)});
    c.on('close',()=>{if(c===conn)drop()})}
  function drop(){if(gone||!conn)return;gone=true;status('lost');if(role==='guest')dial()}
  function channel(){const ch=new BroadcastChannel('two-'+o.prefix+code),h={},c={open:true,send:m=>ch.postMessage(m),on:(n,f)=>{h[n]=f},close:()=>{}};ch.onmessage=e=>{if(e.data&&e.data.t==='_join'){if(role==='host')o.onOpen()}else h.data&&h.data(e.data)};return c}
  function openHost(){try{peer&&peer.destroy()}catch(_){}
    const p=peer=new Peer(o.prefix+code);
    p.on('open',()=>status('waiting'));
    p.on('connection',c=>c.on('open',()=>{use(c);status('joined');o.onOpen()}));
    p.on('disconnected',()=>setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)p.reconnect()},1200));
    p.on('error',e=>{if(p!==peer)return;if(e.type==='browser-incompatible')return status('error',e.type);if(p.destroyed||e.type==='unavailable-id')setTimeout(()=>p===peer&&openHost(),2500);if(!conn||gone)status('retry',e.type)})}
  function dial(){if(busy)return;busy=1;status(conn?'lost':'connecting');
    const again=()=>{if(!busy)return;busy=0;setTimeout(dial,2000)};
    const go=()=>{const c=peer.connect(o.prefix+code,{reliable:true});const t=setTimeout(()=>{try{c.close()}catch(_){}again()},9000);
      c.on('open',()=>{clearTimeout(t);busy=0;use(c);status('joined')});
      peer.off('error');peer.on('error',e=>{clearTimeout(t);status(e.type==='peer-unavailable'?'noroom':'retry',e.type);again()})};
    if(peer&&!peer.destroyed&&!peer.disconnected&&peer.open)return go();
    try{peer&&peer.destroy()}catch(_){}peer=new Peer();peer.on('open',go);peer.on('error',e=>{status('retry',e.type);again()})}
  setInterval(()=>{if(test||!conn||gone)return;send({t:'_p'});if(Date.now()-seen>9000)drop()},2000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden||!o||test)return;seen=Math.max(seen,Date.now()-5000);
    if(role==='host'&&peer){if(peer.destroyed)openHost();else if(peer.disconnected)peer.reconnect()}});
  return{invited,send,get code(){return code},
    host(opt){o=opt;role='host';conn=null;gone=false;code=test?'TEST':Array.from({length:4},()=>AB[Math.floor(Math.random()*AB.length)]).join('');if(test)use(channel());else openHost();return code},
    join(opt,c){o=opt;role='guest';code=c;conn=null;gone=false;busy=0;if(test){use(channel());conn.send({t:'_join'})}else dial()},
    url:()=>location.origin+location.pathname+'?r='+code+(test?'&bc':''),
    async invite(text){const u=Link.url();try{if(navigator.share){await navigator.share({text,url:u});return'shared'}}catch(e){if(e&&e.name==='AbortError')return''}
      try{await navigator.clipboard.writeText(text+' '+u);return'copied'}catch(_){return u}},
    say:k=>({waiting:'Send the link. It starts by itself when they open it.',connecting:'Finding the other phone…',joined:'Connected 💋',noroom:'Not there yet. Ask them to keep the game open. Trying again…',retry:'Weak connection. Trying again…',lost:'The other phone dropped out. Reconnecting…',error:'This browser can’t connect two phones. Try Safari or Chrome.'})[k]||''}
})();
