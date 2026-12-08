import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Briefcase, CheckCircle2, Clock, DollarSign, MapPin, MessageSquare, Package, Users } from 'lucide-react';
import adminApi from '../services/api';

function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Number(amount || 0)
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .get('/admin/dashboard')
      .then((res) => setStats(res.data?.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="card-gold h-72 animate-pulse" />;
  }

  const kpis = stats?.kpis || {};
  const cards = [
    { label: 'Total Revenue', value: formatInr(kpis.totalRevenue), icon: DollarSign },
    { label: 'Total Bookings', value: kpis.totalBookings || 0, icon: Briefcase },
    { label: 'Confirmed Trips', value: kpis.confirmedBookings || 0, icon: CheckCircle2 },
    { label: 'Pending / Action', value: kpis.pendingBookings || 0, icon: Clock },
    { label: 'Customers', value: kpis.totalCustomers || 0, icon: Users },
    { label: 'Packages', value: kpis.totalPackages || 0, icon: Package },
    { label: 'Destinations', value: kpis.totalDestinations || 0, icon: MapPin },
    { label: 'New Enquiries', value: kpis.newEnquiries || 0, icon: MessageSquare },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Business Overview</h1>
        <p className="text-xs text-muted-foreground">Real-time operational metrics from MongoDB</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card-gold flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-semibold text-primary">{value}</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-line bg-surface">
              <Icon className="h-5 w-5 text-primary" />
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card-gold p-5">
          <h2 className="mb-4 text-lg font-medium">Monthly Revenue &amp; Bookings</h2>
          {stats?.monthlyStats?.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="label" stroke="#aaa" fontSize={12} />
                  <YAxis stroke="#aaa" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1a1a1a', borderColor: '#8a6d3b', color: '#f5f2eb' }}
                  />
                  <Bar dataKey="revenue" name="Revenue (INR)" fill="#d4af37" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-muted-foreground">
              Monthly booking &amp; revenue charts will populate as bookings are recorded.
            </p>
          )}
        </div>

        <div className="card-gold p-5">
          <h2 className="mb-4 text-lg font-medium">Popular Packages</h2>
          {stats?.popularPackages?.length > 0 ? (
            <div className="space-y-3">
              {stats.popularPackages.map((p) => (
                <div key={p.packageId} className="flex items-center justify-between rounded border border-gold-line/30 bg-surface p-3 text-xs">
                  <div>
                    <p className="font-semibold">{p.title}</p>
                    <p className="text-muted-foreground">{p.bookingsCount} booking(s)</p>
                  </div>
                  <span className="font-semibold text-primary">{formatInr(p.revenue)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-muted-foreground">No package booking stats yet.</p>
          )}
        </div>
      </div>

      <div className="card-gold overflow-x-auto p-5">
        <h2 className="mb-4 text-lg font-medium">Recent Bookings</h2>
        {stats?.recentBookings?.length > 0 ? (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gold-line/40 text-muted-foreground">
              <tr>
                <th className="py-2.5">Reference</th>
                <th className="py-2.5">Customer</th>
                <th className="py-2.5">Package</th>
                <th className="py-2.5">Amount</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-line/20">
              {stats.recentBookings.map((b) => (
                <tr key={b._id}>
                  <td className="py-2.5 font-semibold text-primary">{b.bookingReference}</td>
                  <td className="py-2.5">{b.customerDetails?.fullName || b.user?.fullName}</td>
                  <td className="py-2.5">{b.priceSnapshot?.packageTitle || b.package?.title}</td>
                  <td className="py-2.5">{formatInr(b.totalAmount)}</td>
                  <td className="py-2.5">{b.bookingStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs text-muted-foreground">No recent bookings found.</p>
        )}
      </div>
    </div>
  );
}
