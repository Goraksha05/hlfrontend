import React, { useState, useContext, useCallback } from 'react';
import PostContext from '../Context/PropertyPosts/PostContext';
import PostItem from '../Components/PropertyPosts/PostItem';
import PropertyDetailModal from './Modals/Propertydetailmodal';
import AddPropertyModal from './Modals/AddPropModal';
import EnquiryModal from './Modals/EnquiryModal'; // ← EnquiryModal imported
import { useAuth } from '../Context/Authorisation/ContextWithoutOTP';
import './Styles.css';

const CITIES = ['Mumbai', 'Bangalore', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Noida', 'Gurgaon', 'Ahmedabad'];
const LISTING_TYPES = ['Sale', 'Rent', 'PG', 'Lease'];
const CATEGORIES = ['Apartment', 'Villa', 'Plot', 'Commercial', 'PG/Co-living', 'Row House'];
const CITY_DATA = [
  { name: 'Mumbai',    emoji: '🌊', count: '48K+' },
  { name: 'Bangalore', emoji: '🌿', count: '62K+' },
  { name: 'Delhi',     emoji: '🏛',  count: '39K+' },
  { name: 'Hyderabad', emoji: '💎', count: '28K+' },
  { name: 'Pune',      emoji: '🎓', count: '21K+' },
  { name: 'Chennai',   emoji: '🌅', count: '18K+' },
  { name: 'Kolkata',   emoji: '🎭', count: '14K+' },
  { name: 'Noida',     emoji: '🏗',  count: '31K+' },
];

/* ─── Enquiry Button – rendered below each PostItem card ──────────────────── */
const EnquiryButton = ({ postId, onEnquire }) => (
  <button
    className="enquiry-btn"
    onClick={(e) => {
      e.stopPropagation();
      onEnquire(postId);
    }}
    title="Send an enquiry about this property"
  >
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" style={{ marginRight: 6 }}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
    Enquire Now
  </button>
);

/* ─── PostCard – wraps PostItem + Enquiry button ──────────────────────────── */
const PostCard = ({ post, onOpenDetail, onDelete, onEnquire }) => (
  <div className="post-card-wrapper">
    <PostItem
      post={post}
      onOpenDetail={onOpenDetail}
      onDelete={onDelete}
    />
    <EnquiryButton postId={post._id} onEnquire={onEnquire} />
  </div>
);

/* ─────────────────────────────────────────────────────────────────────────── */

const Home = () => {
  const { statePosts, loading, deletePost, updateFilters } = useContext(PostContext);
  const { isAuthenticated, user } = useAuth();

  const [selectedPost,   setSelectedPost]   = useState(null);
  const [showAddModal,   setShowAddModal]   = useState(false);
  const [enquiryPostId,  setEnquiryPostId]  = useState(null); // ← tracks which post's enquiry modal is open

  const [searchQuery,    setSearchQuery]    = useState('');
  const [activeTab,      setActiveTab]      = useState('Buy');
  const [selectedCity,   setSelectedCity]   = useState('');
  const [localFilters,   setLocalFilters]   = useState({
    listingType: '', category: '', bedrooms: '', minPrice: '', maxPrice: '', sort: 'newest',
  });
  const [showFilters,    setShowFilters]    = useState(false);
  const [viewMode,       setViewMode]       = useState('grid');

  const canPost = isAuthenticated && ['PropertyOwner', 'RealEstateAgent'].includes(user?.role);

  /* ── Search / Filter ────────────────────────────────────────────────────── */
  const handleSearch = useCallback(() => {
    updateFilters({
      city: selectedCity,
      listingType: activeTab === 'Buy' ? 'Sale' : activeTab === 'Rent' ? 'Rent' : activeTab,
      ...localFilters,
      search: searchQuery,
    });
    document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedCity, activeTab, localFilters, searchQuery, updateFilters]);

  const handleCityClick = (city) => {
    setSelectedCity(city);
    updateFilters({ city });
    document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' });
  };

  const clearFilters = () => {
    setLocalFilters({ listingType: '', category: '', bedrooms: '', minPrice: '', maxPrice: '', sort: 'newest' });
    setSelectedCity('');
  };

  const activeFilterCount = [
    localFilters.category, localFilters.bedrooms,
    localFilters.minPrice, localFilters.maxPrice, selectedCity,
  ].filter(Boolean).length;

  /* ── Enquiry handlers ───────────────────────────────────────────────────── */
  const handleOpenEnquiry  = (postId) => setEnquiryPostId(postId);
  const handleCloseEnquiry = ()       => setEnquiryPostId(null);

  /* ── Render ─────────────────────────────────────────────────────────────── */
  return (
    <>
      {/* Inline style for the enquiry button & wrapper */}
      <style>{`
        .post-card-wrapper {
          display: flex;
          flex-direction: column;
        }
        .enquiry-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          padding: 10px 0;
          background: linear-gradient(135deg, #0a1628, #1a3a6b);
          color: #e5c45a;
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 0.4px;
          border: none;
          border-radius: 0 0 14px 14px;
          cursor: pointer;
          transition: background 0.2s, color 0.2s, transform 0.15s;
          margin-top: -2px; /* kiss the PostItem card */
        }
        .enquiry-btn:hover {
          background: linear-gradient(135deg, #e5c45a, #d4a82e);
          color: #0a1628;
          transform: translateY(1px);
        }
        .enquiry-btn:active {
          transform: translateY(2px);
        }
      `}</style>

      {/* Hidden trigger for Navbar */}
      <button id="add-property-trigger" style={{ display: 'none' }} onClick={() => setShowAddModal(true)} />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-grid" />
        <div className="hero-particles" />
        <div className="hero-content">
          <div className="hero-badge">🏆 Maharashtra's Most Trusted Real Estate Platform</div>
          <h1 className="hero-title">
            Find Your <em>Perfect Home</em><br />
            Across Maharashtra
          </h1>
          <p className="hero-sub">
            Discover verified properties for sale, rent &amp; investment. Over 2.4 million listings, zero brokerage.
          </p>

          {/* Search */}
          <div className="search-wrap">
            <div className="search-tabs">
              {['Buy', 'Rent', 'PG', 'Commercial'].map(t => (
                <button key={t} className={`s-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>
              ))}
            </div>
            <div className="search-bar">
              <div className="s-city-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                </svg>
                <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)}>
                  <option value="">All Cities</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="s-divider" />
              <input
                className="s-input"
                placeholder="Search by locality, project or keyword..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
              <button className="s-btn" onClick={handleSearch}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                Search
              </button>
            </div>
            <div className="s-tags">
              <span>Trending:</span>
              {['Mumbai 2BHK', 'Bangalore Apartments', 'Delhi Villas', 'Hyderabad Plots'].map(q => (
                <button key={q} className="tag-pill" onClick={() => { setSearchQuery(q); handleSearch(); }}>{q}</button>
              ))}
            </div>
          </div>

          <div className="hero-stats">
            {[
              { n: '2.4M+', l: 'Properties' }, { n: '1.1M+', l: 'Happy Families' },
              { n: '850+',  l: 'Cities' },      { n: '99K+',  l: 'Verified Agents' },
            ].map(s => (
              <div key={s.l} className="stat">
                <div className="stat-n">{s.n}</div>
                <div className="stat-l">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Strip ───────────────────────────────────────────────── */}
      <div className="features-strip">
        <div className="features-grid">
          {[
            { icon: '🛡', title: 'Verified Listings',    desc: 'Every listing verified manually for authenticity' },
            { icon: '📊', title: 'AI Price Insights',    desc: 'Smart price analysis and neighborhood trends' },
            { icon: '🤝', title: 'RERA Certified Agents', desc: 'Connect with licensed, background-verified agents' },
            { icon: '⚡', title: 'Instant Connect',      desc: 'Contact owners directly. Zero brokerage.' },
          ].map(f => (
            <div key={f.title} className="feat">
              <div className="feat-icon">{f.icon}</div>
              <div className="feat-title">{f.title}</div>
              <div className="feat-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Filter Bar ───────────────────────────────────────────────────── */}
      <div id="listings">
        <div className="filter-bar">
          <div className="filter-row">
            <select
              className={`f-select ${localFilters.listingType ? 'active' : ''}`}
              value={localFilters.listingType}
              onChange={e => setLocalFilters(p => ({ ...p, listingType: e.target.value }))}
            >
              <option value="">All Types</option>
              {LISTING_TYPES.map(t => <option key={t} value={t}>{t === 'Sale' ? 'For Sale' : `For ${t}`}</option>)}
            </select>

            <select
              className={`f-select ${selectedCity ? 'active' : ''}`}
              value={selectedCity}
              onChange={e => setSelectedCity(e.target.value)}
            >
              <option value="">All Cities</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <select
              className={`f-select ${localFilters.category ? 'active' : ''}`}
              value={localFilters.category}
              onChange={e => setLocalFilters(p => ({ ...p, category: e.target.value }))}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <select
              className={`f-select ${localFilters.bedrooms ? 'active' : ''}`}
              value={localFilters.bedrooms}
              onChange={e => setLocalFilters(p => ({ ...p, bedrooms: e.target.value }))}
            >
              <option value="">Any BHK</option>
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}{n === 5 ? '+' : ''} BHK</option>)}
            </select>

            <button
              className={`f-filter-btn ${activeFilterCount > 0 ? 'has-filters' : ''}`}
              onClick={() => setShowFilters(f => !f)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              Filters {activeFilterCount > 0 && <span className="f-badge">{activeFilterCount}</span>}
            </button>

            {(activeFilterCount > 0 || localFilters.listingType || localFilters.category || localFilters.bedrooms) && (
              <button
                className="f-filter-btn"
                style={{ color: 'var(--red)', borderColor: 'var(--red)' }}
                onClick={clearFilters}
              >
                ✕ Clear
              </button>
            )}

            <button
              className="s-btn f-sort"
              style={{ padding: '8px 14px', fontSize: '0.84rem', borderRadius: 9 }}
              onClick={handleSearch}
            >
              Apply
            </button>

            <div style={{ display: 'flex', gap: 4 }}>
              <select
                className="f-select"
                value={localFilters.sort}
                onChange={e => setLocalFilters(p => ({ ...p, sort: e.target.value }))}
              >
                <option value="newest">Newest</option>
                <option value="priceLow">Price ↑</option>
                <option value="priceHigh">Price ↓</option>
                <option value="popular">Popular</option>
              </select>
            </div>

            <div className="view-toggle">
              <button className={`v-btn ${viewMode === 'grid' ? 'on' : ''}`} onClick={() => setViewMode('grid')}>⊞</button>
              <button className={`v-btn ${viewMode === 'list' ? 'on' : ''}`} onClick={() => setViewMode('list')}>☰</button>
            </div>
          </div>

          {showFilters && (
            <div className="filter-panel" style={{ marginTop: 12 }}>
              <div className="fp-grid">
                <div>
                  <div className="fp-label">Min Price (₹)</div>
                  <input
                    className="fp-input" type="number" placeholder="e.g. 500000"
                    value={localFilters.minPrice}
                    onChange={e => setLocalFilters(p => ({ ...p, minPrice: e.target.value }))}
                  />
                </div>
                <div>
                  <div className="fp-label">Max Price (₹)</div>
                  <input
                    className="fp-input" type="number" placeholder="e.g. 5000000"
                    value={localFilters.maxPrice}
                    onChange={e => setLocalFilters(p => ({ ...p, maxPrice: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Listings ─────────────────────────────────────────────────────── */}
      <div className="posts-section">
        <div className="results-info" style={{ marginBottom: 18 }}>
          {loading ? 'Loading listings...' : (
            <><strong>{statePosts.length}</strong> {statePosts.length === 1 ? 'property' : 'properties'} found</>
          )}
        </div>

        {loading ? (
          /* Skeleton loader */
          <div className={viewMode === 'grid' ? 'posts-grid' : 'posts-list'}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{ borderRadius: 16, overflow: 'hidden' }}>
                <div className="skeleton" style={{ height: 200 }} />
                <div style={{ padding: 14, background: 'white', borderRadius: '0 0 16px 16px' }}>
                  <div className="skeleton" style={{ height: 20, marginBottom: 8, width: '60%' }} />
                  <div className="skeleton" style={{ height: 14, width: '80%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : statePosts.length > 0 ? (
          <div className={viewMode === 'grid' ? 'posts-grid' : 'posts-list'}>
            {statePosts.map(post => (
              <PostCard
                key={post._id}
                post={post}
                onOpenDetail={setSelectedPost}
                onDelete={deletePost}
                onEnquire={handleOpenEnquiry}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            <div className="empty-icon">🏘</div>
            <h3>No properties found</h3>
            <p>Try adjusting your search filters or browse a different city</p>
            <button
              className="btn-primary"
              onClick={() => { clearFilters(); handleSearch(); }}
            >
              Clear Filters &amp; Browse All
            </button>
          </div>
        )}
      </div>

      {/* ── Browse by City ───────────────────────────────────────────────── */}
      <section id="cities" className="section" style={{ background: 'white' }}>
        <div className="section-header">
          <div className="s-eyebrow">Explore by Location</div>
          <h2 className="s-title">Browse by City</h2>
          <p className="s-sub">Find properties in Maharashtra's top real estate markets</p>
        </div>
        <div className="cities-grid">
          {CITY_DATA.map(c => (
            <div key={c.name} className="city-card" onClick={() => handleCityClick(c.name)}>
              <div className="city-e">{c.emoji}</div>
              <div className="city-name">{c.name}</div>
              <div className="city-count">{c.count} listings</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────────── */}
      <section className="cta-section">
        <h2 className="cta-title">List Your Property for Free</h2>
        <p className="cta-sub">Reach 500k+ million+ active buyers and renters across Maharashtra today</p>
        <div className="cta-btns">
          {canPost ? (
            <button className="btn-primary" onClick={() => setShowAddModal(true)}>+ Post Property Free</button>
          ) : isAuthenticated ? (
            <button className="btn-primary" onClick={() => setShowAddModal(true)}>+ Post Property</button>
          ) : (
            <button className="btn-primary" onClick={() => window.location.href = '/signup'}>Get Started — It's Free</button>
          )}
          <a
            href="/home"
            className="btn-outline"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            Explore Properties
          </a>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer>
        <div className="footer-grid">
          <div className="f-brand">
            <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: '#ff6325' }}>
              HOME<span style={{ color: '#09ce03' }}>LAN</span>
            </div>
            <p>Maharashtra's most trusted real estate platform. Connecting buyers, sellers and renters since 2020.</p>
          </div>
          <div className="f-col"><h5>For Buyers</h5></div>
          <div className="f-col"><h5>For Sellers</h5></div>
          <div className="f-col"><h5>Company</h5></div>
        </div>
        <div className="f-bottom">
          <span>© 2026 HOMELAN. All rights reserved.</span>
          <span>🇮🇳 Made for Indian homebuyers</span>
        </div>
      </footer>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      {selectedPost && (
        <PropertyDetailModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
      {showAddModal && (
        <AddPropertyModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
      )}

      {/* Enquiry Modal – opens when a viewer clicks "Enquire Now" on any card */}
      {enquiryPostId && (
        <EnquiryModal postId={enquiryPostId} onClose={handleCloseEnquiry} />
      )}
    </>
  );
};

export default Home;