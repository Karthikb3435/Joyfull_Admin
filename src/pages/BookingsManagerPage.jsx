import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Download, RefreshCw, X } from 'lucide-react';
import adminApi, { API_BASE_URL, getApiErrorMessage } from '../services/api';

const BOOKING_STATUSES = [
  'Pending',
  'Enquiry Received',
  'Awaiting Payment',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancellation Requested',
  'Cancelled',
  'Refunded',
];

export default function BookingsManagerPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [offlineForm, setOfflineForm] = useState({ amount: '', method: 'bank_transfer', offlineReference: '', notes: '' });
  const [refundForm, setRefundForm] = useState({ refundAmount: '', refundReference: '', reason: '' });

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '50' });
    if (statusFilter) params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());
    adminApi
      .get(`/admin/bookings?${params.toString()}`)
      .then((res) => setBookings(res.data?.data || []))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleStatusChange = async (id, bookingStatus) => {
    try {
      await adminApi.patch(`/admin/bookings/${id}/status`, { bookingStatus, note: `Changed to ${bookingStatus} in Admin Portal` });
      toast.success(`Booking status updated to ${bookingStatus}.`);
      load();
      if (selected?._id === id) setSelected(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleRecordOffline = async (e) => {
    e.preventDefault();
    try {
      await adminApi.post(`/admin/bookings/${selected._id}/offline-payment`, {
        ...offlineForm,
        amount: Number(offlineForm.amount),
      });
      toast.success('Offline payment recorded and customer notified.');
      setSelected(null);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleRecordRefund = async (e) => {
    e.preventDefault();
    try {
      await adminApi.post(`/admin/bookings/${selected._id}/refund`, {
        ...refundForm,
        refundAmount: Number(refundForm.refundAmount),
      });
      toast.success('Refund recorded and customer notified.');
      setSelected(null);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await adminApi.get('/admin/bookings/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'joyfull-bookings-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Bookings Management</h1>
          <p className="text-xs text-muted-foreground">Confirm reservations, record offline payments, review cancellations &amp; refunds.</p>
        </div>
        <button type="button" onClick={handleExportCsv} className="btn-outline-gold">
          <Download className="h-4 w-4" /> Export CSV Report
        </button>
      </div>

      <div className="card-gold flex flex-col gap-3 p-3 sm:flex-row">
        <input
          className="input-gold flex-1"
          placeholder="Search by reference, customer name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input-gold sm:w-52" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button type="button" onClick={load} className="btn-gold">
          <RefreshCw className="h-3.5 w-3.5" /> Search
        </button>
      </div>

      {loading ? (
        <div className="card-gold h-48 animate-pulse" />
      ) : (
        <div className="card-gold overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gold-line/40 text-muted-foreground">
              <tr>
                <th className="p-4">Reference</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Package</th>
                <th className="p-4">Travel Date</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Booking Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-line/20">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="p-4 font-semibold text-primary">{b.bookingReference}</td>
                  <td className="p-4">
                    <p className="font-medium">{b.customerDetails?.fullName}</p>
                    <p className="text-muted-foreground">{b.customerDetails?.phone}</p>
                  </td>
                  <td className="p-4">{b.priceSnapshot?.packageTitle}</td>
                  <td className="p-4">{new Date(b.travelDate).toLocaleDateString('en-IN')}</td>
                  <td className="p-4 font-semibold">INR {Number(b.totalAmount).toLocaleString('en-IN')}</td>
                  <td className="p-4">{b.paymentStatus} ({b.paymentMethod})</td>
                  <td className="p-4">
                    <select
                      className="input-gold !py-1 !text-xs"
                      value={b.bookingStatus}
                      onChange={(e) => handleStatusChange(b._id, e.target.value)}
                    >
                      {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(b);
                        setOfflineForm({ amount: String(b.totalAmount), method: 'bank_transfer', offlineReference: '', notes: '' });
                        setRefundForm({ refundAmount: String(b.totalAmount), refundReference: '', reason: '' });
                      }}
                      className="btn-outline-gold !py-1 !text-xs"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="card-gold max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-gold-line pb-3">
              <div>
                <p className="text-xs text-primary">{selected.bookingReference}</p>
                <h2 className="text-xl font-medium">{selected.priceSnapshot?.packageTitle}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)}><X className="h-5 w-5" /></button>
            </div>

            <div className="grid gap-3 rounded bg-surface p-4 text-xs sm:grid-cols-2">
              <div><strong>Customer:</strong> {selected.customerDetails?.fullName}</div>
              <div><strong>Email:</strong> {selected.customerDetails?.email}</div>
              <div><strong>Phone:</strong> {selected.customerDetails?.phone}</div>
              <div><strong>Travellers:</strong> {selected.travellers?.adults}A / {selected.travellers?.children}C</div>
              <div className="sm:col-span-2"><strong>Special Notes:</strong> {selected.specialRequirements || 'None'}</div>
            </div>

            <form onSubmit={handleRecordOffline} className="space-y-3 border-t border-gold-line/30 pt-4">
              <h3 className="text-sm font-semibold text-primary">Record Offline / Bank Payment</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  type="number"
                  className="input-gold"
                  placeholder="Amount (INR)"
                  value={offlineForm.amount}
                  onChange={(e) => setOfflineForm({ ...offlineForm, amount: e.target.value })}
                />
                <input
                  required
                  className="input-gold"
                  placeholder="Method (UPI / Bank / Cash)"
                  value={offlineForm.method}
                  onChange={(e) => setOfflineForm({ ...offlineForm, method: e.target.value })}
                />
                <input
                  required
                  className="input-gold"
                  placeholder="UTR / Receipt Reference *"
                  value={offlineForm.offlineReference}
                  onChange={(e) => setOfflineForm({ ...offlineForm, offlineReference: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-gold">Record Offline Payment &amp; Confirm</button>
            </form>

            <form onSubmit={handleRecordRefund} className="space-y-3 border-t border-gold-line/30 pt-4">
              <h3 className="text-sm font-semibold text-rose-300">Process / Record Refund</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  type="number"
                  className="input-gold"
                  placeholder="Refund Amount"
                  value={refundForm.refundAmount}
                  onChange={(e) => setRefundForm({ ...refundForm, refundAmount: e.target.value })}
                />
                <input
                  required
                  className="input-gold"
                  placeholder="Refund Reference ID *"
                  value={refundForm.refundReference}
                  onChange={(e) => setRefundForm({ ...refundForm, refundReference: e.target.value })}
                />
                <input
                  className="input-gold"
                  placeholder="Reason"
                  value={refundForm.reason}
                  onChange={(e) => setRefundForm({ ...refundForm, reason: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-outline-gold">Record Refund</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
