import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/Authorisation/ContextWithoutOTP';
import NotificationBell from './NotificationBell';
import './Styles.css';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <nav className={`pv-navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="pv-nav-inner">
          {/* Logo */}
          <Link to="/home" className="pv-logo">
            <img src="/Logo.png" alt="Homelan Realty & Marketing" />
          </Link>

          {/* Desktop Nav */}
          <div className="pv-links">
            <Link to="/home" className={`pv-link${isActive('/home') ? ' pv-active' : ''}`}>Home</Link>
            <button className="pv-link" onClick={() => scrollTo('listings')}>Browse</button>
            <button className="pv-link" onClick={() => scrollTo('featured')}>Featured</button>
            <button className="pv-link" onClick={() => scrollTo('cities')}>Cities</button>
            {user?.isAdmin && (
              <Link
                to="/admin/dashboard"
                className={`pv-link${location.pathname.includes('admin') ? ' pv-active' : ''}`}
                style={{ color: '#ff8a82' }}
              >
                Admin
              </Link>
            )}
          </div>

          {/* Right side */}
          <div className="pv-nav-right">
            <NotificationBell />
            {isAuthenticated ? (
              <>
                <button
                  className="pv-btn-post"
                  onClick={() => document.getElementById('add-property-trigger')?.click()}
                >
                  + List Property
                </button>

                <div className="pv-profile-wrap" ref={profileRef}>
                  <button className="pv-avatar-btn" onClick={() => setProfileOpen(p => !p)}>
                    <div className="pv-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
                    <span style={{ fontSize: '0.85rem', maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user?.name?.split(' ')[0] || 'Account'}
                    </span>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ opacity: 0.5, flexShrink: 0 }}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>

                  {profileOpen && (
                    <div className="pv-dropdown">
                      <div className="pv-dd-header">
                        <div className="pv-dd-name">{user?.name}</div>
                        <div className="pv-dd-role">{user?.role || 'User'}</div>
                      </div>
                      <a className="pv-dd-item" href="/profile">
                        <span>👤</span> My Profile
                      </a>
                      <a className="pv-dd-item" href="/my-listings">
                        <span>🏠</span> My Listings
                      </a>
                      <a className="pv-dd-item" href="/saved">
                        <span>🔖</span> Saved Properties
                      </a>
                      {user?.isAdmin && (
                        <Link to="/admin/dashboard" className="pv-dd-item" style={{ color: '#e63329' }}>
                          <span>⚙️</span> Admin Panel
                        </Link>
                      )}
                      <div className="pv-dd-divider" />
                      <button className="pv-dd-item danger" onClick={handleLogout}>
                        <span>🚪</span> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="pv-btn-login">Sign In</Link>
                <Link to="/signup" className="pv-btn-post" style={{ textDecoration: 'none' }}>
                  Get Started Free
                </Link>
              </>
            )}

            {/* Hamburger */}
            <button
              className="pv-hamburger"
              onClick={() => setMenuOpen(m => !m)}
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="3" y1="7" x2="21" y2="7" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="17" x2="21" y2="17" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`pv-mobile-menu${menuOpen ? ' open' : ''}`}>
        <Link to="/home" className={`pv-mobile-link${isActive('/home') ? ' pv-active' : ''}`}>🏠 Home</Link>
        <button className="pv-mobile-link" onClick={() => { scrollTo('listings'); setMenuOpen(false); }}>🔍 Browse Listings</button>
        <button className="pv-mobile-link" onClick={() => { scrollTo('featured'); setMenuOpen(false); }}>⭐ Featured</button>
        <button className="pv-mobile-link" onClick={() => { scrollTo('cities'); setMenuOpen(false); }}>📍 Cities</button>
        {user?.isAdmin && (
          <Link to="/admin/dashboard" className="pv-mobile-link" style={{ color: '#ff8a82' }}>⚙️ Admin Panel</Link>
        )}
        <div className="pv-mobile-divider" />
        {isAuthenticated ? (
          <>
            <div className="pv-mobile-link" style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)', padding: '4px 14px' }}>
              Signed in as <strong style={{ color: 'rgba(255,255,255,0.7)' }}>{user?.name}</strong>
            </div>
            <button
              className="pv-mobile-link"
              onClick={() => { document.getElementById('add-property-trigger')?.click(); setMenuOpen(false); }}
              style={{ color: '#ff8a82', fontWeight: 700 }}
            >
              + List Your Property
            </button>
            <a className="pv-mobile-link" href="/my-listings">📋 My Listings</a>
            <a className="pv-mobile-link" href="/saved">🔖 Saved Properties</a>
            <button
              className="pv-mobile-link"
              style={{ color: '#ff6b6b' }}
              onClick={handleLogout}
            >
              🚪 Sign Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="pv-mobile-link">Sign In</Link>
            <Link to="/signup" className="pv-mobile-link" style={{ color: '#ff8a82', fontWeight: 700 }}>
              Create Free Account →
            </Link>
          </>
        )}
      </div>
    </>
  );
};

export default Navbar;