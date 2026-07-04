import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// wrap any page in this; pass allowedRoles to restrict further
// e.g. <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return null; // avoid flashing a redirect while we check the token

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}