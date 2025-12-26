import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireTenant = false }) => {
  const { isAuthenticated, currentTenant, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireTenant && !currentTenant) {
    return <Navigate to="/select-tenant" replace />;
  }

  return children;
};

export default ProtectedRoute;


