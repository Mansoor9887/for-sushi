// The Us page's songs of the day, behind the 🎵 button. The daily task adds one entry here each day.
// Newest entry last; the page shows the newest one that is due (Karachi date). Keep the old ones: they sit under "earlier".
// Each song: [Spotify track id, title, artist, a line in his voice]. Spotify loads only after a tap.
window.Songs=(()=>{
  const DAYS=[
    {d:'2026-12-30',s:[
      ['4uAQEXmgvtEDKQgeyYrlUd','Tum Se Tum Tak','Niyam','Title hi meri poori zindagi ka GPS hai: aap se aap tak 🩷'],
      ['3ZhV3K4tmdYofyLKPS5KqF','Dilruba Dilnasheen','Rito Riba, Siddhant Kaushal','Gaane walon ko aap ka naam pata nahi tha, isliye dilruba likh diya 😛'],
      ['7so0lgd0zP2Sbgs2d7a1SZ','Die With A Smile','Lady Gaga, Bruno Mars','Bruno gaata hai, par matlab main leta hoon 🥹'],
    ]},
    {d:'2026-12-31',s:[
      ['2g20aO38HBLIpg6NbCrjE3','Tu Mil Jaaye (From "KING")','Sachin-Jigar, Ed Sheeran, Arijit Singh, Kumaar, Madhubanti Bagchi','Title wali dua meri toh qubool ho chuki, ab main sirf show off karta hoon 😛'],
      ['6G8vN5EUtcDxOXOXadF6kp','Tum Ho Toh (From "Saiyaara")','Vishal Mishra, Hansika Pareek, Raj Shekhar','Aap ho toh mood set, chai meethi, aur main poora pagal 😘'],
      ['6sGIMrtIzQjdzNndVxe397','So Easy (To Fall In Love)','Olivia Dean','Easy? Aap ne toh bas dekha tha, aur main poora ka poora gaya 🥹'],
    ]},
    {d:'2027-01-01',s:[
      ['1cKijExn2LEjzsgVNnUlhE','Tu Keh De Toh (From "Call Me Bae - Season 2")','Anuv Jain','Pehle kaun kahega? Main! Subah bhi, shaam bhi, neend mein bhi 😛'],
      ['0q84FggW57NXGtLHoetS0Y','Pardesiya - From "Param Sundari"','Sachin-Jigar, Sonu Nigam, Krishnakali Saha, Amitabh Bhattacharya','Pardesi hoon, par dil ka permanent address aap hi hain 🩷'],
      ['3rLLDjCJ9JllYvwUKfd3vW','Run Away With Me','Carly Rae Jepsen','Bhaagna jahan bhi ho, passport baad mein, pehle aap ka haath 🥹'],
    ]},
    {d:'2027-01-02',s:[
      ['0eCajpR75pDW0r64U6hP2x','Jo Tum Mere Ho','Anuv Jain','Aap mere ho, bas. Baaki duniya ki wishlist maine delete kar di 🩷'],
      ['2I1PH3gryNuaFkrGV4orCZ','Kangana Tera Ni','Abeer Arora','Kangan aap ki kalai mein khanakta hai, network mere dil ka hil jaata hai 😛'],
      ['1qbmS6ep2hbBRaEZFpn7BX','Man I Need','Olivia Dean','Vacancy band hai, aap ka aadmi permanent duty par hai, overtime free 😘'],
    ]},
  ];
  const CSS=`
#songs{position:fixed;inset:0;z-index:42;display:none;align-items:flex-end;background:rgba(6,2,4,.6)}
#songs.on{display:flex}#songs .sh{width:100%;max-height:86vh;overflow:auto;background:rgb(var(--p));border-top:1px solid var(--pink);border-radius:26px 26px 0 0;padding:18px 16px calc(env(safe-area-inset-bottom) + 18px);box-shadow:0 0 50px rgba(var(--g),.5);animation:up .4s ease}
#songs h4{margin:0 0 4px;font:italic 700 21px var(--serif);color:var(--pink)}#songs p{margin:0 0 12px;font:italic 600 16px/1.35 var(--serif);color:var(--ink)}
#songs .pl{height:152px;border-radius:14px;overflow:hidden;background:rgba(0,0,0,.35)}#songs iframe{width:100%;height:152px;border:0;display:block}
#songs .it{display:flex;align-items:center;gap:10px;width:100%;margin-top:8px;padding:10px 12px;text-align:left;border:1px solid rgba(var(--g),.3);border-radius:14px;background:rgba(0,0,0,.25);color:var(--ink);font:600 14px var(--body)}
#songs .it.on{border-color:var(--pink);background:rgba(var(--g),.2)}#songs .it small{display:block;font-weight:400;font-size:12px;color:var(--soft)}
#songs .old{margin:16px 0 0;font:italic 14px var(--serif);color:var(--rose)}#songs .x{float:right;border:0;background:none;color:var(--ink);font-size:20px;padding:0 4px}`;
  const today=()=>new Date(Date.now()+5*36e5).toISOString().slice(0,10);
  function init(btn){
    const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    const box=document.createElement('div');box.id='songs';box.innerHTML='<div class="sh"><button class="x" aria-label="close">✕</button><h4></h4><p></p><div class="pl"></div><div class="ls"></div></div>';document.body.appendChild(box);
    const $=q=>box.querySelector(q),close=()=>{box.classList.remove('on');$('.pl').textContent=''};
    const play=(s,el)=>{$('p').textContent=s[3];const f=document.createElement('iframe');f.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';f.src='https://open.spotify.com/embed/track/'+s[0]+'?utm_source=generator&theme=0';f.title=s[1];$('.pl').replaceChildren(f);
      box.querySelectorAll('.it').forEach(x=>x.classList.toggle('on',x===el))};
    btn.addEventListener('click',()=>{
      const due=DAYS.filter(x=>x.d<=today()),now=due[due.length-1]||DAYS[0],ls=$('.ls');ls.textContent='';
      $('h4').textContent='Aaj ke gaane, aap ke naam 🎵';
      const row=s=>{const b=document.createElement('button');b.className='it';const t=document.createElement('span'),a=document.createElement('small');t.textContent=s[1];a.textContent=s[2];t.appendChild(a);b.append('▶',t);b.onclick=()=>{play(s,b);$('.sh').scrollTop=0};ls.appendChild(b);return b};
      const rows=now.s.map(row);const old=due.slice(0,-1).reverse().slice(0,7).flatMap(x=>x.s);
      if(old.length){const h=document.createElement('div');h.className='old';h.textContent='earlier, still about you';ls.appendChild(h);old.forEach(row)}
      box.classList.add('on');play(now.s[0],rows[0])});
    $('.x').onclick=close;box.onclick=e=>{if(e.target===box)close()};
  }
  return {init};
})();
