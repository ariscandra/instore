import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, RotateCw, Upload } from 'lucide-react';
import api, { clearAdminSession, getApiError, getAssetUrl } from '../../api';
import { formatJam, formatRupiah, formatTanggalPendek, parseDetailUkuran } from '../../format';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Select } from '../../components/ui/select';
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

const COLUMNS = [
  { key: 'Menunggu', title: 'Menunggu' },
  { key: 'Dikonfirmasi', title: 'Dikonfirmasi' },
  { key: 'Selesai', title: 'Selesai' },
  { key: 'Ditolak', title: 'Ditolak' },
];

const FIELD_FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'servis', label: 'Servis' },
  { value: 'konveksi', label: 'Konveksi' },
];

const FOTO_ACCEPT = ['.jpg', '.jpeg', '.png', '.webp'];
const FOTO_MAX_BYTES = 5 * 1024 * 1024;
const SESI_LABEL = {
  Pagi: 'Pagi · 09.00–12.00 WITA',
  Siang: 'Siang · 13.00–15.30 WITA',
  Sore: 'Sore · 15.30–17.30 WITA',
};

function nextStatus(status) {
  if (status === 'Menunggu') return 'Dikonfirmasi';
  if (status === 'Dikonfirmasi') return 'Selesai';
  if (status === 'Selesai') return 'Dikonfirmasi';
  if (status === 'Ditolak') return 'Menunggu';
  return status;
}

function rencanaLine(order) {
  if (order.jenis_layanan !== 'Servis') return null;
  if (order.tanggal_rencana) {
    return `${formatTanggalPendek(order.tanggal_rencana)}${
      SESI_LABEL[order.sesi_kedatangan] ? ` · ${SESI_LABEL[order.sesi_kedatangan]}` : ''
    }`;
  }
  if (order.slot_tanggal && order.jam_mulai) {
    return `${formatTanggalPendek(order.slot_tanggal)} · ${formatJam(order.jam_mulai)}`;
  }
  return null;
}

function BoardCard({ order, busy, showMoney, onOpen }) {
  return (
    <article
      className="cursor-pointer rounded-xl border border-hairline bg-surface p-3 transition-colors hover:border-ink/30"
      draggable
      role="button"
      tabIndex={0}
      onClick={() => onOpen(order)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(order);
        }
      }}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', order.kode_pesanan);
        event.dataTransfer.effectAllowed = 'move';
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-xs font-medium tabular-nums">{order.kode_pesanan}</p>
        <Badge variant="outline">{order.status}</Badge>
      </div>
      <p className="mt-1.5 line-clamp-1 text-[0.9375rem] font-medium leading-snug">
        {order.nama_customer}
      </p>
      <p className="mt-0.5 line-clamp-1 text-xs leading-snug text-muted">
        {order.jenis_layanan} · {order.jumlah} unit
        {showMoney && order.total_harga_rp !== undefined && order.total_harga_rp !== null
          ? ` · ${formatRupiah(order.total_harga_rp)}`
          : ''}
        {busy ? ' · menyimpan…' : ''}
      </p>
    </article>
  );
}

function DetailRow({ label, children }) {
  return (
    <div className="grid gap-0.5 border-b border-hairline py-2 last:border-0">
      <dt className="text-xs font-medium leading-snug text-quiet">{label}</dt>
      <dd className="text-[0.9375rem] leading-relaxed break-words">{children}</dd>
    </div>
  );
}

