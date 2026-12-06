import { useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './useAuth';
import { login as apiLogin, setToken, getToken } from './api';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => getToken() !== null);

  const login = useCallback(async (password: string) => {
    const { token, expires_in } = await apiLogin(password);
    setToken(token, expires_in);
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setIsLoggedIn(false);
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
