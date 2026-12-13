/* 연구실 관리 — 서비스 워커 (앱 설치 · 푸시 알림 전용, 화면 캐시는 하지 않음) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; }
  catch (_) { try { p = { data: { body: e.data.text() } }; } catch (__) {} }
  const d = Object.assign({}, p.notification || {}, p.data || {});
  const title = String(d.title || '연구실 관리').slice(0, 120);
  const opt = { body: String(d.body || '').slice(0, 300), icon: 'icon-192.png', badge: 'badge-72.png', data: { go: String(d.go || '') } };
  if (d.tag) { opt.tag = String(d.tag); opt.renotify = true; }
  e.waitUntil(self.registration.showNotification(title, opt));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const scope = self.registration.scope;
  let go = (e.notification.data && e.notification.data.go) || '';
  if (!/^#\/[a-z]+$/.test(go)) go = '';                       /* 프로그램 안의 탭으로만 이동 */
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(scope));
    if (c) { if (go) c.postMessage({ go }); return c.focus(); }
    return self.clients.openWindow(scope + go);
  }));
});
