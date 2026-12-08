import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import adminApi from '../services/api';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('jht_admin_token');
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return null;
    }
    try {
      const res = await adminApi.get('/auth/me');
      const user = res.data?.data?.user;
      if (user?.role !== 'admin') {
        localStorage.removeItem('jht_admin_token');
        setAdmin(null);
        return null;
      }
      setAdmin(user);
      return user;
    } catch {
      localStorage.removeItem('jht_admin_token');
      setAdmin(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (credentials) => {
    const res = await adminApi.post('/auth/login', credentials);
    const { user, accessToken } = res.data.data;
    if (user?.role !== 'admin') {
      throw new Error('Access denied. Administrator credentials required.');
    }
    if (accessToken) localStorage.setItem('jht_admin_token', accessToken);
    setAdmin(user);
    return user;
  };

  const logout = async () => {
    try {
      await adminApi.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('jht_admin_token');
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, isAdmin: Boolean(admin), login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be inside AdminAuthProvider');
  return ctx;
}
