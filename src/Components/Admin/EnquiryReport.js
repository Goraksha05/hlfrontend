// EnquiryReport.js — Post-wise Enquiry Report
import React, { useEffect, useState, useCallback } from 'react';

const _BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000')
  .replace(/\/+$/, '').replace(/\/api$/, '');
const API_BASE = `${_BASE}/api`;
const getToken = () => localStorage.getItem('pv_token') || localStorage.getItem('token');

const EnquiryReport = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Drill-down state
  const [selectedPost, setSelectedPost] = useState(null); // { postId, title }
  const [drillEnquiries, setDrillEnquiries] = useState([]);
  const [drillLoading, setDrillLoading] = useState(false);

  const LIMIT = 15;

  // ── Fetch post-wise summary ────────────────────────────────────────────────
  const fetchPostwise = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const url = `${API_BASE}/admin/enquiries/postwise?page=${p}&limit=${LIMIT}`;
      const res = await fetch(url, { headers: { 'auth-token': getToken() } });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
      const data = await res.json();
      if (data.success) {
        setPosts(data.data || []);
        setTotalPages(data.pages || 1);
        setTotal(data.total || 0);
      }
    } catch (err) {
      console.error('Failed to fetch postwise enquiries:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPostwise(page);
  }, [fetchPostwise, page]);

  // ── Drill-down: fetch all enquiries for one post ───────────────────────────
  const openDrillDown = async (postId, postTitle) => {
    setSelectedPost({ postId, title: postTitle });
    setDrillLoading(true);
    try {
      const url = `${API_BASE}/admin/enquiries/postwise/${postId}`;
      const res = await fetch(url, { headers: { 'auth-token': getToken() } });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
      const data = await res.json();
      if (data.success) setDrillEnquiries(data.enquiries || []);
    } catch (err) {
      console.error('Failed to fetch post enquiries:', err);
    } finally {
      setDrillLoading(false);
    }
  };

  const closeDrillDown = () => {
    setSelectedPost(null);
    setDrillEnquiries([]);
  };

  // ── CSV export for drill-down ──────────────────────────────────────────────
  const exportDrillCSV = () => {
    const rows = [
      ['Name', 'Contact', 'City', 'State', 'Status', 'Date'],
      ...drillEnquiries.map(e => [
        e.name, e.contact, e.city, e.state || '', e.status,
        new Date(e.createdAt).toLocaleString('en-IN')
      ])
    ];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = `enquiries_${selectedPost?.title?.slice(0, 30).replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  // ── CSV export for full summary ────────────────────────────────────────────
  const exportSummaryCSV = () => {
    const rows = [
      ['Rank', 'Property Title', 'City', 'Type', 'Total Enquiries', 'New', 'Contacted', 'Latest Enquiry', 'Latest From'],
      ...posts.map((p, i) => [
        i + 1,
        p.post?.title || 'N/A',
        p.post?.city || '',
        p.post?.propertyType || '',
        p.enquiryCount,
        p.newCount,
        p.contactedCount,
        new Date(p.latestEnquiryDate).toLocaleDateString('en-IN'),
        p.latestEnquiryName
      ])
    ];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = `postwise_enquiry_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const rankColor = (i) => {
    if (i === 0) return { bg: '#fef9ec', border: '#f59e0b', text: '#b45309', medal: '🥇' };
    if (i === 1) return { bg: '#f8fafc', border: '#94a3b8', text: '#475569', medal: '🥈' };
    if (i === 2) return { bg: '#fff7f0', border: '#fb923c', text: '#c2410c', medal: '🥉' };
    return { bg: 'white', border: '#e2e8f0', text: '#374151', medal: null };
  };

  const maxCount = posts[0]?.enquiryCount || 1;

  // ════════════════════════════════════════════════════════════════════════════
  return (
    <>
      <style>{`
        .er-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .er-title { font-family: 'Playfair Display', Georgia, serif; font-size: 1.5rem; font-weight: 700; color: #0a1628; margin: 0; }
        .er-subtitle { font-size: 0.8rem; color: #94a3b8; margin-top: 2px; }
        .er-actions { display: flex; gap: 8px; flex-wrap: wrap; }

        .er-summary-bar { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
        .er-summary-chip { background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 18px; display: flex; flex-direction: column; gap: 2px; min-width: 130px; }
        .er-summary-chip-val { font-family: 'Playfair Display', Georgia, serif; font-size: 1.5rem; font-weight: 700; color: #0a1628; }
        .er-summary-chip-label { font-size: 0.74rem; color: #94a3b8; }

        .er-table-wrap { background: white; border-radius: 14px; border: 1px solid #e2e8f0; overflow: auto; }
        .er-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
        .er-table th { padding: 12px 16px; background: #f8fafc; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; text-align: left; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
        .er-table td { padding: 12px 16px; border-bottom: 1px solid #f1f5f9; color: #374151; vertical-align: middle; }
        .er-table tbody tr:last-child td { border-bottom: none; }
        .er-table tbody tr:hover td { background: #fafbff; }

        .er-bar-wrap { width: 100%; background: #f1f5f9; border-radius: 99px; height: 7px; margin-top: 5px; }
        .er-bar { height: 7px; border-radius: 99px; background: linear-gradient(90deg, #0a1628, #c9a227); transition: width 0.4s; }

        .er-badge { display: inline-block; border-radius: 6px; padding: 2px 8px; font-size: 0.72rem; font-weight: 700; }
        .er-badge-new { background: #fff7ed; color: #ea580c; }
        .er-badge-contacted { background: #eff6ff; color: #2563eb; }
        .er-badge-type { background: #f1f5f9; color: #475569; }

        .er-view-btn { background: none; border: 1.5px solid #e2e8f0; color: #374151; padding: 5px 12px; border-radius: 8px; font-size: 0.78rem; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s; white-space: nowrap; }
        .er-view-btn:hover { border-color: #c9a227; color: #c9a227; }

        .er-pagination { display: flex; align-items: center; gap: 8px; justify-content: flex-end; margin-top: 16px; flex-wrap: wrap; }
        .er-page-btn { background: white; border: 1.5px solid #e2e8f0; color: #374151; padding: 6px 14px; border-radius: 8px; font-size: 0.82rem; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .er-page-btn:hover:not(:disabled) { border-color: #0a1628; color: #0a1628; }
        .er-page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .er-page-btn.active { background: #0a1628; color: white; border-color: #0a1628; }
        .er-page-info { font-size: 0.8rem; color: #94a3b8; }

        /* ── Drill-down modal ── */
        .er-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .er-modal { background: white; border-radius: 18px; width: 100%; max-width: 780px; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.18); }
        .er-modal-header { padding: 20px 24px 16px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
        .er-modal-title { font-family: 'Playfair Display', Georgia, serif; font-size: 1.1rem; font-weight: 700; color: #0a1628; }
        .er-modal-sub { font-size: 0.78rem; color: #94a3b8; margin-top: 2px; }
        .er-modal-close { background: none; border: none; font-size: 1.3rem; color: #94a3b8; cursor: pointer; line-height: 1; flex-shrink: 0; }
        .er-modal-close:hover { color: #0a1628; }
        .er-modal-body { overflow-y: auto; flex: 1; padding: 20px 24px; }
        .er-modal-footer { padding: 14px 24px; border-top: 1px solid #f1f5f9; display: flex; justify-content: flex-end; gap: 8px; }

        .er-btn { background: linear-gradient(135deg,#0a1628,#1a3a5c); color: white; border: none; padding: 8px 16px; border-radius: 8px; font-size: 0.84rem; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: opacity 0.2s; }
        .er-btn:hover { opacity: 0.9; }
        .er-loading { padding: 60px; text-align: center; color: #94a3b8; }

        .er-status-badge { border-radius: 6px; padding: 3px 8px; font-size: 0.72rem; font-weight: 700; }
        .er-status-badge.new { background: #fff7ed; color: #ea580c; }
        .er-status-badge.contacted { background: #eff6ff; color: #2563eb; }
        .er-status-badge.visited { background: #f0fdf4; color: #16a34a; }
        .er-status-badge.closed { background: #f8fafc; color: #64748b; }

        .er-rank-medal { font-size: 1rem; margin-right: 4px; }
        .er-empty { padding: 60px; text-align: center; color: #94a3b8; }
      `}</style>

      {/* ── Drill-down Modal ──────────────────────────────────────────────── */}
      {selectedPost && (
        <div className="er-overlay" onClick={closeDrillDown}>
          <div className="er-modal" onClick={e => e.stopPropagation()}>
            <div className="er-modal-header">
              <div>
                <div className="er-modal-title">📋 {selectedPost.title}</div>
                <div className="er-modal-sub">
                  All enquiries for this property ({drillEnquiries.length} total)
                </div>
              </div>
              <button className="er-modal-close" onClick={closeDrillDown}>✕</button>
            </div>

            <div className="er-modal-body">
              {drillLoading ? (
                <div className="er-loading">Loading enquiries...</div>
              ) : drillEnquiries.length === 0 ? (
                <div className="er-empty">No enquiries found for this property.</div>
              ) : (
                <div className="er-table-wrap">
                  <table className="er-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Contact</th>
                        <th>City</th>
                        <th>State</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {drillEnquiries.map((e, i) => (
                        <tr key={e._id}>
                          <td style={{ color: '#94a3b8' }}>{i + 1}</td>
                          <td><strong>{e.name}</strong></td>
                          <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{e.contact}</td>
                          <td>{e.city}</td>
                          <td>{e.state || '—'}</td>
                          <td>
                            <span className={`er-status-badge ${e.status?.toLowerCase()}`}>
                              {e.status}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {new Date(e.createdAt).toLocaleDateString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="er-modal-footer">
              <button className="er-btn" onClick={exportDrillCSV} disabled={drillEnquiries.length === 0}>
                📥 Export CSV
              </button>
              <button className="er-btn" style={{ background: '#f1f5f9', color: '#374151' }} onClick={closeDrillDown}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Main Report ───────────────────────────────────────────────────── */}
      <div className="er-header">
        <div>
          <h2 className="er-title">Post-wise Enquiry Report</h2>
          <div className="er-subtitle">
            Properties ranked by total enquiries received — click any row to see individual enquiries
          </div>
        </div>
        <div className="er-actions">
          <button className="er-btn" onClick={exportSummaryCSV} disabled={posts.length === 0}>
            📥 Export CSV
          </button>
        </div>
      </div>

      {/* ── Summary chips ─────────────────────────────────────────────────── */}
      {!loading && posts.length > 0 && (
        <div className="er-summary-bar">
          <div className="er-summary-chip">
            <span className="er-summary-chip-val">{total}</span>
            <span className="er-summary-chip-label">Properties with Enquiries</span>
          </div>
          <div className="er-summary-chip">
            <span className="er-summary-chip-val">{posts[0]?.enquiryCount ?? '—'}</span>
            <span className="er-summary-chip-label">Most Enquiries (Top Property)</span>
          </div>
          <div className="er-summary-chip">
            <span className="er-summary-chip-val">{posts[0]?.post?.title?.slice(0, 18) || '—'}{posts[0]?.post?.title?.length > 18 ? '…' : ''}</span>
            <span className="er-summary-chip-label">Top Property</span>
          </div>
          <div className="er-summary-chip">
            <span className="er-summary-chip-val">
              {posts.reduce((s, p) => s + (p.newCount || 0), 0)}
            </span>
            <span className="er-summary-chip-label">New (Uncontacted) on Page</span>
          </div>
        </div>
      )}

      {/* ── Table ─────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="er-loading">Loading report...</div>
      ) : posts.length === 0 ? (
        <div className="er-empty">No enquiries found.</div>
      ) : (
        <>
          <div className="er-table-wrap">
            <table className="er-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Property</th>
                  <th>Type</th>
                  <th>Total Enquiries</th>
                  <th>Breakdown</th>
                  <th>Latest Enquiry</th>
                  <th>Latest From</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p, i) => {
                  const rank = ((page - 1) * LIMIT) + i;
                  const { bg, border, text, medal } = rankColor(rank);
                  const pct = Math.round((p.enquiryCount / maxCount) * 100);
                  return (
                    <tr key={p.postId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {medal && <span className="er-rank-medal">{medal}</span>}
                          <span style={{
                            background: bg, border: `1.5px solid ${border}`, color: text,
                            borderRadius: 8, padding: '3px 10px', fontWeight: 700, fontSize: '0.82rem'
                          }}>
                            #{rank + 1}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#0a1628', maxWidth: 220 }}>
                          {p.post?.title || 'Deleted Post'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 }}>
                          📍 {p.post?.city || '—'} &nbsp;·&nbsp; {p.post?.listingType || '—'}
                        </div>
                      </td>
                      <td>
                        <span className="er-badge er-badge-type">
                          {p.post?.propertyType || '—'}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.3rem', fontWeight: 700, color: '#0a1628' }}>
                          {p.enquiryCount}
                        </div>
                        <div className="er-bar-wrap">
                          <div className="er-bar" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {p.newCount > 0 && (
                            <span className="er-badge er-badge-new">🔴 {p.newCount} New</span>
                          )}
                          {p.contactedCount > 0 && (
                            <span className="er-badge er-badge-contacted">🔵 {p.contactedCount} Contacted</span>
                          )}
                          {p.newCount === 0 && p.contactedCount === 0 && (
                            <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>All closed</span>
                          )}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {new Date(p.latestEnquiryDate).toLocaleDateString('en-IN')}
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{p.latestEnquiryName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{p.latestEnquiryCity}</div>
                      </td>
                      <td>
                        <button className="er-view-btn" onClick={() => openDrillDown(p.postId, p.post?.title)}>
                          View All →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ──────────────────────────────────────────────── */}
          <div className="er-pagination">
            <span className="er-page-info">
              Page {page} of {totalPages} &nbsp;·&nbsp; {total} properties
            </span>
            <button className="er-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
              .reduce((acc, n, idx, arr) => {
                if (idx > 0 && n - arr[idx - 1] > 1) acc.push('…');
                acc.push(n);
                return acc;
              }, [])
              .map((item, idx) =>
                item === '…'
                  ? <span key={`ellipsis-${idx}`} className="er-page-info">…</span>
                  : <button key={item} className={`er-page-btn ${page === item ? 'active' : ''}`} onClick={() => setPage(item)}>{item}</button>
              )
            }
            <button className="er-page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
              Next →
            </button>
          </div>
        </>
      )}
    </>
  );
};

export default EnquiryReport;