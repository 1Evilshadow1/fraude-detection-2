import React, { createContext, useContext, useState } from 'react';
import { loginRequest } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('examguard_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = async (email, password, role) => {
    const response = await loginRequest(email, password, role);
    const { token, user: userData } = response.data;

    userData.avatar = (userData.nom?.[0] || '') + (userData.prenom?.[0] || '');

    localStorage.setItem('examguard_token', token);
    localStorage.setItem('examguard_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('examguard_user');
    localStorage.removeItem('examguard_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
