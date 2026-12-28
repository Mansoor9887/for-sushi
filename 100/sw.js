// Shows a phone alert when the other one taps "I miss you" (delivered by ntfy web push).
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(_){}
  const m=d.message||{};
  const title=m.title||'100 love notes';
  const body=m.message||'Open your love notes to keep these alerts on 🩷';
  const jobs=[self.registration.showNotification(title,{body,icon:'icon.png',badge:'icon-180.png',tag:m.id||'ln',data:{url:self.registration.scope}})];
  // An open page plays the in-sync moment straight away.
  if(String(m.id).startsWith('sync'))jobs.push(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.forEach(c=>c.postMessage('sync'))));
  e.waitUntil(Promise.all(jobs));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=e.notification.data&&e.notification.data.url||self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs)if('focus' in c)return c.focus();return self.clients.openWindow(url)}));
});
