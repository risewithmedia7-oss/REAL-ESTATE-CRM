import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isCompanyActive, loading } = useAuth();
  const location = window.location.pathname;

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  // PAYMENT WALL ENFORCEMENT
  // If company is inactive and user is not already on the payment setup page
  if (!isCompanyActive && location !== '/admin/payment-setup') {
    return <Navigate to="/admin/payment-setup" replace />;
  }

  // If company IS active and user tries to go to payment setup
  if (isCompanyActive && location === '/admin/payment-setup') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
