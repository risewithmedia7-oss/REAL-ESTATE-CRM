import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '@/lib/api';

interface Admin {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'superadmin';
  companyId?: string | null;
  company?: {
    id: string;
    name: string;
    isActive: boolean;
    approvalStatus: string;
    subscriptionStatus: string;
  } | null;
}

interface AuthContextType {
  admin: Admin | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Admin>;
  logout: () => void;
  isAuthenticated: boolean;
  isCompanyActive: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if admin is already logged in
    const storedToken = localStorage.getItem('adminToken');
    const storedAdmin = localStorage.getItem('adminUser');

    if (storedToken && storedAdmin) {
      const parsedAdmin = JSON.parse(storedAdmin);
      setToken(storedToken);
      setAdmin(parsedAdmin);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await authAPI.login(email, password);
      const { token, admin: adminData, company } = response.data;

      const fullAdmin: Admin = {
        ...adminData,
        company: company,
      };

      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUser', JSON.stringify(fullAdmin));
      localStorage.setItem('userId', fullAdmin.id);
      if (fullAdmin.companyId) {
        localStorage.setItem('companyId', fullAdmin.companyId);
      }
      
      setToken(token);
      setAdmin(fullAdmin);
      return fullAdmin;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    localStorage.removeItem('userId');
    localStorage.removeItem('companyId');
    setToken(null);
    setAdmin(null);
  };

  const isCompanyActive = admin?.role === 'superadmin' || !!(admin?.company?.isActive);

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!token,
        isCompanyActive,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
