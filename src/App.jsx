import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import AdminLayout from './layouts/AdminLayout';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import DestinationsManagerPage from './pages/DestinationsManagerPage';
import PackagesManagerPage from './pages/PackagesManagerPage';
import BookingsManagerPage from './pages/BookingsManagerPage';
import PaymentsManagerPage from './pages/PaymentsManagerPage';
import CustomersManagerPage from './pages/CustomersManagerPage';
import EnquiriesManagerPage from './pages/EnquiriesManagerPage';
import ContentAndSettingsPage from './pages/ContentAndSettingsPage';

function AdminGuard({ children }) {
  const { isAdmin, loading } = useAdminAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }
  if (!isAdmin) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <Toaster theme="dark" richColors position="top-right" />
        <Routes>
          <Route path="/login" element={<AdminLoginPage />} />
          <Route
            path="/"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="destinations" element={<DestinationsManagerPage />} />
            <Route path="packages" element={<PackagesManagerPage />} />
            <Route path="bookings" element={<BookingsManagerPage />} />
            <Route path="payments" element={<PaymentsManagerPage />} />
            <Route path="customers" element={<CustomersManagerPage />} />
            <Route path="enquiries" element={<EnquiriesManagerPage />} />
            <Route path="cms" element={<ContentAndSettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
