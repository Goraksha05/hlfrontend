import React, { useState, useContext, useCallback, useEffect } from 'react';
import PostContext from '../Context/PropertyPosts/PostContext';
import PostItem from '../Components/PropertyPosts/PostItem';
import PropertyDetailModal from './Modals/Propertydetailmodal';
import AddPropertyModal from './Modals/AddPropModal';
import EnquiryModal from './Modals/EnquiryModal';
import { useAuth } from '../Context/Authorisation/ContextWithoutOTP';
import './Styles.css';
import { ALL_CITIES, STATE_CITY_DATA } from '../Data/Cities'
// import CitySearchDropdown from './common/CitySearchDropdown';

// const CITIES = ['Mumbai', 'Bangalore', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Noida', 'Gurgaon', 'Ahmedabad'];
const LISTING_TYPES = ['Sale', 'Rent', 'PG', 'Lease'];
const CATEGORIES = ['Apartment', 'Villa', 'Plot', 'Commercial', 'PG/Co-living', 'Row House'];
const BEDROOMS = ['1', '2', '3', '4', '5+'];

const CITY_DATA = [
  { name: 'Mumbai', emoji: '🌊', count: '48K+', color: '#e63329' },
  { name: 'Bangalore', emoji: '🌿', count: '62K+', color: '#10b981' },
  { name: 'Delhi', emoji: '🏛', count: '39K+', color: '#3b82f6' },
  { name: 'Hyderabad', emoji: '💎', count: '28K+', color: '#8b5cf6' },
  { name: 'Pune', emoji: '🎓', count: '21K+', color: '#f59e0b' },
  { name: 'Chennai', emoji: '🌅', count: '18K+', color: '#ec4899' },
  { name: 'Kolkata', emoji: '🎭', count: '14K+', color: '#14b8a6' },
  { name: 'Noida', emoji: '🏗', count: '31K+', color: '#6366f1' },
];

const PROPERTY_TYPES = [
  { label: 'Apartment', icon: '🏢' },
  { label: 'Villa', icon: '🏡' },
  { label: 'Plot', icon: '📐' },
  { label: 'Commercial', icon: '🏬' },
  { label: 'PG/Co-living', icon: '🏘' },
  { label: 'Row House', icon: '🏠' },
  { label: 'Farm House', icon: '🌾' },
  { label: 'Office Space', icon: '💼' },
];

const QUICK_TAGS = ['Ready to Move', 'New Launch', 'Under ₹50L', 'Premium', 'Gated Society'];

/* ── Enquiry Button ──────────────────────────────────────────── */
const EnquiryButton = ({ postId, onEnquire }) => (
  <button
    className="enquiry-btn"
    onClick={(e) => { e.stopPropagation(); onEnquire(postId); }}
    title="Send an enquiry about this property"
  >
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
    Enquire Now
  </button>
);

/* ── PostCard ────────────────────────────────────────────────── */
const PostCard = ({ post, onOpenDetail, onDelete, onEnquire }) => (
  <div className="post-card-wrapper">
    <PostItem post={post} onOpenDetail={onOpenDetail} onDelete={onDelete} />
    <EnquiryButton postId={post._id} onEnquire={onEnquire} />
  </div>
);

