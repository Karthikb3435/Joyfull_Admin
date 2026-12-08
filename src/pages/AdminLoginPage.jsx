import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { getApiErrorMessage } from '../services/api';
import emblemImg from '../assets/brand/emblem.png';
import wordmarkImg from '../assets/brand/wordmark.png';

export default function AdminLoginPage() {
  const { isAdmin, login } = useAdminAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  if (isAdmin) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(form);
      toast.success('Authenticated as Administrator.');
      navigate('/');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="card-gold w-full max-w-md p-8">
        <div className="flex items-center gap-2">
          <img src={emblemImg} alt="" className="h-10 w-auto" />
          <img src={wordmarkImg} alt="JOYFULL HITECH TRAVELS" className="h-7 w-auto" />
        </div>
        <p className="mt-5 text-xs tracking-widest text-primary uppercase">Restricted Access</p>
        <h1 className="mt-1 text-2xl font-semibold">Admin Portal Login</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Sign in with your administrator credentials to manage destinations, packages, bookings, and website content.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Admin Email</label>
            <input
              type="email"
              required
              className="input-gold"
              placeholder="admin@joyfullhitechtravels.com"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Password</label>
            <input
              type="password"
              required
              className="input-gold"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-gold w-full">
            <ShieldCheck className="h-4 w-4" /> {submitting ? 'Signing In...' : 'Sign In to Admin Portal'}
          </button>
        </form>
      </div>
    </div>
  );
}
