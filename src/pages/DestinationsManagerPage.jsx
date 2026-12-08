import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import adminApi, { getApiErrorMessage } from '../services/api';
import CloudinaryUploader from '../components/CloudinaryUploader';

const EMPTY_FORM = {
  name: '',
  country: 'India',
  state: '',
  city: '',
  category: 'Domestic',
  isDomestic: true,
  summary: '',
  description: '',
  coverImage: { url: '', publicId: '', alt: '' },
  attractionsText: '',
  bestTimeToVisit: 'October to March',
  isFeatured: false,
  isActive: true,
  seo: { metaTitle: '', metaDescription: '' },
};

export default function DestinationsManagerPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    adminApi
      .get(`/admin/destinations?limit=100&search=${encodeURIComponent(search)}`)
      .then((res) => setItems(res.data?.data || []))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      ...EMPTY_FORM,
      ...item,
      attractionsText: (item.attractions || []).join(', '),
      seo: item.seo || { metaTitle: '', metaDescription: '' },
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.coverImage?.url) {
      toast.error('Please upload or enter a cover image URL.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        attractions: form.attractionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      delete payload.attractionsText;

      if (editingId) {
        await adminApi.patch(`/admin/destinations/${editingId}`, payload);
        toast.success('Destination updated.');
      } else {
        await adminApi.post('/admin/destinations', payload);
        toast.success('Destination created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete or archive this destination?')) return;
    try {
      const res = await adminApi.delete(`/admin/destinations/${id}`);
      toast.success(res.data?.message || 'Destination removed.');
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Destinations Management</h1>
          <p className="text-xs text-muted-foreground">Create, edit, feature, and manage travel destinations.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold">
          <Plus className="h-4 w-4" /> Add Destination
        </button>
      </div>

      <div className="card-gold flex gap-2 p-3">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-primary" />
          <input
            className="input-gold pl-9"
            placeholder="Search destinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" onClick={load} className="btn-outline-gold">Filter</button>
      </div>

      {loading ? (
        <div className="card-gold h-48 animate-pulse" />
      ) : (
        <div className="card-gold overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-gold-line/40 text-muted-foreground">
              <tr>
                <th className="p-4">Destination</th>
                <th className="p-4">Country</th>
                <th className="p-4">Type</th>
                <th className="p-4">Featured</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-line/20">
              {items.map((d) => (
                <tr key={d._id}>
                  <td className="p-4 flex items-center gap-3">
                    <img src={d.coverImage?.url} alt={d.name} className="h-10 w-14 rounded object-cover" />
                    <div>
                      <p className="font-semibold">{d.name}</p>
                      <p className="text-xs text-muted-foreground">/{d.slug}</p>
                    </div>
                  </td>
                  <td className="p-4">{d.country}</td>
                  <td className="p-4">{d.isDomestic ? 'Domestic' : 'International'}</td>
                  <td className="p-4">{d.isFeatured ? 'Yes' : 'No'}</td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs ${d.isActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                      {d.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button type="button" onClick={() => openEdit(d)} className="text-primary hover:underline inline-flex items-center gap-1">
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(d._id)} className="text-rose-400 hover:underline inline-flex items-center gap-1">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="card-gold max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-gold-line pb-3">
              <h2 className="text-xl font-medium">{editingId ? 'Edit Destination' : 'New Destination'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Name *</label>
                  <input required className="input-gold" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Country *</label>
                  <input required className="input-gold" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Category</label>
                  <input className="input-gold" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Best Time to Visit</label>
                  <input className="input-gold" value={form.bestTimeToVisit} onChange={(e) => setForm({ ...form, bestTimeToVisit: e.target.value })} />
                </div>
              </div>

              <CloudinaryUploader
                folder="joyfull/destinations"
                value={form.coverImage}
                onChange={(img) => setForm({ ...form, coverImage: img })}
              />

              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Short Summary</label>
                <input className="input-gold" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
              </div>

              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Detailed Description *</label>
                <textarea required rows={3} className="input-gold" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>

              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Popular Attractions (comma-separated)</label>
                <input className="input-gold" value={form.attractionsText} onChange={(e) => setForm({ ...form, attractionsText: e.target.value })} />
              </div>

              <div className="flex flex-wrap gap-6 text-xs">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.isDomestic} onChange={(e) => setForm({ ...form, isDomestic: e.target.checked })} />
                  Domestic Destination
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                  Featured on Homepage
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                  Active (Publicly Visible)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-gold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-gold">{saving ? 'Saving...' : 'Save Destination'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
