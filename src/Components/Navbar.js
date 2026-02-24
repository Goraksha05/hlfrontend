import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../Context/Authorisation/AuthContext';
import { useAuth } from '../Context/Authorisation/ContextWithoutOTP';
import './Styles.css'

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Track scroll for glass effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <style>{`
        .pv-navbar {
          position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
          height: 68px;
          background: ${scrolled ? 'rgba(10,22,40,0.97)' : 'rgba(10,22,40,0.92)'};
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(201,162,39,${scrolled ? '0.2' : '0.1'});
          transition: all 0.3s ease;
          display: flex; align-items: center;
          padding: 0 max(24px, 4%);
        }
      `}</style>

      <nav className="pv-navbar">
        <div className="pv-nav-inner">
          {/* Logo */}
          <Link to="/home" className="pv-logo">
            <div className="pv-logo-icon">P</div>
            <div className="pv-logo-text">HOME<span>LAN</span></div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="pv-links">
            <Link to="/home" className={`pv-link ${isActive('/home') ? 'pv-active' : ''}`}>Home</Link>
            <a className="pv-link" href="#listings" onClick={e => { e.preventDefault(); document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' }); }}>Browse</a>
            <a className="pv-link" href="#featured">Featured</a>
            <a className="pv-link" href="#cities">Cities</a>
            {user?.isAdmin && <Link to="/admin/dashboard" className={`pv-link ${location.pathname.includes('admin') ? 'pv-active' : ''}`}>Admin ✦</Link>}
          </div>

          {/* Right side */}
          <div className="pv-nav-right">
            {isAuthenticated ? (
              <>
                <button className="pv-btn-post" onClick={() => document.getElementById('add-property-trigger')?.click()}>
                  + List Property Free
                </button>
                <div className="pv-profile-wrap" ref={profileRef}>
                  <button className="pv-avatar-btn" onClick={() => setProfileOpen(p => !p)}>
                    <div className="pv-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
                    <span>{user?.name?.split(' ')[0] || 'Account'}</span>
                    <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>▾</span>
                  </button>
                  {profileOpen && (
                    <div className="pv-dropdown">
                      <div className="pv-dd-header">
                        <div className="pv-dd-name">{user?.name}</div>
                        <div className="pv-dd-role">{user?.role || 'User'}</div>
                      </div>
                      <a className="pv-dd-item" href="/profile">👤 My Profile</a>
                      <a className="pv-dd-item" href="/my-listings">🏠 My Listings</a>
                      <a className="pv-dd-item" href="/saved">🔖 Saved Properties</a>
                      {user?.isAdmin && <Link to="/admin/dashboard" className="pv-dd-item" style={{ color: '#c9a227' }}>⚙️ Admin Panel</Link>}
                      <div className="pv-dd-divider" />
                      <button className="pv-dd-item danger" onClick={handleLogout}>🚪 Sign Out</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="pv-btn-login">Sign In</Link>
                <Link to="/signup" className="pv-btn-post" style={{ textDecoration: 'none' }}>Get Started</Link>
              </>
            )}

            {/* Hamburger */}
            <button className="pv-hamburger" onClick={() => setMenuOpen(m => !m)} aria-label="Toggle menu">
              {menuOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`pv-mobile-menu ${menuOpen ? 'open' : ''}`}>
        <Link to="/home" className={`pv-mobile-link ${isActive('/home') ? 'pv-active' : ''}`}>🏠 Home</Link>
        <a className="pv-mobile-link" href="#listings" onClick={() => setMenuOpen(false)}>🔍 Browse Listings</a>
        <a className="pv-mobile-link" href="#featured" onClick={() => setMenuOpen(false)}>⭐ Featured</a>
        <a className="pv-mobile-link" href="#cities" onClick={() => setMenuOpen(false)}>📍 Cities</a>
        {user?.isAdmin && <Link to="/admin/dashboard" className="pv-mobile-link" style={{ color: '#c9a227' }}>⚙️ Admin Panel</Link>}
        <div className="pv-mobile-divider" />
        {isAuthenticated ? (
          <>
            <a className="pv-mobile-link" href="/my-listings">📋 My Listings</a>
            <a className="pv-mobile-link" href="/saved">🔖 Saved</a>
            <button
              className="pv-mobile-link"
              style={{ color: '#ff6b6b', background: 'rgba(231,76,60,0.08)' }}
              onClick={handleLogout}
            >
              🚪 Sign Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="pv-mobile-link">Sign In</Link>
            <Link to="/signup" className="pv-mobile-link" style={{ color: '#e5c45a', fontWeight: 700 }}>Create Account →</Link>
          </>
        )}
      </div>
    </>
  );
};

export default Navbar;