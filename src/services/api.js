import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

const adminApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 25000,
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('jht_admin_token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('jht_admin_token');
    }
    return Promise.reject(err);
  }
);

export function getApiErrorMessage(err, fallback = 'Request failed') {
  const data = err?.response?.data;
  if (data?.details?.length) return data.details.map((d) => d.message).join(', ');
  return data?.message || err?.message || fallback;
}

export default adminApi;
