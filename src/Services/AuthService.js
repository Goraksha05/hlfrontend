// Services/AuthService.js
import { jwtDecode } from "jwt-decode";

const API_URL = "http://localhost:5000/api/auth";
const TOKEN_KEY = "token";
const USER_KEY = "User";

const getToken = () => localStorage.getItem(TOKEN_KEY);
const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
const removeToken = () => localStorage.removeItem(TOKEN_KEY);
const setUser = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user));
const removeUser = () => localStorage.removeItem(USER_KEY);

const login = async ({ identifier, password }) => {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await response.json();

    if (response.ok && data.success && data.authtoken) {
      setToken(data.authtoken);
      if (data.user) {
        setUser(data.user);
      }
    }

    return data;
  } catch (error) {
    console.error("Login failed:", error);
    return { success: false, error: "Login request failed" };
  }
};

const signup = async ({ name, username, email, phone, password, role }) => {
  try {
    const payload = { name, username, email, phone, password, role };
    const response = await fetch(`${API_URL}/createuser`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const contentType = response.headers.get("content-type");

    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      console.error("Unexpected response:", text);
      return { success: false, error: "Invalid response format" };
    }

    const data = await response.json();

    if (!response.ok) {
      console.error("Signup error response:", data.error || data);
      return { success: false, error: data.error || "Signup failed" };
    }

    if (data.success && data.authtoken) {
      setToken(data.authtoken);
      if (data.user) {
        setUser(data.user);
      }
    }

    return data;
  } catch (error) {
    console.error("Signup failed:", error);
    return { success: false, error: "Signup request failed" };
  }
};

const getUser = async () => {
  const token = getToken();
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    const userId = decoded.user?.id;
    if (!userId) throw new Error("Invalid token payload");

    const response = await fetch(`${API_URL}/getuser/${userId}`, {
      method: "GET",
      headers: { "auth-token": token },
    });

    if (!response.ok) throw new Error("Failed to fetch user");

    const user = await response.json();
    setUser(user); // cache locally
    return user;
  } catch (error) {
    console.error("Failed to get user:", error);
    return null;
  }
};

const logout = () => {
  removeToken();
  removeUser();
};

const loginAdmin = async ({ identifier, password }) => {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password })
    });

    const data = await response.json();

    if (response.ok && data.success && data.authtoken) {
      if (!data.user?.isAdmin) {
        return { success: false, error: "Access denied: not an admin" };
      }

      setToken(data.authtoken);
      setUser(data.user);
    }

    return data;
  } catch (error) {
    console.error("Admin login failed:", error);
    return { success: false, error: "Login request failed" };
  }
};


const AuthService = {
  login,
  loginAdmin,
  signup,
  getUser,
  logout,
  getToken,
  setToken,
};

export default AuthService;
