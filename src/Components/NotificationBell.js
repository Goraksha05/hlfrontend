// src/Components/NotificationBell.js
//
// Unified notification bell for the Navbar.
// Shows enquiry alerts (for owners/agents) AND new-listing alerts (for everyone).
// Requires useNotifications hook + Socket.IO + VAPID push to be wired up.

import React, { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { useAuth } from '../Context/Authorisation/ContextWithoutOTP';

const OWNER_ROLES = ['PropertyOwner', 'RealEstateAgent'];

// ── Label helpers ─────────────────────────────────────────────────────────────
const TYPE_META = {
  enquiry:     { emoji: '🏠', label: 'Enquiry',     accent: '#e5c45a', pill: '#1a2e0a' },
  new_listing: { emoji: '🏡', label: 'New Listing',  accent: '#4ade80', pill: '#071a10' },
};

export default function NotificationBell() {
  const { user } = useAuth();

  const {
    permission,
    subscribed,
    subscribe,
    unsubscribe,
    notifications = [],   // ✅ default
    unreadCount = 0,
    clearAll,
    markRead = () => {},  // ✅ fallback
  } = useNotifications(user?.id);
  const enquiryCount = notifications.filter(n => n.type === 'enquiry').length;
  const listingCount = notifications.filter(n => n.type === 'new_listing').length;
  const [activeTab, setActiveTab] = useState('all');

  const displayed =
    activeTab === 'all'
      ? notifications
      : activeTab === 'enquiry'
      ? notifications.filter(n => n.type === 'enquiry')
      : notifications.filter(n => n.type === 'new_listing');

  const [panelOpen, setPanelOpen] = useState(false);
  const panelRef = useRef(null);

  const isOwner = OWNER_ROLES.includes(user?.role);

  // ✅ keep ALL hooks before any return
  useEffect(() => {
    const handler = e => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ✅ NOW safe to return conditionally
  if (!user) return null;

  const handleBellClick = () => {
    const opening = !panelOpen;
    setPanelOpen(opening);
    if (opening) markRead();
  };

  return (
    <>
      <style>{`
        /* ── Bell button ── */
        .nb-wrap { position: relative; }

        .nb-bell {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 50%;
          width: 38px; height: 38px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: rgba(255,255,255,0.8);
          transition: background 0.2s, border-color 0.2s;
          position: relative; flex-shrink: 0;
        }
        .nb-bell:hover {
          background: rgba(255,255,255,0.12);
          border-color: rgba(255,255,255,0.25);
        }
        .nb-bell.ringing {
          border-color: rgba(201,162,39,0.5);
          animation: nb-ring 2.8s ease-in-out infinite;
        }
        @keyframes nb-ring {
          0%,100% { transform: rotate(0); }
          5%  { transform: rotate(13deg); }
          10% { transform: rotate(-11deg); }
          15% { transform: rotate(9deg); }
          20% { transform: rotate(-6deg); }
          25% { transform: rotate(0); }
        }

        /* Badge */
        .nb-badge {
          position: absolute; top: -4px; right: -4px;
          background: #e63329; color: white;
          font-size: 0.6rem; font-weight: 800;
          min-width: 17px; height: 17px;
          border-radius: 9px; padding: 0 4px;
          display: flex; align-items: center; justify-content: center;
          border: 2px solid #0a1628;
          animation: nb-pop 0.3s cubic-bezier(0.34,1.56,0.64,1);
          font-family: sans-serif;
        }
        @keyframes nb-pop { from{transform:scale(0)} to{transform:scale(1)} }

        /* ── Panel ── */
        .nb-panel {
          position: absolute; top: calc(100% + 11px); right: 0;
          width: 360px;
          background: white;
          border-radius: 18px;
          box-shadow: 0 20px 56px rgba(0,0,0,0.16), 0 4px 14px rgba(0,0,0,0.08);
          border: 1px solid #e2e8f0;
          z-index: 2000;
          overflow: hidden;
          animation: nb-down 0.18s ease;
        }
        @keyframes nb-down { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:none} }

        /* Header */
        .nb-hdr {
          background: linear-gradient(135deg, #0a1628 0%, #1a3554 100%);
          padding: 16px 18px 0;
        }
        .nb-hdr-top {
          display: flex; align-items: flex-start; justify-content: space-between;
          margin-bottom: 12px;
        }
        .nb-hdr-title { color: white; font-weight: 800; font-size: 0.92rem; line-height: 1.2; }
        .nb-hdr-sub   { color: rgba(255,255,255,0.4); font-size: 0.72rem; margin-top: 2px; }
        .nb-hdr-clear {
          background: none; border: none; color: rgba(255,255,255,0.35);
          cursor: pointer; font-size: 0.74rem; font-family: inherit;
          padding: 2px 6px; border-radius: 5px; transition: color 0.15s;
        }
        .nb-hdr-clear:hover { color: rgba(255,255,255,0.7); }

        /* Tabs */
        .nb-tabs {
          display: flex; gap: 2px;
          border-bottom: none;
        }
        .nb-tab {
          flex: 1; text-align: center;
          padding: 9px 6px;
          font-size: 0.75rem; font-weight: 600;
          color: rgba(255,255,255,0.45);
          border: none; background: none; cursor: pointer;
          border-bottom: 2.5px solid transparent;
          transition: all 0.18s;
          font-family: inherit;
        }
        .nb-tab:hover { color: rgba(255,255,255,0.75); }
        .nb-tab.active { color: #e5c45a; border-bottom-color: #e5c45a; }
        .nb-tab-count {
          display: inline-flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,0.1);
          border-radius: 10px; font-size: 0.65rem; font-weight: 800;
          padding: 1px 6px; margin-left: 4px; vertical-align: middle;
        }
        .nb-tab.active .nb-tab-count { background: rgba(229,196,90,0.2); color: #e5c45a; }

        /* Push toggle strip */
        .nb-push-strip {
          padding: 10px 16px;
          border-bottom: 1px solid #f1f5f9;
          display: flex; align-items: center; gap: 10px;
          background: #fafbff;
        }
        .nb-push-label { flex: 1; font-size: 0.78rem; color: #475569; line-height: 1.3; }
        .nb-push-btn {
          padding: 5px 13px;
          border-radius: 7px; border: none; cursor: pointer;
          font-size: 0.74rem; font-weight: 700; font-family: inherit;
          transition: all 0.18s; white-space: nowrap; flex-shrink: 0;
        }
        .nb-push-btn.on  { background: #e63329; color: white; }
        .nb-push-btn.on:hover { background: #c9241a; }
        .nb-push-btn.off { background: #0a1628; color: white; }
        .nb-push-btn.off:hover { background: #162d5a; }
        .nb-push-btn:disabled { opacity: 0.45; cursor: not-allowed; }

        /* Permission warning */
        .nb-denied {
          background: #fffbeb; border-bottom: 1px solid #fde68a;
          padding: 8px 16px; font-size: 0.75rem; color: #92400e;
          display: flex; gap: 6px;
        }

        /* Notification list */
        .nb-list { max-height: 340px; overflow-y: auto; }
        .nb-list::-webkit-scrollbar { width: 4px; }
        .nb-list::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 2px; }

        /* Item */
        .nb-item {
          display: flex; align-items: flex-start; gap: 11px;
          padding: 12px 16px;
          border-bottom: 1px solid #f8fafc;
          transition: background 0.14s;
        }
        .nb-item:last-child { border-bottom: none; }
        .nb-item:hover { background: #fafbff; }

        .nb-item-thumb {
          width: 42px; height: 42px; flex-shrink: 0;
          border-radius: 10px; overflow: hidden;
          object-fit: cover;
        }
        .nb-item-icon-box {
          width: 42px; height: 42px; flex-shrink: 0;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.25rem;
        }

        .nb-item-body { flex: 1; min-width: 0; }
        .nb-item-row  { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
        .nb-item-pill {
          font-size: 0.62rem; font-weight: 800; padding: 2px 7px;
          border-radius: 4px; text-transform: uppercase; letter-spacing: 0.3px;
          flex-shrink: 0;
        }
        .nb-item-title { font-size: 0.83rem; font-weight: 700; color: #0a1628; }
        .nb-item-sub   { font-size: 0.77rem; color: #475569; line-height: 1.4; }
        .nb-item-meta  {
          margin-top: 4px; font-size: 0.7rem;
          color: #94a3b8; display: flex; align-items: center; gap: 5px; flex-wrap: wrap;
        }

        /* Empty */
        .nb-empty {
          padding: 36px 24px; text-align: center;
          color: #94a3b8; font-size: 0.84rem;
        }
        .nb-empty-icon { font-size: 2.2rem; display: block; margin-bottom: 8px; opacity: 0.35; }
      `}</style>

      <div className="nb-wrap" ref={panelRef}>

        {/* ── Bell button ── */}
        <button
          className={`nb-bell${unreadCount > 0 ? ' ringing' : ''}`}
          onClick={handleBellClick}
          title="Notifications"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          {unreadCount > 0 && (
            <span className="nb-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </button>

        {/* ── Panel ── */}
        {panelOpen && (
          <div className="nb-panel">

            {/* Header + tabs */}
            <div className="nb-hdr">
              <div className="nb-hdr-top">
                <div>
                  <div className="nb-hdr-title">Notifications</div>
                  <div className="nb-hdr-sub">
                    {notifications.length > 0
                      ? `${notifications.length} notification${notifications.length === 1 ? '' : 's'} this session`
                      : 'All caught up!'}
                  </div>
                </div>
                {notifications.length > 0 && (
                  <button className="nb-hdr-clear" onClick={clearAll}>Clear all</button>
                )}
              </div>

              {/* Tabs */}
              <div className="nb-tabs">
                <button
                  className={`nb-tab${activeTab === 'all' ? ' active' : ''}`}
                  onClick={() => setActiveTab('all')}
                >
                  All
                  {notifications.length > 0 && (
                    <span className="nb-tab-count">{notifications.length}</span>
                  )}
                </button>
                {isOwner && (
                  <button
                    className={`nb-tab${activeTab === 'enquiry' ? ' active' : ''}`}
                    onClick={() => setActiveTab('enquiry')}
                  >
                    Enquiries
                    {enquiryCount > 0 && (
                      <span className="nb-tab-count">{enquiryCount}</span>
                    )}
                  </button>
                )}
                <button
                  className={`nb-tab${activeTab === 'new_listing' ? ' active' : ''}`}
                  onClick={() => setActiveTab('new_listing')}
                >
                  New Listings
                  {listingCount > 0 && (
                    <span className="nb-tab-count">{listingCount}</span>
                  )}
                </button>
              </div>
            </div>

            {/* Permission warning */}
            {permission === 'denied' && (
              <div className="nb-denied">
                ⚠️ Notifications blocked in browser settings. Re-enable to receive push alerts.
              </div>
            )}

            {/* Push toggle */}
            <div className="nb-push-strip">
              <span style={{ fontSize: '1.1rem' }}>{subscribed ? '🔔' : '🔕'}</span>
              <span className="nb-push-label">
                {subscribed
                  ? 'Device push notifications active'
                  : permission === 'denied'
                  ? 'Notifications blocked — check browser settings'
                  : 'Enable push to be notified even when the tab is closed'}
              </span>
              {subscribed ? (
                <button className="nb-push-btn on" onClick={unsubscribe}>Disable</button>
              ) : (
                <button
                  className="nb-push-btn off"
                  onClick={subscribe}
                  disabled={permission === 'denied'}
                >
                  Enable
                </button>
              )}
            </div>

            {/* Notification list */}
            <div className="nb-list">
              {displayed.length === 0 ? (
                <div className="nb-empty">
                  <span className="nb-empty-icon">
                    {activeTab === 'enquiry' ? '📋' : activeTab === 'new_listing' ? '🏡' : '🔔'}
                  </span>
                  {activeTab === 'enquiry'
                    ? 'Enquiries on your properties will appear here'
                    : activeTab === 'new_listing'
                    ? 'New property listings will appear here'
                    : 'Notifications will appear here in real time'}
                </div>
              ) : (
                displayed.map(n => (
                  <NotifItem key={n.id} notif={n} />
                ))
              )}
            </div>

          </div>
        )}
      </div>
    </>
  );
}

// ── Single notification row ───────────────────────────────────────────────────
function NotifItem({ notif }) {
  const { type, data, ts } = notif;
  const meta = TYPE_META[type] || TYPE_META.new_listing;

  const timeStr = ts
    ? new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : '';

  if (type === 'enquiry') {
    return (
      <div className="nb-item">
        <div
          className="nb-item-icon-box"
          style={{ background: 'rgba(201,162,39,0.1)', border: '1.5px solid rgba(201,162,39,0.2)' }}
        >
          🏠
        </div>
        <div className="nb-item-body">
          <div className="nb-item-row">
            <span
              className="nb-item-pill"
              style={{ background: 'rgba(201,162,39,0.12)', color: '#b8891a' }}
            >
              Enquiry
            </span>
          </div>
          <div className="nb-item-title">{data.enquirerName} — {data.enquirerCity}</div>
          <div className="nb-item-sub">
            Interested in <em>"{data.postTitle}"</em>
          </div>
          <div className="nb-item-meta">
            {data.enquirerContact && <span>📞 {data.enquirerContact}</span>}
            {data.enquirerContact && <span>·</span>}
            <span>{timeStr}</span>
          </div>
        </div>
      </div>
    );
  }

  // new_listing
  return (
    <div className="nb-item">
      {data.primaryImage ? (
        <img src={data.primaryImage} alt="" className="nb-item-thumb" />
      ) : (
        <div
          className="nb-item-icon-box"
          style={{ background: 'rgba(37,211,102,0.08)', border: '1.5px solid rgba(37,211,102,0.18)' }}
        >
          🏡
        </div>
      )}
      <div className="nb-item-body">
        <div className="nb-item-row">
          <span
            className="nb-item-pill"
            style={{ background: 'rgba(37,211,102,0.1)', color: '#16a34a' }}
          >
            {meta.data.listingType}
          </span>
          <span
            className="nb-item-pill"
            style={{ background: '#f1f5f9', color: '#475569' }}
          >
            {meta.data.category}
          </span>
        </div>
        <div className="nb-item-title">{data.title}</div>
        <div className="nb-item-sub" style={{ color: '#16a34a', fontWeight: 600 }}>
          {data.formattedPrice}
          {data.bedrooms && ` · ${data.bedrooms} BHK`}
          {data.city && ` · ${data.city}`}
        </div>
        <div className="nb-item-meta">
          <span>by {data.ownerName}</span>
          <span>·</span>
          <span>{timeStr}</span>
        </div>
      </div>
    </div>
  );
}