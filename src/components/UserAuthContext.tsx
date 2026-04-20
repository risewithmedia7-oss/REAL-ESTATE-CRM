import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { userAPI } from '@/lib/api';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role?: 'client' | 'employee' | 'seller';
}

interface UserAuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  register: (name: string, email: string, phone: string, password: string, confirmPassword: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

export const UserAuthContext = createContext<UserAuthContextType | undefined>(undefined);

export const UserAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('userToken');
    const storedUser = localStorage.getItem('userData');
    if (storedToken && storedUser) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('userId');
      localStorage.removeItem('companyId');
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const register = async (name: string, email: string, phone: string, password: string, confirmPassword: string) => {
    setLoading(true);
    try {
      const response = await userAPI.register({ name, email, phone, password, confirmPassword });
      const { token, user } = response.data;

      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('userId');
      localStorage.removeItem('companyId');
      localStorage.setItem('userToken', token);
      localStorage.setItem('userData', JSON.stringify(user));

      setToken(token);
      setUser(user);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await userAPI.login(email, password);
      const { token, user } = response.data;

      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('userId');
      localStorage.removeItem('companyId');
      localStorage.setItem('userToken', token);
      localStorage.setItem('userData', JSON.stringify(user));

      setToken(token);
      setUser(user);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('userId');
    localStorage.removeItem('companyId');
    setToken(null);
    setUser(null);
  };

  return (
    <UserAuthContext.Provider
      value={{
        user,
        token,
        loading,
        register,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
};

export const useUserAuth = () => {
  const context = React.useContext(UserAuthContext);
  if (!context) {
    throw new Error('useUserAuth must be used within UserAuthProvider');
  }
  return context;
};
