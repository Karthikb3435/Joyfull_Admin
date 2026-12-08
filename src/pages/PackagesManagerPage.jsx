import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2, X } from 'lucide-react';
import adminApi, { getApiErrorMessage } from '../services/api';
import CloudinaryUploader from '../components/CloudinaryUploader';

const CATEGORIES = [
  'Domestic Tours',
  'International Tours',
  'Family Packages',
  'Honeymoon Packages',
  'Adventure Tours',
  'Group Tours',
  'Weekend Getaways',
  'Customized Tours',
  'Religious & Pilgrimage Tours',
];

const EMPTY_PKG = {
  title: '',
  packageCode: '',
  destination: '',
  category: 'Domestic Tours',
  summary: '',
  description: '',
  coverImage: { url: '', publicId: '', alt: '' },
  durationDays: 5,
  durationNights: 4,
  price: 25000,
  discountedPrice: '',
  pricingType: 'per_person',
  capacity: 20,
  transportation: 'Private AC transfers & sightseeing',
  inclusionsText: 'Hotel stay, Daily Breakfast, Airport Transfers',
  exclusionsText: 'Airfare, Personal Expenses',
  itinerary: [{ dayNumber: 1, title: 'Arrival & Check-in', description: 'Meet and greet at airport, transfer to hotel.', meals: 'Dinner', stay: 'Hotel' }],
  hotels: [],
  availableDates: [],
  isFeatured: false,
  isActive: true,
};

