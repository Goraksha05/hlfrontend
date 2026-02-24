import React, { useState, useEffect } from 'react';
import EnquiryModal from '../Modals/EnquiryModal';

const formatPrice = (price, listingType) => {
  const suffix = listingType === 'Rent' ? '/mo' : '';
  if (!price) return 'Price on Request';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr${suffix}`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L${suffix}`;
  return `₹${Number(price).toLocaleString('en-IN')}${suffix}`;
};

const PropertyDetailModal = ({ post, onClose }) => {
  const [imgIdx, setImgIdx] = useState(0);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const media = post?.media || [];
  const images = media.filter(m => m.type !== 'video');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  if (!post) return null;

  const owner = post.user_id;
  const contactNumbers = owner?.companyphone?.length > 0 ? owner.companyphone : [];

  return (
    <>
      <style>{`
        .pdm-overlay { position: fixed; inset: 0; z-index: 1500; background: rgba(10,22,40,0.8); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 20px; animation: pdmFade 0.2s ease; }
        @keyframes pdmFade { from { opacity: 0; } to { opacity: 1; } }
        .pdm-modal { background: white; border-radius: 20px; width: 100%; max-width: 960px; max-height: 92vh; overflow-y: auto; box-shadow: 0 32px 80px rgba(0,0,0,0.3); animation: pdmSlide 0.25s cubic-bezier(0.4,0,0.2,1); }
        @keyframes pdmSlide { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
        .pdm-header { position: sticky; top: 0; z-index: 10; background: white; border-bottom: 1px solid #f1f5f9; padding: 14px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .pdm-header-title { font-size: 0.9rem; font-weight: 600; color: #0a1628; }
        .pdm-close { background: #f8fafc; border: none; border-radius: 50%; width: 36px; height: 36px; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #475569; transition: all 0.2s; flex-shrink: 0; }
        .pdm-close:hover { background: #e2e8f0; }
        .pdm-layout { display: grid; grid-template-columns: 1fr 320px; }
        @media (max-width: 720px) { .pdm-layout { grid-template-columns: 1fr; } }
        
        .pdm-left { padding: 20px; }
        .pdm-gallery { border-radius: 14px; overflow: hidden; position: relative; aspect-ratio: 16/10; background: #f5f5f5; margin-bottom: 14px; }
        .pdm-main-img { width: 100%; height: 100%; object-fit: cover; }
        .pdm-no-img { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #f5f0e8; font-size: 4rem; }
        .pdm-gallery-nav { position: absolute; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,0.9); border: none; border-radius: 50%; width: 36px; height: 36px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
        .pdm-gallery-nav:hover { background: white; transform: translateY(-50%) scale(1.1); }
        .pdm-gallery-l { left: 12px; }
        .pdm-gallery-r { right: 12px; }
        .pdm-gallery-count { position: absolute; bottom: 12px; right: 12px; background: rgba(0,0,0,0.6); color: white; font-size: 0.78rem; padding: 4px 10px; border-radius: 100px; }
        .pdm-thumbs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
        .pdm-thumbs::-webkit-scrollbar { height: 4px; }
        .pdm-thumbs::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 2px; }
        .pdm-thumb { width: 64px; height: 48px; flex-shrink: 0; border-radius: 8px; overflow: hidden; cursor: pointer; border: 2.5px solid transparent; transition: all 0.2s; }
        .pdm-thumb.active { border-color: #c9a227; }
        .pdm-thumb img { width: 100%; height: 100%; object-fit: cover; }

        .pdm-badges { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }
        .pdm-badge { padding: 4px 10px; border-radius: 6px; font-size: 0.72rem; font-weight: 700; }
        .pdm-price-row { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; margin-bottom: 6px; }
        .pdm-price { font-family: 'Playfair Display', Georgia, serif; font-size: 2rem; font-weight: 700; color: #0a1628; }
        .pdm-per-sqft { font-size: 0.85rem; color: #64748b; }
        .pdm-title { font-size: 1.25rem; font-weight: 700; color: #1e293b; margin-bottom: 6px; }
        .pdm-location { display: flex; align-items: center; gap: 5px; color: #64748b; font-size: 0.88rem; margin-bottom: 16px; }
        
        .pdm-specs-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; }
        @media (max-width: 480px) { .pdm-specs-grid { grid-template-columns: repeat(2, 1fr); } }
        .pdm-spec-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px; text-align: center; }
        .pdm-spec-icon { font-size: 1.2rem; margin-bottom: 4px; }
        .pdm-spec-val { font-weight: 700; font-size: 0.88rem; color: #0a1628; }
        .pdm-spec-key { font-size: 0.72rem; color: #94a3b8; margin-top: 2px; }
        
        .pdm-tabs { display: flex; gap: 0; border-bottom: 1px solid #e2e8f0; margin-bottom: 16px; }
        .pdm-tab { padding: 10px 16px; font-size: 0.85rem; font-weight: 600; color: #94a3b8; border: none; background: none; cursor: pointer; border-bottom: 2.5px solid transparent; transition: all 0.2s; font-family: 'DM Sans', sans-serif; }
        .pdm-tab.active { color: #0a1628; border-bottom-color: #c9a227; }
        .pdm-section-title { font-size: 0.85rem; font-weight: 700; color: #374151; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; }
        .pdm-desc { color: #475569; font-size: 0.9rem; line-height: 1.75; }
        .pdm-amenity-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
        @media (max-width: 480px) { .pdm-amenity-grid { grid-template-columns: repeat(2, 1fr); } }
        .pdm-amenity { display: flex; align-items: center; gap: 6px; font-size: 0.82rem; color: #374151; background: #f8fafc; padding: 7px 10px; border-radius: 8px; border: 1px solid #e2e8f0; }
        .pdm-stat-row { display: flex; gap: 16px; margin-top: 16px; flex-wrap: wrap; }
        .pdm-stat { display: flex; align-items: center; gap: 6px; font-size: 0.82rem; color: #64748b; }
        
        .pdm-right { background: #f8fafc; padding: 20px; border-left: 1px solid #e2e8f0; }
        .pdm-owner-card { background: white; border-radius: 14px; padding: 16px; margin-bottom: 16px; border: 1px solid #e2e8f0; }
        .pdm-owner-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
        .pdm-owner-avatar { width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg,#0a1628,#1a3a5c); display: flex; align-items: center; justify-content: center; color: #e5c45a; font-weight: 700; font-size: 1.2rem; flex-shrink: 0; }
        .pdm-owner-name { font-weight: 700; font-size: 0.95rem; color: #0a1628; }
        .pdm-owner-role { font-size: 0.76rem; color: #64748b; margin-top: 2px; }
        .pdm-owner-status { font-size: 0.76rem; color: #10b981; font-weight: 600; }
        .pdm-phone-btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; background: white; border: 1.5px solid #e2e8f0; color: #0a1628; padding: 10px; border-radius: 10px; font-size: 0.88rem; font-weight: 600; cursor: pointer; margin-bottom: 8px; transition: all 0.2s; font-family: 'DM Sans', sans-serif; }
        .pdm-phone-btn:hover { border-color: #c9a227; color: #c9a227; background: rgba(201,162,39,0.04); }
        .pdm-enquiry-btn { width: 100%; background: linear-gradient(135deg,#0a1628,#1a3a5c); color: white; border: none; padding: 13px; border-radius: 12px; font-size: 0.95rem; font-weight: 700; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .pdm-enquiry-btn:hover { opacity: 0.9; transform: translateY(-1px); }
        .pdm-safety { background: rgba(16,185,129,0.06); border: 1px solid rgba(16,185,129,0.15); border-radius: 10px; padding: 12px; font-size: 0.78rem; color: #374151; line-height: 1.5; margin-top: 12px; }
        .pdm-share-row { display: flex; gap: 8px; margin-top: 12px; }
        .pdm-share-btn { flex: 1; background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; color: #374151; font-family: 'DM Sans', sans-serif; }
        .pdm-share-btn:hover { border-color: #c9a227; color: #c9a227; }
      `}</style>

      <div className="pdm-overlay" onClick={onClose}>
        <div className="pdm-modal" onClick={e => e.stopPropagation()}>
          {/* Sticky Header */}
          <div className="pdm-header">
            <div className="pdm-header-title">{post.title}</div>
            <button className="pdm-close" onClick={onClose}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div className="pdm-layout">
            {/* ── Left ── */}
            <div className="pdm-left">
              {/* Gallery */}
              <div className="pdm-gallery">
                {images.length > 0 ? (
                  <img src={images[imgIdx]?.url} alt={post.title} className="pdm-main-img" />
                ) : (
                  <div className="pdm-no-img">🏠</div>
                )}
                {images.length > 1 && (
                  <>
                    <button className="pdm-gallery-nav pdm-gallery-l" onClick={() => setImgIdx(i => Math.max(0,i-1))}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="15 18 9 12 15 6"/></svg>
                    </button>
                    <button className="pdm-gallery-nav pdm-gallery-r" onClick={() => setImgIdx(i => Math.min(images.length-1,i+1))}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="9 18 15 12 9 6"/></svg>
                    </button>
                    <span className="pdm-gallery-count">{imgIdx+1} / {images.length}</span>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="pdm-thumbs">
                  {images.map((img, i) => (
                    <div key={i} className={`pdm-thumb ${i === imgIdx ? 'active' : ''}`} onClick={() => setImgIdx(i)}>
                      <img src={img.url} alt="" />
                    </div>
                  ))}
                </div>
              )}

              {/* Badges & Price */}
              <div style={{ marginTop: 16 }}>
                <div className="pdm-badges">
                  <span className="pdm-badge" style={{ background: post.listingType === 'Rent' ? '#10b981' : '#0a1628', color: post.listingType === 'Rent' ? 'white' : '#e5c45a' }}>{post.listingType || 'Sale'}</span>
                  {post.category && <span className="pdm-badge" style={{ background: '#f1f5f9', color: '#475569' }}>{post.category}</span>}
                  {post.isFeatured && <span className="pdm-badge" style={{ background: '#f59e0b', color: 'white' }}>⭐ Featured</span>}
                  {post.isVerified && <span className="pdm-badge" style={{ background: '#10b981', color: 'white' }}>✓ Verified</span>}
                </div>

                <div className="pdm-price-row">
                  <div className="pdm-price">{formatPrice(post.price, post.listingType)}</div>
                  {post.area && post.price && (
                    <div className="pdm-per-sqft">
                      ≈ ₹{Math.round(post.price / post.area).toLocaleString('en-IN')}/sqft
                    </div>
                  )}
                  {post.negotiable && <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>Negotiable</span>}
                </div>
                <div className="pdm-title">{post.title}</div>
                <div className="pdm-location">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  {post.location}{post.city && post.location !== post.city ? `, ${post.city}` : ''}
                  {post.state ? `, ${post.state}` : ''}
                </div>
              </div>

              {/* Specs */}
              <div className="pdm-specs-grid">
                {post.bedrooms > 0 && <div className="pdm-spec-item"><div className="pdm-spec-icon">🛏</div><div className="pdm-spec-val">{post.bedrooms} BHK</div><div className="pdm-spec-key">Bedrooms</div></div>}
                {post.bathrooms > 0 && <div className="pdm-spec-item"><div className="pdm-spec-icon">🚿</div><div className="pdm-spec-val">{post.bathrooms}</div><div className="pdm-spec-key">Bathrooms</div></div>}
                {post.area && <div className="pdm-spec-item"><div className="pdm-spec-icon">📐</div><div className="pdm-spec-val">{post.area}</div><div className="pdm-spec-key">{post.areaUnit || 'sqft'}</div></div>}
                {post.furnishing && <div className="pdm-spec-item"><div className="pdm-spec-icon">🛋</div><div className="pdm-spec-val" style={{ fontSize: '0.78rem' }}>{post.furnishing}</div><div className="pdm-spec-key">Furnishing</div></div>}
                {post.facing && <div className="pdm-spec-item"><div className="pdm-spec-icon">🧭</div><div className="pdm-spec-val">{post.facing}</div><div className="pdm-spec-key">Facing</div></div>}
                {post.possessionStatus && <div className="pdm-spec-item"><div className="pdm-spec-icon">📅</div><div className="pdm-spec-val" style={{ fontSize: '0.75rem' }}>{post.possessionStatus}</div><div className="pdm-spec-key">Possession</div></div>}
                {post.parking && post.parking !== 'None' && <div className="pdm-spec-item"><div className="pdm-spec-icon">🚗</div><div className="pdm-spec-val">{post.parking}</div><div className="pdm-spec-key">Parking</div></div>}
                {post.ageOfConstruction && <div className="pdm-spec-item"><div className="pdm-spec-icon">🏗</div><div className="pdm-spec-val" style={{ fontSize: '0.75rem' }}>{post.ageOfConstruction}</div><div className="pdm-spec-key">Age</div></div>}
                {post.floors && <div className="pdm-spec-item"><div className="pdm-spec-icon">🏢</div><div className="pdm-spec-val">F{post.floors}{post.totalFloors ? `/${post.totalFloors}` : ''}</div><div className="pdm-spec-key">Floor</div></div>}
              </div>

              {/* Tabs */}
              <div className="pdm-tabs">
                {['overview', 'amenities'].map(t => (
                  <button key={t} className={`pdm-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <>
                  <div className="pdm-section-title">About this property</div>
                  <p className="pdm-desc">{post.description || 'No description provided.'}</p>
                  <div className="pdm-stat-row">
                    <span className="pdm-stat">👁 {(post.views || 0).toLocaleString()} views</span>
                    <span className="pdm-stat">❤️ {post.likes?.length || 0} likes</span>
                    <span className="pdm-stat">📋 {post.enquiryCount || 0} enquiries</span>
                  </div>
                </>
              )}

              {activeTab === 'amenities' && (
                <>
                  <div className="pdm-section-title">Amenities & Features</div>
                  {post.amenities?.length > 0 ? (
                    <div className="pdm-amenity-grid">
                      {post.amenities.map(a => (
                        <div key={a} className="pdm-amenity">
                          <span>✓</span>{a}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>No amenities listed.</p>
                  )}
                </>
              )}
            </div>

            {/* ── Right ── */}
            <div className="pdm-right">
              <div className="pdm-owner-card">
                <div className="pdm-owner-header">
                  <div className="pdm-owner-avatar">{owner?.name?.charAt(0) || 'O'}</div>
                  <div>
                    <div className="pdm-owner-name">{owner?.name || 'Property Owner'}</div>
                    <div className="pdm-owner-role">{owner?.role || 'Owner'}</div>
                    <div className="pdm-owner-status">🟢 Responds quickly</div>
                  </div>
                </div>

                {contactNumbers.map((num, i) => (
                  <a key={i} href={`tel:${num}`} className="pdm-phone-btn" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: 10, marginBottom: 8, color: '#0a1628', fontSize: '0.88rem', fontWeight: 600, transition: 'all 0.2s', background: 'white' }}>
                    📞 {num}
                  </a>
                ))}

                <button className="pdm-enquiry-btn" onClick={() => setShowEnquiry(true)}>
                  📤 Send Enquiry
                </button>
              </div>

              <div className="pdm-safety">
                🛡 <strong>Safe Browsing Tip:</strong> Never pay booking amounts without visiting the property. Verify ownership documents before making any payment.
              </div>

              <div className="pdm-share-row">
                <button className="pdm-share-btn" onClick={() => navigator.clipboard?.writeText(window.location.href)}>🔗 Copy Link</button>
                <button className="pdm-share-btn" onClick={() => window.open(`https://wa.me/?text=Check this property: ${post.title}`, '_blank')}>💬 WhatsApp</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEnquiry && (
        <EnquiryModal
          postId={post._id}
          postTitle={post.title}
          onClose={() => setShowEnquiry(false)}
        />
      )}
    </>
  );
};

export default PropertyDetailModal;