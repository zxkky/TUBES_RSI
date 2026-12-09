import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler } from '../services/api';

const AuthContext = createContext(null);

export function getDefaultRouteForUser(user) {
  if (!user) return '/login';
  if (user.role === 'penjual') return '/seller';
  if (user.role === 'kurir') return '/courier';
  if (user.role === 'internal') {
    if (user.division === 'marketing') return '/internal/promo';
    if (user.division === 'gudang') return '/internal/stok';
    if (user.division === 'keuangan') return '/internal/keuangan';
    if (user.division === 'cs') return '/internal/inbox';
    return '/internal';
  }
  return '/';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async (currentUser) => {
    if (!currentUser || currentUser.role !== 'pembeli') {
      setCartCount(0);
      return;
    }
    try {
      const data = await api.getCart();
      setCartCount((data.items || []).reduce((acc, item) => acc + (item.qty || 0), 0));
    } catch {
      setCartCount(0);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getMe();
      setUser(res.user || null);
      await refreshCartCount(res.user || null);
      return res.user || null;
    } catch {
      setUser(null);
      setCartCount(0);
      return null;
    } finally {
      setLoading(false);
    }
  }, [refreshCartCount]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setCartCount(0);
    });
    refreshMe();
    return () => setUnauthorizedHandler(null);
  }, [refreshMe]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setUser(res.user);
    await refreshCartCount(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    setUser(res.user);
    await refreshCartCount(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setCartCount(0);
    }
  };

  const updateProfile = async (payload) => {
    const res = await api.updateMe(payload);
    setUser(res.user);
    return res.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        cartCount,
        refreshCartCount: () => refreshCartCount(user),
        refreshMe,
        login,
        register,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
