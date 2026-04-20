import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUserAuth } from './UserAuthContext';

interface ProtectedEmployeeRouteProps {
  children: React.ReactNode;
}

const ProtectedEmployeeRoute: React.FC<ProtectedEmployeeRouteProps> = ({ children }) => {
  const { isAuthenticated, loading, user } = useUserAuth();

  if (loading) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <p className="text-white">Loading...</p>
    </div>;
  }

  // Check if user is authenticated and has employee role
  interface UserWithRole {
    role?: string;
    [key: string]: unknown;
  }
  const userWithRole = user as UserWithRole;
  if (!isAuthenticated || !user || userWithRole.role !== 'employee') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedEmployeeRoute;
