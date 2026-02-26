import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSession, clearSession, isEmailActivated } from '../lib/auth';

interface AuthContextType {
  email: string | null;
  isAdmin: boolean;
  isActivated: boolean;
  isLoggedIn: boolean;
  login: (email: string, isAdmin: boolean) => void;
  logout: () => void;
  refreshActivation: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isActivated, setIsActivated] = useState(false);

  const refreshActivation = useCallback(() => {
    if (email) {
      setIsActivated(isAdmin || isEmailActivated(email));
    }
  }, [email, isAdmin]);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setEmail(session.email);
      setIsAdmin(session.isAdmin);
      setIsActivated(session.isAdmin || isEmailActivated(session.email));
    }
  }, []);

  useEffect(() => {
    if (email) {
      setIsActivated(isAdmin || isEmailActivated(email));
    }
  }, [email, isAdmin]);

  const login = useCallback((userEmail: string, admin: boolean) => {
    setEmail(userEmail);
    setIsAdmin(admin);
    setIsActivated(admin || isEmailActivated(userEmail));
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setEmail(null);
    setIsAdmin(false);
    setIsActivated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ email, isAdmin, isActivated, isLoggedIn: !!email, login, logout, refreshActivation }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
