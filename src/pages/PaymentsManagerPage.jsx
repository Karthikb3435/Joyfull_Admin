import { useEffect, useState } from 'react';
import adminApi from '../services/api';

export default function PaymentsManagerPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .get('/admin/payments?limit=50')
      .then((res) => setPayments(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Payments &amp; Transactions</h1>
        <p className="text-xs text-muted-foreground">Online Razorpay verified payments and admin-recorded offline transactions.</p>
      </div>

      {loading ? (
        <div className="card-gold h-48 animate-pulse" />
      ) : (
        <div className="card-gold overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gold-line/40 text-muted-foreground">
              <tr>
                <th className="p-4">Transaction ID</th>
                <th className="p-4">Booking Ref</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Provider</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-line/20">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="p-4 font-mono">{p.providerPaymentId || p.offlineReference || p.providerOrderId || p._id}</td>
                  <td className="p-4 font-semibold text-primary">{p.booking?.bookingReference || '—'}</td>
                  <td className="p-4">{p.user?.fullName} ({p.user?.email})</td>
                  <td className="p-4 uppercase">{p.provider} / {p.method}</td>
                  <td className="p-4 font-semibold">INR {Number(p.amount).toLocaleString('en-IN')}</td>
                  <td className="p-4">{p.status}</td>
                  <td className="p-4 text-muted-foreground">{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
