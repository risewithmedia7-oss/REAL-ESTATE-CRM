import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '@/lib/api';

interface Admin {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'superadmin';
  companyId?: string | null;
}

interface AuthContextType {
  admin: Admin | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Admin>;
  logout: () => void;
  isAuthenticated: boolean;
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
    const userToken = localStorage.getItem('userToken');

    if (userToken) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('userId');
      localStorage.removeItem('companyId');
    } else if (storedToken && storedAdmin) {
      const parsedAdmin = JSON.parse(storedAdmin);
      setToken(storedToken);
      setAdmin(parsedAdmin);
      localStorage.setItem('userId', parsedAdmin.id);
      if (parsedAdmin.companyId) {
        localStorage.setItem('companyId', parsedAdmin.companyId);
      } else {
        localStorage.removeItem('companyId');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await authAPI.login(email, password);
      const { token, admin } = response.data;

      localStorage.removeItem('userToken');
      localStorage.removeItem('userData');
      
      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUser', JSON.stringify(admin));
      localStorage.setItem('userId', admin.id);
      if (admin.companyId) {
        localStorage.setItem('companyId', admin.companyId);
      } else {
        localStorage.removeItem('companyId');
      }
      
      setToken(token);
      setAdmin(admin);
      return admin;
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

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!token,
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