/* ── Page Loader ─────────────────────────────────────────────── */
const SkeletonCard = () => (
  <div style={{ borderRadius: 14, overflow: 'hidden', background: 'white', border: '1px solid #f1f3f6' }}>
    <div className="skeleton" style={{ height: 210 }} />
    <div style={{ padding: '14px 16px' }}>
      <div className="skeleton" style={{ height: 22, width: '45%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 14, width: '55%', marginBottom: 12 }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <div className="skeleton" style={{ height: 28, width: 60 }} />
        <div className="skeleton" style={{ height: 28, width: 60 }} />
        <div className="skeleton" style={{ height: 28, width: 80 }} />
      </div>
    </div>
  </div>
);

/* ================================================================
   HOME COMPONENT
   ================================================================ */
const Home = () => {
  const { statePosts, loading, deletePost, updateFilters } = useContext(PostContext);
  const { isAuthenticated } = useAuth();

  const [selectedPost, setSelectedPost] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [enquiryPostId, setEnquiryPostId] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Buy');
  const [selectedCity, setSelectedCity] = useState('');
  const [localFilters, setLocalFilters] = useState({
    listingType: '', category: '', bedrooms: '', minPrice: '', maxPrice: '', sort: 'newest',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [activeType, setActiveType] = useState('');

  // Scroll-to-top visibility
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── Handlers ───────────────────────────────────────────────── */
  const handleSearch = useCallback(() => {
    const tabMap = { Buy: 'Sale', Rent: 'Rent', PG: 'PG', Commercial: 'Lease' };
    updateFilters({
      city: selectedCity,
      listingType: tabMap[activeTab] || '',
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

  const handleTypeClick = (label) => {
    const next = activeType === label ? '' : label;
    setActiveType(next);
    setLocalFilters(p => ({ ...p, category: next }));
    updateFilters({ category: next });
    document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' });
  };

  const clearFilters = () => {
    setLocalFilters({ listingType: '', category: '', bedrooms: '', minPrice: '', maxPrice: '', sort: 'newest' });
    setSelectedCity('');
    setActiveType('');
  };

  const activeFilterCount = [
    localFilters.category, localFilters.bedrooms,
    localFilters.minPrice, localFilters.maxPrice, selectedCity,
  ].filter(Boolean).length;

  return (
    <>
      {/* Hidden trigger for Navbar "List Property" */}
      <button id="add-property-trigger" style={{ display: 'none' }} onClick={() => setShowAddModal(true)} />

      {/* ═══════════════════════════════════════════════════════════
          HERO
         ═══════════════════════════════════════════════════════════ */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-pattern" />
        <div className="hero-glow hero-glow-1" />
        <div className="hero-glow hero-glow-2" />

        <div className="hero-content">
          <div className="hero-badge">
            🏆 Maharashtra's Most Trusted Real Estate Platform
          </div>

          <h1 className="hero-title">
            Find Your <em>Perfect Home</em><br />
            Across <em>Maharashtra</em>
          </h1>
          <p className="hero-sub">
            Discover verified properties for sale, rent &amp; investment.
            Over 2.4 million listings — zero brokerage, direct owner connect.
          </p>

          {/* Stats */}
          <div className="hero-stats">
            {[
              { n: '2.4M+', l: 'Active Listings' },
              { n: '1.1M+', l: 'Happy Buyers' },
              { n: '850+', l: 'Cities' },
              { n: '₹0', l: 'Brokerage' },
            ].map(s => (
              <div className="hero-stat" key={s.l}>
                <div className="hero-stat-n">{s.n}</div>
                <div className="hero-stat-l">{s.l}</div>
              </div>
            ))}
          </div>

          {/* Search Box */}
          <div className="search-wrap">
            <div className="search-tabs">
              {['Buy', 'Rent', 'PG', 'Commercial'].map(t => (
                <button
                  key={t}
                  className={`s-tab${activeTab === t ? ' active' : ''}`}
                  onClick={() => setActiveTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="search-bar">
              <div className="s-city-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                </svg>
                <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)}>
                  <option value="">All Cities</option>

                  {Object.keys(STATE_CITY_DATA)
                    .sort((a, b) => a.localeCompare(b))
                    .map((state) => (
                      <optgroup key={state} label={state}>
                        {STATE_CITY_DATA[state]
                          .sort((a, b) => a.localeCompare(b))
                          .map((city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                </select>
              </div>
              <input
                className="s-input"
                placeholder="Search by locality, project, landmark..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
              <button className="s-btn" onClick={handleSearch}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                Search
              </button>
            </div>
          </div>

          {/* Quick tags */}
          <div className="hero-quick-tags">
            <span className="hero-quick-label">Popular:</span>
            {QUICK_TAGS.map(tag => (
              <button
                key={tag}
                className="hero-tag"
                onClick={() => { setSearchQuery(tag); handleSearch(); }}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          PROPERTY TYPE STRIP
         ═══════════════════════════════════════════════════════════ */}
      <div className="types-strip">
        <div className="types-row">
          {PROPERTY_TYPES.map(({ label, icon }) => (
            <button
              key={label}
              className={`type-chip${activeType === label ? ' active' : ''}`}
              onClick={() => handleTypeClick(label)}
            >
              <span className="type-chip-icon">{icon}</span>
              <span className="type-chip-label">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          FILTER BAR + LISTINGS
         ═══════════════════════════════════════════════════════════ */}
      <div id="listings" style={{ paddingTop: 28 }}>
        <div className="listings-section">

          {/* Filter Bar */}
          <div className="filter-bar">
            {/* Filter toggle */}
            <button
              className={`f-filter-btn${showFilters ? ' active' : ''}`}
              onClick={() => setShowFilters(p => !p)}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="4" y1="6" x2="20" y2="6" /><line x1="7" y1="12" x2="17" y2="12" /><line x1="10" y1="18" x2="14" y2="18" />
              </svg>
              Filters
              {activeFilterCount > 0 && (
                <span style={{ background: 'var(--primary)', color: 'white', borderRadius: '100px', fontSize: '0.68rem', padding: '0 5px', lineHeight: '16px' }}>
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Category */}
            <select
              className="f-select"
              value={localFilters.category}
              onChange={e => setLocalFilters(p => ({ ...p, category: e.target.value }))}
            >
              <option value="">All Types</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>

            {/* Bedrooms */}
            <select
              className="f-select"
              value={localFilters.bedrooms}
              onChange={e => setLocalFilters(p => ({ ...p, bedrooms: e.target.value }))}
            >
              <option value="">Any BHK</option>
              {BEDROOMS.map(b => <option key={b} value={b}>{b} BHK</option>)}
            </select>

            {/* Listing type */}
            <select
              className="f-select"
              value={localFilters.listingType}
              onChange={e => setLocalFilters(p => ({ ...p, listingType: e.target.value }))}
            >
              <option value="">Sale / Rent</option>
              {LISTING_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>

            {/* Clear */}
            {activeFilterCount > 0 && (
              <button
                className="f-filter-btn"
                style={{ color: 'var(--primary)', borderColor: 'rgba(230,51,41,0.3)' }}
                onClick={clearFilters}
              >
                ✕ Clear
              </button>
            )}

            {/* Apply */}
            <button className="s-btn" style={{ padding: '7px 16px', fontSize: '0.82rem', borderRadius: 8 }} onClick={handleSearch}>
              Apply
            </button>

            {/* Sort */}
            <select
              className="f-select"
              value={localFilters.sort}
              onChange={e => setLocalFilters(p => ({ ...p, sort: e.target.value }))}
            >
              <option value="newest">Newest First</option>
              <option value="priceLow">Price: Low → High</option>
              <option value="priceHigh">Price: High → Low</option>
              <option value="popular">Most Popular</option>
            </select>

            {/* View toggle */}
            <div className="view-toggle">
              <button className={`v-btn${viewMode === 'grid' ? ' on' : ''}`} onClick={() => setViewMode('grid')} title="Grid view">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
                </svg>
              </button>
              <button className={`v-btn${viewMode === 'list' ? ' on' : ''}`} onClick={() => setViewMode('list')} title="List view">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Expanded Filters Panel */}
          {showFilters && (
            <div className="filter-panel" style={{ marginBottom: 16 }}>
              <div className="fp-grid">
                <div>
                  <div className="fp-label">Min Price (₹)</div>
                  <input
                    className="fp-input" type="number" placeholder="e.g. 2500000"
                    value={localFilters.minPrice}
                    onChange={e => setLocalFilters(p => ({ ...p, minPrice: e.target.value }))}
                  />
                </div>
                <div>
                  <div className="fp-label">Max Price (₹)</div>
                  <input
                    className="fp-input" type="number" placeholder="e.g. 50000000"
                    value={localFilters.maxPrice}
                    onChange={e => setLocalFilters(p => ({ ...p, maxPrice: e.target.value }))}
                  />
                </div>
                <div>
                  <div className="fp-label">City</div>
                  <select
                    className="fp-input"
                    value={selectedCity}
                    onChange={e => setSelectedCity(e.target.value)}
                    style={{ appearance: 'none' }}
                  >
                    <option value="">All Cities</option>
                    {ALL_CITIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Results count */}
          <div className="results-info" style={{ marginBottom: 16 }}>
            {loading ? (
              <span>Loading properties...</span>
            ) : (
              <>
                <strong>{statePosts.length}</strong>{' '}
                {statePosts.length === 1 ? 'property' : 'properties'} found
                {selectedCity && <> in <strong>{selectedCity}</strong></>}
              </>
            )}
          </div>

          {/* Listings */}
          {loading ? (
            <div className={viewMode === 'grid' ? 'posts-grid' : 'posts-list'}>
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : statePosts.length > 0 ? (
            <div className={viewMode === 'grid' ? 'posts-grid' : 'posts-list'}>
              {statePosts.map(post => (
                <PostCard
                  key={post._id}
                  post={post}
                  onOpenDetail={setSelectedPost}
                  onDelete={deletePost}
                  onEnquire={setEnquiryPostId}
                />
              ))}
            </div>
          ) : (
            <div className="empty">
              <div className="empty-icon">🏘</div>
              <h3>No properties found</h3>
              <p>Try adjusting your filters or search in a different city</p>
              <button
                className="btn-primary text-primary"
                style={{ background: 'var(--primary)', color: 'white', marginTop: 8 }}
                onClick={() => { clearFilters(); updateFilters({}); }}
              >
                Clear Filters &amp; Browse All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          TRUST METRICS
         ═══════════════════════════════════════════════════════════ */}
      <section className="trust-section">
        <div className="trust-grid">
          {[
            { n: '2.4M+', l: 'Active Listings Nationwide', icon: '🏠' },
            { n: '1.1M+', l: 'Verified Buyers & Renters', icon: '👥' },
            { n: '99%', l: 'Customer Satisfaction Rate', icon: '⭐' },
            { n: '₹0', l: 'Brokerage Fee, Always', icon: '🎯' },
          ].map(s => (
            <div className="trust-item" key={s.l}>
              <span className="trust-icon">{s.icon}</span>
              <span className="trust-n">{s.n}</span>
              <span className="trust-l">{s.l}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          BROWSE BY CITY
         ═══════════════════════════════════════════════════════════ */}
      <section id="cities" className="section" style={{ background: 'white' }}>
        <div className="section-inner">
          <div className="section-header">
            <div className="s-eyebrow">Explore by Location</div>
            <h2 className="s-title">Browse by City</h2>
            <p className="s-sub">Find properties in India's top real estate markets</p>
          </div>
          <div className="cities-grid">
            {CITY_DATA.map(c => (
              <div
                key={c.name}
                className="city-card"
                onClick={() => handleCityClick(c.name)}
              >
                <div className="city-e">{c.emoji}</div>
                <div className="city-name">{c.name}</div>
                <div className="city-count">{c.count} listings</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          WHY HOMELAN
         ═══════════════════════════════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="section-inner">
          <div className="section-header">
            <div className="s-eyebrow">Why Choose Us</div>
            <h2 className="s-title">The Homelan Advantage</h2>
            <p className="s-sub">We make finding your perfect property simple, safe, and stress-free</p>
          </div>
          <div className="why-grid">
            {[
              { icon: '🛡', title: 'Verified Listings', desc: 'Every property is manually reviewed and verified by our team before going live.', color: '#dbeafe', accent: '#3b82f6' },
              { icon: '⚡', title: 'Zero Brokerage', desc: 'Connect directly with owners and agents. No hidden charges, ever.', color: '#d1fae5', accent: '#10b981' },
              { icon: '📊', title: 'Price Insights', desc: 'Get real market data and price comparisons for smarter investment decisions.', color: '#fef3c7', accent: '#f59e0b' },
              // { icon: '🤝', title: 'RERA Certified',    desc: 'All listed agents and projects are RERA certified for your peace of mind.',       color: '#ede9fe', accent: '#8b5cf6' },
            ].map(f => (
              <div key={f.title} className="why-card">
                <div className="why-icon-wrap" style={{ background: f.color }}>
                  <span className="why-icon">{f.icon}</span>
                </div>
                <h4 className="why-title">{f.title}</h4>
                <p className="why-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CTA SECTION
         ═══════════════════════════════════════════════════════════ */}
      <section className="cta-section">
        <h2 className="cta-title">List Your Property for Free</h2>
        <p className="cta-sub">
          Reach 500,000+ active buyers and renters across India today.
          No charges, no hidden fees.
        </p>
        <div className="cta-btns">
          {isAuthenticated ? (
            <button className="btn-primary" onClick={() => setShowAddModal(true)}>
              + Post Your Property Free
            </button>
          ) : (
            <button className="btn-primary" onClick={() => window.location.href = '/signup'}>
              Get Started — It's Free
            </button>
          )}
          <button className="btn-outline" onClick={() => document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' })}>
            Explore Properties
          </button>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FOOTER
         ═══════════════════════════════════════════════════════════ */}
      <footer>
        <div className="footer-grid">
          <div className="f-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <img src="/Logo.png" alt="Homelan" style={{ height: 36, width: 'auto', filter: 'brightness(1.2)' }} />
            </div>
            <p>Maharashtra's most trusted real estate platform. Connecting buyers, sellers and renters since 2020. RERA registered.</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              {['📘', '🐦', '📸', '▶️'].map((icon, i) => (
                <button key={i} style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: '0.85rem' }}>
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div className="f-col">
            <h5>For Buyers</h5>
            {['Search Properties', 'New Projects', 'Ready to Move', 'Affordable Homes', 'Luxury Homes', 'EMI Calculator'].map(l => (
              <a key={l} href="#listings">{l}</a>
            ))}
          </div>

          <div className="f-col">
            <h5>For Sellers</h5>
            {['Post Property Free', 'Pricing Insights', 'Seller Tools', 'Advertise with Us', 'Agent Registration'].map(l => (
              <a key={l} href="/signup">{l}</a>
            ))}
          </div>

          <div className="f-col">
            <h5>Company</h5>
            {['About Us', 'Careers', 'Press & Media', 'Privacy Policy', 'Terms of Use', 'Contact Us'].map(l => (
              <button key={l} onClick={() => { }} style={{ display: 'block', padding: '4px 0', fontSize: '0.85rem', color: 'rgba(255,255,255,0.45)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'color 0.15s', fontFamily: 'inherit' }}
                onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.85)'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.45)'}
              >{l}</button>
            ))}
          </div>
        </div>

        <div className="f-bottom">
          <span>© 2026 Homelan Realty &amp; Marketing Pvt. Ltd. All rights reserved.</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>🇮🇳</span> Made in Maharashtra, for India
          </span>
        </div>
      </footer>

      {/* Scroll to Top */}
      {showScrollTop && (
        <button
          className="scroll-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          title="Back to top"
        >
          ↑
        </button>
      )}

      {/* ── Modals ──────────────────────────────────────────────── */}
      {selectedPost && (
        <PropertyDetailModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
      {showAddModal && (
        <AddPropertyModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
      )}
      {enquiryPostId && (
        <EnquiryModal postId={enquiryPostId} onClose={() => setEnquiryPostId(null)} />
      )}
    </>
  );
};

export default Home;