export default function BoardView({ scope, title, showMoney = false, role = null, navigate }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [fieldFilter, setFieldFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [actionKey, setActionKey] = useState('');
  const [notice, setNotice] = useState(null);
  const [dragCol, setDragCol] = useState('');
  const [detailTarget, setDetailTarget] = useState(null);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmForm, setConfirmForm] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [confirming, setConfirming] = useState(false);

  const [completeTarget, setCompleteTarget] = useState(null);
  const [completeForm, setCompleteForm] = useState({ judul: '', kutipan: '' });
  const [completeFoto, setCompleteFoto] = useState(null);
  const [completePreview, setCompletePreview] = useState('');
  const [completeError, setCompleteError] = useState('');
  const [completeFotoError, setCompleteFotoError] = useState('');
  const [completing, setCompleting] = useState(false);

  const ordersByCode = useMemo(
    () => new Map(orders.map((order) => [order.kode_pesanan, order])),
    [orders],
  );

  const loadOrders = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const response = await api.get('/pesanan', { params: { kategori: scope } });
        setOrders(Array.isArray(response.data.data) ? response.data.data : []);
        setLoadError('');
      } catch (error) {
        if (error?.response?.status === 401) {
          clearAdminSession();
          navigate('/masuk', { replace: true });
          return;
        }
        setLoadError(getApiError(error, 'Papan status gagal dimuat.'));
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [scope, navigate],
  );

  useEffect(() => {
    let alive = true;
    api
      .get('/pesanan', { params: { kategori: scope } })
      .then((response) => {
        if (!alive) return;
        setOrders(Array.isArray(response.data.data) ? response.data.data : []);
        setLoadError('');
      })
      .catch((error) => {
        if (!alive) return;
        if (error?.response?.status === 401) {
          clearAdminSession();
          navigate('/masuk', { replace: true });
          return;
        }
        setLoadError(getApiError(error, 'Papan status gagal dimuat.'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [scope, navigate]);

  const visibleOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'Semua' && order.status !== statusFilter) return false;
      if (fieldFilter !== 'all') {
        const laneKey = order.jenis_layanan === 'Servis' ? 'servis' : 'konveksi';
        if (laneKey !== fieldFilter) return false;
      }
      if (query) {
        const matches =
          order.kode_pesanan.toLowerCase().includes(query) ||
          order.nama_customer.toLowerCase().includes(query) ||
          order.nama_layanan.toLowerCase().includes(query) ||
          (Array.isArray(order.daftar_layanan) &&
            order.daftar_layanan.some((item) =>
              String(item?.nama || '').toLowerCase().includes(query),
            ));
        if (!matches) return false;
      }
      return true;
    });
  }, [orders, statusFilter, fieldFilter, searchQuery]);

  async function moveOrder(order, status, extra = {}) {
    const key = `${order.kode_pesanan}:${status}`;
    if (actionKey || order.status === status) return;
    setActionKey(key);
    setNotice(null);

    try {
      const response = await api.patch(`/pesanan/${encodeURIComponent(order.kode_pesanan)}`, {
        status,
        ...extra,
      });
      setOrders((current) =>
        current.map((item) => (item.kode_pesanan === order.kode_pesanan ? response.data : item)),
      );
      setNotice({ type: 'ok', text: `${order.kode_pesanan} diubah menjadi ${status}.` });
      await loadOrders({ silent: true });
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setNotice({ type: 'error', text: getApiError(error, 'Status gagal diperbarui.') });
    } finally {
      setActionKey('');
    }
  }

  function submitReject(event) {
    event.preventDefault();
    if (!rejectTarget) return;
    const target = rejectTarget;
    const reason = rejectReason.trim();
    setRejectTarget(null);
    setRejectReason('');
    moveOrder(target, 'Ditolak', { alasan_ditolak: reason || null });
  }

  function openConfirm(order) {
    setDetailTarget(null);
    setConfirmTarget(order);
    setConfirmForm(order.jadwal_konfirmasi || '');
    setConfirmError('');
  }

  async function submitConfirm(event) {
    event.preventDefault();
    if (!confirmTarget || confirming) return;
    const jadwal = confirmForm.trim();
    if (!jadwal) {
      setConfirmError('Isi jam pasti kedatangan atau arahan loket.');
      return;
    }

    setConfirming(true);
    setConfirmError('');
    try {
      const response = await api.patch(
        `/pesanan/${encodeURIComponent(confirmTarget.kode_pesanan)}`,
        { status: 'Dikonfirmasi', jadwal_konfirmasi: jadwal },
      );
      setOrders((current) =>
        current.map((item) =>
          item.kode_pesanan === confirmTarget.kode_pesanan ? response.data : item,
        ),
      );
      setNotice({
        type: 'ok',
        text: `${confirmTarget.kode_pesanan} dikonfirmasi. Jadwal terkirim ke tiket pelanggan.`,
      });
      setConfirmTarget(null);
      setConfirmForm('');
      await loadOrders({ silent: true });
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setConfirmError(getApiError(error, 'Konfirmasi gagal disimpan.'));
    } finally {
      setConfirming(false);
    }
  }

  function closeCompletion() {
    if (completePreview) URL.revokeObjectURL(completePreview);
    setCompleteTarget(null);
    setCompleteForm({ judul: '', kutipan: '' });
    setCompleteFoto(null);
    setCompletePreview('');
    setCompleteError('');
    setCompleteFotoError('');
  }

  function openCompletion(order) {
    const daftar = Array.isArray(order.daftar_layanan)
      ? order.daftar_layanan.map((item) => String(item?.nama || '').trim()).filter(Boolean)
      : [];
    setDetailTarget(null);
    setCompleteTarget(order);
    setCompleteForm({
      judul: daftar.length > 0 ? daftar.join(' + ') : order.nama_layanan || '',
      kutipan: '',
    });
    setCompleteFoto(null);
    if (completePreview) URL.revokeObjectURL(completePreview);
    setCompletePreview('');
    setCompleteError('');
    setCompleteFotoError('');
  }

  function requestMove(order, status) {
    if (order.status === status) return;
    if (status === 'Selesai') {
      openCompletion(order);
      return;
    }
    if (status === 'Dikonfirmasi') {
      openConfirm(order);
      return;
    }
    if (status === 'Ditolak') {
      setDetailTarget(null);
      setRejectTarget(order);
      setRejectReason('');
      return;
    }
    moveOrder(order, status);
  }

  function handleCompleteFoto(event) {
    const picked = event.target.files?.[0] || null;
    if (!picked) {
      setCompleteFoto(null);
      setCompleteFotoError('');
      return;
    }

    const dotIndex = picked.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? picked.name.slice(dotIndex).toLowerCase() : '';
    if (!FOTO_ACCEPT.includes(ext)) {
      setCompleteFotoError('Format foto tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.');
      event.target.value = '';
      setCompleteFoto(null);
      return;
    }
    if (picked.size > FOTO_MAX_BYTES) {
      setCompleteFotoError('Ukuran foto maksimal 5 MB.');
      event.target.value = '';
      setCompleteFoto(null);
      return;
    }

    if (completePreview) URL.revokeObjectURL(completePreview);
    setCompletePreview(URL.createObjectURL(picked));
    setCompleteFoto(picked);
    setCompleteFotoError('');
  }

  async function submitCompletion(event) {
    event.preventDefault();
    if (!completeTarget || completing) return;

    setCompleteError('');
    if (!completeForm.judul.trim()) {
      setCompleteError('Judul pengerjaan wajib diisi.');
      return;
    }
    if (!completeForm.kutipan.trim()) {
      setCompleteError('Keterangan singkat wajib diisi.');
      return;
    }
    if (!completeFoto) {
      setCompleteFotoError('Foto dokumentasi wajib diunggah.');
      return;
    }

    setCompleting(true);
    try {
      const formData = new FormData();
      formData.append('judul', completeForm.judul.trim());
      formData.append('kutipan', completeForm.kutipan.trim());
      formData.append('kode_pesanan', completeTarget.kode_pesanan);
      formData.append('bidang', completeTarget.jenis_layanan);
      formData.append('foto', completeFoto);

      await api.post('/dokumentasi', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const response = await api.patch(
        `/pesanan/${encodeURIComponent(completeTarget.kode_pesanan)}`,
        { status: 'Selesai' },
      );
      setOrders((current) =>
        current.map((item) =>
          item.kode_pesanan === completeTarget.kode_pesanan ? response.data : item,
        ),
      );
      setNotice({
        type: 'ok',
        text:
          role === 'admin'
            ? 'Pesanan selesai & dokumentasi langsung tayang.'
            : 'Pesanan selesai & dokumentasi dikirim ke Admin untuk peninjauan.',
      });
      closeCompletion();
      await loadOrders({ silent: true });
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setCompleteError(getApiError(error, 'Pesanan gagal diselesaikan.'));
    } finally {
      setCompleting(false);
    }
  }

  const columns = useMemo(() => {
    const map = new Map();
    for (const column of COLUMNS) map.set(column.key, []);
    for (const order of visibleOrders) {
      const column = map.get(order.status) || map.get('Menunggu');
      column.push(order);
    }
    for (const column of map.values()) {
      column.sort((a, b) => String(a.kode_pesanan).localeCompare(String(b.kode_pesanan)));
    }
    return [...map.entries()];
  }, [visibleOrders]);

  const detailRincian = detailTarget ? parseDetailUkuran(detailTarget.detail_ukuran) : [];
  const detailDesign = detailTarget ? getAssetUrl(detailTarget.file_desain) : '';

  return (
    <div>
      <header className="mb-8">
        <p className="mb-1.5 text-sm leading-snug text-quiet">Papan Status</p>
        <h1 className="text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-tight tracking-tight">
          {title}
        </h1>
        <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-relaxed text-muted">
          Klik kartu untuk detail. Seret kartu ke kolom lain atau gunakan tombol aksi.
        </p>
      </header>

      <div className="mb-6 grid gap-3 md:grid-cols-[minmax(0,18rem)_minmax(0,12rem)_auto] md:items-end">
        <div>
          <Label htmlFor="board-search">Cari Pesanan</Label>
          <Input
            id="board-search"
            type="search"
            placeholder="Kode tiket atau nama customer"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="board-status-filter">Filter Status</Label>
          <Select
            id="board-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="Semua">Semua status</option>
            {COLUMNS.map((column) => (
              <option key={column.key} value={column.key}>
                {column.key}
              </option>
            ))}
          </Select>
        </div>

        {scope === 'all' ? (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter bidang layanan">
            {FIELD_FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                className={cn(
                  'inline-flex min-h-11 items-center rounded-xl border px-3 py-2 text-sm font-medium transition-[border-color,color,background-color,transform] active:scale-[0.97]',
                  fieldFilter === item.value
                    ? 'border-ink/40 bg-surface text-ink shadow-[inset_0_0_0_1px_rgba(127,127,127,0.18)]'
                    : 'border-hairline bg-transparent text-muted hover:border-ink/30 hover:text-ink',
                )}
                aria-pressed={fieldFilter === item.value}
                onClick={() => setFieldFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {loadError ? (
        <div className="mb-4 rounded-xl border border-red-500/40 bg-surface p-4 text-sm" role="alert">
          <p>{loadError}</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => loadOrders()}>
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
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((column) => (
            <div key={column.key} className="rounded-2xl border border-hairline bg-canvas p-3">
              <div className="flex min-h-10 items-center justify-between gap-2 border-b border-hairline pb-2">
                <p className="text-[0.9375rem] font-medium">{column.title}</p>
              </div>
              <div className="mt-3 grid gap-2">
                <div className="h-20 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-surface" />
                <div className="h-20 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-surface" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
          {columns.map(([status, columnOrders]) => (
            <section
              key={status}
              className={cn(
                'min-w-0 rounded-2xl border bg-canvas p-3',
                dragCol === status ? 'border-ink/45' : 'border-hairline',
              )}
              aria-label={`Kolom ${status}`}
              onDragOver={(event) => {
                event.preventDefault();
                if (dragCol !== status) setDragCol(status);
              }}
              onDragLeave={() => {
                if (dragCol === status) setDragCol('');
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragCol('');
                const kode = String(event.dataTransfer.getData('text/plain') || '');
                const target = ordersByCode.get(kode);
                if (!target) return;
                requestMove(target, status);
              }}
            >
              <header className="flex min-h-10 items-center justify-between gap-2 border-b border-hairline pb-2">
                <h2 className="text-[0.9375rem] font-medium">{status}</h2>
                <span className="font-mono text-xs tabular-nums text-muted">
                  {columnOrders.length}
                </span>
              </header>
              <div className="mt-3 grid max-h-[70vh] gap-2 overflow-y-auto pr-1 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-ink/25 [&::-webkit-scrollbar-track]:bg-transparent">
                {columnOrders.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-hairline px-3 py-5 text-center text-[0.8125rem] text-muted">
                    Tidak ada pesanan.
                  </div>
                ) : null}
                {columnOrders.map((order) => (
                  <BoardCard
                    key={order.kode_pesanan}
                    order={order}
                    busy={actionKey.startsWith(`${order.kode_pesanan}:`)}
                    showMoney={showMoney}
                    onOpen={setDetailTarget}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Dialog open={Boolean(detailTarget)} onOpenChange={(open) => (!open ? setDetailTarget(null) : null)}>
        <DialogContent className="w-[min(100%-2rem,38rem)]">
          {detailTarget ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-base tabular-nums">{detailTarget.kode_pesanan}</span>
                  <Badge variant="outline">{detailTarget.status}</Badge>
                </DialogTitle>
                <DialogDescription>
                  {detailTarget.nama_customer} · {detailTarget.jenis_layanan}
                </DialogDescription>
              </DialogHeader>

              <dl className="grid gap-0">
                <DetailRow label="Layanan">
                  {Array.isArray(detailTarget.daftar_layanan) && detailTarget.daftar_layanan.length > 1 ? (
                    <ul className="grid list-disc gap-0.5 pl-5">
                      {detailTarget.daftar_layanan.map((item, index) => (
                        <li key={`${item.id || 'jasa'}-${index}`}>{item.nama}</li>
                      ))}
                    </ul>
                  ) : (
                    detailTarget.nama_layanan
                  )}
                </DetailRow>
                {detailTarget.perangkat ? (
                  <DetailRow label="Perangkat">{detailTarget.perangkat}</DetailRow>
                ) : null}
                {detailTarget.bahan ? (
                  <DetailRow label="Bahan">{detailTarget.bahan}</DetailRow>
                ) : null}
                <DetailRow label="Jumlah">{detailTarget.jumlah} unit</DetailRow>
                {detailRincian.length > 0 ? (
                  <DetailRow label="Rincian Ukuran">
                    <span className="font-mono">
                      {detailRincian.map((item) => `${item.key} ${item.value}`).join(' · ')}
                    </span>
                  </DetailRow>
                ) : null}
                {rencanaLine(detailTarget) ? (
                  <DetailRow label="Rencana Kedatangan">{rencanaLine(detailTarget)}</DetailRow>
                ) : null}
                {detailTarget.catatan_waktu ? (
                  <DetailRow label="Catatan Waktu">{detailTarget.catatan_waktu}</DetailRow>
                ) : null}
                {detailTarget.jadwal_konfirmasi ? (
                  <DetailRow label="Jadwal Terkonfirmasi">
                    {detailTarget.jadwal_konfirmasi}
                  </DetailRow>
                ) : null}
                {detailTarget.catatan ? (
                  <DetailRow label="Catatan">{detailTarget.catatan}</DetailRow>
                ) : null}
                {detailTarget.alasan_ditolak ? (
                  <DetailRow label="Alasan Ditolak">{detailTarget.alasan_ditolak}</DetailRow>
                ) : null}
                {detailDesign ? (
                  <DetailRow label="File Desain">
                    <a
                      href={detailDesign}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline underline-offset-4"
                    >
                      Lihat / Unduh Desain
                    </a>
                  </DetailRow>
                ) : null}
                {showMoney && detailTarget.total_harga_rp !== undefined ? (
                  <DetailRow label="Total">
                    <span className="font-mono font-medium tabular-nums">
                      {formatRupiah(detailTarget.total_harga_rp)}
                    </span>
                  </DetailRow>
                ) : null}
              </dl>

              <DialogFooter>
                {detailTarget.status === 'Menunggu' ? (
                  <Button type="button" variant="outline" onClick={() => openConfirm(detailTarget)}>
                    Konfirmasi
                  </Button>
                ) : null}
                {detailTarget.status === 'Dikonfirmasi' ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openConfirm(detailTarget)}
                    >
                      Ubah Jadwal
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openCompletion(detailTarget)}
                    >
                      Selesai
                    </Button>
                  </>
                ) : null}
                {detailTarget.status !== 'Selesai' && detailTarget.status !== 'Ditolak' ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setDetailTarget(null);
                      setRejectTarget(detailTarget);
                      setRejectReason('');
                    }}
                  >
                    Tolak
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    const target = detailTarget;
                    setDetailTarget(null);
                    moveOrder(target, nextStatus(target.status));
                  }}
                >
                  <ArrowLeftRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  Pindah
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(confirmTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmTarget(null);
            setConfirmForm('');
            setConfirmError('');
          }
        }}
      >
        <DialogContent>
          <form onSubmit={submitConfirm} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Konfirmasi Pesanan {confirmTarget?.kode_pesanan}</DialogTitle>
              <DialogDescription>
                Isi jam pasti kedatangan atau arahan loket. Pelanggan melihatnya di tiket sebagai
                Jadwal Terkonfirmasi.
              </DialogDescription>
            </DialogHeader>

            {confirmTarget ? (
              <div className="rounded-xl border border-hairline bg-canvas p-3 text-sm leading-relaxed">
                <p className="font-medium">{confirmTarget.nama_customer}</p>
                <p className="mt-0.5 text-muted">
                  {confirmTarget.jenis_layanan} · {confirmTarget.nama_layanan}
                </p>
                {rencanaLine(confirmTarget) ? (
                  <p className="mt-1 text-muted">Rencana: {rencanaLine(confirmTarget)}</p>
                ) : null}
              </div>
            ) : null}

            <div>
              <Label htmlFor="jadwal-konfirmasi">Jam Pasti Kedatangan / Arahan Loket</Label>
              <Textarea
                id="jadwal-konfirmasi"
                rows={3}
                maxLength={200}
                placeholder="Contoh: Datang pukul 10.00 WITA, ambil nomor antrean di loket Servis."
                value={confirmForm}
                onChange={(event) => {
                  setConfirmForm(event.target.value);
                  if (confirmError) setConfirmError('');
                }}
              />
            </div>

            {confirmError ? (
              <p className="text-sm font-medium text-red-500" role="alert">
                {confirmError}
              </p>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setConfirmTarget(null);
                  setConfirmForm('');
                  setConfirmError('');
                }}
                disabled={confirming}
              >
                Batal
              </Button>
              <Button type="submit" variant="specular" disabled={confirming}>
                {confirming ? 'Menyimpan...' : 'Simpan Konfirmasi'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectReason('');
          }
        }}
      >
        <DialogContent>
          <form onSubmit={submitReject} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Tolak Pesanan {rejectTarget?.kode_pesanan}</DialogTitle>
              <DialogDescription>
                Pesanan ditolak dan pelanggan melihat alasan pada tiket.
              </DialogDescription>
            </DialogHeader>

            <div>
              <Label htmlFor="alasan-ditolak">Alasan Penolakan (opsional)</Label>
              <Textarea
                id="alasan-ditolak"
                rows={3}
                maxLength={500}
                placeholder="Contoh: Sparepart sedang kosong atau desain tidak terbaca."
                value={rejectReason}
                onChange={(event) => setRejectReason(event.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason('');
                }}
              >
                Batal
              </Button>
              <Button type="submit" variant="destructive">
                Tolak Pesanan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(completeTarget)}
        onOpenChange={(open) => {
          if (!open) closeCompletion();
        }}
      >
        <DialogContent>
          <form onSubmit={submitCompletion} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Penyelesaian &amp; Dokumentasi</DialogTitle>
              <DialogDescription>
                Pesanan {completeTarget?.kode_pesanan} baru berubah menjadi Selesai setelah form ini
                dikirim.
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-xl border border-hairline bg-canvas p-3">
              <p className="text-xs font-medium leading-snug text-quiet">
                {completeTarget?.kode_pesanan}
              </p>
              <p className="mt-1 text-[0.9375rem] font-medium leading-snug break-words">
                {completeTarget?.nama_layanan}
              </p>
            </div>

            <div>
              <Label htmlFor="complete-judul">Judul Pengerjaan</Label>
              <Input
                id="complete-judul"
                type="text"
                maxLength={120}
                placeholder="Contoh: Ganti SSD & Install Ulang Laptop"
                value={completeForm.judul}
                onChange={(event) =>
                  setCompleteForm((current) => ({ ...current, judul: event.target.value }))
                }
              />
            </div>

            <div>
              <Label htmlFor="complete-kutipan">Keterangan Singkat</Label>
              <Textarea
                id="complete-kutipan"
                rows={3}
                maxLength={1000}
                placeholder="Contoh: Upgrade SSD 512GB, instalasi sistem bersih, dan pengujian suhu normal."
                value={completeForm.kutipan}
                onChange={(event) =>
                  setCompleteForm((current) => ({ ...current, kutipan: event.target.value }))
                }
              />
            </div>

            <div>
              <Label htmlFor="complete-foto">Foto Dokumentasi Hasil Pengerjaan</Label>
              <label
                className="flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-hairline bg-canvas p-4 text-center text-muted transition-colors hover:border-ink/35 hover:text-ink"
                htmlFor="complete-foto"
              >
                <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-sm font-medium">
                  {completeFoto ? completeFoto.name : 'Pilih foto dokumentasi'}
                </span>
                <span className="text-[0.8125rem] leading-relaxed">
                  JPG, JPEG, PNG, WEBP · maks 5 MB
                </span>
                <input
                  id="complete-foto"
                  className="sr-only"
                  type="file"
                  accept={FOTO_ACCEPT.join(',')}
                  onChange={handleCompleteFoto}
                />
              </label>
              {completePreview ? (
                <div className="mt-2 aspect-video overflow-hidden rounded-xl border border-hairline bg-canvas">
                  <img
                    className="h-full w-full object-cover"
                    src={completePreview}
                    alt="Pratinjau foto dokumentasi"
                  />
                </div>
              ) : null}
              {completeFotoError ? (
                <p className="mt-1.5 text-sm font-medium text-red-500" role="alert">
                  {completeFotoError}
                </p>
              ) : null}
            </div>

            {completeError ? (
              <p className="text-sm font-medium text-red-500" role="alert">
                {completeError}
              </p>
            ) : null}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeCompletion} disabled={completing}>
                Batal
              </Button>
              <Button type="submit" variant="specular" disabled={completing}>
                {completing ? 'Menyimpan...' : 'Simpan & Tandai Selesai'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