export default function PackagesManagerPage() {
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formTab, setFormTab] = useState('basic');
  const [form, setForm] = useState(EMPTY_PKG);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      adminApi.get('/admin/packages?limit=100'),
      adminApi.get('/admin/destinations?limit=100'),
    ])
      .then(([pkgRes, destRes]) => {
        setPackages(pkgRes.data?.data || []);
        setDestinations(destRes.data?.data || []);
      })
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setFormTab('basic');
    setForm({ ...EMPTY_PKG, destination: destinations[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setFormTab('basic');
    setForm({
      ...EMPTY_PKG,
      ...p,
      destination: p.destination?._id || p.destination || '',
      discountedPrice: p.discountedPrice ?? '',
      inclusionsText: (p.inclusions || []).join('\n'),
      exclusionsText: (p.exclusions || []).join('\n'),
      availableDates: (p.availableDates || []).map((d) => ({
        date: new Date(d.date).toISOString().slice(0, 10),
        totalSlots: d.totalSlots,
        bookedSlots: d.bookedSlots || 0,
      })),
    });
    setModalOpen(true);
  };

  const moveItineraryDay = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= form.itinerary.length) return;
    const copy = [...form.itinerary];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setForm({
      ...form,
      itinerary: copy.map((day, idx) => ({ ...day, dayNumber: idx + 1 })),
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.coverImage?.url) {
      toast.error('Cover image URL is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        durationDays: Number(form.durationDays),
        durationNights: Number(form.durationNights),
        price: Number(form.price),
        discountedPrice: form.discountedPrice !== '' && form.discountedPrice !== null ? Number(form.discountedPrice) : null,
        capacity: Number(form.capacity),
        inclusions: form.inclusionsText.split('\n').map((s) => s.trim()).filter(Boolean),
        exclusions: form.exclusionsText.split('\n').map((s) => s.trim()).filter(Boolean),
        itinerary: form.itinerary.map((d, idx) => ({ ...d, dayNumber: idx + 1 })),
      };
      delete payload.inclusionsText;
      delete payload.exclusionsText;

      if (editingId) {
        await adminApi.patch(`/admin/packages/${editingId}`, payload);
        toast.success('Package updated.');
      } else {
        await adminApi.post('/admin/packages', payload);
        toast.success('Package created.');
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
    if (!window.confirm('Delete or archive this package?')) return;
    try {
      const res = await adminApi.delete(`/admin/packages/${id}`);
      toast.success(res.data?.message || 'Package removed.');
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Holiday Packages Management</h1>
          <p className="text-xs text-muted-foreground">Manage packages, pricing, itineraries, hotels, and available dates.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold">
          <Plus className="h-4 w-4" /> Create Package
        </button>
      </div>

      {loading ? (
        <div className="card-gold h-48 animate-pulse" />
      ) : (
        <div className="card-gold overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-gold-line/40 text-muted-foreground">
              <tr>
                <th className="p-4">Package</th>
                <th className="p-4">Category</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-line/20">
              {packages.map((p) => (
                <tr key={p._id}>
                  <td className="p-4 flex items-center gap-3">
                    <img src={p.coverImage?.url} alt={p.title} className="h-10 w-14 rounded object-cover" />
                    <div>
                      <p className="font-semibold">{p.title}</p>
                      <p className="text-xs text-primary">{p.packageCode} • {p.destination?.name}</p>
                    </div>
                  </td>
                  <td className="p-4">{p.category}</td>
                  <td className="p-4">{p.durationDays}D / {p.durationNights}N</td>
                  <td className="p-4 font-semibold text-primary">
                    INR {Number(p.discountedPrice || p.price).toLocaleString('en-IN')}
                  </td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs ${p.isActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                      {p.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button type="button" onClick={() => openEdit(p)} className="text-primary hover:underline inline-flex items-center gap-1">
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(p._id)} className="text-rose-400 hover:underline inline-flex items-center gap-1">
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
          <div className="card-gold max-h-[92vh] w-full max-w-3xl overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-gold-line pb-3">
              <h2 className="text-xl font-medium">{editingId ? 'Edit Package' : 'New Holiday Package'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-b border-gold-line/30 pb-3">
              {[
                { key: 'basic', label: '1. Basic & Pricing' },
                { key: 'itinerary', label: '2. Day-Wise Itinerary' },
                { key: 'details', label: '3. Inclusions & Dates' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setFormTab(t.key)}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium ${
                    formTab === t.key ? 'bg-primary text-primary-foreground' : 'border border-gold-line text-muted-foreground'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {formTab === 'basic' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Package Title *</label>
                      <input required className="input-gold" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Destination *</label>
                      <select required className="input-gold" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })}>
                        <option value="">Select destination</option>
                        {destinations.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Category *</label>
                      <select className="input-gold" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Pricing Type</label>
                      <select className="input-gold" value={form.pricingType} onChange={(e) => setForm({ ...form, pricingType: e.target.value })}>
                        <option value="per_person">Per Person</option>
                        <option value="per_couple">Per Couple</option>
                        <option value="per_group">Per Group</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Base Price (INR) *</label>
                      <input type="number" required className="input-gold" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Discounted Price (Optional)</label>
                      <input type="number" className="input-gold" value={form.discountedPrice} onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Days *</label>
                      <input type="number" min={1} required className="input-gold" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Nights *</label>
                      <input type="number" min={0} required className="input-gold" value={form.durationNights} onChange={(e) => setForm({ ...form, durationNights: e.target.value })} />
                    </div>
                  </div>

                  <CloudinaryUploader folder="joyfull/packages" value={form.coverImage} onChange={(img) => setForm({ ...form, coverImage: img })} />

                  <div>
                    <label className="mb-1 block text-xs text-muted-foreground">Summary</label>
                    <input className="input-gold" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-muted-foreground">Full Description *</label>
                    <textarea required rows={3} className="input-gold" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                </>
              )}

              {formTab === 'itinerary' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">Add, edit, or reorder itinerary days</p>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          itinerary: [
                            ...form.itinerary,
                            { dayNumber: form.itinerary.length + 1, title: '', description: '', meals: 'Breakfast', stay: '' },
                          ],
                        })
                      }
                      className="btn-outline-gold !py-1 !text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Day
                    </button>
                  </div>

                  {form.itinerary.map((day, idx) => (
                    <div key={idx} className="rounded-lg border border-gold-line/40 bg-surface p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-primary">Day {idx + 1}</span>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => moveItineraryDay(idx, -1)} className="p-1 text-muted-foreground hover:text-primary"><ArrowUp className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => moveItineraryDay(idx, 1)} className="p-1 text-muted-foreground hover:text-primary"><ArrowDown className="h-3.5 w-3.5" /></button>
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                itinerary: form.itinerary.filter((_, i) => i !== idx).map((d, k) => ({ ...d, dayNumber: k + 1 })),
                              })
                            }
                            className="p-1 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <input
                        className="input-gold"
                        placeholder="Day title"
                        value={day.title}
                        onChange={(e) => {
                          const next = [...form.itinerary];
                          next[idx] = { ...day, title: e.target.value };
                          setForm({ ...form, itinerary: next });
                        }}
                      />
                      <textarea
                        rows={2}
                        className="input-gold"
                        placeholder="Day activities & sightseeing"
                        value={day.description}
                        onChange={(e) => {
                          const next = [...form.itinerary];
                          next[idx] = { ...day, description: e.target.value };
                          setForm({ ...form, itinerary: next });
                        }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          className="input-gold"
                          placeholder="Meals (e.g., Breakfast & Dinner)"
                          value={day.meals}
                          onChange={(e) => {
                            const next = [...form.itinerary];
                            next[idx] = { ...day, meals: e.target.value };
                            setForm({ ...form, itinerary: next });
                          }}
                        />
                        <input
                          className="input-gold"
                          placeholder="Stay (e.g., 4-Star Resort)"
                          value={day.stay}
                          onChange={(e) => {
                            const next = [...form.itinerary];
                            next[idx] = { ...day, stay: e.target.value };
                            setForm({ ...form, itinerary: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {formTab === 'details' && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Inclusions (one per line)</label>
                      <textarea rows={4} className="input-gold" value={form.inclusionsText} onChange={(e) => setForm({ ...form, inclusionsText: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-muted-foreground">Exclusions (one per line)</label>
                      <textarea rows={4} className="input-gold" value={form.exclusionsText} onChange={(e) => setForm({ ...form, exclusionsText: e.target.value })} />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs text-muted-foreground">Fixed Departure Dates &amp; Capacity</label>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            availableDates: [...form.availableDates, { date: '', totalSlots: 20, bookedSlots: 0 }],
                          })
                        }
                        className="btn-outline-gold !py-1 !text-xs"
                      >
                        + Add Departure Date
                      </button>
                    </div>
                    <div className="space-y-2">
                      {form.availableDates.map((slot, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="date"
                            className="input-gold"
                            value={slot.date}
                            onChange={(e) => {
                              const next = [...form.availableDates];
                              next[idx] = { ...slot, date: e.target.value };
                              setForm({ ...form, availableDates: next });
                            }}
                          />
                          <input
                            type="number"
                            min={1}
                            className="input-gold !w-32"
                            placeholder="Seats"
                            value={slot.totalSlots}
                            onChange={(e) => {
                              const next = [...form.availableDates];
                              next[idx] = { ...slot, totalSlots: Number(e.target.value) };
                              setForm({ ...form, availableDates: next });
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, availableDates: form.availableDates.filter((_, i) => i !== idx) })}
                            className="text-rose-400 p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 text-xs pt-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                      Feature Package on Homepage
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                      Active (Publicly Bookable)
                    </label>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-gold-line/30 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-gold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-gold">{saving ? 'Saving...' : 'Save Package'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
