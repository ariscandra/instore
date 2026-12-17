import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  EyeOff,
  Image as ImageIcon,
  MessageSquareQuote,
  Pencil,
  RotateCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import api, { clearAdminSession, getApiError, getAssetUrl } from '../../api';
import { formatTanggalPanjang, toDateInputValue } from '../../format';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Select } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { cn } from '../../lib/utils';

const FOTO_ACCEPT = ['.jpg', '.jpeg', '.png', '.webp'];
const FOTO_MAX_BYTES = 5 * 1024 * 1024;
const BIDANG_OPTIONS = ['Servis', 'Konveksi'];

const STATUS_META = {
  pending: { label: 'Menunggu ACC', variant: 'neutral' },
  approved: { label: 'Tayang', variant: 'solid' },
  hidden: { label: 'Disembunyikan', variant: 'quiet' },
};

const SOURCE_LABEL = {
  teknisi: 'Kiriman Teknisi',
  konveksi: 'Kiriman Konveksi',
  admin: 'Input Admin',
};

const EMPTY_DOKUMENTASI = {
  judul: '',
  bidang: 'Servis',
  tanggal_selesai: '',
  kutipan: '',
};

const EMPTY_ULASAN = {
  nama_pelanggan: '',
  layanan: '',
  isi_ulasan: '',
};

function statusMeta(status) {
  return STATUS_META[status] || STATUS_META.pending;
}

function StatusBadge({ status }) {
  const meta = statusMeta(status);
  return (
    <Badge variant={meta.variant} dot>
      {meta.label}
    </Badge>
  );
}

const actionBtnClass =
  'inline-grid h-10 w-10 place-items-center rounded-xl border border-hairline bg-canvas text-muted transition-colors hover:border-ink/35 hover:text-ink disabled:opacity-50';

