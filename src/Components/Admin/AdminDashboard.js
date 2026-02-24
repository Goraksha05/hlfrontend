import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../../Context/Authorisation/AuthContext';
import { useAuth } from '../../Context/Authorisation/ContextWithoutOTP';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const getToken = () => localStorage.getItem('pv_token') || localStorage.getItem('token');

const useFetch = (endpoint) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    fetch(`${API_BASE}${endpoint}`, { headers: { 'auth-token': getToken() } })
      .then(r => r.json()).then(d => setData(d)).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [endpoint]);
  return { data, loading, error };
};

// ── Stats Overview ─────────────────────────────────────────────────────────────
const StatsPage = () => {
  const { data, loading } = useFetch('/admin/stats');
  const stats = data?.stats || {};

  return (
    <div>
      <h2 className="ad-page-title">Dashboard Overview</h2>
      {loading ? (
        <div className="ad-loading">Loading stats...</div>
      ) : (
        <>
          <div className="ad-stats-grid">
            {[
              { icon: '👥', label: 'Total Users', val: stats.totalUsers, color: '#3b82f6' },
              { icon: '🏠', label: 'Total Listings', val: stats.totalPosts, color: '#10b981' },
              { icon: '📋', label: 'Enquiries', val: stats.totalEnquiries, color: '#f59e0b' },
              { icon: '✅', label: 'Active Listings', val: stats.activeListings, color: '#8b5cf6' },
              { icon: '⭐', label: 'Featured', val: stats.featuredListings, color: '#c9a227' },
            ].map(s => (
              <div key={s.label} className="ad-stat-card">
                <div className="ad-stat-icon" style={{ background: `${s.color}18`, color: s.color }}>{s.icon}</div>
                <div className="ad-stat-val">{s.val ?? '–'}</div>
                <div className="ad-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="ad-recent-grid">
            <div className="ad-recent-card">
              <h4>Recent Enquiries</h4>
              <div className="ad-table-wrap">
                <table className="ad-table">
                  <thead><tr><th>Name</th><th>Contact</th><th>Property</th><th>Date</th></tr></thead>
                  <tbody>
                    {data?.recentEnquiries?.map(e => (
                      <tr key={e._id}>
                        <td>{e.name}</td>
                        <td>{e.contact}</td>
                        <td>{e.postId?.title?.slice(0,30) || 'N/A'}</td>
                        <td>{new Date(e.createdAt).toLocaleDateString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="ad-recent-card">
              <h4>Recent Users</h4>
              <div className="ad-table-wrap">
                <table className="ad-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                  <tbody>
                    {data?.recentUsers?.map(u => (
                      <tr key={u._id}>
                        <td>{u.name}</td>
                        <td style={{ fontSize: '0.78rem' }}>{u.email}</td>
                        <td><span className="ad-role-badge">{u.role?.replace('Property','')}</span></td>
                        <td>{new Date(u.date).toLocaleDateString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ── Enquiry Report ─────────────────────────────────────────────────────────────
const EnquiryReport = () => {
  const { data, loading } = useFetch('/enquiry/report?limit=50');
  const enquiries = data?.enquiries || [];

  const exportCSV = () => {
    const rows = [
      ['Name', 'Contact', 'Email', 'City', 'State', 'Property', 'Status', 'Date'],
      ...enquiries.map(e => [e.name, e.contact, e.email || '', e.city, e.state || '', e.postId?.title || '', e.status, new Date(e.createdAt).toLocaleString('en-IN')])
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = `enquiries_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h2 className="ad-page-title" style={{ margin: 0 }}>Enquiry Report</h2>
        <button className="ad-btn" onClick={exportCSV}>📥 Export CSV</button>
      </div>
      {loading ? <div className="ad-loading">Loading...</div> : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>#</th><th>Name</th><th>Contact</th><th>City</th><th>Property</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {enquiries.map((e, i) => (
                <tr key={e._id}>
                  <td style={{ color: '#94a3b8' }}>{i+1}</td>
                  <td>{e.name}</td>
                  <td>{e.contact}</td>
                  <td>{e.city}</td>
                  <td style={{ fontSize: '0.8rem', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.postId?.title || 'N/A'}</td>
                  <td><span className={`ad-status-badge ${e.status?.toLowerCase()}`}>{e.status}</span></td>
                  <td style={{ fontSize: '0.78rem' }}>{new Date(e.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
              {enquiries.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#94a3b8', padding: '40px' }}>No enquiries found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ── Company Phones ─────────────────────────────────────────────────────────────
const CompanyPhones = () => {
  const { data, loading } = useFetch('/admin/company-phones');
  const [editing, setEditing] = useState(null);
  const [newNumbers, setNewNumbers] = useState('');

  const handleSave = async (userId) => {
    const numbers = newNumbers.split('\n').map(n => n.trim()).filter(Boolean);
    const res = await fetch(`${API_BASE}/admin/company-phones`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'auth-token': getToken() },
      body: JSON.stringify({ userId, numbers })
    });
    if (res.ok) { alert('Updated!'); setEditing(null); window.location.reload(); }
    else alert('Update failed');
  };

  return (
    <div>
      <h2 className="ad-page-title">Company Phone Numbers</h2>
      {loading ? <div className="ad-loading">Loading...</div> : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Name</th><th>Phone Numbers</th><th>Actions</th></tr></thead>
            <tbody>
              {data?.data?.map(u => (
                <tr key={u.userId}>
                  <td><strong>{u.name}</strong></td>
                  <td>
                    {editing === u.userId ? (
                      <textarea value={newNumbers} onChange={e => setNewNumbers(e.target.value)} rows={3} style={{ width: '100%', padding: '6px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontFamily: 'monospace', fontSize: '0.85rem' }} placeholder="One number per line" />
                    ) : (
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {u.numbers.map((n, i) => <span key={i} style={{ background: '#f1f5f9', borderRadius: 6, padding: '3px 8px', fontSize: '0.82rem', fontFamily: 'monospace' }}>{n}</span>)}
                      </div>
                    )}
                  </td>
                  <td>
                    {editing === u.userId ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="ad-btn" onClick={() => handleSave(u.userId)}>Save</button>
                        <button className="ad-btn-outline" onClick={() => setEditing(null)}>Cancel</button>
                      </div>
                    ) : (
                      <button className="ad-btn-outline" onClick={() => { setEditing(u.userId); setNewNumbers(u.numbers.join('\n')); }}>Edit</button>
                    )}
                  </td>
                </tr>
              ))}
              {!data?.data?.length && <tr><td colSpan={3} style={{ textAlign: 'center', color: '#94a3b8', padding: '40px' }}>No data found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ── Main AdminDashboard ────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // const [mobileNav, setMobileNav] = useState(false);

  const navItems = [
    { path: '/admin/dashboard', label: 'Overview', icon: '📊' },
    { path: '/admin/dashboard/enquiries', label: 'Enquiries', icon: '📋' },
    { path: '/admin/dashboard/company-phones', label: 'Company Phones', icon: '📞' },
  ];

  const isActive = (path) => path === '/admin/dashboard'
    ? location.pathname === '/admin/dashboard'
    : location.pathname.startsWith(path);

  return (
    <>
      <style>{`
        .ad-shell { display: flex; min-height: 100vh; background: #f8fafc; font-family: 'DM Sans', sans-serif; }
        .ad-sidebar {
          width: 240px; background: #0a1628; flex-shrink: 0;
          display: flex; flex-direction: column;
          position: sticky; top: 0; height: 100vh; overflow-y: auto;
        }
        @media (max-width: 768px) { .ad-sidebar { display: none; } }
        .ad-sidebar-logo { padding: 24px 20px 16px; border-bottom: 1px solid rgba(255,255,255,0.07); }
        .ad-sidebar-logo-text { font-family: 'Playfair Display', Georgia, serif; font-size: 1.3rem; font-weight: 700; color: white; }
        .ad-sidebar-logo-text span { color: #e5c45a; }
        .ad-sidebar-sub { font-size: 0.72rem; color: rgba(255,255,255,0.4); margin-top: 2px; text-transform: uppercase; letter-spacing: 1px; }
        .ad-nav { padding: 16px 12px; flex: 1; }
        .ad-nav-label { font-size: 0.68rem; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 1.5px; font-weight: 700; padding: 0 8px; margin-bottom: 6px; }
        .ad-nav-link { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; color: rgba(255,255,255,0.6); font-size: 0.88rem; font-weight: 500; text-decoration: none; margin-bottom: 3px; transition: all 0.2s; cursor: pointer; border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif; }
        .ad-nav-link:hover { background: rgba(255,255,255,0.06); color: white; }
        .ad-nav-link.active { background: rgba(201,162,39,0.15); color: #e5c45a; }
        .ad-nav-icon { font-size: 1rem; width: 20px; text-align: center; }
        .ad-sidebar-footer { padding: 16px 12px; border-top: 1px solid rgba(255,255,255,0.07); }
        .ad-user-chip { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: rgba(255,255,255,0.04); border-radius: 10px; }
        .ad-user-avatar { width: 32px; height: 32px; background: linear-gradient(135deg,#c9a227,#e5c45a); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem; color: #0a1628; }
        .ad-user-info { flex: 1; overflow: hidden; }
        .ad-user-name { color: white; font-size: 0.82rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ad-user-role { color: rgba(255,255,255,0.35); font-size: 0.7rem; }
        .ad-logout-btn { background: none; border: none; color: rgba(255,255,255,0.4); cursor: pointer; font-size: 1rem; transition: color 0.2s; padding: 2px; }
        .ad-logout-btn:hover { color: #ff6b6b; }

        .ad-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
        .ad-topbar { background: white; border-bottom: 1px solid #e2e8f0; padding: 14px 24px; display: flex; align-items: center; gap: 12px; }
        .ad-topbar h3 { font-size: 0.9rem; font-weight: 700; color: #0a1628; margin: 0; }
        .ad-back-btn { background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 0.85rem; display: flex; align-items: center; gap: 6px; font-family: 'DM Sans', sans-serif; }
        .ad-back-btn:hover { color: #0a1628; }
        .ad-content { flex: 1; padding: 28px; overflow-y: auto; }
        .ad-page-title { font-family: 'Playfair Display', Georgia, serif; font-size: 1.5rem; font-weight: 700; color: #0a1628; margin-bottom: 24px; }
        .ad-loading { padding: 60px; text-align: center; color: #94a3b8; }

        .ad-stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 16px; margin-bottom: 28px; }
        .ad-stat-card { background: white; border-radius: 14px; padding: 18px; border: 1px solid #e2e8f0; }
        .ad-stat-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; margin-bottom: 12px; }
        .ad-stat-val { font-family: 'Playfair Display', Georgia, serif; font-size: 1.8rem; font-weight: 700; color: #0a1628; }
        .ad-stat-label { font-size: 0.78rem; color: #94a3b8; margin-top: 2px; }

        .ad-recent-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        @media (max-width: 900px) { .ad-recent-grid { grid-template-columns: 1fr; } }
        .ad-recent-card { background: white; border-radius: 14px; border: 1px solid #e2e8f0; overflow: hidden; }
        .ad-recent-card h4 { padding: 16px 20px 12px; font-size: 0.9rem; font-weight: 700; color: #0a1628; border-bottom: 1px solid #f1f5f9; margin: 0; }
        
        .ad-table-wrap { background: white; border-radius: 14px; border: 1px solid #e2e8f0; overflow: auto; }
        .ad-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
        .ad-table th { padding: 12px 16px; background: #f8fafc; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; text-align: left; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
        .ad-table td { padding: 12px 16px; border-bottom: 1px solid #f1f5f9; color: #374151; vertical-align: middle; }
        .ad-table tbody tr:last-child td { border-bottom: none; }
        .ad-table tbody tr:hover td { background: #fafafa; }

        .ad-role-badge { background: #eff6ff; color: #2563eb; border-radius: 6px; padding: 2px 8px; font-size: 0.72rem; font-weight: 700; }
        .ad-status-badge { border-radius: 6px; padding: 3px 8px; font-size: 0.72rem; font-weight: 700; }
        .ad-status-badge.new { background: #fff7ed; color: #ea580c; }
        .ad-status-badge.contacted { background: #eff6ff; color: #2563eb; }
        .ad-status-badge.visited { background: #f0fdf4; color: #16a34a; }
        .ad-status-badge.closed { background: #f8fafc; color: #64748b; }

        .ad-btn { background: linear-gradient(135deg,#0a1628,#1a3a5c); color: white; border: none; padding: 8px 16px; border-radius: 8px; font-size: 0.84rem; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .ad-btn:hover { opacity: 0.9; }
        .ad-btn-outline { background: white; border: 1.5px solid #e2e8f0; color: #374151; padding: 7px 14px; border-radius: 8px; font-size: 0.84rem; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .ad-btn-outline:hover { border-color: #c9a227; color: #c9a227; }
      `}</style>

      <div className="ad-shell">
        {/* Sidebar */}
        <aside className="ad-sidebar">
          <div className="ad-sidebar-logo">
            <div className="ad-sidebar-logo-text">Prop<span>Vista</span></div>
            <div className="ad-sidebar-sub">Admin Panel</div>
          </div>

          <nav className="ad-nav">
            <div className="ad-nav-label" style={{ marginBottom: 10 }}>Navigation</div>
            {navItems.map(item => (
              <Link key={item.path} to={item.path} className={`ad-nav-link ${isActive(item.path) ? 'active' : ''}`}>
                <span className="ad-nav-icon">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ad-sidebar-footer">
            <div className="ad-user-chip">
              <div className="ad-user-avatar">{user?.name?.charAt(0) || 'A'}</div>
              <div className="ad-user-info">
                <div className="ad-user-name">{user?.name || 'Admin'}</div>
                <div className="ad-user-role">Administrator</div>
              </div>
              <button className="ad-logout-btn" onClick={() => { logout(); navigate('/login'); }} title="Logout">🚪</button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="ad-main">
          <div className="ad-topbar">
            <button className="ad-back-btn" onClick={() => navigate('/home')}>← Back to Site</button>
            <h3>PropVista Admin</h3>
          </div>
          <div className="ad-content">
            <Routes>
              <Route index element={<StatsPage />} />
              <Route path="enquiries" element={<EnquiryReport />} />
              <Route path="company-phones" element={<CompanyPhones />} />
            </Routes>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;