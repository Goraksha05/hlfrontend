import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import AuthService from '../../Services/AuthWithoutOTP';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser]                       = useState(null);

  // A ref that any component can register a navigate function into.
  // This lets the context trigger navigation without depending on react-router
  // directly (context lives above the Router).
  const navigateRef = useRef(null);

    // ── Logout ─────────────────────────────────────────────────────────────────
  // Clears auth state, removes stored tokens, then navigates to /home.
  // Any component inside the Router can call useAuth().registerNavigate(navigate)
  // once on mount so the context knows how to redirect.
  const performLogout = useCallback(() => {
    AuthService.logout();
    setUser(null);
    setIsAuthenticated(false);
    // Navigate to /home after clearing state
    if (navigateRef.current) {
      navigateRef.current('/home', { replace: true });
    }
  }, []);
  
  // ── Restore session on mount ───────────────────────────────────────────────
  useEffect(() => {
    const token = AuthService.getToken();
    if (!token || typeof token !== 'string' || !token.trim()) return;

    // Optimistically set basic identity from token while we fetch fresh data
    try {
      const decoded = jwtDecode(token);
      setUser({
        id     : decoded.user.id,
        name   : decoded.user.name   ?? '',
        isAdmin: decoded.user.isAdmin ?? false,
      });
      setIsAuthenticated(true);
    } catch (err) {
      console.error('Invalid token during decode:', err.message);
      performLogout();
      return;
    }

    // Fetch authoritative user data from the backend
    AuthService.getUser()
      .then((userInfo) => {
        if (userInfo) {
          setUser(userInfo);
          setIsAuthenticated(true);
        } else {
          performLogout();
        }
      })
      .catch(() => performLogout());
  }, [performLogout]);

  // ── Login ──────────────────────────────────────────────────────────────────
  // Stores the token then fetches full user profile from the backend.
  // The caller may pass an already-fetched `userInfo` object to avoid a
  // redundant round-trip; if it is missing we fetch it ourselves.
  const login = async (authtoken, userInfo) => {
    AuthService.setToken(authtoken);

    if (userInfo) {
      setUser(userInfo);
      setIsAuthenticated(true);
      return;
    }

    const freshUser = await AuthService.getUser();
    if (freshUser) {
      setUser(freshUser);
      setIsAuthenticated(true);
    } else {
      performLogout();
    }
  };

  // Components inside the Router call this once to wire up navigation
  const registerNavigate = useCallback((navigateFn) => {
    navigateRef.current = navigateFn;
  }, []);

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      user,
      login,
      logout: performLogout,
      registerNavigate,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);