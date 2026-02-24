// Services/AuthService.js
import { jwtDecode } from 'jwt-decode';

// const AUTH_URL = 'http://localhost:5000/api/auth';
const AUTH_URL = 'http://localhost:5000/api/auth';
const TOKEN_KEY = 'token';
const USER_KEY  = 'User';

// ─── Token / user helpers ─────────────────────────────────────────────────────
const getToken   = ()      => localStorage.getItem(TOKEN_KEY);
const setToken   = (token) => localStorage.setItem(TOKEN_KEY, token);
const removeToken = ()     => localStorage.removeItem(TOKEN_KEY);
const setUser    = (user)  => localStorage.setItem(USER_KEY, JSON.stringify(user));
const removeUser = ()      => localStorage.removeItem(USER_KEY);

// ─── Login ────────────────────────────────────────────────────────────────────
const login = async ({ identifier, password }) => {
  try {
    const response = await fetch(`${AUTH_URL}/login`, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({ identifier, password }),
    });

    const data = await response.json();

    if (response.ok && data.success && data.authtoken) {
      setToken(data.authtoken);
      if (data.user) setUser(data.user);
    }

    return data;
  } catch (error) {
    console.error('Login failed:', error);
    return { success: false, error: 'Login request failed' };
  }
};

// ─── Admin Login ──────────────────────────────────────────────────────────────
const loginAdmin = async ({ identifier, password }) => {
  try {
    const response = await fetch(`${AUTH_URL}/login`, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({ identifier, password }),
    });

    const data = await response.json();

    if (response.ok && data.success && data.authtoken) {
      if (!data.user?.isAdmin) {
        return { success: false, error: 'Access denied: not an admin' };
      }
      setToken(data.authtoken);
      setUser(data.user);
    }

    return data;
  } catch (error) {
    console.error('Admin login failed:', error);
    return { success: false, error: 'Login request failed' };
  }
};

// ─── Signup ───────────────────────────────────────────────────────────────────
// OTP verification is disabled. Signup posts directly to /createuser.
const signup = async ({ name, username, email, phone, password, role }) => {
  try {
    const response = await fetch(`${AUTH_URL}/register`, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({ name, username, email, phone, password, role }),
    });

    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      const text = await response.text();
      console.error('Unexpected non-JSON response:', text);
      return { success: false, error: 'Invalid response format from server' };
    }

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Signup failed' };
    }

    if (data.success && data.authtoken) {
      setToken(data.authtoken);
      if (data.user) setUser(data.user);
    }

    return data;
  } catch (error) {
    console.error('Signup failed:', error);
    return { success: false, error: 'Signup request failed' };
  }
};

// ─── Get User ─────────────────────────────────────────────────────────────────
const getUser = async () => {
  const token = getToken();
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    const userId  = decoded.user?.id;
    if (!userId) throw new Error('Invalid token payload — no user id');

    const response = await fetch(`${AUTH_URL}/user/${userId}`, {
      method : 'GET',
      headers: { 'auth-token': token },
    });

    if (!response.ok) throw new Error(`Failed to fetch user (${response.status})`);

    const user = await response.json();
    setUser(user);
    return user;
  } catch (error) {
    console.error('Failed to get user:', error);
    return null;
  }
};

// ─── Logout ───────────────────────────────────────────────────────────────────
const logout = () => {
  removeToken();
  removeUser();
};

// ─── OTP (temporarily disabled) ──────────────────────────────────────────────
// These methods are intentionally disabled. They return a resolved object
// that mimics a failure so that any accidental call is handled gracefully.
// To re-enable: restore the fetch calls and update OTP_ENABLED flags in the
// backend controllers (otpController.js and authController.js).

const sendOTP = async (_phone) => {
  console.warn('[AuthService] OTP is temporarily disabled. sendOTP is a no-op.');
  return { success: false, error: 'OTP verification is currently disabled.' };
};

const verifyOTP = async (_phone, _otp) => {
  console.warn('[AuthService] OTP is temporarily disabled. verifyOTP is a no-op.');
  return { success: false, error: 'OTP verification is currently disabled.' };
};

// ─── Export ───────────────────────────────────────────────────────────────────
const AuthService = {
  login,
  loginAdmin,
  signup,
  getUser,
  logout,
  getToken,
  setToken,
  sendOTP,   // disabled stub
  verifyOTP, // disabled stub
};

export default AuthService;