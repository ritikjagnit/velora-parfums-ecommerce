import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('velora_user')
      .then((raw) => {
        if (raw) setUser(JSON.parse(raw));
      })
      .finally(() => setLoading(false));
  }, []);

  const persist = async (data) => {
    await AsyncStorage.setItem('velora_access_token', data.accessToken);
    await AsyncStorage.setItem('velora_refresh_token', data.refreshToken);
    await AsyncStorage.setItem('velora_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    await persist(res.data);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authApi.register({ ...payload, isAgeVerified: true });
    await persist(res.data);
    return res.data.user;
  };

  const logout = async () => {
    const rt = await AsyncStorage.getItem('velora_refresh_token');
    try {
      if (rt) await authApi.logout(rt);
    } catch {}
    await AsyncStorage.multiRemove(['velora_access_token', 'velora_refresh_token', 'velora_user']);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
