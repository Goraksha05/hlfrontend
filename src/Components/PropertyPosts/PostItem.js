import React, { useState, useContext } from 'react';
import PostContext from '../../Context/PropertyPosts/PostContext';
// import { useAuth } from '../../Context/Authorisation/AuthContext';
import { useAuth } from '../../Context/Authorisation/ContextWithoutOTP';

const formatPrice = (price, listingType) => {
  const suffix = listingType === 'Rent' ? '/mo' : '';
  if (!price) return 'Price on Request';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr${suffix}`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L${suffix}`;
  if (price >= 1000) return `₹${(price / 1000).toFixed(0)}K${suffix}`;
  return `₹${Number(price).toLocaleString('en-IN')}${suffix}`;
};

// ─── Resolve the best WhatsApp number for a post ─────────────────────────────
// Priority: companyphone[0] → registration phone
// user_id is a populated object when coming from getAllPosts/getMyListings
const resolveWhatsApp = (post) => {
  const owner = post.user_id;
  if (!owner || typeof owner !== 'object') return null;

  // Prefer company phone if set
  if (Array.isArray(owner.companyphone) && owner.companyphone.length > 0) {
    return owner.companyphone[0];
  }

  // Fall back to registration phone
  if (owner.phone) return owner.phone;

  return null;
};

