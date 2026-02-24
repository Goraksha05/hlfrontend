import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/Authorisation/ContextWithoutOTP';
import AuthService from '../Services/AuthWithoutOTP';
import './Styles.css';

const LogSignPage = ({ initialMode = 'login' }) => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  // ── Login form state ───────────────────────────────────────────────────────
  const [loginData, setLoginData] = useState({ identifier: '', password: '' });

  // ── Signup form state ──────────────────────────────────────────────────────
  const [signupData, setSignupData] = useState({
    name: '', username: '', email: '', phonenumber: '',
    password: '', cpassword: '', role: 'PropertyViewer',
  });

  const clearError = () => setError('');

  const switchMode = (next) => { setMode(next); clearError(); };

  // ── Login submit ───────────────────────────────────────────────────────────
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

  // ── Signup validation ──────────────────────────────────────────────────────
  const validateSignup = () => {
    const { name, username, email, phonenumber, password, cpassword } = signupData;
    if (name.trim().length < 2) return 'Name must be at least 2 characters.';
    if (username.trim().length < 3) return 'Username must be at least 3 characters.';
    if (/\s/.test(username)) return 'Username cannot contain spaces.';
    if (!/\S+@\S+\.\S+/.test(email)) return 'Please enter a valid email address.';
    if (!/^\d{10}$/.test(phonenumber)) return 'Phone number must be exactly 10 digits.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== cpassword) return 'Passwords do not match.';
    return null;
  };

  // ── Signup submit — direct account creation, no OTP ───────────────────────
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

  const passwordsMatch = signupData.password && signupData.cpassword && signupData.password === signupData.cpassword;
  const passwordMismatch = signupData.cpassword && signupData.password !== signupData.cpassword;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="ls-page">

      {/* ── Left decorative panel ─────────────────────────────────────────── */}
      <div className="ls-left">
        <div className="ls-left-bg" />
        <div className="ls-left-content">
                                        {/* Home Button */}
                              {/* <div style={{ textAlign: 'right', marginBottom: 10 }}>
                                <button
                                  type="button"
                                  className="ls-home-btn"
                                  onClick={() => navigate('/home')}
                                >
                                  Home
                                </button>
                              </div> */}
          <div className="ls-logo">HOME<span>LAN</span></div>
          <div className="ls-tagline">India's most trusted real estate platform</div>

          {[
            { icon: '🛡', title: 'Verified Listings Only', desc: 'Every property manually verified' },
            { icon: '⚡', title: 'Zero Brokerage', desc: 'Connect directly with owners' },
            { icon: '📊', title: 'AI Price Analysis', desc: 'Make smarter investment decisions' },
            { icon: '🤝', title: 'RERA Certified', desc: 'Licensed agents, trusted dealers' },
          ].map((f) => (
            <div key={f.title} className="ls-feature">
              <div className="ls-feat-icon">{f.icon}</div>
              <div className="ls-feat-text">
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            </div>
          ))}

          <div className="ls-stat-row">
            {[
              { n: '2.4M+', l: 'Listings' },
              { n: '1.1M+', l: 'Users' },
              { n: '850+', l: 'Cities' },
            ].map((s) => (
              <div key={s.l} className="ls-stat">
                <div className="ls-stat-n">{s.n}</div>
                <div className="ls-stat-l">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ──────────────────────────────────────────────── */}
      <div className="ls-right">
        <div className="ls-form-wrap">

          {/* Home Button */}
          <div style={{ textAlign: 'right', marginBottom: 10 }}>
            <button
              type="button"
              className="ls-home-btn"
              onClick={() => navigate('/home')}
            >
              Home
            </button>
          </div>

          {/* Mobile brand */}
          <div className="ls-brand-mobile">
            <h1>HOME<span>LAN</span></h1>
          </div>

          {/* Tab switcher */}
          <div className="ls-tab-row">
            <button className={`ls-tab ${mode === 'login' ? 'on' : ''}`} onClick={() => switchMode('login')}>Sign In</button>
            <button className={`ls-tab ${mode === 'signup' ? 'on' : ''}`} onClick={() => switchMode('signup')}>Create Account</button>
          </div>

          {/* Error banner */}
          {error && <div className="ls-error">⚠️ {error}</div>}

          {/* ── LOGIN ──────────────────────────────────────────────────────── */}
          {mode === 'login' && (
            <>
              <div className="ls-title">Welcome back</div>
              <div className="ls-sub">Sign in to access your account</div>

              <label className="ls-admin-check">
                <input
                  type="checkbox"
                  checked={isAdminLogin}
                  onChange={() => setIsAdminLogin((a) => !a)}
                />
                <span>Sign in as Administrator</span>
              </label>

              <form onSubmit={handleLoginSubmit}>
                <div className="ls-field">
                  <label className="ls-label">Email, Username or Phone</label>
                  <input
                    className="ls-input"
                    type="text"
                    value={loginData.identifier}
                    onChange={(e) => setLoginData((d) => ({ ...d, identifier: e.target.value }))}
                    placeholder="Enter your email, username or phone"
                    required
                    autoComplete="username"
                  />
                </div>

                <div className="ls-field">
                  <label className="ls-label">Password</label>
                  <div className="ls-input-wrap">
                    <input
                      className="ls-input"
                      type={showPass ? 'text' : 'password'}
                      value={loginData.password}
                      onChange={(e) => setLoginData((d) => ({ ...d, password: e.target.value }))}
                      placeholder="Enter your password"
                      required
                      autoComplete="current-password"
                      style={{ paddingRight: 44 }}
                    />
                    <button type="button" className="ls-input-icon" onClick={() => setShowPass((s) => !s)}>
                      {showPass ? '🙈' : '👁'}
                    </button>
                  </div>
                </div>

                <button type="submit" className="ls-submit-btn" disabled={loading}>
                  {loading
                    ? <div className="ls-spinner" />
                    : `Sign In${isAdminLogin ? ' as Admin' : ''} →`}
                </button>
              </form>
            </>
          )}

          {/* ── SIGNUP ─────────────────────────────────────────────────────── */}
          {mode === 'signup' && (
            <>
              <div className="ls-title">Create your account</div>
              <div className="ls-sub">Join 1.1 million+ users finding their perfect home</div>

              <form onSubmit={handleSignupSubmit}>

                {/* Role */}
                <div className="ls-field">
                  <label className="ls-label">I am a</label>
                  <select
                    className="ls-select"
                    value={signupData.role}
                    onChange={(e) => setSignupData((d) => ({ ...d, role: e.target.value }))}
                  >
                    <option value="PropertyViewer">Property Buyer / Renter</option>
                    <option value="PropertyOwner">Property Owner</option>
                    <option value="RealEstateAgent">Real Estate Agent</option>
                  </select>
                </div>

                {/* Name + Username */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="ls-field">
                    <label className="ls-label">Full Name</label>
                    <input
                      className="ls-input"
                      type="text"
                      value={signupData.name}
                      onChange={(e) => setSignupData((d) => ({ ...d, name: e.target.value }))}
                      placeholder="Your full name"
                      required
                    />
                  </div>
                  <div className="ls-field">
                    <label className="ls-label">Username</label>
                    <input
                      className="ls-input"
                      type="text"
                      value={signupData.username}
                      onChange={(e) =>
                        setSignupData((d) => ({
                          ...d,
                          username: e.target.value.toLowerCase().replace(/\s/g, ''),
                        }))
                      }
                      placeholder="username"
                      required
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
                    onChange={(e) => setSignupData((d) => ({ ...d, email: e.target.value }))}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                {/* Phone */}
                <div className="ls-field">
                  <label className="ls-label">Phone Number</label>
                  <input
                    className="ls-input"
                    type="tel"
                    value={signupData.phonenumber}
                    onChange={(e) =>
                      setSignupData((d) => ({
                        ...d,
                        phonenumber: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    placeholder="10-digit mobile number"
                    required
                    maxLength={10}
                  />
                </div>

                {/* Password + Confirm */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="ls-field">
                    <label className="ls-label">Password</label>
                    <div className="ls-input-wrap">
                      <input
                        className="ls-input"
                        type={showPass ? 'text' : 'password'}
                        value={signupData.password}
                        onChange={(e) => setSignupData((d) => ({ ...d, password: e.target.value }))}
                        placeholder="Min. 6 characters"
                        required
                        style={{ paddingRight: 44 }}
                      />
                      <button type="button" className="ls-input-icon" onClick={() => setShowPass((s) => !s)}>
                        {showPass ? '🙈' : '👁'}
                      </button>
                    </div>
                  </div>
                  <div className="ls-field">
                    <label className="ls-label">Confirm Password</label>
                    <input
                      className="ls-input"
                      type="password"
                      value={signupData.cpassword}
                      onChange={(e) => setSignupData((d) => ({ ...d, cpassword: e.target.value }))}
                      placeholder="Repeat password"
                      required
                    />
                    {signupData.cpassword && (
                      <div className={`ls-pass-hint ${passwordsMatch ? 'ls-pass-match' : 'ls-pass-mismatch'}`}>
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
              </form>
            </>
          )}

          {/* Mode switcher */}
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