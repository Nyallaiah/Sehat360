import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import type { User } from '../services/api';


interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<User>;
  register: (data: { username: string; email: string; password: string; full_name: string; role: string; phone?: string }) => Promise<User>;
  logout: () => void;
  setRole: (role: 'patient' | 'doctor' | 'admin') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('sehat360_user');
    return savedUser ? JSON.parse(savedUser) : {
      id: 'demo-usr-1',
      username: 'ananya',
      email: 'patient@gmail.com',
      full_name: 'Ananya Verma',
      role: 'patient'
    };
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('sehat360_token') || 'demo_jwt_token');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('sehat360_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('sehat360_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('sehat360_token', token);
    } else {
      localStorage.removeItem('sehat360_token');
    }
  }, [token]);

  const login = async (identifier: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await api.auth.login(identifier, password);
      setToken(res.access_token);
      setUser(res.user);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: { username: string; email: string; password: string; full_name: string; role: string; phone?: string }): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await api.auth.register(data);
      setToken(res.access_token);
      setUser(res.user);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sehat360_token');
    localStorage.removeItem('sehat360_user');
  };

  const setRole = (role: 'patient' | 'doctor' | 'admin') => {
    if (user) {
      const updated = { ...user, role };
      setUser(updated);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
      setRole
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
