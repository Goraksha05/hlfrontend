// src/hooks/useNotifications.js
//
// Unified notification hook — handles:
//   1. Service Worker registration (public/sw.js)
//   2. Browser Push permission + VAPID subscription
//   3. Socket.IO "new_enquiry"  → toast for post owners
//   4. Socket.IO "new_listing"  → toast for all logged-in users
//   5. Exposes { permission, subscribed, subscribe, unsubscribe,
//               notifications, unreadCount, clearAll }
//
// Usage: drop <NotificationBell /> in Navbar — it consumes this hook internally.

import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'react-toastify';
import io from 'socket.io-client';

const API_BASE   = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const SOCKET_URL = API_BASE;
const getToken   = () => localStorage.getItem('token');
const MAX_HISTORY = 20; // keep last N notifications in session

// ── VAPID helper ──────────────────────────────────────────────────────────────
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64  = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw     = atob(base64);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export function useNotifications(userId) {
  const [permission,     setPermission]     = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [subscribed,     setSubscribed]     = useState(false);
  const [notifications,  setNotifications]  = useState([]); // { type, data, ts }[]
  const [unreadCount,    setUnreadCount]    = useState(0);

  const socketRef = useRef(null);
  const swRegRef  = useRef(null);

  // ── Helper: push a notification into history ───────────────────────────────
  const addNotification = useCallback((type, data) => {
    const entry = { id: `${type}-${Date.now()}`, type, data, ts: new Date() };
    setNotifications(prev => [entry, ...prev].slice(0, MAX_HISTORY));
    setUnreadCount(n => n + 1);
  }, []);

  // ── 1. Register service worker ─────────────────────────────────────────────
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .register('/sw.js')
      .then(reg => {
        swRegRef.current = reg;
        // Listen for SW → page messages (notification clicked while app open)
        navigator.serviceWorker.addEventListener('message', event => {
          const { type, data } = event.data || {};
          if (type === 'ENQUIRY_NOTIFICATION' || type === 'NEW_LISTING_NOTIFICATION') {
            addNotification(
              type === 'ENQUIRY_NOTIFICATION' ? 'enquiry' : 'new_listing',
              data
            );
          }
        });
      })
      .catch(err => console.error('[SW] Registration failed:', err));
  }, [addNotification]);

  // ── 2. Connect Socket.IO ───────────────────────────────────────────────────
  useEffect(() => {
    if (!userId) return;

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      // Join personal room (enquiry alerts for this owner)
      socket.emit('join_user_room', userId);
      // Join global listings room (new-property alerts for everyone)
      socket.emit('join_listings_room');
    });

    // ── Enquiry alert (owner only) ─────────────────────────────────────────
    socket.on('new_enquiry', data => {
      addNotification('enquiry', data);
      toast(<EnquiryToast data={data} />, {
        toastId:  `enq-${data.enquiryId || Date.now()}`,
        autoClose: 8000,
        closeOnClick: false,
        style: TOAST_STYLE,
      });
    });

    // ── New listing alert (everyone except the poster) ─────────────────────
    socket.on('new_listing', data => {
      // Don't show the poster a toast about their own listing
      if (data.posterId === userId) return;

      addNotification('new_listing', data);
      toast(<ListingToast data={data} />, {
        toastId:  `listing-${data.postId || Date.now()}`,
        autoClose: 7000,
        closeOnClick: false,
        style: TOAST_STYLE,
      });
    });

    socket.on('disconnect', reason => console.log('[Socket] Disconnected:', reason));

    return () => {
      socket.emit('leave_listings_room');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId, addNotification]);

  // ── 3. Subscribe to Web Push ───────────────────────────────────────────────
  const subscribe = useCallback(async () => {
    if (!('Notification' in window)) {
      toast.error('Your browser does not support notifications.');
      return false;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result !== 'granted') return false;

    try {
      const keyRes = await fetch(`${API_BASE}/api/enquiry/push/vapid-public-key`);
      if (!keyRes.ok) throw new Error('Push not configured on server.');
      const { key } = await keyRes.json();

      let reg = swRegRef.current;
      if (!reg) { reg = await navigator.serviceWorker.ready; swRegRef.current = reg; }

      const pushSub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });

      const saveRes = await fetch(`${API_BASE}/api/enquiry/push/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'auth-token': getToken() },
        body: JSON.stringify({ subscription: pushSub.toJSON() }),
      });
      if (!saveRes.ok) throw new Error('Failed to save subscription on server.');

      setSubscribed(true);
      toast.success('🔔 Push notifications enabled for this device!');
      return true;
    } catch (err) {
      console.error('[Push] Subscribe error:', err);
      toast.error('Could not enable push notifications: ' + err.message);
      return false;
    }
  }, []);

  // ── 4. Unsubscribe ─────────────────────────────────────────────────────────
  const unsubscribe = useCallback(async () => {
    try {
      const reg     = swRegRef.current || await navigator.serviceWorker.ready;
      const pushSub = await reg.pushManager.getSubscription();
      if (!pushSub) { setSubscribed(false); return; }

      await pushSub.unsubscribe();
      await fetch(`${API_BASE}/api/enquiry/push/unsubscribe`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'auth-token': getToken() },
        body: JSON.stringify({ endpoint: pushSub.endpoint }),
      });
      setSubscribed(false);
      toast.info('🔕 Push notifications disabled.');
    } catch (err) {
      console.error('[Push] Unsubscribe error:', err);
    }
  }, []);

  // ── Detect existing push subscription on mount ─────────────────────────────
  useEffect(() => {
    if (!userId || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(reg =>
      reg.pushManager.getSubscription().then(sub => setSubscribed(!!sub))
    );
  }, [userId]);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  const markRead = useCallback(() => setUnreadCount(0), []);

  return {
    permission, subscribed, subscribe, unsubscribe,
    notifications, unreadCount, clearAll, markRead,
  };
}

// ─── Toast style ──────────────────────────────────────────────────────────────
const TOAST_STYLE = { padding: 0, background: 'transparent', boxShadow: 'none' };

// ─── Enquiry toast ────────────────────────────────────────────────────────────
function EnquiryToast({ data }) {
  return (
    <div style={toastWrap('#0a1628', '#162d5a', 'rgba(201,162,39,0.3)')}>
      <div style={iconBox('rgba(201,162,39,0.15)', 'rgba(201,162,39,0.35)')}>🏠</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={toastTitle('#e5c45a')}>New Enquiry on Your Property!</div>
        <div style={toastBody}>
          <strong style={{ color: 'white' }}>{data.enquirerName}</strong>
          {' from '}
          <strong style={{ color: 'white' }}>{data.enquirerCity}</strong>
          {' is interested in '}
          <em style={{ color: '#e5c45a' }}>"{data.postTitle}"</em>
        </div>
        <div style={toastMeta}>
          <span>📞 {data.enquirerContact}</span>
          <span style={{ margin: '0 4px' }}>·</span>
          <span>{new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    </div>
  );
}

// ─── New listing toast ────────────────────────────────────────────────────────
function ListingToast({ data }) {
  const specs = [
    data.bedrooms  && `${data.bedrooms} BHK`,
    data.area      && `${data.area} ${data.areaUnit || 'sqft'}`,
    data.city,
  ].filter(Boolean).join(' · ');

  return (
    <div style={toastWrap('#071a10', '#0d2e1a', 'rgba(37,211,102,0.25)')}>
      {data.primaryImage ? (
        <img
          src={data.primaryImage}
          alt=""
          style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
        />
      ) : (
        <div style={iconBox('rgba(37,211,102,0.12)', 'rgba(37,211,102,0.3)')}>🏡</div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={toastTitle('#4ade80')}>New Listing on Homelan!</div>
        <div style={toastBody}>
          <strong style={{ color: 'white' }}>{data.title}</strong>
        </div>
        <div style={toastMeta}>
          <span style={{ color: '#86efac', fontWeight: 700 }}>{data.formattedPrice}</span>
          {specs && <><span style={{ margin: '0 4px' }}>·</span><span>{specs}</span></>}
        </div>
        <div style={{ ...toastMeta, marginTop: 3 }}>
          <span style={{
            background: 'rgba(37,211,102,0.15)', border: '1px solid rgba(37,211,102,0.25)',
            borderRadius: 4, padding: '1px 6px', fontSize: '0.68rem', fontWeight: 700,
            color: '#4ade80', marginRight: 5,
          }}>
            {data.listingType}
          </span>
          <span>{data.category}</span>
          <span style={{ margin: '0 4px' }}>·</span>
          <span>by {data.ownerName}</span>
        </div>
      </div>
    </div>
  );
}

// ── Shared style helpers ──────────────────────────────────────────────────────
const toastWrap = (bg1, bg2, borderColor) => ({
  background: `linear-gradient(135deg, ${bg1} 0%, ${bg2} 100%)`,
  borderRadius: 14,
  padding: '13px 16px',
  display: 'flex',
  alignItems: 'flex-start',
  gap: 11,
  boxShadow: '0 8px 28px rgba(0,0,0,0.3)',
  border: `1px solid ${borderColor}`,
  minWidth: 290,
  maxWidth: 370,
});

const iconBox = (bg, border) => ({
  width: 44, height: 44, flexShrink: 0,
  background: bg, border: `1.5px solid ${border}`,
  borderRadius: 11,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: '1.3rem',
});

const toastTitle = color => ({
  color, fontWeight: 700, fontSize: '0.82rem',
  marginBottom: 3, fontFamily: 'sans-serif',
});

const toastBody = {
  color: 'rgba(255,255,255,0.85)', fontSize: '0.8rem', lineHeight: 1.4,
};

const toastMeta = {
  marginTop: 5, display: 'flex', alignItems: 'center', flexWrap: 'wrap',
  color: 'rgba(255,255,255,0.45)', fontSize: '0.7rem',
};