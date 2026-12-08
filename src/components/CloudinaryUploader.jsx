import { useState } from 'react';
import { toast } from 'sonner';
import { Trash2, Upload } from 'lucide-react';
import adminApi, { getApiErrorMessage } from '../services/api';

export default function CloudinaryUploader({ value, onChange, folder = 'joyfull/general', label = 'Cover Image' }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      const res = await adminApi.post('/admin/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange({
        url: res.data.data.url,
        publicId: res.data.data.publicId,
        alt: value?.alt || '',
      });
      toast.success('Image uploaded to Cloudinary.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (value?.publicId) {
      try {
        await adminApi.delete('/admin/media', { data: { publicId: value.publicId } });
      } catch {
        // ignore cleanup errors
      }
    }
    onChange({ url: '', publicId: '', alt: '' });
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs text-muted-foreground">{label}</label>
      <div className="flex flex-col gap-3 rounded-lg border border-gold-line/40 bg-surface p-3 sm:flex-row sm:items-center">
        {value?.url ? (
          <img src={value.url} alt="Preview" className="h-20 w-28 rounded object-cover border border-gold-line" />
        ) : (
          <div className="flex h-20 w-28 items-center justify-center rounded border border-dashed border-gold-line/50 text-[0.68rem] text-muted-foreground">
            No preview
          </div>
        )}

        <div className="flex-1 space-y-2">
          <input
            type="text"
            className="input-gold !py-1.5 text-xs"
            placeholder="Image URL (auto-filled by Cloudinary upload or paste URL)"
            value={value?.url || ''}
            onChange={(e) => onChange({ ...(value || {}), url: e.target.value })}
          />
          <div className="flex flex-wrap gap-2">
            <label className="btn-outline-gold !py-1 !text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" disabled={uploading} />
            </label>
            {value?.url && (
              <button type="button" onClick={handleRemove} className="rounded-full border border-rose-500/40 px-3 py-1 text-xs text-rose-300 hover:bg-rose-500/10 flex items-center gap-1">
                <Trash2 className="h-3 w-3" /> Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
