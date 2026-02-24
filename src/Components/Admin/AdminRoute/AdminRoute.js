import { Navigate } from 'react-router-dom';
// import { useAuth } from '../../../Context/Authorisation/AuthContext';
import { useAuth } from '../../../Context/Authorisation/ContextWithoutOTP';

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a1628' }}>
        <div style={{ color: '#c9a227', fontFamily: 'serif', fontSize: '0.9rem', letterSpacing: 2 }}>Verifying access...</div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user?.isAdmin) return <Navigate to="/unauthorized" replace />;

  return children;
};

export default AdminRoute;
