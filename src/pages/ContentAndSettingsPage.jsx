import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import adminApi, { getApiErrorMessage } from '../services/api';
import CloudinaryUploader from '../components/CloudinaryUploader';

const TABS = [
  { key: 'settings', label: 'Website Settings' },
  { key: 'banners', label: 'Banners & Offers' },
  { key: 'coupons', label: 'Coupons' },
  { key: 'categories', label: 'Categories' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'faqs', label: 'FAQs' },
  { key: 'cms', label: 'CMS Pages' },
  { key: 'newsletter', label: 'Newsletter' },
  { key: 'admins', label: 'Admin Users' },
];

export default function ContentAndSettingsPage() {
  const [tab, setTab] = useState('settings');
  const [settings, setSettings] = useState(null);
  const [banners, setBanners] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [cmsPages, setCmsPages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [admins, setAdmins] = useState([]);

  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    description: '',
    placement: 'hero',
    badgeText: '',
    ctaText: 'Explore Packages',
    ctaLink: '/packages',
    image: { url: '', publicId: '' },
  });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: 10,
    minimumBookingAmount: 10000,
    startDate: new Date().toISOString().slice(0, 10),
    expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    usageLimit: 100,
  });
  const [newCategory, setNewCategory] = useState({ name: '', description: '', type: 'package' });
  const [newTestimonial, setNewTestimonial] = useState({ customerName: '', location: '', packageTitle: '', rating: 5, quote: '' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'General' });
  const [newCms, setNewCms] = useState({ title: '', subtitle: '', content: '' });
  const [newAdmin, setNewAdmin] = useState({ fullName: '', email: '', phone: '', password: '' });

  const loadTab = async (activeTab) => {
    try {
      if (activeTab === 'settings') {
        const res = await adminApi.get('/admin/settings');
        setSettings(res.data?.data);
      } else if (activeTab === 'banners') {
        const res = await adminApi.get('/admin/banners');
        setBanners(res.data?.data || []);
      } else if (activeTab === 'coupons') {
        const res = await adminApi.get('/admin/coupons');
        setCoupons(res.data?.data || []);
      } else if (activeTab === 'categories') {
        const res = await adminApi.get('/admin/categories');
        setCategories(res.data?.data || []);
      } else if (activeTab === 'testimonials') {
        const res = await adminApi.get('/admin/testimonials');
        setTestimonials(res.data?.data || []);
      } else if (activeTab === 'reviews') {
        const res = await adminApi.get('/admin/reviews');
        setReviews(res.data?.data || []);
      } else if (activeTab === 'faqs') {
        const res = await adminApi.get('/admin/faqs');
        setFaqs(res.data?.data || []);
      } else if (activeTab === 'cms') {
        const res = await adminApi.get('/admin/cms-pages');
        setCmsPages(res.data?.data || []);
      } else if (activeTab === 'newsletter') {
        const res = await adminApi.get('/admin/newsletter');
        setSubscribers(res.data?.data || []);
      } else if (activeTab === 'admins') {
        const res = await adminApi.get('/admin/users?role=admin');
        setAdmins(res.data?.data || []);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  useEffect(() => {
    loadTab(tab);
  }, [tab]);

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      await adminApi.put('/admin/settings', settings);
      toast.success('Website settings saved! Changes are live on the public website.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Content &amp; Website Settings</h1>
        <p className="text-xs text-muted-foreground">Manage every dynamic section, offer, FAQ, CMS page, and contact channel.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
              tab === t.key ? 'bg-primary text-primary-foreground' : 'border border-gold-line bg-surface text-foreground/85'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'settings' && settings && (
        <form onSubmit={saveSettings} className="card-gold space-y-4 p-6">
          <h2 className="text-lg font-medium">Company, Contact &amp; Homepage Text</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Company Name</label>
              <input className="input-gold" value={settings.companyName || ''} onChange={(e) => setSettings({ ...settings, companyName: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Tagline</label>
              <input className="input-gold" value={settings.tagline || ''} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Display Phone</label>
              <input className="input-gold" value={settings.phoneDisplay || ''} onChange={(e) => setSettings({ ...settings, phoneDisplay: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">WhatsApp Business Number (Digits with country code)</label>
              <input className="input-gold" value={settings.whatsappNumber || ''} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Official Email</label>
              <input className="input-gold" value={settings.email || ''} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">GST / Tax Rate (%)</label>
              <input type="number" className="input-gold" value={settings.taxRatePercent ?? 5} onChange={(e) => setSettings({ ...settings, taxRatePercent: Number(e.target.value) })} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Hero Description</label>
            <textarea rows={2} className="input-gold" value={settings.heroDescription || ''} onChange={(e) => setSettings({ ...settings, heroDescription: e.target.value })} />
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted-foreground">About Us Description</label>
            <textarea
              rows={3}
              className="input-gold"
              value={settings.aboutSection?.description || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  aboutSection: { ...(settings.aboutSection || {}), description: e.target.value },
                })
              }
            />
          </div>

          <button type="submit" className="btn-gold">Save Website Settings</button>
        </form>
      )}

      {tab === 'banners' && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminApi.post('/admin/banners', newBanner);
                toast.success('Banner created.');
                setNewBanner({ title: '', subtitle: '', description: '', placement: 'hero', badgeText: '', ctaText: 'Explore Packages', ctaLink: '/packages', image: { url: '', publicId: '' } });
                loadTab('banners');
              } catch (err) {
                toast.error(getApiErrorMessage(err));
              }
            }}
            className="card-gold space-y-4 p-6"
          >
            <h2 className="text-lg font-medium">Add Hero Banner or Promotional Offer</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <input required className="input-gold" placeholder="Title *" value={newBanner.title} onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })} />
              <input className="input-gold" placeholder="Subtitle / Eyebrow" value={newBanner.subtitle} onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })} />
              <select className="input-gold" value={newBanner.placement} onChange={(e) => setNewBanner({ ...newBanner, placement: e.target.value })}>
                <option value="hero">Hero Slider</option>
                <option value="offer">Promotional Offer Card</option>
              </select>
            </div>
            <CloudinaryUploader folder="joyfull/banners" label="Banner Image *" value={newBanner.image} onChange={(image) => setNewBanner({ ...newBanner, image })} />
            <button type="submit" className="btn-gold"><Plus className="h-4 w-4" /> Add Banner</button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {banners.map((b) => (
              <div key={b._id} className="card-gold overflow-hidden">
                <img src={b.image?.url} alt={b.title} className="h-36 w-full object-cover" />
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[0.65rem] uppercase text-primary">{b.placement}</span>
                    <p className="font-semibold text-sm">{b.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.delete(`/admin/banners/${b._id}`);
                      loadTab('banners');
                    }}
                    className="text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'coupons' && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminApi.post('/admin/coupons', newCoupon);
                toast.success('Coupon created.');
                loadTab('coupons');
              } catch (err) {
                toast.error(getApiErrorMessage(err));
              }
            }}
            className="card-gold grid gap-3 p-6 sm:grid-cols-4"
          >
            <input required className="input-gold uppercase" placeholder="Code (e.g. WELCOME10)" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })} />
            <select className="input-gold" value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}>
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat (INR)</option>
            </select>
            <input required type="number" className="input-gold" placeholder="Discount Value" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })} />
            <button type="submit" className="btn-gold">Create Coupon</button>
          </form>

          <div className="card-gold overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gold-line/40 text-muted-foreground">
                <tr><th className="p-3">Code</th><th className="p-3">Discount</th><th className="p-3">Used</th><th className="p-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-gold-line/20">
                {coupons.map((c) => (
                  <tr key={c._id}>
                    <td className="p-3 font-semibold text-primary">{c.code}</td>
                    <td className="p-3">{c.discountType === 'percentage' ? `${c.discountValue}%` : `INR ${c.discountValue}`}</td>
                    <td className="p-3">{c.usageCount} / {c.usageLimit}</td>
                    <td className="p-3">
                      <button type="button" onClick={async () => { await adminApi.delete(`/admin/coupons/${c._id}`); loadTab('coupons'); }} className="text-rose-400">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminApi.post('/admin/categories', newCategory);
              setNewCategory({ name: '', description: '', type: 'package' });
              loadTab('categories');
            }}
            className="card-gold flex flex-wrap gap-3 p-5"
          >
            <input required className="input-gold flex-1" placeholder="Category Name" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} />
            <input className="input-gold flex-1" placeholder="Description" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} />
            <button type="submit" className="btn-gold">Add Category</button>
          </form>
          <div className="grid gap-3 sm:grid-cols-3">
            {categories.map((c) => (
              <div key={c._id} className="card-gold flex items-center justify-between p-4 text-sm">
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.description}</p>
                </div>
                <button type="button" onClick={async () => { await adminApi.delete(`/admin/categories/${c._id}`); loadTab('categories'); }} className="text-rose-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'testimonials' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminApi.post('/admin/testimonials', newTestimonial);
              setNewTestimonial({ customerName: '', location: '', packageTitle: '', rating: 5, quote: '' });
              loadTab('testimonials');
            }}
            className="card-gold space-y-3 p-5"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <input required className="input-gold" placeholder="Customer Name *" value={newTestimonial.customerName} onChange={(e) => setNewTestimonial({ ...newTestimonial, customerName: e.target.value })} />
              <input className="input-gold" placeholder="Location" value={newTestimonial.location} onChange={(e) => setNewTestimonial({ ...newTestimonial, location: e.target.value })} />
              <input className="input-gold" placeholder="Package Title" value={newTestimonial.packageTitle} onChange={(e) => setNewTestimonial({ ...newTestimonial, packageTitle: e.target.value })} />
            </div>
            <textarea required className="input-gold" rows={2} placeholder="Customer testimonial quote *" value={newTestimonial.quote} onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })} />
            <button type="submit" className="btn-gold">Add Testimonial</button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2">
            {testimonials.map((t) => (
              <div key={t._id} className="card-gold p-4 text-xs flex justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">{t.customerName}</p>
                  <p className="mt-1 text-muted-foreground">"{t.quote}"</p>
                </div>
                <button type="button" onClick={async () => { await adminApi.delete(`/admin/testimonials/${t._id}`); loadTab('testimonials'); }} className="text-rose-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="card-gold divide-y divide-gold-line/20 p-4">
          {reviews.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">No customer reviews submitted yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center text-xs">
                <div>
                  <p className="font-semibold">{r.user?.fullName} • {r.package?.title} ({r.rating}/5)</p>
                  <p className="text-muted-foreground mt-1">{r.comment}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => { await adminApi.patch(`/admin/reviews/${r._id}`, { isApproved: !r.isApproved }); loadTab('reviews'); }}
                    className="btn-outline-gold !py-1 !text-xs"
                  >
                    {r.isApproved ? 'Hide' : 'Approve'}
                  </button>
                  <button type="button" onClick={async () => { await adminApi.delete(`/admin/reviews/${r._id}`); loadTab('reviews'); }} className="text-rose-400 px-2">Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'faqs' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminApi.post('/admin/faqs', newFaq);
              setNewFaq({ question: '', answer: '', category: 'General' });
              loadTab('faqs');
            }}
            className="card-gold space-y-3 p-5"
          >
            <input required className="input-gold" placeholder="Question *" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} />
            <textarea required rows={2} className="input-gold" placeholder="Answer *" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} />
            <button type="submit" className="btn-gold">Add FAQ</button>
          </form>
          <div className="space-y-2">
            {faqs.map((f) => (
              <div key={f._id} className="card-gold flex items-start justify-between gap-3 p-4 text-xs">
                <div>
                  <p className="font-semibold text-sm">{f.question}</p>
                  <p className="mt-1 text-muted-foreground">{f.answer}</p>
                </div>
                <button type="button" onClick={async () => { await adminApi.delete(`/admin/faqs/${f._id}`); loadTab('faqs'); }} className="text-rose-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'cms' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminApi.post('/admin/cms-pages', newCms);
              setNewCms({ title: '', subtitle: '', content: '' });
              loadTab('cms');
            }}
            className="card-gold space-y-3 p-5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <input required className="input-gold" placeholder="Page Title *" value={newCms.title} onChange={(e) => setNewCms({ ...newCms, title: e.target.value })} />
              <input className="input-gold" placeholder="Subtitle" value={newCms.subtitle} onChange={(e) => setNewCms({ ...newCms, subtitle: e.target.value })} />
            </div>
            <textarea required rows={3} className="input-gold" placeholder="Page Content *" value={newCms.content} onChange={(e) => setNewCms({ ...newCms, content: e.target.value })} />
            <button type="submit" className="btn-gold">Create CMS Page</button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2">
            {cmsPages.map((p) => (
              <div key={p._id} className="card-gold flex justify-between p-4 text-xs">
                <div>
                  <p className="font-semibold text-sm">{p.title}</p>
                  <p className="text-primary">/pages/{p.slug}</p>
                </div>
                <button type="button" onClick={async () => { await adminApi.delete(`/admin/cms-pages/${p._id}`); loadTab('cms'); }} className="text-rose-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'newsletter' && (
        <div className="card-gold p-5">
          <h2 className="mb-3 text-lg font-medium">Newsletter Subscribers ({subscribers.length})</h2>
          <div className="space-y-1 text-xs">
            {subscribers.map((s) => (
              <div key={s._id} className="flex justify-between border-b border-gold-line/20 py-2">
                <span>{s.email}</span>
                <span className="text-muted-foreground">{new Date(s.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'admins' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminApi.post('/admin/admin-users', newAdmin);
                toast.success('Admin user created.');
                setNewAdmin({ fullName: '', email: '', phone: '', password: '' });
                loadTab('admins');
              } catch (err) {
                toast.error(getApiErrorMessage(err));
              }
            }}
            className="card-gold grid gap-3 p-5 sm:grid-cols-2"
          >
            <input required className="input-gold" placeholder="Full Name *" value={newAdmin.fullName} onChange={(e) => setNewAdmin({ ...newAdmin, fullName: e.target.value })} />
            <input required type="email" className="input-gold" placeholder="Admin Email *" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} />
            <input required className="input-gold" placeholder="Phone *" value={newAdmin.phone} onChange={(e) => setNewAdmin({ ...newAdmin, phone: e.target.value })} />
            <input required type="password" className="input-gold" placeholder="Strong Password *" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} />
            <button type="submit" className="btn-gold sm:col-span-2">Create Admin User</button>
          </form>
          <div className="card-gold divide-y divide-gold-line/20 p-4 text-xs">
            {admins.map((a) => (
              <div key={a._id} className="flex justify-between py-2.5">
                <span>{a.fullName} ({a.email})</span>
                <span className="text-primary">{a.isActive ? 'Active' : 'Disabled'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
