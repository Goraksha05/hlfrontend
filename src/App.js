import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// import { AuthProvider, useAuth } from './Context/Authorisation/AuthContext';
import { AuthProvider, useAuth } from './Context/Authorisation/ContextWithoutOTP';
// import PostState from './Context/PropertyPosts/PostState';
import PostState from './Context/PropertyPosts/PostStateNew';
import { SubscriptionProvider } from './Context/Subscription/SubscriptionContext';

// Eager-load core pages
import Navbar from './Components/Navbar';
import Home from './Components/Home';
// import LoginSignup from './Components/LogSignPage';
import LoginSignup from './Components/LogSignWithoutOTP';

import AdminLogin from './Components/Admin/AdminLogin';
import AdminRoute from './Components/Admin/AdminRoute/AdminRoute'
// Lazy-load heavy pages
const AdminDashboard = lazy(() => import('./Components/Admin/AdminDashboard'));

// ── Route Guards ──────────────────────────────────────────────────────────────
// const PrivateRoute = ({ children, adminOnly = false }) => {
//   const { isAuthenticated, user, loading } = useAuth();
//   if (loading) return <PageLoader />;
//   if (!isAuthenticated) return <Navigate to="/login" replace />;
//   if (adminOnly && !user?.isAdmin) return <Navigate to="/unauthorized" replace />;
//   return children;
// };

const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (isAuthenticated) return <Navigate to={user?.isAdmin ? '/admin/dashboard' : '/home'} replace />;
  return children;
};

const PageLoader = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#0a1628', flexDirection: 'column', gap: 16
  }}>
    <div style={{ width: 48, height: 48, border: '3px solid rgba(201,162,39,0.2)', borderTopColor: '#c9a227', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <span style={{ color: '#c9a227', fontFamily: 'serif', fontSize: '0.9rem', letterSpacing: 2 }}>LOADING</span>
  </div>
);

const UnauthorizedPage = () => (
  <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
    <h1 style={{ fontSize: '4rem', color: '#e74c3c' }}>403</h1>
    <p style={{ color: '#666' }}>You don't have permission to access this page.</p>
    <a href="/home" style={{ color: '#2563eb', textDecoration: 'none' }}>← Back to Home</a>
  </div>
);

// ── Layout wrapper ────────────────────────────────────────────────────────────
const WithNavbar = ({ children }) => (
  <>
    <Navbar />
    <main style={{ paddingTop: 68 }}>{children}</main>
  </>
);

// ── NavigateRegistrar ─────────────────────────────────────────────────────────
// Must live *inside* <Router> so useNavigate() is available.
// Registers react-router's navigate function into AuthContext once on mount,
// so that logout() can redirect without each component handling it manually.
function NavigateRegistrar() {
  const { registerNavigate } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    registerNavigate(navigate);
  }, [navigate, registerNavigate]);
  return null;
}

// ── App Content ────────────────────────────────────────────────────────────────
function AppContent() {
  return (
    <PostState>
      <Router>
        {/* Registers navigate into AuthContext — must be inside <Router> */}
        <NavigateRegistrar />

        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/login" element={<PublicOnlyRoute><LoginSignup /></PublicOnlyRoute>} />
            <Route path="/signup" element={<PublicOnlyRoute><LoginSignup initialMode="signup" /></PublicOnlyRoute>} />
            <Route path="/unauthorized" element={<WithNavbar><UnauthorizedPage /></WithNavbar>} />

            {/* Home — accessible to all, shows more to authenticated users */}
            <Route path="/home" element={<WithNavbar><Home /></WithNavbar>} />

            <Route path="/admin/login" element={<AdminLogin />} />
            {/* Admin */}
            <Route path="/admin/dashboard/*" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </Suspense>

        <ToastContainer
          position="top-right"
          autoClose={4000}
          hideProgressBar={false}
          closeOnClick
          pauseOnHover
          theme="colored"
          style={{ top: 80 }}
        />
      </Router>
    </PostState>
  );
}

function App() {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <AppContent />
      </SubscriptionProvider>
    </AuthProvider>
  );
}

export default App;