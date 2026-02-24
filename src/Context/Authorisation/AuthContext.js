import { createContext, useContext, useState, useEffect } from 'react';
// import AuthService from '../../Services/AuthService';
import AuthService from '../../Services/AuthWithoutOTP';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = AuthService.getToken();

    if (token && typeof token === 'string' && token.trim() !== '') {
      try {
        const decoded = jwtDecode(token);
        setUser({
          id: decoded.user.id,
          name: decoded.user.name,
          isAdmin: decoded.user.isAdmin ?? true,
        });
        setIsAuthenticated(true);
      } catch (err) {
        console.error("Invalid token during decoding:", err.message);
        logout();
        return; // stop further execution
      }

      // Optional: validate token against backend
      AuthService.getUser()
        .then((userInfo) => {
          if (userInfo) {
            setUser(userInfo); // override with server-fresh data
            setIsAuthenticated(true);
          } else {
            logout();
          }
        })
        .catch(() => logout());
    }
  }, []);

  const login = async (authtoken) => {
    AuthService.setToken(authtoken);
    const userInfo = await AuthService.getUser();
    if (userInfo) {
      setUser(userInfo);
      setIsAuthenticated(true);
    } else {
      logout();
    }
  };

  const logout = () => {
    AuthService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
