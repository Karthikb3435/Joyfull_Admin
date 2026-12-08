import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import adminApi, { getApiErrorMessage } from '../services/api';

const STATUSES = ['New', 'Contacted', 'Follow-up Required', 'Converted', 'Closed'];

export default function EnquiriesManagerPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteInputs, setNoteInputs] = useState({});

  const load = () => {
    setLoading(true);
    adminApi
      .get('/admin/enquiries?limit=50')
      .then((res) => setItems(res.data?.data || []))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await adminApi.patch(`/admin/enquiries/${id}`, { status });
      toast.success('Enquiry status updated.');
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const addNote = async (id) => {
    const note = (noteInputs[id] || '').trim();
    if (!note) return;
    try {
      await adminApi.patch(`/admin/enquiries/${id}`, { note });
      toast.success('Internal note added.');
      setNoteInputs((p) => ({ ...p, [id]: '' }));
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Enquiry Management</h1>
        <p className="text-xs text-muted-foreground">Track Contact Us, Package Enquiries, and Custom Tour Requests.</p>
      </div>

      {loading ? (
        <div className="card-gold h-48 animate-pulse" />
      ) : items.length === 0 ? (
        <div className="card-gold p-8 text-center text-sm text-muted-foreground">No enquiries received yet.</div>
      ) : (
        <div className="space-y-4">
          {items.map((eq) => (
            <div key={eq._id} className="card-gold space-y-3 p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <span className="rounded bg-primary/15 px-2 py-0.5 text-[0.68rem] text-primary uppercase">{eq.source}</span>
                  <h2 className="mt-1 text-lg font-medium">{eq.name} — {eq.subject}</h2>
                  <p className="text-xs text-muted-foreground">
                    {eq.email} • {eq.phone} • {new Date(eq.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <select
                  className="input-gold sm:w-48"
                  value={eq.status}
                  onChange={(e) => updateStatus(eq._id, e.target.value)}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <p className="rounded bg-surface p-3 text-xs leading-relaxed text-foreground/90">{eq.message}</p>

              {eq.internalNotes?.length > 0 && (
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p className="font-semibold text-primary">Internal Notes:</p>
                  {eq.internalNotes.map((n, i) => (
                    <p key={i}>• {n.note}</p>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  className="input-gold flex-1"
                  placeholder="Add internal follow-up note..."
                  value={noteInputs[eq._id] || ''}
                  onChange={(e) => setNoteInputs((p) => ({ ...p, [eq._id]: e.target.value }))}
                />
                <button type="button" onClick={() => addNote(eq._id)} className="btn-outline-gold">
                  Add Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
