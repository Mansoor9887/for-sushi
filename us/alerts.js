// Phone alerts for us/ and 100/. The sender itself is in relay/.
// RELAY is its address, sealed with our page key because this repo is public.
// While it is empty, the pages hide their alert buttons.
window.Alerts = (() => {
  const RELAY = 'rT4f93uZMCliHij/ckwvt46WZGRbYTfX7vn0N85xNpMwirg8I/h7TMdx745qeJeC7oFiHpSlFf02wp5phUmEt4zjzxCaPZrCfDnVSV7qvQ==';
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let token, relay;
  const rawKey = () => Uint8Array.from(atob(localStorage.getItem('mk')), c => c.charCodeAt(0));
  const getRelay = () => relay || (relay = (async () => {
    const sealed = Uint8Array.from(atob(RELAY), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', rawKey(), 'AES-GCM', false, ['decrypt']);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: sealed.slice(0, 12) }, key, sealed.slice(12)));
  })().catch(e => { relay = null; throw e; }));
  // Only a phone that has opened our lock can use the sender.
  const getToken = () => token || (token = (async () => {
    const tag = new TextEncoder().encode('forsushi-alerts|');
    const key = rawKey();
    const all = new Uint8Array(tag.length + key.length);
    all.set(tag); all.set(key, tag.length);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', all))].map(b => b.toString(16).padStart(2, '0')).join('');
  })().catch(e => { token = null; throw e; }));

  async function call(path, body) {
    const r = await fetch(await getRelay() + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'content-type': 'application/json', 'x-token': await getToken() },
      body: body && JSON.stringify(body),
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

  async function signUp(who) {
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

  // Call once permission is granted. Safe to repeat on every open.
  let failed = null;
  async function arm(who) {
    try { const r = await signUp(who); failed = null; return r; }
    catch (e) {
      failed = who;
      call('/trouble', { who, text: `sign-up: ${e.name}: ${e.message}` }).catch(() => {});
      throw e;
    }
  }

  // A tap on a weak connection gets two more tries.
  async function send(who, kind) {
    if (!RELAY) return;
    for (const wait of [0, 2000, 6000]) {
      await new Promise(r => setTimeout(r, wait));
      try { return await call('/ping', { who, kind }); } catch (e) {}
    }
  }

  // iPhones keep a Home Screen app open in the background for days, still running
  // the old page. After a long break, load the current one.
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 30 * 60e3) location.reload();
    else if (failed) arm(failed).catch(() => {});
  });
  const lastSync = () => RELAY ? call('/sync') : Promise.resolve({});
  const glass = async who => new WebSocket((await getRelay()).replace(/^http/, 'ws') + '/glass?who=' + who, await getToken());
  return { glass, lastSync, ready: !!RELAY, supported, arm, send };
})();
