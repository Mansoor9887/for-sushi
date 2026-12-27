// Phone alerts for us/ and 100/. The sender itself is in relay/.
// Until RELAY holds its address, the pages hide their alert buttons.
window.Alerts = (() => {
  const RELAY = '';
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let token;
  // Only a phone that has opened our lock can use the sender.
  const getToken = () => token || (token = (async () => {
    const tag = new TextEncoder().encode('forsushi-alerts|');
    const key = Uint8Array.from(atob(localStorage.getItem('mk')), c => c.charCodeAt(0));
    const all = new Uint8Array(tag.length + key.length);
    all.set(tag); all.set(key, tag.length);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', all))].map(b => b.toString(16).padStart(2, '0')).join('');
  })().catch(e => { token = null; throw e; }));

  async function call(path, body) {
    const r = await fetch(RELAY + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'content-type': 'application/json', 'x-token': await getToken() },
      body: body && JSON.stringify(body),
      keepalive: !!body,
    });
    if (!r.ok) throw new Error('sender ' + r.status);
    return r.json();
  }

  function device() {
    let id = localStorage.getItem('dev');
    if (!id) {
      id = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem('dev', id);
    }
    return id;
  }

  // Call once permission is granted. Safe to repeat on every open.
  async function arm(who) {
    await navigator.serviceWorker.register('sw.js');
    const reg = await navigator.serviceWorker.ready;
    const { key } = await call('/key');
    let sub = await reg.pushManager.getSubscription();
    if (sub) {
      const used = sub.options && sub.options.applicationServerKey;
      const usedKey = used && btoa(String.fromCharCode(...new Uint8Array(used))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      // Phones that signed up with the old service hold a key that ours can't use.
      if (usedKey !== key) { await sub.unsubscribe(); sub = null; }
    }
    if (!sub) sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/') + '='), c => c.charCodeAt(0)),
    });
    return call('/phone', { who, dev: device(), sub: sub.toJSON() });
  }

  const send = (who, kind) => { if (RELAY) call('/ping', { who, kind }).catch(() => {}); };
  return { ready: !!RELAY, supported, arm, send };
})();
