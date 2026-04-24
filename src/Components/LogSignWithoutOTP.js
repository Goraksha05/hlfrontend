import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/Authorisation/ContextWithoutOTP';
import AuthService from '../Services/AuthWithoutOTP';
import './Styles.css';

const ROLES = [
  { value: 'PropertyViewer', label: 'Property Buyer / Renter', icon: '🏡', desc: 'Looking to buy or rent' },
  { value: 'PropertyOwner',  label: 'Property Owner',           icon: '🔑', desc: 'List my property' },
  { value: 'RealEstateAgent', label: 'Real Estate Agent',        icon: '💼', desc: 'Professional agent' },
];

const LogSignPage = ({ initialMode = 'login' }) => {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [mode,         setMode]         = useState(initialMode);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [showPass,     setShowPass]     = useState(false);
  const [showCPass,    setShowCPass]    = useState(false);

  const [loginData, setLoginData] = useState({ identifier: '', password: '' });
  const [signupData, setSignupData] = useState({
    name: '', username: '', email: '', phonenumber: '',
    password: '', cpassword: '', role: 'PropertyViewer',
  });

  const clearError = () => setError('');
  const switchMode = (next) => { setMode(next); clearError(); };

  /* ── Login submit ─────────────────────────────────────────── */
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setLoading(true);
    try {
      const result = isAdminLogin
        ? await AuthService.loginAdmin(loginData)
        : await AuthService.login(loginData);

      if (result.success && result.authtoken) {
        await login(result.authtoken, result.user);
        navigate(result.user?.isAdmin ? '/admin/dashboard' : '/home', { replace: true });
      } else {
        setError(result.error || 'Invalid credentials. Please try again.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Signup validation ────────────────────────────────────── */
  const validateSignup = () => {
    const { name, username, email, phonenumber, password, cpassword } = signupData;
    if (name.trim().length < 2)         return 'Name must be at least 2 characters.';
    if (username.trim().length < 3)     return 'Username must be at least 3 characters.';
    if (/\s/.test(username))            return 'Username cannot contain spaces.';
    if (!/\S+@\S+\.\S+/.test(email))    return 'Please enter a valid email address.';
    if (!/^\d{10}$/.test(phonenumber))  return 'Phone number must be exactly 10 digits.';
    if (password.length < 6)            return 'Password must be at least 6 characters.';
    if (password !== cpassword)         return 'Passwords do not match.';
    return null;
  };

  /* ── Signup submit ────────────────────────────────────────── */
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateSignup();
    if (validationError) { setError(validationError); return; }
    clearError();
    setLoading(true);
    try {
      const result = await AuthService.signup({
        name: signupData.name,
        username: signupData.username,
        email: signupData.email,
        phone: signupData.phonenumber,
        password: signupData.password,
        role: signupData.role,
      });
      if (result.success && result.authtoken) {
        await login(result.authtoken, result.user);
        navigate('/home', { replace: true });
      } else {
        setError(result.error || 'Signup failed. Please try again.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch  = signupData.password && signupData.cpassword && signupData.password === signupData.cpassword;
  const passwordMismatch = signupData.cpassword && signupData.password !== signupData.cpassword;

  return (
    <div className="ls-page">

      {/* ── Left Panel ─────────────────────────────────────────── */}
      <div className="ls-left">
        <div className="ls-left-bg" />
        {/* decorative dots */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        <div className="ls-left-content">
          <div
            onClick={() => navigate('/home')}
            style={{ cursor: 'pointer' }}
            title="Go to Home"
          >
            <div className="ls-logo">HOME<span>LAN</span></div>
            <div className="ls-tagline">India's most trusted real estate platform</div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20 }}>
            {[
              { icon: '🛡', title: 'Verified Listings Only', desc: 'Every property is manually verified before listing' },
              { icon: '⚡', title: 'Zero Brokerage', desc: 'Connect directly with owners and save lakhs' },
              { icon: '📊', title: 'Smart Price Insights', desc: 'AI-powered pricing data for better decisions' },
              { icon: '🤝', title: 'RERA Certified', desc: 'All agents are licensed and RERA registered' },
            ].map(f => (
              <div key={f.title} className="ls-feature">
                <div className="ls-feat-icon">{f.icon}</div>
                <div className="ls-feat-text">
                  <h4>{f.title}</h4>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="ls-stat-row">
            {[
              { n: '2.4M+', l: 'Listings' },
              { n: '1.1M+', l: 'Users' },
              { n: '850+',  l: 'Cities' },
            ].map(s => (
              <div key={s.l} className="ls-stat">
                <div className="ls-stat-n">{s.n}</div>
                <div className="ls-stat-l">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel ────────────────────────────────────────── */}
      <div className="ls-right">
        <div className="ls-form-wrap">

          {/* Top row: Home button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <img src="/Logo.png" alt="Homelan" style={{ height: 36, width: 'auto', cursor: 'pointer' }} onClick={() => navigate('/home')} />
            <button className="ls-home-btn" onClick={() => navigate('/home')}>
              ← Home
            </button>
          </div>

          {/* Tab switcher */}
          <div className="ls-tab-row">
            <button className={`ls-tab${mode === 'login' ? ' on' : ''}`} onClick={() => switchMode('login')}>
              Sign In
            </button>
            <button className={`ls-tab${mode === 'signup' ? ' on' : ''}`} onClick={() => switchMode('signup')}>
              Create Account
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="ls-error">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          {/* ════════════════ LOGIN ════════════════ */}
          {mode === 'login' && (
            <>
              <div className="ls-title">Welcome back</div>
              <div className="ls-sub">Sign in to access your account and listings</div>

              {/* Admin toggle */}
              <label className="ls-admin-check">
                <input
                  type="checkbox"
                  checked={isAdminLogin}
                  onChange={() => setIsAdminLogin(a => !a)}
                />
                Sign in as Administrator
              </label>

              <form onSubmit={handleLoginSubmit}>
                <div className="ls-field">
                  <label className="ls-label">Email, Username or Phone</label>
                  <input
                    className="ls-input"
                    type="text"
                    value={loginData.identifier}
                    onChange={e => setLoginData(d => ({ ...d, identifier: e.target.value }))}
                    placeholder="Enter your email, username or phone"
                    required autoComplete="username"
                  />
                </div>

                <div className="ls-field">
                  <label className="ls-label">Password</label>
                  <div className="ls-input-wrap">
                    <input
                      className="ls-input"
                      type={showPass ? 'text' : 'password'}
                      value={loginData.password}
                      onChange={e => setLoginData(d => ({ ...d, password: e.target.value }))}
                      placeholder="Enter your password"
                      required autoComplete="current-password"
                      style={{ paddingRight: 44 }}
                    />
                    <button type="button" className="ls-input-icon" onClick={() => setShowPass(s => !s)}>
                      {showPass ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                          <line x1="1" y1="1" x2="23" y2="23"/>
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'right', marginBottom: 16 }}>
                  <button type="button" style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                    Forgot password?
                  </button>
                </div>

                <button type="submit" className="ls-submit-btn" disabled={loading}>
                  {loading ? (
                    <div className="ls-spinner" />
                  ) : (
                    <>Sign In{isAdminLogin ? ' as Admin' : ''} →</>
                  )}
                </button>
              </form>
            </>
          )}

          {/* ════════════════ SIGNUP ════════════════ */}
          {mode === 'signup' && (
            <>
              <div className="ls-title">Create your account</div>
              <div className="ls-sub">Join 1.1 million+ users finding their perfect home</div>

              <form onSubmit={handleSignupSubmit}>
                {/* Role selection */}
                <div className="ls-field">
                  <label className="ls-label">I am a</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                    {ROLES.map(r => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setSignupData(d => ({ ...d, role: r.value }))}
                        style={{
                          padding: '10px 8px',
                          border: `2px solid ${signupData.role === r.value ? 'var(--primary)' : 'var(--gray-200)'}`,
                          borderRadius: 9,
                          background: signupData.role === r.value ? '#fff5f5' : 'white',
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                          textAlign: 'center',
                        }}
                      >
                        <div style={{ fontSize: '1.3rem', marginBottom: 3 }}>{r.icon}</div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: signupData.role === r.value ? 'var(--primary)' : 'var(--gray-700)', lineHeight: 1.2 }}>
                          {r.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name + Username */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="ls-field">
                    <label className="ls-label">Full Name</label>
                    <input
                      className="ls-input"
                      type="text"
                      value={signupData.name}
                      onChange={e => setSignupData(d => ({ ...d, name: e.target.value }))}
                      placeholder="Your full name"
                      required autoComplete="name"
                    />
                  </div>
                  <div className="ls-field">
                    <label className="ls-label">Username</label>
                    <input
                      className="ls-input"
                      type="text"
                      value={signupData.username}
                      onChange={e => setSignupData(d => ({ ...d, username: e.target.value.toLowerCase().replace(/\s/g, '') }))}
                      placeholder="username"
                      required autoComplete="username"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="ls-field">
                  <label className="ls-label">Email Address</label>
                  <input
                    className="ls-input"
                    type="email"
                    value={signupData.email}
                    onChange={e => setSignupData(d => ({ ...d, email: e.target.value }))}
                    placeholder="you@example.com"
                    required autoComplete="email"
                  />
                </div>

                {/* Phone */}
                <div className="ls-field">
                  <label className="ls-label">Phone Number</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', padding: '10px 12px', border: '1.5px solid var(--gray-200)', borderRadius: 8, background: 'var(--gray-50)', fontSize: '0.85rem', color: 'var(--gray-600)', fontWeight: 600, flexShrink: 0 }}>
                      🇮🇳 +91
                    </div>
                    <input
                      className="ls-input"
                      type="tel"
                      value={signupData.phonenumber}
                      onChange={e => setSignupData(d => ({ ...d, phonenumber: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                      placeholder="10-digit mobile number"
                      required maxLength={10} autoComplete="tel"
                    />
                  </div>
                </div>

                {/* Passwords */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="ls-field">
                    <label className="ls-label">Password</label>
                    <div className="ls-input-wrap">
                      <input
                        className="ls-input"
                        type={showPass ? 'text' : 'password'}
                        value={signupData.password}
                        onChange={e => setSignupData(d => ({ ...d, password: e.target.value }))}
                        placeholder="Min. 6 characters"
                        required autoComplete="new-password" style={{ paddingRight: 44 }}
                      />
                      <button type="button" className="ls-input-icon" onClick={() => setShowPass(s => !s)}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                          {showPass ? (
                            <><line x1="1" y1="1" x2="23" y2="23"/><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/></>
                          ) : (
                            <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                          )}
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="ls-field">
                    <label className="ls-label">Confirm Password</label>
                    <div className="ls-input-wrap">
                      <input
                        className="ls-input"
                        type={showCPass ? 'text' : 'password'}
                        value={signupData.cpassword}
                        onChange={e => setSignupData(d => ({ ...d, cpassword: e.target.value }))}
                        placeholder="Repeat password"
                        required autoComplete="new-password" style={{ paddingRight: 44 }}
                      />
                      <button type="button" className="ls-input-icon" onClick={() => setShowCPass(s => !s)}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                          {showCPass ? (
                            <><line x1="1" y1="1" x2="23" y2="23"/><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/></>
                          ) : (
                            <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                          )}
                        </svg>
                      </button>
                    </div>
                    {signupData.cpassword && (
                      <div className={`ls-pass-hint${passwordsMatch ? ' ls-pass-match' : ' ls-pass-mismatch'}`}>
                        {passwordsMatch ? '✓ Passwords match' : '✕ Passwords don\'t match'}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="ls-submit-btn"
                  disabled={loading || Boolean(passwordMismatch)}
                >
                  {loading ? <div className="ls-spinner" /> : 'Create Account →'}
                </button>

                <p style={{ fontSize: '0.72rem', color: 'var(--gray-400)', textAlign: 'center', marginTop: 12, lineHeight: 1.6 }}>
                  By creating an account, you agree to our{' '}
                  <a href="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Terms of Use</a>{' '}
                  and{' '}
                  <a href="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Privacy Policy</a>.
                </p>
              </form>
            </>
          )}

          {/* Switch mode */}
          <div className="ls-switch">
            {mode === 'login' ? (
              <>Don't have an account?{' '}
                <button onClick={() => switchMode('signup')}>Create one free →</button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={() => switchMode('login')}>Sign in →</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogSignPage;