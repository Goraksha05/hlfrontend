import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/Authorisation/AuthContext';
import AuthService from '../Services/AuthService';
import './Styles.css'

const LogSignPage = ({ initialMode = 'login' }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpResendTimer, setOtpResendTimer] = useState(0);

  const [loginData, setLoginData] = useState({ identifier: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [signupData, setSignupData] = useState({
    name: '', username: '', email: '', phonenumber: '', password: '',
    cpassword: '', role: 'PropertyViewer'
  });
  const [otp, setOtp] = useState('');

  // OTP resend countdown
  useEffect(() => {
    if (otpResendTimer <= 0) return;
    const t = setTimeout(() => setOtpResendTimer(n => n - 1), 1000);
    return () => clearTimeout(t);
  }, [otpResendTimer]);

  const clearError = () => setError('');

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

  const validateSignupFields = () => {
    const { name, username, email, phonenumber, password, cpassword } = signupData;
    if (name.trim().length < 2) return 'Name must be at least 2 characters';
    if (username.trim().length < 3) return 'Username must be at least 3 characters';
    if (/\s/.test(username)) return 'Username cannot contain spaces';
    if (!/\S+@\S+\.\S+/.test(email)) return 'Please enter a valid email address';
    if (!/^\d{10}$/.test(phonenumber)) return 'Phone number must be exactly 10 digits';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (password !== cpassword) return 'Passwords do not match';
    return null;
  };

  const handleSendOTP = async () => {
    const validationError = validateSignupFields();
    if (validationError) { setError(validationError); return; }
    clearError();
    setLoading(true);
    try {
      const result = await AuthService.sendOTP(signupData.phonenumber);
      if (result.success) {
        setOtpSent(true);
        setOtpResendTimer(60);
      } else {
        setError(result.error || result.message || 'Failed to send OTP');
      }
    } catch {
      setError('Could not send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!otpSent) { handleSendOTP(); return; }
    if (!otp.trim()) { setError('Please enter the OTP'); return; }

    clearError();
    setLoading(true);
    try {
      const verifyResult = await AuthService.verifyOTP(signupData.phonenumber, otp);
      if (!verifyResult.success) { setError(verifyResult.error || 'Invalid OTP'); setLoading(false); return; }

      const result = await AuthService.signup({
        name: signupData.name, username: signupData.username, email: signupData.email,
        phone: signupData.phonenumber, password: signupData.password, role: signupData.role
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

  return (
    <>
      <div className="ls-page">
        {/* Left panel */}
        <div className="ls-left">
          <div className="ls-left-bg" />
          <div className="ls-left-content">
            <div className="ls-logo">HOME<span>LAN</span></div>
            <div className="ls-tagline">India's most trusted real estate platform</div>
            {[
              { icon: '🛡', title: 'Verified Listings Only', desc: 'Every property manually verified' },
              { icon: '⚡', title: 'Zero Brokerage', desc: 'Connect directly with owners' },
              { icon: '📊', title: 'AI Price Analysis', desc: 'Make smarter investment decisions' },
              { icon: '🤝', title: 'RERA Certified', desc: 'Licensed agents, trusted dealers' },
            ].map(f => (
              <div key={f.title} className="ls-feature">
                <div className="ls-feat-icon">{f.icon}</div>
                <div className="ls-feat-text"><h4>{f.title}</h4><p>{f.desc}</p></div>
              </div>
            ))}
            <div className="ls-stat-row">
              {[{ n: '2.4M+', l: 'Listings' }, { n: '1.1M+', l: 'Users' }, { n: '850+', l: 'Cities' }].map(s => (
                <div key={s.l} className="ls-stat">
                  <div className="ls-stat-n">{s.n}</div>
                  <div className="ls-stat-l">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="ls-right">
          <div className="ls-form-wrap">
            <div className="ls-brand-mobile">
              <h1>Prop<span>Vista</span></h1>
            </div>

            <div className="ls-tab-row">
              <button className={`ls-tab ${mode === 'login' ? 'on' : ''}`} onClick={() => { setMode('login'); clearError(); }}>Sign In</button>
              <button className={`ls-tab ${mode === 'signup' ? 'on' : ''}`} onClick={() => { setMode('signup'); clearError(); }}>Create Account</button>
            </div>

            {error && (
              <div className="ls-error">
                ⚠️ {error}
              </div>
            )}

            {/* ── Login ── */}
            {mode === 'login' && (
              <>
                <div className="ls-title">Welcome back</div>
                <div className="ls-sub">Sign in to access your account</div>

                <label className="ls-admin-check">
                  <input type="checkbox" checked={isAdminLogin} onChange={() => setIsAdminLogin(a => !a)} />
                  <span>Sign in as Administrator</span>
                </label>

                <form onSubmit={handleLoginSubmit}>
                  <div className="ls-field">
                    <label className="ls-label">Email, Username or Phone</label>
                    <input className="ls-input" type="text" value={loginData.identifier} onChange={e => setLoginData(d => ({ ...d, identifier: e.target.value }))} placeholder="Enter your email, username or phone" required autoComplete="username" />
                  </div>
                  <div className="ls-field">
                    <label className="ls-label">Password</label>
                    <div className="ls-input-wrap">
                      <input className="ls-input" type={showPass ? 'text' : 'password'} value={loginData.password} onChange={e => setLoginData(d => ({ ...d, password: e.target.value }))} placeholder="Enter your password" required autoComplete="current-password" style={{ paddingRight: 44 }} />
                      <button type="button" className="ls-input-icon" onClick={() => setShowPass(s => !s)}>{showPass ? '🙈' : '👁'}</button>
                    </div>
                  </div>
                  <button type="submit" className="ls-submit-btn" disabled={loading}>
                    {loading ? <div className="ls-spinner" /> : `Sign In${isAdminLogin ? ' as Admin' : ''} →`}
                  </button>
                </form>
              </>
            )}

            {/* ── Signup ── */}
            {mode === 'signup' && (
              <>
                <div className="ls-title">Create your account</div>
                <div className="ls-sub">Join 1.1 million+ users finding their perfect home</div>

                <form onSubmit={handleSignupSubmit}>
                  <div className="ls-field">
                    <label className="ls-label">I am a</label>
                    <select className="ls-select" name="role" value={signupData.role} onChange={e => setSignupData(d => ({ ...d, role: e.target.value }))}>
                      <option value="PropertyViewer">Property Buyer / Renter</option>
                      <option value="PropertyOwner">Property Owner</option>
                      <option value="RealEstateAgent">Real Estate Agent</option>
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="ls-field">
                      <label className="ls-label">Full Name</label>
                      <input className="ls-input" type="text" value={signupData.name} onChange={e => setSignupData(d => ({ ...d, name: e.target.value }))} placeholder="Your full name" required disabled={otpSent} />
                    </div>
                    <div className="ls-field">
                      <label className="ls-label">Username</label>
                      <input className="ls-input" type="text" value={signupData.username} onChange={e => setSignupData(d => ({ ...d, username: e.target.value.toLowerCase().replace(/\s/g,'') }))} placeholder="username" required disabled={otpSent} />
                    </div>
                  </div>

                  <div className="ls-field">
                    <label className="ls-label">Email Address</label>
                    <input className="ls-input" type="email" value={signupData.email} onChange={e => setSignupData(d => ({ ...d, email: e.target.value }))} placeholder="you@example.com" required disabled={otpSent} />
                  </div>

                  <div className="ls-field">
                    <label className="ls-label">Phone Number</label>
                    <input className="ls-input" type="tel" value={signupData.phonenumber} onChange={e => setSignupData(d => ({ ...d, phonenumber: e.target.value.replace(/\D/g,'').slice(0,10) }))} placeholder="10-digit mobile number" required disabled={otpSent} maxLength={10} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="ls-field">
                      <label className="ls-label">Password</label>
                      <div className="ls-input-wrap">
                        <input className="ls-input" type={showPass ? 'text' : 'password'} value={signupData.password} onChange={e => setSignupData(d => ({ ...d, password: e.target.value }))} placeholder="Min. 6 characters" required disabled={otpSent} style={{ paddingRight: 44 }} />
                        <button type="button" className="ls-input-icon" onClick={() => setShowPass(s => !s)}>{showPass ? '🙈' : '👁'}</button>
                      </div>
                    </div>
                    <div className="ls-field">
                      <label className="ls-label">Confirm Password</label>
                      <input className="ls-input" type="password" value={signupData.cpassword} onChange={e => setSignupData(d => ({ ...d, cpassword: e.target.value }))} placeholder="Repeat password" required disabled={otpSent} />
                      {signupData.cpassword && (
                        <div className={`ls-pass-hint ${passwordsMatch ? 'ls-pass-match' : 'ls-pass-mismatch'}`}>
                          {passwordsMatch ? '✓ Passwords match' : '✕ Passwords don\'t match'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* OTP section */}
                  {otpSent && (
                    <>
                      <div className="ls-otp-sent-info">
                        📱 OTP sent to +91 {signupData.phonenumber}. Valid for 5 minutes.
                      </div>
                      <div className="ls-field">
                        <label className="ls-label">Enter OTP</label>
                        <div className="ls-otp-row">
                          <input className="ls-input ls-otp-input" type="text" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="6-digit OTP" required maxLength={6} style={{ letterSpacing: 6, fontSize: '1.1rem', textAlign: 'center' }} />
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 6 }}>
                          {otpResendTimer > 0 ? (
                            `Resend OTP in ${otpResendTimer}s`
                          ) : (
                            <button type="button" style={{ background: 'none', border: 'none', color: '#c9a227', fontWeight: 700, cursor: 'pointer', padding: 0, fontSize: '0.78rem', fontFamily: 'DM Sans, sans-serif' }} onClick={handleSendOTP}>
                              Resend OTP
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  <button type="submit" className="ls-submit-btn" disabled={loading || (signupData.cpassword && passwordMismatch)}>
                    {loading ? <div className="ls-spinner" /> : otpSent ? 'Verify & Create Account →' : 'Send OTP →'}
                  </button>
                </form>
              </>
            )}

            <div className="ls-switch">
              {mode === 'login' ? (
                <>Don't have an account? <button onClick={() => { setMode('signup'); clearError(); }}>Create one free →</button></>
              ) : (
                <>Already have an account? <button onClick={() => { setMode('login'); clearError(); }}>Sign in →</button></>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LogSignPage;