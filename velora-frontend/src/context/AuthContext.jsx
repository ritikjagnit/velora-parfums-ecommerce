import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('velora_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('velora_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('velora_user', JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem('velora_access_token');
        localStorage.removeItem('velora_refresh_token');
        localStorage.removeItem('velora_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistAuth = (data) => {
    localStorage.setItem('velora_access_token', data.accessToken);
    localStorage.setItem('velora_refresh_token', data.refreshToken);
    localStorage.setItem('velora_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    persistAuth(res.data);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    persistAuth(res.data);
    return res.data.user;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('velora_refresh_token');
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // ignore
    }
    localStorage.removeItem('velora_access_token');
    localStorage.removeItem('velora_refresh_token');
    localStorage.removeItem('velora_user');
    setUser(null);
  };

  const isAdmin = Boolean(user?.roles?.includes('ROLE_ADMIN'));
  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
