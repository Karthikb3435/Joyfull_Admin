import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import emblemImg from '../assets/brand/emblem.png';
import wordmarkImg from '../assets/brand/wordmark.png';

const NAV = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Destinations', to: '/destinations', icon: MapPin },
  { label: 'Packages', to: '/packages', icon: Package },
  { label: 'Bookings', to: '/bookings', icon: Briefcase },
  { label: 'Payments', to: '/payments', icon: CreditCard },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Enquiries', to: '/enquiries', icon: MessageSquare },
  { label: 'CMS & Settings', to: '/cms', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentLabel = NAV.find((n) => (n.end ? location.pathname === '/' : location.pathname.startsWith(n.to)))?.label || 'Admin';

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gold-line bg-surface transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-gold-line px-4">
          <div className="flex items-center gap-2">
            <img src={emblemImg} alt="" className="h-8 w-auto" />
            <img src={wordmarkImg} alt="JOYFULL HITECH TRAVELS" className="h-6 w-auto" />
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="text-primary lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-foreground/85 hover:bg-card hover:text-primary'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gold-line p-4">
          <p className="text-xs font-semibold truncate">{admin?.fullName}</p>
          <p className="text-[0.7rem] text-muted-foreground truncate">{admin?.email}</p>
          <button type="button" onClick={handleLogout} className="btn-outline-gold mt-3 w-full !py-1.5 !text-xs">
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-gold-line bg-surface/70 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="text-primary lg:hidden">
              <Menu className="h-6 w-6" />
            </button>
            <div className="text-xs text-muted-foreground">
              <span>Admin</span> / <span className="font-medium text-primary">{currentLabel}</span>
            </div>
          </div>
          <span className="rounded-full border border-gold-line px-3 py-1 text-[0.7rem] text-primary">
            JOYFULL Control Center
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
