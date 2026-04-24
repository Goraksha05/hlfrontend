/* public/sw.js — Homelan Service Worker for Web Push notifications */

self.addEventListener('install',  () => self.skipWaiting());
self.addEventListener('activate', e  => e.waitUntil(self.clients.claim()));

// ── Push event ────────────────────────────────────────────────────────────────
self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: 'Homelan', body: event.data?.text() || '' };
  }

  const {
    title  = '🏠 Homelan',
    body   = 'You have a new notification',
    icon   = '/Logo.png',
    badge  = '/Logo.png',
    tag    = 'homelan-notif',
    data   = {},
  } = payload;

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon,
      badge,
      tag,
      renotify: true,
      requireInteraction: false,
      vibrate: [200, 100, 200],
      data,
    })
  );
});

// ── Notification click ────────────────────────────────────────────────────────
self.addEventListener('notificationclick', event => {
  event.notification.close();

  const notifData  = event.notification.data || {};
  const notifType  = notifData.type || 'enquiry';
  const targetUrl  = notifData.url  || '/home';

  // Message type tells the React app what happened
  const messageType = notifType === 'new_listing'
    ? 'NEW_LISTING_NOTIFICATION'
    : 'ENQUIRY_NOTIFICATION';

  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(windowClients => {
        for (const client of windowClients) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            client.focus();
            client.postMessage({ type: messageType, data: notifData });
            return;
          }
        }
        if (clients.openWindow) return clients.openWindow(targetUrl);
      })
  );
});