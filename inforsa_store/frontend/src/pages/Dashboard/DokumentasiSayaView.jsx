import { useCallback, useEffect, useState } from 'react';
import { Pencil, RotateCw, Upload } from 'lucide-react';
import api, { clearAdminSession, getApiError, getAssetUrl } from '../../api';
import { formatTanggalPendek, toDateInputValue } from '../../format';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { cn } from '../../lib/utils';

const FOTO_ACCEPT = ['.jpg', '.jpeg', '.png', '.webp'];
const FOTO_MAX_BYTES = 5 * 1024 * 1024;

const STATUS_META = {
  pending: { label: 'Menunggu ACC', variant: 'neutral' },
  approved: { label: 'Tayang', variant: 'quiet' },
  hidden: { label: 'Disembunyikan', variant: 'outline' },
};

export default function DokumentasiSayaView({ navigate }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);

  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState({ judul: '', kutipan: '', tanggal_selesai: '' });
  const [foto, setFoto] = useState(null);
  const [fotoPreview, setFotoPreview] = useState('');
  const [fotoError, setFotoError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/dokumentasi', { params: { mine: 1 } });
      setItems(Array.isArray(response.data) ? response.data : []);
      setLoadError('');
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setLoadError(getApiError(error, 'Dokumentasi gagal dimuat.'));
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let alive = true;
    api
      .get('/dokumentasi', { params: { mine: 1 } })
      .then((response) => {
        if (alive) setItems(Array.isArray(response.data) ? response.data : []);
      })
      .catch((error) => {
        if (!alive) return;
        if (error?.response?.status === 401) {
          clearAdminSession();
          navigate('/masuk', { replace: true });
          return;
        }
        setLoadError(getApiError(error, 'Dokumentasi gagal dimuat.'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [navigate]);

  function openEdit(item) {
    setEditTarget(item);
    setForm({
      judul: item.judul || '',
      kutipan: item.kutipan || '',
      tanggal_selesai: toDateInputValue(item.tanggal_selesai),
    });
    setFoto(null);
    if (fotoPreview) URL.revokeObjectURL(fotoPreview);
    setFotoPreview('');
    setFotoError('');
    setFormError('');
  }

  function closeEdit() {
    if (fotoPreview) URL.revokeObjectURL(fotoPreview);
    setEditTarget(null);
    setFoto(null);
    setFotoPreview('');
    setFotoError('');
    setFormError('');
  }

  function handleFoto(event) {
    const picked = event.target.files?.[0] || null;
    if (!picked) {
      setFoto(null);
      setFotoError('');
      return;
    }
    const dotIndex = picked.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? picked.name.slice(dotIndex).toLowerCase() : '';
    if (!FOTO_ACCEPT.includes(ext)) {
      setFotoError('Format foto tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.');
      event.target.value = '';
      setFoto(null);
      return;
    }
    if (picked.size > FOTO_MAX_BYTES) {
      setFotoError('Ukuran foto maksimal 5 MB.');
      event.target.value = '';
      setFoto(null);
      return;
    }
    if (fotoPreview) URL.revokeObjectURL(fotoPreview);
    setFotoPreview(URL.createObjectURL(picked));
    setFoto(picked);
    setFotoError('');
  }

  async function submitEdit(event) {
    event.preventDefault();
    if (!editTarget || saving) return;

    if (!form.judul.trim()) {
      setFormError('Judul pengerjaan wajib diisi.');
      return;
    }
    if (!form.kutipan.trim()) {
      setFormError('Keterangan singkat wajib diisi.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const body = new FormData();
      body.append('judul', form.judul.trim());
      body.append('kutipan', form.kutipan.trim());
      if (form.tanggal_selesai) {
        body.append('tanggal_selesai', form.tanggal_selesai);
      }
      if (foto) body.append('foto', foto);

      const response = await api.patch(
        `/dokumentasi/${encodeURIComponent(editTarget.id)}`,
        body,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      setItems((current) =>
        current.map((item) => (item.id === editTarget.id ? response.data : item)),
      );
      setNotice({ type: 'ok', text: 'Dokumentasi berhasil diperbarui.' });
      closeEdit();
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setFormError(getApiError(error, 'Dokumentasi gagal diperbarui.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <header className="mb-8">
        <p className="mb-1.5 text-sm leading-snug text-quiet">Staf · Dokumentasi</p>
        <h1 className="text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-tight tracking-tight">
          Dokumentasi Saya
        </h1>
        <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-relaxed text-muted">
          Dokumentasi yang Anda unggah saat menyelesaikan pesanan. Anda dapat memperbarui judul,
          keterangan, dan foto. Kiriman baru menunggu ACC Admin sebelum tayang.
        </p>
      </header>

      {loadError ? (
        <div className="mb-4 rounded-xl border border-red-500/40 bg-surface p-4 text-sm" role="alert">
          <p>{loadError}</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={loadItems}>
            <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
            Muat Ulang
          </Button>
        </div>
      ) : null}

      {notice ? (
        <div
          className={cn(
            'mb-4 rounded-xl border bg-surface p-4 text-sm',
            notice.type === 'error' ? 'border-red-500/40' : 'border-hairline',
          )}
          role="status"
        >
          {notice.text}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-56 animate-[pulse_1.2s_ease-in-out_infinite] rounded-2xl bg-surface"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-hairline bg-surface p-4 text-sm text-muted">
          Belum ada dokumentasi. Selesaikan pesanan lewat Papan Status untuk mengunggah dokumentasi.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const status = STATUS_META[item.status] || STATUS_META.pending;
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-hairline bg-surface"
              >
                <div className="aspect-video overflow-hidden bg-canvas">
                  <img
                    className="h-full w-full object-cover"
                    src={getAssetUrl(item.foto_url)}
                    alt={item.judul}
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[0.9375rem] font-medium leading-snug">{item.judul}</h2>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <p className="line-clamp-2 text-[0.8125rem] leading-relaxed text-muted">
                    {item.kutipan}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs leading-snug text-quiet">
                      {item.bidang}
                      {item.kode_pesanan ? ` · ${item.kode_pesanan}` : ''}
                      {item.tanggal_selesai
                        ? ` · ${formatTanggalPendek(item.tanggal_selesai)}`
                        : ''}
                    </span>
                    <Button type="button" variant="outline" size="sm" onClick={() => openEdit(item)}>
                      <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                      Edit
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={Boolean(editTarget)} onOpenChange={(open) => (!open ? closeEdit() : null)}>
        <DialogContent>
          <form onSubmit={submitEdit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Edit Dokumentasi</DialogTitle>
              <DialogDescription>
                Perbarui judul, keterangan, atau ganti foto dokumentasi.
              </DialogDescription>
            </DialogHeader>

            <div>
              <Label htmlFor="edit-judul">Judul Pengerjaan</Label>
              <Input
                id="edit-judul"
                type="text"
                maxLength={120}
                value={form.judul}
                onChange={(event) =>
                  setForm((current) => ({ ...current, judul: event.target.value }))
                }
              />
            </div>

            <div>
              <Label htmlFor="edit-kutipan">Keterangan Singkat</Label>
              <Textarea
                id="edit-kutipan"
                rows={3}
                maxLength={1000}
                value={form.kutipan}
                onChange={(event) =>
                  setForm((current) => ({ ...current, kutipan: event.target.value }))
                }
              />
            </div>

            <div>
              <Label htmlFor="edit-tanggal-selesai">Tanggal Selesai</Label>
              <Input
                id="edit-tanggal-selesai"
                type="date"
                className="h-11"
                value={form.tanggal_selesai}
                onChange={(event) =>
                  setForm((current) => ({ ...current, tanggal_selesai: event.target.value }))
                }
              />
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
                Tanggal lama seperti “Des 2026” otomatis diubah ke tanggal 1 bulan tersebut.
              </p>
            </div>

            <div>
              <Label htmlFor="edit-foto">Ganti Foto (opsional)</Label>
              <label
                className="flex min-h-[80px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-hairline bg-canvas p-4 text-center text-muted transition-colors hover:border-ink/35 hover:text-ink"
                htmlFor="edit-foto"
              >
                <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-sm font-medium">
                  {foto ? foto.name : 'Pilih foto baru'}
                </span>
                <span className="text-[0.8125rem] leading-relaxed">
                  JPG, JPEG, PNG, WEBP · maks 5 MB
                </span>
                <input
                  id="edit-foto"
                  className="sr-only"
                  type="file"
                  accept={FOTO_ACCEPT.join(',')}
                  onChange={handleFoto}
                />
              </label>
              {fotoPreview ? (
                <div className="mt-2 aspect-video overflow-hidden rounded-xl border border-hairline bg-canvas">
                  <img className="h-full w-full object-cover" src={fotoPreview} alt="Pratinjau foto" />
                </div>
              ) : null}
              {fotoError ? (
                <p className="mt-1.5 text-sm font-medium text-red-500" role="alert">
                  {fotoError}
                </p>
              ) : null}
            </div>

            {formError ? (
              <p className="text-sm font-medium text-red-500" role="alert">
                {formError}
              </p>
            ) : null}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeEdit} disabled={saving}>
                Batal
              </Button>
              <Button type="submit" variant="specular" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
