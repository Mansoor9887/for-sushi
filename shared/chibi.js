/* The couple as big-headed cartoon figures, drawn in code so they stay sharp. Feet at (x,y); about 150px tall at s=1.
   pose: idle run slam hold sneak cheer hurt reach hug */
function drawChibi(c,who,x,y,s,t,o={}){
  const her=who==='her',p=o.pose||'idle',T=t/1000,skin=her?'#f3c6a8':'#dda883',sh=her?'#e3a98a':'#c58e69',hair=her?'#2a1214':'#1a1011';
  const run=p==='run',sneak=p==='sneak',cheer=p==='cheer',hurt=p==='hurt',hug=p==='hug';
  const ph=T*(run?22:sneak?7:2.4),sw=run||sneak?Math.sin(ph):0,bob=run?Math.abs(Math.cos(ph))*7:cheer?Math.abs(Math.sin(T*9))*16:Math.sin(ph)*1.6;
  const blink=(T*.37+(her?0:.5))%1<.035;
  c.save();c.translate(x,y);if(o.alpha!=null)c.globalAlpha*=o.alpha;
  c.fillStyle='rgba(0,0,0,.38)';c.beginPath();c.ellipse(0,1,30*s,6*s,0,0,7);c.fill();
  c.scale(s*(o.face<0?-1:1),s);c.translate(0,-bob);if(hurt)c.rotate(Math.sin(T*30)*.07);if(run)c.rotate(.13);if(sneak)c.rotate(.08);
  c.lineCap='round';c.lineJoin='round';
  const limb=(x0,y0,x1,y1,x2,y2,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke()};
  /* hair behind */
  if(her){c.fillStyle=hair;const f=sw*5+Math.sin(T*2)*1.5;c.beginPath();c.moveTo(-33,-108);c.bezierCurveTo(-46,-84,-43-f,-58,-36-f,-38);c.quadraticCurveTo(-26-f,-31,-14-f,-40);c.lineTo(16,-52);c.bezierCurveTo(34,-42,38-f*.4,-62,35,-100);c.fill()}
  /* legs */
  const leg=(dx,a)=>{const fx=dx+a*15,fy=-4-Math.max(0,a)*(run?9:sneak?6:0);limb(dx,-32,dx+a*5,-17,fx,fy,her?8:10,her?skin:'#211318');
    c.fillStyle=her?'#d4145a':'#fbe9ee';c.beginPath();c.roundRect(fx-7,fy-4,17,9,4.5);c.fill();if(!her){c.fillStyle='#d4145a';c.fillRect(fx-5,fy+2.5,14,2)}};
  leg(-8,-sw);leg(8,sw);
  /* arms */
  const arm=(sx,k)=>{let hx=sx*24,hy=-34,ex=sx*24,ey=-48;
    if(run){hx=sx*13-k*sw*17;hy=-40;ex=sx*20;ey=-46}
    if(cheer){hx=sx*34;hy=-96+Math.sin(T*12+k)*5;ex=sx*32;ey=-64}
    if(p==='slam'||p==='reach'){hx=24+k*4;hy=-104;ex=26;ey=-72}
    if(p==='hold'||sneak){hx=22+k*3;hy=-58;ex=20;ey=-50}
    if(hurt){hx=sx*20;hy=-92;ex=sx*36;ey=-66}
    if(hug){hx=34+k*3;hy=-54-k*8;ex=22;ey=-52}
    limb(sx*13,-57,ex,ey,hx,hy,her?7.5:9.5,her?skin:'#2b151d');c.fillStyle=skin;c.beginPath();c.arc(hx,hy,5.4,0,7);c.fill()};
  arm(-1,-1);
  /* body */
  if(her){const g=c.createLinearGradient(0,-64,0,-20);g.addColorStop(0,'#ff3d81');g.addColorStop(1,'#a80d3f');c.fillStyle=g;c.beginPath();c.moveTo(-14,-63);c.quadraticCurveTo(0,-57,14,-63);c.quadraticCurveTo(12,-46,25+sw*2,-24);c.quadraticCurveTo(0,-17,-25+sw*2,-24);c.quadraticCurveTo(-12,-46,-14,-63);c.fill();
    c.strokeStyle='#f3c57b';c.lineWidth=2.4;c.beginPath();c.moveTo(-13,-45);c.quadraticCurveTo(0,-41,13,-45);c.stroke()}
  else{c.fillStyle='#2b151d';c.beginPath();c.roundRect(-18,-65,36,36,10);c.fill();c.fillStyle='#c2143f';c.beginPath();c.moveTo(-7,-65);c.lineTo(8,-65);c.lineTo(5,-30);c.lineTo(-4,-30);c.fill();c.strokeStyle='#5d2c3c';c.lineWidth=2;c.beginPath();c.moveTo(-8,-64);c.lineTo(-4,-46);c.moveTo(9,-64);c.lineTo(5,-46);c.stroke()}
  /* head */
  c.fillStyle=skin;c.beginPath();c.ellipse(-33,-93,5,8,0,0,7);c.ellipse(33,-93,5,8,0,0,7);c.fill();
  c.beginPath();c.moveTo(-34,-102);c.bezierCurveTo(-36,-72,-18,-62,0,-61);c.bezierCurveTo(18,-62,36,-72,34,-102);c.bezierCurveTo(34,-140,-34,-140,-34,-102);c.fill();
  if(!her){c.fillStyle='rgba(38,18,16,.62)';c.beginPath();c.moveTo(-33,-93);c.bezierCurveTo(-32,-69,-15,-61,0,-60);c.bezierCurveTo(15,-61,32,-69,33,-93);c.bezierCurveTo(26,-80,16,-79,2,-79);c.bezierCurveTo(-14,-79,-26,-80,-33,-93);c.fill()}
  /* hair front */
  c.fillStyle=hair;
  if(her){c.beginPath();c.moveTo(-37,-88);c.bezierCurveTo(-44,-142,40,-150,38,-88);c.bezierCurveTo(35,-106,25,-117,6,-121);c.bezierCurveTo(-2,-108,-24,-108,-32,-98);c.quadraticCurveTo(-36,-92,-37,-88);c.fill();c.strokeStyle='rgba(255,120,150,.28)';c.lineWidth=3;c.beginPath();c.moveTo(-22,-124);c.quadraticCurveTo(-4,-134,16,-130);c.stroke();
    c.fillStyle='#f3c57b';c.beginPath();c.arc(-34,-82,3.2,0,7);c.arc(34,-82,3.2,0,7);c.fill()}
  else{c.beginPath();c.moveTo(-36,-95);c.bezierCurveTo(-43,-132,-22,-142,-10,-138);c.bezierCurveTo(4,-150,42,-142,36,-95);c.lineTo(31,-108);c.quadraticCurveTo(22,-117,12,-112);c.quadraticCurveTo(-2,-122,-14,-113);c.quadraticCurveTo(-26,-115,-31,-106);c.fill()}
  /* face */
  const ex=13,ey=-93;c.strokeStyle='#1c0b0e';c.fillStyle='#1c0b0e';
  if(hurt){c.lineWidth=3;[-ex,ex].forEach(q=>{c.beginPath();c.moveTo(q-5,ey-5);c.lineTo(q+5,ey+5);c.moveTo(q+5,ey-5);c.lineTo(q-5,ey+5);c.stroke()})}
  else if(blink||cheer||hug){c.lineWidth=3;[-ex,ex].forEach(q=>{c.beginPath();c.arc(q+2,ey+3,6,Math.PI*1.12,Math.PI*1.88);c.stroke()})}
  else [-ex,ex].forEach(q=>{c.fillStyle='#fff';c.beginPath();c.ellipse(q+2,ey,7,8.6,0,0,7);c.fill();c.fillStyle=her?'#4a1f16':'#2d1710';c.beginPath();c.ellipse(q+3.5,ey+1,5,6.6,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(q+5.4,ey-2,2,0,7);c.fill();
    if(her){c.lineWidth=2.6;c.beginPath();c.arc(q+2,ey+1,8.6,Math.PI*1.1,Math.PI*1.95);c.lineTo(q+12.5,ey-7);c.stroke()}});
  c.lineWidth=her?2:3.6;c.strokeStyle=hair;const br=sneak?3:0;[-ex,ex].forEach((q,i)=>{c.beginPath();c.moveTo(q-5,ey-13-(i?0:br));c.quadraticCurveTo(q+1,ey-16.5,q+8,ey-13-(i?br:0));c.stroke()});
  c.fillStyle='rgba(255,61,110,.3)';c.beginPath();c.ellipse(-20,-80,6,3.6,0,0,7);c.ellipse(24,-80,6,3.6,0,0,7);c.fill();
  c.strokeStyle=sh;c.lineWidth=2;c.beginPath();c.moveTo(3,-87);c.quadraticCurveTo(6,-84,2,-83);c.stroke();
  if(cheer||hurt||run){c.fillStyle='#6d1022';c.beginPath();c.ellipse(3,-73,hurt?4.5:6.5,hurt?5.5:4.6,0,0,hurt?7:Math.PI);c.fill()}
  else{c.strokeStyle=her?'#c2143f':'#7a2f2c';c.lineWidth=her?3.2:2.5;c.beginPath();if(sneak){c.moveTo(0,-73);c.lineTo(7,-73)}else c.arc(3,-78,5.5,.35,2.6);c.stroke()}
  if(o.soot){c.fillStyle='rgba(20,8,10,.62)';c.beginPath();c.ellipse(0,-98,33,27,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-ex+2,ey,6,0,7);c.arc(ex+2,ey,6,0,7);c.fill();c.fillStyle='#1c0b0e';c.beginPath();c.arc(-ex+3,ey,2.6,0,7);c.arc(ex+3,ey,2.6,0,7);c.fill()}
  arm(1,1);c.restore()}
