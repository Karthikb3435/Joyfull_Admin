import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Eye, Search, X } from 'lucide-react';
import adminApi, { getApiErrorMessage } from '../services/api';

export default function CustomersManagerPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const load = () => {
    setLoading(true);
    adminApi
      .get(`/admin/users?role=customer&search=${encodeURIComponent(search)}`)
      .then((res) => setUsers(res.data?.data || []))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (user) => {
    try {
      await adminApi.patch(`/admin/users/${user._id}/toggle-active`, { isActive: !user.isActive });
      toast.success(`Customer ${user.isActive ? 'deactivated' : 'activated'}.`);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const viewHistory = async (id) => {
    try {
      const res = await adminApi.get(`/admin/users/${id}`);
      setDetail(res.data?.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Customers Management</h1>
        <p className="text-xs text-muted-foreground">View registered customers, booking history, and manage account status.</p>
      </div>

      <div className="card-gold flex gap-2 p-3">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-primary" />
          <input className="input-gold pl-9" placeholder="Search by name, email, or phone..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button type="button" onClick={load} className="btn-gold">Search</button>
      </div>

      {loading ? (
        <div className="card-gold h-48 animate-pulse" />
      ) : (
        <div className="card-gold overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-gold-line/40 text-muted-foreground">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-line/20">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-4 font-semibold">{u.fullName}</td>
                  <td className="p-4">{u.email}</td>
                  <td className="p-4">{u.phone}</td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs ${u.isActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                      {u.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button type="button" onClick={() => viewHistory(u._id)} className="btn-outline-gold !py-1 !text-xs">
                      <Eye className="h-3.5 w-3.5" /> History
                    </button>
                    <button type="button" onClick={() => toggleActive(u)} className="btn-outline-gold !py-1 !text-xs">
                      {u.isActive ? 'Disable' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="card-gold max-h-[85vh] w-full max-w-xl overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gold-line pb-3">
              <div>
                <h2 className="text-lg font-medium">{detail.user.fullName}</h2>
                <p className="text-xs text-muted-foreground">{detail.user.email} • {detail.user.phone}</p>
              </div>
              <button type="button" onClick={() => setDetail(null)}><X className="h-5 w-5" /></button>
            </div>
            <h3 className="text-sm font-semibold text-primary">Booking History ({detail.bookings.length})</h3>
            {detail.bookings.length === 0 ? (
              <p className="text-xs text-muted-foreground">No bookings yet.</p>
            ) : (
              <div className="space-y-2">
                {detail.bookings.map((b) => (
                  <div key={b._id} className="rounded border border-gold-line/30 bg-surface p-3 text-xs flex justify-between">
                    <div>
                      <p className="font-semibold text-primary">{b.bookingReference}</p>
                      <p>{b.priceSnapshot?.packageTitle}</p>
                    </div>
                    <div className="text-right">
                      <p>{b.bookingStatus}</p>
                      <p className="font-semibold">INR {Number(b.totalAmount).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