const PostItem = ({ post, onOpenDetail, onDelete }) => {
  const { toggleLike, toggleSave } = useContext(PostContext);
  const { user } = useAuth();
  const [imgIdx, setImgIdx] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const isOwner = user?.id === post.user_id?._id || user?.id === post.user_id;
  const media = post.media || [];
  const images = media.filter(m => m.type === 'image');
  const displayImages = images.length > 0 ? images : media;

  // ✅ Resolve WhatsApp number once
  const whatsappNumber = resolveWhatsApp(post);

  const handleLike = async (e) => {
    e.stopPropagation();
    setIsLiked(l => !l);
    await toggleLike(post._id);
  };

  const handleSave = async (e) => {
    e.stopPropagation();
    setIsSaved(s => !s);
    await toggleSave(post._id);
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm('Remove this listing? This cannot be undone.')) {
      onDelete && onDelete(post._id);
    }
  };

  // ✅ Open WhatsApp chat with pre-filled message
  const handleWhatsApp = (e) => {
    e.stopPropagation();
    if (!whatsappNumber) return;

    // Clean to digits only, ensure 10-digit Indian numbers get +91 prefix
    const digits = whatsappNumber.replace(/\D/g, '');
    const intl = digits.length === 10 ? `91${digits}` : digits;

    const message = encodeURIComponent(
      `Hi, I'm interested in your property listing: "${post.title}" (${post.location || post.city}). Please share more details.`
    );

    window.open(`https://wa.me/${intl}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const currentImg = displayImages[imgIdx];

  return (
    <>
      <style>{`
        .pi-card {
          background: white; border-radius: 16px; overflow: hidden;
          cursor: pointer; transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
          box-shadow: 0 1px 4px rgba(0,0,0,0.06), 0 2px 12px rgba(0,0,0,0.04);
          border: 1px solid #f0f0f0;
          display: flex; flex-direction: column;
        }
        .pi-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.07);
        }
        .pi-img-wrap { position: relative; aspect-ratio: 4/3; overflow: hidden; background: #f5f5f5; flex-shrink: 0; }
        .pi-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
        .pi-card:hover .pi-img { transform: scale(1.04); }
        .pi-no-img { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg,#f5f0e8,#e8e0d0); color: #999; font-size: 3rem; }
        .pi-img-nav { position: absolute; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,0.9); border: none; border-radius: 50%; width: 30px; height: 30px; cursor: pointer; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; z-index: 3; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
        .pi-card:hover .pi-img-nav { opacity: 1; }
        .pi-img-nav-l { left: 8px; }
        .pi-img-nav-r { right: 8px; }
        .pi-badges { position: absolute; top: 10px; left: 10px; display: flex; gap: 5px; z-index: 2; }
        .pi-badge { padding: 3px 9px; border-radius: 6px; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.3px; }
        .pi-badge-sale { background: #0a1628; color: #e5c45a; }
        .pi-badge-rent { background: #10b981; color: white; }
        .pi-badge-pg { background: #8b5cf6; color: white; }
        .pi-badge-featured { background: rgba(245,158,11,0.92); color: white; display: flex; align-items: center; gap: 3px; }
        .pi-badge-verified { background: rgba(16,185,129,0.9); color: white; }
        .pi-actions { position: absolute; top: 8px; right: 8px; display: flex; gap: 5px; z-index: 4; }
        .pi-action-btn { width: 32px; height: 32px; background: rgba(255,255,255,0.92); backdrop-filter: blur(8px); border: none; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; box-shadow: 0 2px 8px rgba(0,0,0,0.15); font-size: 0.8rem; }
        .pi-action-btn:hover { transform: scale(1.1); }
        .pi-dots { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); display: flex; gap: 4px; }
        .pi-dot { width: 5px; height: 5px; border-radius: 50%; background: rgba(255,255,255,0.6); cursor: pointer; transition: all 0.2s; }
        .pi-dot.active { background: white; width: 14px; border-radius: 3px; }
        .pi-count-badge { position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); color: white; font-size: 0.72rem; padding: 3px 8px; border-radius: 100px; }
        .pi-body { padding: 14px 16px 16px; flex: 1; display: flex; flex-direction: column; }
        .pi-price-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 5px; }
        .pi-price { font-family: 'Playfair Display', Georgia, serif; font-size: 1.25rem; font-weight: 700; color: #0a1628; line-height: 1.2; }
        .pi-tag { font-size: 0.72rem; background: #f1f5f9; color: #64748b; padding: 3px 7px; border-radius: 5px; font-weight: 500; }
        .pi-title { font-size: 0.92rem; font-weight: 600; color: #1e293b; margin-bottom: 5px; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .pi-location { display: flex; align-items: center; gap: 4px; color: #64748b; font-size: 0.8rem; margin-bottom: 10px; }
        .pi-specs { display: flex; gap: 10px; padding: 10px 0; border-top: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9; margin-bottom: 10px; }
        .pi-spec { display: flex; align-items: center; gap: 4px; color: #475569; font-size: 0.78rem; font-weight: 500; }
        .pi-footer { display: flex; align-items: center; gap: 8px; margin-top: auto; }
        .pi-meta { display: flex; align-items: center; gap: 3px; color: #94a3b8; font-size: 0.76rem; }
        .pi-possession { margin-left: auto; font-size: 0.73rem; color: #10b981; font-weight: 600; background: rgba(16,185,129,0.08); padding: 3px 8px; border-radius: 100px; }
        .pi-delete-btn { position: absolute; top: 8px; right: 8px; z-index: 5; width: 28px; height: 28px; background: rgba(231,76,60,0.9); border: none; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; color: white; opacity: 0; transition: opacity 0.2s; font-size: 0.7rem; }
        .pi-card:hover .pi-delete-btn { opacity: 1; }

        /* ✅ WhatsApp button styles */
        .pi-whatsapp-btn {
          display: flex; align-items: center; gap: 5px;
          background: #25D366; color: white;
          border: none; border-radius: 8px;
          padding: 6px 11px; font-size: 0.76rem; font-weight: 600;
          cursor: pointer; text-decoration: none;
          transition: background 0.18s, transform 0.15s;
          white-space: nowrap; margin-left: auto;
          box-shadow: 0 2px 8px rgba(37,211,102,0.25);
        }
        .pi-whatsapp-btn:hover { background: #1ebe5d; transform: scale(1.04); }
        .pi-whatsapp-btn svg { flex-shrink: 0; }
      `}</style>

      <div className="pi-card" onClick={() => onOpenDetail && onOpenDetail(post)}>
        {/* Image */}
        <div className="pi-img-wrap">
          {currentImg ? (
            <img src={currentImg.url} alt={post.title} className="pi-img" loading="lazy" />
          ) : (
            <div className="pi-no-img">🏠</div>
          )}

          {/* Nav buttons */}
          {displayImages.length > 1 && (
            <>
              <button className="pi-img-nav pi-img-nav-l" onClick={e => { e.stopPropagation(); setImgIdx(i => Math.max(0, i-1)); }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              <button className="pi-img-nav pi-img-nav-r" onClick={e => { e.stopPropagation(); setImgIdx(i => Math.min(displayImages.length-1, i+1)); }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </>
          )}

          {/* Badges */}
          <div className="pi-badges">
            <span className={`pi-badge ${
              post.listingType === 'Rent' ? 'pi-badge-rent' :
              post.listingType === 'PG' ? 'pi-badge-pg' : 'pi-badge-sale'
            }`}>{post.listingType || 'Sale'}</span>
            {post.isFeatured && <span className="pi-badge pi-badge-featured">⭐ Featured</span>}
            {post.isVerified && <span className="pi-badge pi-badge-verified">✓ Verified</span>}
          </div>

          {/* Like / Save (non-owner) */}
          {!isOwner && (
            <div className="pi-actions">
              <button className="pi-action-btn" onClick={handleLike} title="Like">
                {isLiked ? '❤️' : '🤍'}
              </button>
              <button className="pi-action-btn" onClick={handleSave} title="Save">
                {isSaved ? '🔖' : '📋'}
              </button>
            </div>
          )}

          {/* Delete for owner */}
          {isOwner && (
            <button className="pi-delete-btn" onClick={handleDelete} title="Delete listing">
              🗑
            </button>
          )}

          {/* Image dots */}
          {displayImages.length > 1 && (
            <div className="pi-dots">
              {displayImages.slice(0, 5).map((_, i) => (
                <span key={i} className={`pi-dot ${i === imgIdx ? 'active' : ''}`} onClick={e => { e.stopPropagation(); setImgIdx(i); }} />
              ))}
            </div>
          )}

          {displayImages.length > 1 && (
            <span className="pi-count-badge">📷 {displayImages.length}</span>
          )}
        </div>

        {/* Body */}
        <div className="pi-body">
          <div className="pi-price-row">
            <div className="pi-price">{formatPrice(post.price, post.listingType)}</div>
            {post.furnishing && <span className="pi-tag">{post.furnishing?.replace('-', ' ')}</span>}
          </div>
          <div className="pi-title">{post.title}</div>
          <div className="pi-location">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            {post.location || post.city}
          </div>

          <div className="pi-specs">
            {post.bedrooms > 0 && (
              <span className="pi-spec">🛏 {post.bedrooms} BHK</span>
            )}
            {post.bathrooms > 0 && (
              <span className="pi-spec">🚿 {post.bathrooms}</span>
            )}
            {post.area && (
              <span className="pi-spec">📐 {post.area} {post.areaUnit || 'sqft'}</span>
            )}
            {post.category && !post.bedrooms && (
              <span className="pi-spec">🏢 {post.category}</span>
            )}
          </div>

          <div className="pi-footer">
            <span className="pi-meta">
              👁 {(post.views || 0).toLocaleString()}
            </span>
            <span className="pi-meta">
              ❤️ {post.likes?.length || 0}
            </span>
            {post.possessionStatus && !whatsappNumber && (
              <span className="pi-possession">{post.possessionStatus}</span>
            )}

            {/* ✅ WhatsApp button — shown for non-owners when a number is available */}
            {!isOwner && whatsappNumber && (
              <button
                className="pi-whatsapp-btn"
                onClick={handleWhatsApp}
                title={`WhatsApp: ${whatsappNumber}`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PostItem;