function UlasanCard({ item, busy, onApprove, onHide, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    nama_pelanggan: item.nama_pelanggan,
    layanan: item.layanan,
    isi_ulasan: item.isi_ulasan,
  });

  function startEdit() {
    setDraft({
      nama_pelanggan: item.nama_pelanggan,
      layanan: item.layanan,
      isi_ulasan: item.isi_ulasan,
    });
    setEditing(true);
  }

  async function saveEdit(event) {
    event.preventDefault();
    const ok = await onSave(item, draft);
    if (ok) setEditing(false);
  }

  return (
    <article className="rounded-xl border border-hairline bg-canvas p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={item.status} />
        {item.kode_pesanan ? (
          <span className="font-mono text-xs font-medium tabular-nums text-muted">
            {item.kode_pesanan}
          </span>
        ) : null}
      </div>

      {editing ? (
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={saveEdit}>
          <div>
            <Label htmlFor={`ulasan-nama-${item.id}`}>Nama Pelanggan</Label>
            <Input
              id={`ulasan-nama-${item.id}`}
              type="text"
              maxLength={100}
              value={draft.nama_pelanggan}
              onChange={(event) =>
                setDraft((current) => ({ ...current, nama_pelanggan: event.target.value }))
              }
            />
          </div>
          <div>
            <Label htmlFor={`ulasan-layanan-${item.id}`}>Layanan</Label>
            <Input
              id={`ulasan-layanan-${item.id}`}
              type="text"
              maxLength={120}
              value={draft.layanan}
              onChange={(event) =>
                setDraft((current) => ({ ...current, layanan: event.target.value }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor={`ulasan-isi-${item.id}`}>Isi Ulasan</Label>
            <Textarea
              id={`ulasan-isi-${item.id}`}
              rows={3}
              maxLength={500}
              value={draft.isi_ulasan}
              onChange={(event) =>
                setDraft((current) => ({ ...current, isi_ulasan: event.target.value }))
              }
            />
          </div>
          <div className="flex flex-wrap gap-1.5 sm:col-span-2">
            <Button type="submit" variant="outline" size="sm" disabled={busy}>
              <Check size={16} strokeWidth={1.75} aria-hidden="true" />
              Simpan
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditing(false)}
              disabled={busy}
            >
              <X size={16} strokeWidth={1.75} aria-hidden="true" />
              Batal
            </Button>
          </div>
        </form>
      ) : (
        <>
          <blockquote className="text-[0.9375rem] leading-relaxed break-words">
            “{item.isi_ulasan}”
          </blockquote>
          <p className="mt-1.5 text-[0.8125rem] leading-snug text-muted">
            {item.nama_pelanggan} · {item.layanan}
          </p>
        </>
      )}

      {!editing ? (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {item.status !== 'approved' ? (
            <button
              type="button"
              className={actionBtnClass}
              onClick={() => onApprove(item)}
              disabled={busy}
              title="ACC / Tayangkan"
              aria-label={`ACC ulasan ${item.nama_pelanggan}`}
            >
              <Check size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className={actionBtnClass}
              onClick={() => onHide(item)}
              disabled={busy}
              title="Sembunyikan"
              aria-label={`Sembunyikan ulasan ${item.nama_pelanggan}`}
            >
              <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className={actionBtnClass}
            onClick={startEdit}
            disabled={busy}
            title="Edit"
            aria-label={`Edit ulasan ${item.nama_pelanggan}`}
          >
            <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={cn(actionBtnClass, 'text-red-500 hover:border-red-500/45 hover:text-red-500')}
            onClick={() => onDelete(item)}
            disabled={busy}
            title="Hapus"
            aria-label={`Hapus ulasan ${item.nama_pelanggan}`}
          >
            <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </article>
  );
}

function DokumentasiCard({ item, busy, onApprove, onHide, onSave, onDelete }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [item.foto_url]);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    judul: item.judul,
    bidang: item.bidang,
    kutipan: item.kutipan,
    tanggal_selesai: toDateInputValue(item.tanggal_selesai),
    foto: null,
  });
  const [fotoBaru, setFotoBaru] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [fotoEditError, setFotoEditError] = useState('');
  const fileInputRef = useRef(null);
  const previewRevokeRef = useRef(null);

  useEffect(
    () => () => {
      if (previewRevokeRef.current) URL.revokeObjectURL(previewRevokeRef.current);
    },
    [],
  );

  function clearPreviewUrl() {
    if (previewRevokeRef.current) {
      URL.revokeObjectURL(previewRevokeRef.current);
      previewRevokeRef.current = null;
    }
    setPreviewUrl('');
  }

  function resetFotoState() {
    clearPreviewUrl();
    setFotoBaru(null);
    setDraft((current) => ({ ...current, foto: null }));
    setFotoEditError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function startEdit() {
    resetFotoState();
    setDraft({
      judul: item.judul,
      bidang: item.bidang,
      kutipan: item.kutipan,
      tanggal_selesai: toDateInputValue(item.tanggal_selesai),
      foto: null,
    });
    setEditing(true);
  }

  function handleFotoBaruChange(event) {
    const picked = event.target.files?.[0] || null;
    if (!picked) {
      resetFotoState();
      return;
    }

    const dotIndex = picked.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? picked.name.slice(dotIndex).toLowerCase() : '';
    if (!FOTO_ACCEPT.includes(ext)) {
      event.target.value = '';
      resetFotoState();
      setFotoEditError('Format foto tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.');
      return;
    }
    if (picked.size > FOTO_MAX_BYTES) {
      event.target.value = '';
      resetFotoState();
      setFotoEditError('Ukuran foto maksimal 5 MB.');
      return;
    }

    setFotoEditError('');
    setFotoBaru(picked);
    setDraft((current) => ({ ...current, foto: picked }));
    if (previewRevokeRef.current) URL.revokeObjectURL(previewRevokeRef.current);
    const nextPreviewUrl = URL.createObjectURL(picked);
    previewRevokeRef.current = nextPreviewUrl;
    setPreviewUrl(nextPreviewUrl);
  }

  function cancelFotoChange() {
    resetFotoState();
  }

  async function saveEdit(event) {
    event.preventDefault();
    const ok = await onSave(item, draft);
    if (ok) {
      resetFotoState();
      setEditing(false);
    }
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-hairline bg-canvas">
      <div className="relative aspect-video w-full overflow-hidden border-b border-hairline bg-canvas">
        {item.foto_url && !failed ? (
          <img
            className="h-full w-full object-cover"
            src={getAssetUrl(item.foto_url)}
            alt={`Dokumentasi ${item.judul}`}
            loading="lazy"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center text-muted">
            <ImageIcon size={24} strokeWidth={1.5} aria-hidden="true" />
            <span className="text-[0.8125rem]">Foto tidak tersedia</span>
          </div>
        )}
        <div className="absolute left-2 top-2">
          <StatusBadge status={item.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium leading-snug text-quiet">
            {SOURCE_LABEL[item.dibuat_oleh] || 'Input Admin'}
          </span>
          {item.kode_pesanan ? (
            <span className="font-mono text-xs font-medium tabular-nums text-muted">
              {item.kode_pesanan}
            </span>
          ) : null}
        </div>

        {editing ? (
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={saveEdit}>
            <div className="sm:col-span-2">
              <Label htmlFor={`doc-judul-${item.id}`}>Judul Pengerjaan</Label>
              <Input
                id={`doc-judul-${item.id}`}
                type="text"
                maxLength={120}
                value={draft.judul}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, judul: event.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor={`doc-bidang-${item.id}`}>Bidang</Label>
              <Select
                id={`doc-bidang-${item.id}`}
                value={draft.bidang}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, bidang: event.target.value }))
                }
              >
                {BIDANG_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor={`doc-tanggal-${item.id}`}>Tanggal Selesai</Label>
              <Input
                id={`doc-tanggal-${item.id}`}
                type="date"
                value={draft.tanggal_selesai}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, tanggal_selesai: event.target.value }))
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor={`doc-kutipan-${item.id}`}>Keterangan Singkat</Label>
              <Textarea
                id={`doc-kutipan-${item.id}`}
                rows={3}
                maxLength={1000}
                value={draft.kutipan}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, kutipan: event.target.value }))
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor={`doc-foto-edit-${item.id}`}>Foto Dokumentasi</Label>
              <div className="overflow-hidden rounded-xl border border-hairline bg-canvas">
                {previewUrl ? (
                  <img
                    className="h-40 w-full object-cover"
                    src={previewUrl}
                    alt={`Pratinjau foto dokumentasi ${item.judul}`}
                  />
                ) : item.foto_url && !failed ? (
                  <img
                    className="h-40 w-full object-cover"
                    src={getAssetUrl(item.foto_url)}
                    alt={`Dokumentasi ${item.judul}`}
                    loading="lazy"
                    onError={() => setFailed(true)}
                  />
                ) : (
                  <div className="flex h-32 flex-col items-center justify-center gap-1.5 p-4 text-center text-muted">
                    <ImageIcon size={24} strokeWidth={1.5} aria-hidden="true" />
                    <span className="text-[0.8125rem]">Foto tidak tersedia</span>
                  </div>
                )}
              </div>
              <label
                className="mt-3 flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-hairline bg-canvas p-4 text-center text-muted transition-colors hover:border-ink/35 hover:text-ink"
                htmlFor={`doc-foto-edit-${item.id}`}
              >
                <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-sm font-medium">{fotoBaru ? fotoBaru.name : 'Ganti foto dokumentasi'}</span>
                <span className="text-[0.8125rem] leading-relaxed">JPG, JPEG, PNG, WEBP · maks 5 MB</span>
                <input
                  id={`doc-foto-edit-${item.id}`}
                  ref={fileInputRef}
                  className="sr-only"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFotoBaruChange}
                />
              </label>
              {fotoBaru ? (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[0.8125rem] leading-relaxed text-muted">
                    Foto baru dipilih: {fotoBaru.name}
                  </span>
                  <Button type="button" variant="ghost" size="sm" onClick={cancelFotoChange} disabled={busy}>
                    <X size={16} strokeWidth={1.75} aria-hidden="true" />
                    Batal Ganti Foto
                  </Button>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[0.8125rem] leading-relaxed text-muted">
                    Tanpa foto baru, foto lama yang tersimpan tetap dipakai.
                  </span>
                  <Button type="button" variant="ghost" size="sm" onClick={cancelFotoChange} disabled={busy}>
                    <X size={16} strokeWidth={1.75} aria-hidden="true" />
                    Batal Ganti Foto
                  </Button>
                </div>
              )}
              {fotoEditError ? (
                <p className="mt-1.5 text-sm font-medium text-red-500" role="alert">
                  {fotoEditError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5 sm:col-span-2">
              <Button type="submit" variant="outline" size="sm" disabled={busy}>
                <Check size={16} strokeWidth={1.75} aria-hidden="true" />
                Simpan
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  resetFotoState();
                  setEditing(false);
                }}
                disabled={busy}
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
                Batal
              </Button>
            </div>
          </form>
        ) : (
          <>
            <h3 className="text-base font-medium leading-snug tracking-tight break-words">
              {item.judul}
            </h3>
            <p className="mt-1 text-[0.8125rem] leading-snug text-muted">
              {item.bidang}
              {item.tanggal_selesai ? ` · ${formatTanggalPanjang(item.tanggal_selesai)}` : ''}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed break-words">{item.kutipan}</p>
          </>
        )}

        {!editing ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.status !== 'approved' ? (
              <button
                type="button"
                className={actionBtnClass}
                onClick={() => onApprove(item)}
                disabled={busy}
                title="ACC & Tayangkan"
                aria-label={`ACC dokumentasi ${item.judul}`}
              >
                <Check size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className={actionBtnClass}
                onClick={() => onHide(item)}
                disabled={busy}
                title="Sembunyikan"
                aria-label={`Sembunyikan dokumentasi ${item.judul}`}
              >
                <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className={actionBtnClass}
              onClick={startEdit}
              disabled={busy}
              title="Edit"
              aria-label={`Edit dokumentasi ${item.judul}`}
            >
              <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={cn(actionBtnClass, 'text-red-500 hover:border-red-500/45 hover:text-red-500')}
              onClick={() => onDelete(item)}
              disabled={busy}
              title="Hapus"
              aria-label={`Hapus dokumentasi ${item.judul}`}
            >
              <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default function TestimoniView({ navigate }) {
  const [dokumentasi, setDokumentasi] = useState([]);
  const [ulasan, setUlasan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const [busyKey, setBusyKey] = useState('');
  const [ulasanPendingOnly, setUlasanPendingOnly] = useState(false);
  const [docPendingOnly, setDocPendingOnly] = useState(false);

  const [docForm, setDocForm] = useState(EMPTY_DOKUMENTASI);
  const [foto, setFoto] = useState(null);
  const [fotoError, setFotoError] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);

  const [ulasanForm, setUlasanForm] = useState(EMPTY_ULASAN);
  const [savingUlasan, setSavingUlasan] = useState(false);

  const loadTestimoni = useCallback(async () => {
    setLoading(true);
    try {
      const [docResponse, ulasanResponse] = await Promise.all([
        api.get('/dokumentasi'),
        api.get('/ulasan'),
      ]);
      setDokumentasi(Array.isArray(docResponse.data) ? docResponse.data : []);
      setUlasan(Array.isArray(ulasanResponse.data) ? ulasanResponse.data : []);
      setLoadError('');
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setLoadError(getApiError(error, 'Data testimoni gagal dimuat.'));
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let alive = true;
    Promise.all([api.get('/dokumentasi'), api.get('/ulasan')])
      .then(([docResponse, ulasanResponse]) => {
        if (!alive) return;
        setDokumentasi(Array.isArray(docResponse.data) ? docResponse.data : []);
        setUlasan(Array.isArray(ulasanResponse.data) ? ulasanResponse.data : []);
        setLoadError('');
      })
      .catch((error) => {
        if (!alive) return;
        if (error?.response?.status === 401) {
          clearAdminSession();
          navigate('/masuk', { replace: true });
          return;
        }
        setLoadError(getApiError(error, 'Data testimoni gagal dimuat.'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [navigate]);

  function handleAuthError(error) {
    if (error?.response?.status === 401) {
      clearAdminSession();
      navigate('/masuk', { replace: true });
      return true;
    }
    return false;
  }

  function handleFotoChange(event) {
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

    setFotoError('');
    setFoto(picked);
  }

  async function handleDocSubmit(event) {
    event.preventDefault();
    if (savingDoc) return;

    setNotice(null);
    if (!docForm.judul.trim()) {
      setNotice({ type: 'error', text: 'Judul pekerjaan wajib diisi.' });
      return;
    }
    if (!docForm.kutipan.trim()) {
      setNotice({ type: 'error', text: 'Keterangan singkat wajib diisi.' });
      return;
    }
    if (!foto) {
      setFotoError('Foto dokumentasi wajib diunggah.');
      return;
    }

    setSavingDoc(true);
    try {
      const formData = new FormData();
      formData.append('judul', docForm.judul.trim());
      formData.append('bidang', docForm.bidang);
      formData.append('kutipan', docForm.kutipan.trim());
      if (docForm.tanggal_selesai) formData.append('tanggal_selesai', docForm.tanggal_selesai);
      formData.append('foto', foto);

      await api.post('/dokumentasi', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDocForm(EMPTY_DOKUMENTASI);
      setFoto(null);
      setFotoError('');
      setNotice({ type: 'ok', text: 'Dokumentasi berhasil diunggah dan langsung tayang.' });
      await loadTestimoni();
    } catch (error) {
      if (handleAuthError(error)) return;
      setNotice({ type: 'error', text: getApiError(error, 'Dokumentasi gagal disimpan.') });
    } finally {
      setSavingDoc(false);
    }
  }

  async function handleUlasanSubmit(event) {
    event.preventDefault();
    if (savingUlasan) return;

    setNotice(null);
    if (ulasanForm.nama_pelanggan.trim().length < 2) {
      setNotice({ type: 'error', text: 'Nama pelanggan minimal 2 karakter.' });
      return;
    }
    if (ulasanForm.layanan.trim().length < 2) {
      setNotice({ type: 'error', text: 'Layanan minimal 2 karakter.' });
      return;
    }
    if (ulasanForm.isi_ulasan.trim().length < 5) {
      setNotice({ type: 'error', text: 'Isi ulasan minimal 5 karakter.' });
      return;
    }

    setSavingUlasan(true);
    try {
      await api.post('/ulasan', {
        nama_pelanggan: ulasanForm.nama_pelanggan.trim(),
        layanan: ulasanForm.layanan.trim(),
        isi_ulasan: ulasanForm.isi_ulasan.trim(),
      });
      setUlasanForm(EMPTY_ULASAN);
      setNotice({ type: 'ok', text: 'Ulasan berhasil disimpan dan langsung tayang.' });
      await loadTestimoni();
    } catch (error) {
      if (handleAuthError(error)) return;
      setNotice({ type: 'error', text: getApiError(error, 'Ulasan gagal disimpan.') });
    } finally {
      setSavingUlasan(false);
    }
  }

  async function saveUlasan(item, patch, successText) {
    if (busyKey) return false;
    setBusyKey(`ulasan-${item.id}`);
    setNotice(null);
    try {
      await api.patch(`/ulasan/${item.id}`, {
        nama_pelanggan: item.nama_pelanggan,
        layanan: item.layanan,
        isi_ulasan: item.isi_ulasan,
        status: item.status,
        ...patch,
      });
      setNotice({ type: 'ok', text: successText });
      await loadTestimoni();
      return true;
    } catch (error) {
      if (handleAuthError(error)) return false;
      setNotice({ type: 'error', text: getApiError(error, 'Ulasan gagal diperbarui.') });
      return false;
    } finally {
      setBusyKey('');
    }
  }

  async function saveDokumentasi(item, patch, successText) {
    if (busyKey) return false;
    setBusyKey(`dok-${item.id}`);
    setNotice(null);
    try {
      const next = {
        judul: patch?.judul ?? item.judul,
        bidang: patch?.bidang ?? item.bidang,
        kutipan: patch?.kutipan ?? item.kutipan,
        tanggal_selesai: patch?.tanggal_selesai ?? item.tanggal_selesai,
        status: patch?.status ?? item.status,
      };
      const formData = new FormData();
      formData.append('judul', next.judul);
      formData.append('bidang', next.bidang);
      formData.append('kutipan', next.kutipan);
      formData.append('tanggal_selesai', toDateInputValue(next.tanggal_selesai));
      formData.append('status', next.status);
      if (patch?.foto) formData.append('foto', patch.foto);

      const response = await api.patch(`/dokumentasi/${item.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const saved = response.data?.data ?? response.data?.dokumentasi ?? {};
      const updated = { ...item, ...next, ...saved };

      if (patch?.foto && updated.foto_url) {
        updated.foto_url = `${updated.foto_url}${updated.foto_url.includes('?') ? '&' : '?'}t=${Date.now()}`;
      }

      setDokumentasi((current) =>
        current.map((row) => (row.id === item.id ? { ...row, ...updated } : row)),
      );
      setNotice({ type: 'ok', text: successText });
      await loadTestimoni();

      if (patch?.foto && updated.foto_url) {
        setDokumentasi((current) =>
          current.map((row) => (row.id === item.id ? { ...row, foto_url: updated.foto_url } : row)),
        );
      }
      return true;
    } catch (error) {
      if (handleAuthError(error)) return false;
      setNotice({ type: 'error', text: getApiError(error, 'Dokumentasi gagal diperbarui.') });
      return false;
    } finally {
      setBusyKey('');
    }
  }

  async function deleteDokumentasi(item) {
    if (busyKey) return;
    if (!window.confirm(`Hapus dokumentasi "${item.judul}"? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }

    setBusyKey(`dok-${item.id}`);
    setNotice(null);
    try {
      await api.delete(`/dokumentasi/${item.id}`);
      setNotice({ type: 'ok', text: 'Dokumentasi dihapus.' });
      await loadTestimoni();
    } catch (error) {
      if (handleAuthError(error)) return;
      setNotice({ type: 'error', text: getApiError(error, 'Dokumentasi gagal dihapus.') });
    } finally {
      setBusyKey('');
    }
  }

  async function deleteUlasan(item) {
    if (busyKey) return;
    if (
      !window.confirm(
        `Hapus ulasan dari "${item.nama_pelanggan}"? Tindakan ini tidak dapat dibatalkan.`,
      )
    ) {
      return;
    }

    setBusyKey(`ulasan-${item.id}`);
    setNotice(null);
    try {
      await api.delete(`/ulasan/${item.id}`);
      setNotice({ type: 'ok', text: 'Ulasan dihapus.' });
      await loadTestimoni();
    } catch (error) {
      if (handleAuthError(error)) return;
      setNotice({ type: 'error', text: getApiError(error, 'Ulasan gagal dihapus.') });
    } finally {
      setBusyKey('');
    }
  }

  const pendingUlasan = ulasan.filter((item) => item.status === 'pending').length;
  const pendingDokumentasi = dokumentasi.filter((item) => item.status === 'pending').length;
  const visibleUlasan = ulasanPendingOnly
    ? ulasan.filter((item) => item.status === 'pending')
    : ulasan;
  const visibleDokumentasi = docPendingOnly
    ? dokumentasi.filter((item) => item.status === 'pending')
    : dokumentasi;

  return (
    <div>
      <header className="mb-8">
        <p className="mb-1.5 text-sm leading-snug text-quiet">Admin · Konten Publik</p>
        <h1 className="text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-tight tracking-tight">
          Testimoni &amp; Ulasan
        </h1>
        <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-relaxed text-muted">
          Kelola ulasan pelanggan dan dokumentasi pengerjaan. Kiriman teknisi dan konveksi masuk
          sebagai Menunggu ACC sebelum tayang di Beranda dan halaman Testimoni.
        </p>
      </header>

      {loadError ? (
        <div className="mb-4 rounded-xl border border-red-500/40 bg-surface p-4 text-sm" role="alert">
          <p>{loadError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={loadTestimoni}
          >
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

      <Tabs defaultValue="ulasan">
        <TabsList>
          <TabsTrigger value="ulasan">
            Ulasan Pelanggan
            <Badge variant="quiet">{ulasan.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="dokumentasi">
            Dokumentasi Pengerjaan
            <Badge variant="quiet">{dokumentasi.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ulasan">
      <section
        className="rounded-2xl border border-hairline bg-surface p-4"
        aria-labelledby="ulasan-title"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium leading-snug text-quiet">Ulasan Pelanggan</p>
            <h2 id="ulasan-title" className="mt-1 text-lg font-medium leading-snug">
              Kelola Ulasan
            </h2>
            <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
              {loading ? 'Memuat...' : `${ulasan.length} ulasan · ${pendingUlasan} menunggu ACC`}
            </p>
          </div>
          <MessageSquareQuote
            size={22}
            strokeWidth={1.5}
            aria-hidden="true"
            className="text-quiet"
          />
        </div>

        <form onSubmit={handleUlasanSubmit} noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="ulasan-nama">Nama Pelanggan</Label>
              <Input
                id="ulasan-nama"
                type="text"
                maxLength={100}
                placeholder="Contoh: Nadia Puspita"
                value={ulasanForm.nama_pelanggan}
                onChange={(event) =>
                  setUlasanForm((current) => ({
                    ...current,
                    nama_pelanggan: event.target.value,
                  }))
                }
              />
            </div>

            <div>
              <Label htmlFor="ulasan-layanan">Layanan</Label>
              <Input
                id="ulasan-layanan"
                type="text"
                maxLength={120}
                placeholder="Contoh: Servis & Cleaning Laptop"
                value={ulasanForm.layanan}
                onChange={(event) =>
                  setUlasanForm((current) => ({ ...current, layanan: event.target.value }))
                }
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="ulasan-isi">Isi Ulasan</Label>
              <Textarea
                id="ulasan-isi"
                rows={3}
                maxLength={500}
                placeholder="Tulis ulasan pelanggan."
                value={ulasanForm.isi_ulasan}
                onChange={(event) =>
                  setUlasanForm((current) => ({ ...current, isi_ulasan: event.target.value }))
                }
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
              <p className="text-[0.8125rem] leading-relaxed text-muted">
                Ulasan yang ditambahkan Admin langsung berstatus Tayang.
              </p>
              <Button type="submit" variant="outline" disabled={savingUlasan}>
                {savingUlasan ? 'Menyimpan...' : '+ Tambah Ulasan Manual'}
              </Button>
            </div>
          </div>
        </form>

        {!loading && ulasan.length === 0 ? (
          <p className="mt-4 rounded-xl border border-hairline bg-canvas p-4 text-sm text-muted">
            Belum ada ulasan. Tambahkan lewat formulir di atas.
          </p>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter ulasan">
              <button
                type="button"
                className={cn(
                  'inline-flex min-h-9 items-center rounded-xl border px-3 text-[0.8125rem] font-medium transition-colors',
                  !ulasanPendingOnly
                    ? 'border-ink/40 bg-canvas text-ink'
                    : 'border-hairline bg-transparent text-muted hover:text-ink',
                )}
                aria-pressed={!ulasanPendingOnly}
                onClick={() => setUlasanPendingOnly(false)}
              >
                Semua ({ulasan.length})
              </button>
              <button
                type="button"
                className={cn(
                  'inline-flex min-h-9 items-center rounded-xl border px-3 text-[0.8125rem] font-medium transition-colors',
                  ulasanPendingOnly
                    ? 'border-ink/40 bg-canvas text-ink'
                    : 'border-hairline bg-transparent text-muted hover:text-ink',
                )}
                aria-pressed={ulasanPendingOnly}
                onClick={() => setUlasanPendingOnly(true)}
              >
                Menunggu ACC ({pendingUlasan})
              </button>
            </div>
            {visibleUlasan.length === 0 ? (
              <p className="mt-3 rounded-xl border border-hairline bg-canvas p-4 text-sm text-muted">
                Tidak ada ulasan yang menunggu ACC.
              </p>
            ) : null}
            <div className="mt-3 grid gap-2 lg:grid-cols-2">
              {visibleUlasan.map((item) => (
              <UlasanCard
                key={item.id}
                item={item}
                busy={busyKey === `ulasan-${item.id}`}
                onApprove={(target) =>
                  saveUlasan(target, { status: 'approved' }, 'Ulasan ditayangkan.')
                }
                onHide={(target) =>
                  saveUlasan(target, { status: 'hidden' }, 'Ulasan disembunyikan.')
                }
                onSave={(target, draft) =>
                  saveUlasan(target, draft, 'Ulasan berhasil diperbarui.')
                }
                onDelete={deleteUlasan}
              />
              ))}
            </div>
          </>
        )}
      </section>
        </TabsContent>

        <TabsContent value="dokumentasi">
      <section
        className="rounded-2xl border border-hairline bg-surface p-4"
        aria-labelledby="dokumentasi-title"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium leading-snug text-quiet">Dokumentasi Pengerjaan</p>
            <h2 id="dokumentasi-title" className="mt-1 text-lg font-medium leading-snug">
              Moderasi Dokumentasi
            </h2>
            <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
              {loading
                ? 'Memuat...'
                : `${dokumentasi.length} dokumentasi · ${pendingDokumentasi} menunggu ACC`}
            </p>
          </div>
          <ImageIcon size={22} strokeWidth={1.5} aria-hidden="true" className="text-quiet" />
        </div>

        <form onSubmit={handleDocSubmit} noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="doc-judul">Judul Pengerjaan</Label>
              <Input
                id="doc-judul"
                type="text"
                maxLength={120}
                placeholder="Contoh: Servis Layar Laptop"
                value={docForm.judul}
                onChange={(event) =>
                  setDocForm((current) => ({ ...current, judul: event.target.value }))
                }
              />
            </div>

            <div>
              <Label htmlFor="doc-bidang">Bidang</Label>
              <Select
                id="doc-bidang"
                value={docForm.bidang}
                onChange={(event) =>
                  setDocForm((current) => ({ ...current, bidang: event.target.value }))
                }
              >
                {BIDANG_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="doc-tanggal">Tanggal Selesai</Label>
              <Input
                id="doc-tanggal"
                type="date"
                value={docForm.tanggal_selesai}
                onChange={(event) =>
                  setDocForm((current) => ({ ...current, tanggal_selesai: event.target.value }))
                }
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="doc-kutipan">Keterangan Singkat</Label>
              <Textarea
                id="doc-kutipan"
                rows={3}
                maxLength={1000}
                placeholder="Ringkasan pekerjaan atau tanggapan pelanggan."
                value={docForm.kutipan}
                onChange={(event) =>
                  setDocForm((current) => ({ ...current, kutipan: event.target.value }))
                }
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="doc-foto">Upload Foto</Label>
              <label
                className="flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-hairline bg-canvas p-4 text-center text-muted transition-colors hover:border-ink/35 hover:text-ink"
                htmlFor="doc-foto"
              >
                <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-sm font-medium">
                  {foto ? foto.name : 'Pilih foto dokumentasi'}
                </span>
                <span className="text-[0.8125rem] leading-relaxed">
                  JPG, JPEG, PNG, WEBP · maks 5 MB
                </span>
                <input
                  id="doc-foto"
                  className="sr-only"
                  type="file"
                  accept={FOTO_ACCEPT.join(',')}
                  onChange={handleFotoChange}
                />
              </label>
              {fotoError ? (
                <p className="mt-1.5 text-sm font-medium text-red-500" role="alert">
                  {fotoError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
              <p className="text-[0.8125rem] leading-relaxed text-muted">
                Unggahan Admin langsung berstatus Tayang.
              </p>
              <Button type="submit" variant="specular" disabled={savingDoc}>
                {savingDoc ? 'Menyimpan...' : '+ Unggah Dokumentasi Baru'}
              </Button>
            </div>
          </div>
        </form>

        {!loading && dokumentasi.length === 0 ? (
          <p className="mt-4 rounded-xl border border-hairline bg-canvas p-4 text-sm text-muted">
            Belum ada dokumentasi. Tambahkan lewat formulir di atas.
          </p>
        ) : (
          <>
            <div
              className="mt-4 flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter dokumentasi"
            >
              <button
                type="button"
                className={cn(
                  'inline-flex min-h-9 items-center rounded-xl border px-3 text-[0.8125rem] font-medium transition-colors',
                  !docPendingOnly
                    ? 'border-ink/40 bg-canvas text-ink'
                    : 'border-hairline bg-transparent text-muted hover:text-ink',
                )}
                aria-pressed={!docPendingOnly}
                onClick={() => setDocPendingOnly(false)}
              >
                Semua ({dokumentasi.length})
              </button>
              <button
                type="button"
                className={cn(
                  'inline-flex min-h-9 items-center rounded-xl border px-3 text-[0.8125rem] font-medium transition-colors',
                  docPendingOnly
                    ? 'border-ink/40 bg-canvas text-ink'
                    : 'border-hairline bg-transparent text-muted hover:text-ink',
                )}
                aria-pressed={docPendingOnly}
                onClick={() => setDocPendingOnly(true)}
              >
                Menunggu ACC ({pendingDokumentasi})
              </button>
            </div>
            {visibleDokumentasi.length === 0 ? (
              <p className="mt-3 rounded-xl border border-hairline bg-canvas p-4 text-sm text-muted">
                Tidak ada dokumentasi yang menunggu ACC.
              </p>
            ) : null}
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleDokumentasi.map((item) => (
              <DokumentasiCard
                key={item.id}
                item={item}
                busy={busyKey === `dok-${item.id}`}
                onApprove={(target) =>
                  saveDokumentasi(target, { status: 'approved' }, 'Dokumentasi ditayangkan.')
                }
                onHide={(target) =>
                  saveDokumentasi(target, { status: 'hidden' }, 'Dokumentasi disembunyikan.')
                }
                onSave={(target, draft) =>
                  saveDokumentasi(target, draft, 'Dokumentasi berhasil diperbarui.')
                }
                onDelete={deleteDokumentasi}
              />
              ))}
            </div>
          </>
        )}
      </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}
