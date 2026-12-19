import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  Upload,
} from 'lucide-react';
import api, { clearAdminSession, getApiError, getAssetUrl } from '../../api';
import {
  formatBulanPanjang,
  formatJam,
  formatRupiah,
  formatTanggalPendek,
  parseDetailUkuran,
} from '../../format';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select } from '../../components/ui/select';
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

const COLUMNS_SERVIS = [
  { key: 'Menunggu Konfirmasi', title: 'Menunggu Konfirmasi' },
  { key: 'Diproses', title: 'Diproses' },
  { key: 'Selesai', title: 'Selesai' },
  { key: 'Ditolak', title: 'Ditolak' },
];

const COLUMNS_KONVEKSI = [
  { key: 'Menunggu Konfirmasi', title: 'Menunggu Konfirmasi' },
  { key: 'Menunggu Pembayaran DP', title: 'Menunggu Pembayaran DP' },
  { key: 'Diproses', title: 'Diproses' },
  { key: 'Selesai', title: 'Selesai' },
  { key: 'Ditolak', title: 'Ditolak' },
];

function getOrderYearMonth(order) {
  const raw =
    order?.created_at || order?.tanggal_pesanan || order?.tanggal || order?.updated_at;
  if (!raw) return '';
  const str = String(raw);
  if (/^\d{4}-\d{2}/.test(str)) return str.slice(0, 7);
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(value) {
  return formatBulanPanjang(value);
}

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agt',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function toYearMonth(year, month) {
  return `${year}-${String(month).padStart(2, '0')}`;
}

function parseYearMonth(value) {
  const match = String(value ?? '').match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

function currentYearMonth() {
  const now = new Date();
  return toYearMonth(now.getFullYear(), now.getMonth() + 1);
}

const FIELD_FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'servis', label: 'Servis' },
  { value: 'konveksi', label: 'Konveksi' },
];

const FOTO_ACCEPT = ['.jpg', '.jpeg', '.png', '.webp'];
const FOTO_MAX_BYTES = 5 * 1024 * 1024;

const REJECT_OPTIONS = [
  {
    value: 'desain',
    label: 'Desain Ditolak (Minta Kirim Desain Baru)',
  },
  {
    value: 'qris',
    label: 'Pembayaran QRIS Tidak Valid (Minta Bukti Pembayaran Valid)',
  },
  { value: 'lainnya', label: 'Lainnya' },
];

const REJECT_TEMPLATES = {
  desain: 'Desain yang dikirim belum dapat diproses. Silakan kirim file desain baru.',
  qris: 'Bukti pembayaran QRIS tidak valid. Silakan unggah bukti pembayaran QRIS baru.',
  lainnya: 'Pesanan memerlukan revisi. Silakan kirim file revisi sesuai instruksi.',
};

const SESI_LABEL = {
  Pagi: 'Pagi · 09.00–12.00 WITA',
  Siang: 'Siang · 13.00–15.30 WITA',
  Sore: 'Sore · 15.30–17.30 WITA',
};

function nextStatus(order) {
  const status = order?.status;
  if (status === 'Menunggu Konfirmasi') {
    return order?.jenis_layanan === 'Konveksi' ? 'Menunggu Pembayaran DP' : 'Diproses';
  }
  if (status === 'Menunggu Pembayaran DP') return 'Diproses';
  if (status === 'Diproses') return 'Selesai';
  if (status === 'Selesai') return 'Diproses';
  if (status === 'Ditolak') return 'Menunggu Konfirmasi';
  return status;
}

function needsDpCheck(order) {
  return Boolean(
    order &&
      order.status === 'Menunggu Pembayaran DP' &&
      order.bukti_dp_url &&
      !order.dp_terverifikasi,
  );
}

function dpBadge(order) {
  if (!order || order.status !== 'Menunggu Pembayaran DP') return null;
  if (order.bukti_dp_url && !order.dp_terverifikasi) {
    return { label: 'Bukti DP Masuk (Perlu Cek)', variant: 'outline' };
  }
  if (!order.dp_terverifikasi) return { label: 'Belum Bayar DP', variant: 'neutral' };
  return null;
}

function rencanaLine(order) {
  if (!order || order.jenis_layanan !== 'Servis') return null;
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

function BoardCard({ order, busy, showMoney, onOpen, canDrag = true }) {
  const badge = dpBadge(order);
  const total = order?.harga_final_rp ?? order?.total_harga_rp;

  return (
    <article
      className="cursor-pointer rounded-xl border border-hairline bg-surface p-3 transition-colors hover:border-ink/30"
      draggable={canDrag}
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
        if (!canDrag) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.setData('text/plain', order?.kode_pesanan || '');
        event.dataTransfer.effectAllowed = 'move';
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <p className="whitespace-nowrap font-mono text-xs font-medium tabular-nums">
          {order?.kode_pesanan}
        </p>
        <Badge variant="outline" className="shrink-0">
          {order?.status}
        </Badge>
      </div>
      <p className="mt-1.5 line-clamp-1 text-[0.9375rem] font-medium leading-snug">
        {order?.nama_customer}
      </p>
      <p className="mt-0.5 line-clamp-1 text-xs leading-snug text-muted">
        {order?.jenis_layanan} · {order?.jumlah}{' '}
        {order?.jenis_layanan === 'Konveksi' ? 'pcs' : 'unit'}
        {showMoney && total !== undefined && total !== null ? ` · ${formatRupiah(total)}` : ''}
        {busy ? ' · menyimpan…' : ''}
      </p>
      {badge ? (
        <Badge variant={badge.variant} className="mt-2" dot>
          {badge.label}
        </Badge>
      ) : null}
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
  const [dpOnly, setDpOnly] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [isMonthOpen, setIsMonthOpen] = useState(false);
  const [calendarYear, setCalendarYear] = useState(() => new Date().getFullYear());
  const monthDropdownRef = useRef(null);
  const [statusOpen, setStatusOpen] = useState(false);
  const statusDropdownRef = useRef(null);
  const [actionKey, setActionKey] = useState('');
  const [notice, setNotice] = useState(null);
  const [dragCol, setDragCol] = useState('');
  const [detailTarget, setDetailTarget] = useState(null);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectJenis, setRejectJenis] = useState('');

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmForm, setConfirmForm] = useState('');
  const [confirmEstimasi, setConfirmEstimasi] = useState('');
  const [confirmHarga, setConfirmHarga] = useState('');
  const [confirmCatatan, setConfirmCatatan] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [confirming, setConfirming] = useState(false);

  const [dpRejectTarget, setDpRejectTarget] = useState(null);
  const [dpRejectReason, setDpRejectReason] = useState('');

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

  const activeColumns = useMemo(() => {
    const servisOnly = scope === 'servis' || role === 'teknisi' || fieldFilter === 'servis';
    return servisOnly ? COLUMNS_SERVIS : COLUMNS_KONVEKSI;
  }, [scope, role, fieldFilter]);

  const boardGridClass =
    activeColumns.length >= 5
      ? 'md:grid-cols-2 xl:grid-cols-5'
      : activeColumns.length === 4
        ? 'md:grid-cols-2 xl:grid-cols-4'
        : 'md:grid-cols-2 xl:grid-cols-3';

  const monthsWithData = useMemo(() => {
    const set = new Set();
    for (const order of orders) {
      const key = getOrderYearMonth(order);
      if (key) set.add(key);
    }
    return set;
  }, [orders]);

  const nowYearMonth = currentYearMonth();
  const monthTriggerLabel =
    selectedMonth === 'all' ? 'Semua Bulan' : formatMonthLabel(selectedMonth);
  const statusTriggerLabel = statusFilter === 'Semua' ? 'Semua Status' : statusFilter;

  useEffect(() => {
    if (!isMonthOpen && !statusOpen) return undefined;
    const handleMouseDown = (event) => {
      if (isMonthOpen && !monthDropdownRef.current?.contains(event.target)) {
        setIsMonthOpen(false);
      }
      if (statusOpen && !statusDropdownRef.current?.contains(event.target)) {
        setStatusOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [isMonthOpen, statusOpen]);

  function shiftMonth(delta) {
    const base = selectedMonth === 'all' ? nowYearMonth : selectedMonth;
    const parsed = parseYearMonth(base);
    if (!parsed) return;
    const step = selectedMonth === 'all' && delta < 0 ? 0 : delta;
    const next = new Date(parsed.year, parsed.month - 1 + step, 1);
    setSelectedMonth(toYearMonth(next.getFullYear(), next.getMonth() + 1));
    setCalendarYear(next.getFullYear());
  }

  function toggleMonthPopover() {
    const next = !isMonthOpen;
    setIsMonthOpen(next);
    if (next) {
      const parsed = parseYearMonth(selectedMonth);
      setCalendarYear(parsed ? parsed.year : new Date().getFullYear());
    }
  }

  const visibleOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (!order) return false;
      if (statusFilter !== 'Semua' && order.status !== statusFilter) return false;
      if (fieldFilter !== 'all') {
        const laneKey = order.jenis_layanan === 'Servis' ? 'servis' : 'konveksi';
        if (laneKey !== fieldFilter) return false;
      }
      if (dpOnly && !needsDpCheck(order)) return false;
      if (selectedMonth !== 'all') {
        if (getOrderYearMonth(order) !== selectedMonth) return false;
      }
      if (query) {
        const daftarLayanan = Array.isArray(order.daftar_layanan) ? order.daftar_layanan : [];
        const matches =
          String(order.kode_pesanan || '').toLowerCase().includes(query) ||
          String(order.nama_customer || '').toLowerCase().includes(query) ||
          String(order.nama_layanan || '').toLowerCase().includes(query) ||
          daftarLayanan.some((item) =>
            String(item?.nama || '').toLowerCase().includes(query),
          );
        if (!matches) return false;
      }
      return true;
    });
  }, [orders, statusFilter, fieldFilter, selectedMonth, searchQuery, dpOnly]);

  const filterMode = statusFilter !== 'Semua';
  const canCheckDp = scope !== 'servis' && role !== 'teknisi';
  const dpCheckCount = useMemo(() => orders.filter(needsDpCheck).length, [orders]);
  const statusOrders = useMemo(
    () =>
      filterMode
        ? visibleOrders
            .filter((order) => order.status === statusFilter)
            .sort((a, b) =>
              String(a?.kode_pesanan || '').localeCompare(String(b?.kode_pesanan || '')),
            )
        : [],
    [filterMode, visibleOrders, statusFilter],
  );

  function resetFilters() {
    setStatusFilter('Semua');
    setDpOnly(false);
  }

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
    if (!reason || !rejectJenis) return;

    setRejectTarget(null);
    setRejectReason('');
    setRejectJenis('');
    moveOrder(target, 'Ditolak', {
      jenis_penolakan: rejectJenis,
      catatan_penolakan: reason,
    });
  }

  function openConfirm(order) {
    setDetailTarget(null);
    setConfirmTarget(order);
    setConfirmForm(order.jadwal_konfirmasi || '');
    setConfirmEstimasi(order.estimasi_hari ? String(order.estimasi_hari) : '');
    setConfirmHarga(
      String(order.harga_final_rp ?? order.total_harga_rp ?? '').replace(/[^\d]/g, ''),
    );
    setConfirmCatatan(order.catatan_konfirmasi || '');
    setConfirmError('');
  }

  async function submitConfirm(event) {
    event.preventDefault();
    if (!confirmTarget || confirming) return;
    const isServis = confirmTarget.jenis_layanan === 'Servis';
    const jadwal = confirmForm.trim();
    const estimasi = confirmEstimasi.trim();
    const harga = confirmHarga.trim();

    if (isServis && !jadwal) {
      setConfirmError('Isi jam pasti kedatangan atau arahan loket.');
      return;
    }
    if (!estimasi || !Number.isInteger(Number(estimasi)) || Number(estimasi) < 1) {
      setConfirmError('Isi estimasi lama pengerjaan minimal 1 hari.');
      return;
    }
    if (!isServis && role === 'admin') {
      const hargaValue = Number(harga);
      if (!harga || !Number.isFinite(hargaValue) || hargaValue < 0) {
        setConfirmError('Isi harga final 0 atau lebih.');
        return;
      }
    }

    setConfirming(true);
    setConfirmError('');
    try {
      const payload = {
        status:
          confirmTarget.status === 'Menunggu Konfirmasi' ? 'Dikonfirmasi' : confirmTarget.status,
        estimasi_hari: Number(estimasi),
        catatan_konfirmasi: confirmCatatan.trim() || undefined,
      };
      if (isServis) payload.jadwal_konfirmasi = jadwal;
      else if (role === 'admin') payload.harga_final_rp = Number(harga);

      const response = await api.patch(
        `/pesanan/${encodeURIComponent(confirmTarget.kode_pesanan)}`,
        payload,
      );
      setOrders((current) =>
        current.map((item) =>
          item.kode_pesanan === confirmTarget.kode_pesanan ? response.data : item,
        ),
      );
      setNotice({
        type: 'ok',
        text: isServis
          ? `${confirmTarget.kode_pesanan} dikonfirmasi. Estimasi & jadwal terkirim ke tiket pelanggan.`
          : `${confirmTarget.kode_pesanan} dikonfirmasi. Pelanggan diarahkan membayar DP 50%.`,
      });
      setConfirmTarget(null);
      setConfirmForm('');
      setConfirmEstimasi('');
      setConfirmHarga('');
      setConfirmCatatan('');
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
      if (order.status !== 'Diproses') {
        setNotice({
          type: 'error',
          text: 'Pesanan harus berstatus Diproses sebelum ditandai Selesai.',
        });
        return;
      }
      openCompletion(order);
      return;
    }
    if (status === 'Ditolak') {
      setDetailTarget(null);
      setRejectTarget(order);
      setRejectReason('');
      setRejectJenis('');
      return;
    }
    if (
      status === 'Diproses' &&
      order.jenis_layanan === 'Konveksi' &&
      order.status === 'Menunggu Pembayaran DP' &&
      !order.dp_terverifikasi
    ) {
      setNotice({
        type: 'error',
        text: 'Verifikasi bukti pembayaran DP terlebih dahulu sebelum memulai proses.',
      });
      return;
    }
    if (status === 'Diproses' || status === 'Menunggu Pembayaran DP') {
      openConfirm(order);
      return;
    }
    moveOrder(order, status);
  }

  async function verifyDp(order) {
    if (!order || actionKey) return;
    setActionKey(`${order.kode_pesanan}:dp`);
    setNotice(null);
    try {
      const response = await api.patch(
        `/pesanan/${encodeURIComponent(order.kode_pesanan)}/pembayaran`,
        { aksi: 'verifikasi' },
      );
      setOrders((current) =>
        current.map((item) => (item.kode_pesanan === order.kode_pesanan ? response.data : item)),
      );
      setDetailTarget(response.data);
      setNotice({
        type: 'ok',
        text: `DP ${order.kode_pesanan} terverifikasi. Pesanan masuk kolom Diproses.`,
      });
      await loadOrders({ silent: true });
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setNotice({ type: 'error', text: getApiError(error, 'Verifikasi DP gagal.') });
    } finally {
      setActionKey('');
    }
  }

  async function submitDpReject(event) {
    event.preventDefault();
    if (!dpRejectTarget) return;
    const reason = dpRejectReason.trim();
    if (!reason) return;

    const target = dpRejectTarget;
    setActionKey(`${target.kode_pesanan}:dp`);
    setNotice(null);
    try {
      const response = await api.patch(
        `/pesanan/${encodeURIComponent(target.kode_pesanan)}/pembayaran`,
        { aksi: 'tolak', alasan: reason },
      );
      setOrders((current) =>
        current.map((item) => (item.kode_pesanan === target.kode_pesanan ? response.data : item)),
      );
      setDpRejectTarget(null);
      setDpRejectReason('');
      setDetailTarget(null);
      setNotice({
        type: 'ok',
        text: `Bukti DP ${target.kode_pesanan} ditolak. Pelanggan dapat mengunggah ulang.`,
      });
      await loadOrders({ silent: true });
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setNotice({ type: 'error', text: getApiError(error, 'Penolakan bukti DP gagal.') });
    } finally {
      setActionKey('');
    }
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
    for (const column of activeColumns) map.set(column.key, []);
    for (const order of visibleOrders) {
      if (!order) continue;
      const column = map.get(order.status);
      if (!column) continue;
      column.push(order);
    }
    for (const column of map.values()) {
      column.sort((a, b) => String(a?.kode_pesanan || '').localeCompare(String(b?.kode_pesanan || '')));
    }
    return [...map.entries()];
  }, [visibleOrders, activeColumns]);

  const detailRincian = detailTarget ? parseDetailUkuran(detailTarget.detail_ukuran) : [];
  const detailDesignPath = detailTarget?.file_desain || '';
  const detailProofPath = detailTarget?.bukti_dp_url || '';
  const detailAssetKey = `${detailDesignPath}|${detailProofPath}`;
  const [detailAssets, setDetailAssets] = useState({ key: '', designUrl: '', proofUrl: '' });
  const activeDetailAssets =
    detailAssets.key === detailAssetKey ? detailAssets : { designUrl: '', proofUrl: '' };

  useEffect(() => {
    let alive = true;
    const createdUrls = [];

    async function fetchProtectedBlob(assetPath) {
      if (!assetPath) return '';
      try {
        const res = await api.get(getAssetUrl(assetPath), { responseType: 'blob' });
        const objectUrl = URL.createObjectURL(res.data);
        createdUrls.push(objectUrl);
        return objectUrl;
      } catch {
        return '';
      }
    }

    if (!detailDesignPath && !detailProofPath) {
      return undefined;
    }

    Promise.all([
      fetchProtectedBlob(detailDesignPath),
      fetchProtectedBlob(detailProofPath),
    ]).then(([designUrl, proofUrl]) => {
      if (!alive) {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
        return;
      }
      setDetailAssets({ key: detailAssetKey, designUrl, proofUrl });
    });

    return () => {
      alive = false;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [detailAssetKey, detailDesignPath, detailProofPath]);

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

      <div className="mb-6 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            id="board-search"
            type="search"
            placeholder="Cari kode tiket atau nama pelanggan..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Cari kode tiket atau nama pelanggan"
            className="h-10 w-full rounded-xl border border-[var(--hairline)] bg-[var(--backing)] pl-9 pr-3 text-sm text-[var(--ink)] transition-colors placeholder:text-[var(--text-muted)] hover:border-[var(--ink)]/30 focus:border-[var(--ink)]/40 focus:outline-none"
          />
        </div>

        {scope === 'all' ? (
          <div
            className="flex h-10 items-center gap-1 rounded-xl border border-[var(--hairline)] bg-[var(--backing)] p-1"
            role="group"
            aria-label="Filter bidang layanan"
          >
            {FIELD_FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                className={cn(
                  'h-8 rounded-lg px-3 text-sm font-medium transition-colors',
                  fieldFilter === item.value
                    ? 'bg-[var(--surface)] font-semibold text-[var(--ink)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--ink)]',
                )}
                aria-pressed={fieldFilter === item.value}
                onClick={() => setFieldFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="relative" ref={monthDropdownRef}>
          <div className="flex h-10 items-center rounded-xl border border-[var(--hairline)] bg-[var(--backing)]">
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              onClick={() => shiftMonth(-1)}
              className="grid h-10 w-8 place-items-center rounded-l-xl text-[var(--text-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              id="board-month-filter"
              aria-haspopup="dialog"
              aria-expanded={isMonthOpen}
              onClick={toggleMonthPopover}
              className={cn(
                'flex h-10 items-center gap-2 border-x border-[var(--hairline)] px-3 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface)]',
                isMonthOpen && 'bg-[var(--surface)]',
              )}
            >
              <Calendar className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
              <span className="whitespace-nowrap">{monthTriggerLabel}</span>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 text-[var(--text-muted)] transition-transform',
                  isMonthOpen && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              aria-label="Bulan berikutnya"
              onClick={() => shiftMonth(1)}
              className="grid h-10 w-8 place-items-center rounded-r-xl text-[var(--text-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {isMonthOpen ? (
            <div
              role="dialog"
              aria-label="Pilih bulan"
              className="absolute right-0 top-full z-50 mt-2 w-[272px] rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-3 shadow-xl"
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Tahun sebelumnya"
                  onClick={() => setCalendarYear((year) => year - 1)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--backing)] hover:text-[var(--ink)]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--ink)]">
                  {calendarYear}
                </span>
                <button
                  type="button"
                  aria-label="Tahun berikutnya"
                  onClick={() => setCalendarYear((year) => year + 1)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--backing)] hover:text-[var(--ink)]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="my-2.5 grid grid-cols-3 gap-1.5">
                {MONTH_SHORT.map((label, index) => {
                  const value = toYearMonth(calendarYear, index + 1);
                  const active = selectedMonth === value;
                  const hasData = monthsWithData.has(value);
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedMonth(value);
                        setIsMonthOpen(false);
                      }}
                      className={cn(
                        'relative flex h-9 items-center justify-center rounded-lg text-sm transition-colors',
                        active
                          ? 'bg-[var(--ink)] font-semibold text-[var(--canvas)]'
                          : 'bg-[var(--backing)]/60 text-[var(--ink)] hover:bg-[var(--backing)]',
                      )}
                    >
                      {label}
                      {hasData ? (
                        <span
                          className="absolute bottom-1 h-1 w-1 rounded-full bg-[#F97316]"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedMonth('all');
                  setIsMonthOpen(false);
                }}
                className={cn(
                  'w-full rounded-xl border border-[var(--hairline)] py-2 text-xs font-medium transition-colors',
                  selectedMonth === 'all'
                    ? 'bg-[var(--backing)] text-[var(--ink)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--backing)] hover:text-[var(--ink)]',
                )}
              >
                Tampilkan Semua Bulan
              </button>
            </div>
          ) : null}
        </div>

        <div className="relative" ref={statusDropdownRef}>
          <button
            type="button"
            id="board-status-filter"
            aria-haspopup="listbox"
            aria-expanded={statusOpen}
            onClick={() => setStatusOpen((open) => !open)}
            className="flex h-10 w-[185px] items-center justify-between gap-2 rounded-xl border border-[var(--hairline)] bg-[var(--backing)] px-3 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]/30"
          >
            <span className="truncate">{statusTriggerLabel}</span>
            <ChevronDown
              className={cn(
                'h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform',
                statusOpen && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>

          {statusOpen ? (
            <div
              role="listbox"
              className="absolute right-0 top-full z-50 mt-2 min-w-[235px] rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-1.5 shadow-xl"
            >
              {[{ key: 'Semua', label: 'Semua Status' }, ...activeColumns.map((column) => ({
                key: column.key,
                label: column.title,
              }))].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  role="option"
                  aria-selected={statusFilter === option.key}
                  onClick={() => {
                    setStatusFilter(option.key);
                    setStatusOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm transition-colors',
                    statusFilter === option.key
                      ? 'bg-[var(--backing)] font-semibold text-[var(--ink)]'
                      : 'text-[var(--ink)] hover:bg-[var(--backing)]/70',
                  )}
                >
                  <span>{option.label}</span>
                  {statusFilter === option.key ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {canCheckDp ? (
          <button
            type="button"
            aria-pressed={dpOnly}
            onClick={() => setDpOnly((active) => !active)}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors',
              dpOnly
                ? 'border-[var(--ink)]/40 bg-[var(--ink)]/[0.06] text-[var(--ink)]'
                : 'border-[var(--hairline)] bg-[var(--backing)] text-[var(--text-muted)] hover:text-[var(--ink)]',
            )}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Perlu Cek DP</span>
            <span className="font-mono text-xs tabular-nums">{dpCheckCount}</span>
          </button>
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
        <div className={cn('grid items-start gap-4', boardGridClass)}>
          {activeColumns.map((column) => (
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
      ) : filterMode ? (
        <section aria-label={`Pesanan dengan status ${statusFilter}`}>
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold tracking-tight">{statusFilter}</h2>
              <p className="mt-0.5 text-sm text-muted">
                {statusOrders.length} pesanan
                {dpOnly ? ' · bukti DP perlu dicek' : ' · filter status aktif'}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
              <RotateCw size={15} strokeWidth={1.75} aria-hidden="true" />
              Kembali ke Semua Status
            </Button>
          </header>

          {statusOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-hairline bg-canvas px-4 py-10 text-center text-sm text-muted">
              Tidak ada pesanan untuk filter ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {statusOrders.map((order) => (
                <BoardCard
                  key={order?.kode_pesanan}
                  order={order}
                  busy={actionKey.startsWith(`${order?.kode_pesanan || ''}:`)}
                  showMoney={showMoney}
                  onOpen={setDetailTarget}
                  canDrag={false}
                />
              ))}
            </div>
          )}

          <p className="mt-3 text-xs leading-relaxed text-muted">
            Seret-lepas kartu dinonaktifkan saat filter status aktif. Klik kartu untuk detail atau
            pilih “Kembali ke Semua Status” untuk kembali ke papan Kanban.
          </p>
        </section>
      ) : (
        <div className={cn('grid items-start gap-4', boardGridClass)}>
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
                    key={order?.kode_pesanan}
                    order={order}
                    busy={actionKey.startsWith(`${order?.kode_pesanan || ''}:`)}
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
                <DetailRow label="Jumlah">
                  {detailTarget.jumlah} {detailTarget.jenis_layanan === 'Konveksi' ? 'pcs' : 'unit'}
                </DetailRow>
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
                {detailTarget.estimasi_hari ? (
                  <DetailRow label="Estimasi Pengerjaan">
                    ± {detailTarget.estimasi_hari} hari kerja
                  </DetailRow>
                ) : null}
                {detailTarget.catatan_konfirmasi ? (
                  <DetailRow label="Catatan Konfirmasi">
                    {detailTarget.catatan_konfirmasi}
                  </DetailRow>
                ) : null}
                {detailTarget.catatan ? (
                  <DetailRow label="Catatan">{detailTarget.catatan}</DetailRow>
                ) : null}
                {detailTarget.jenis_penolakan || detailTarget.alasan_ditolak ? (
                  <>
                    {detailTarget.jenis_penolakan ? (
                      <DetailRow label="Jenis Penolakan">{detailTarget.jenis_penolakan}</DetailRow>
                    ) : null}
                    {(detailTarget.catatan_penolakan || detailTarget.alasan_ditolak) ? (
                      <DetailRow label="Catatan Penolakan">
                        {detailTarget.catatan_penolakan || detailTarget.alasan_ditolak}
                      </DetailRow>
                    ) : null}
                  </>
                ) : null}
                {detailDesignPath ? (
                  <DetailRow label="File Desain">
                    {activeDetailAssets.designUrl ? (
                      <a
                        href={activeDetailAssets.designUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline underline-offset-4"
                      >
                        Lihat / Unduh Desain
                      </a>
                    ) : (
                      <span className="text-muted">Memuat file desain...</span>
                    )}
                  </DetailRow>
                ) : null}
                {showMoney &&
                (detailTarget.harga_final_rp ?? detailTarget.total_harga_rp) !== undefined ? (
                  <DetailRow label={detailTarget.harga_final_rp ? 'Harga Final' : 'Total'}>
                    <span className="font-mono font-medium tabular-nums">
                      {formatRupiah(detailTarget.harga_final_rp ?? detailTarget.total_harga_rp)}
                    </span>
                  </DetailRow>
                ) : null}
                {showMoney && Number(detailTarget.nominal_dp) > 0 ? (
                  <DetailRow label="DP Minimal 50%">
                    <span className="font-mono font-medium tabular-nums">
                      {formatRupiah(detailTarget.nominal_dp)}
                    </span>
                  </DetailRow>
                ) : null}
                {detailTarget.jenis_layanan === 'Konveksi' &&
                detailTarget.status === 'Menunggu Pembayaran DP' ? (
                  <DetailRow label="Pembayaran DP">
                    {detailTarget.bukti_dp_url ? (
                      <div className="grid gap-2">
                        <p className="text-[0.9375rem] leading-relaxed">
                          Ditransfer {formatRupiah(detailTarget.jumlah_dibayar)} · menunggu
                          verifikasi Admin.
                        </p>
                        {activeDetailAssets.proofUrl ? (
                          <a
                            href={activeDetailAssets.proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block overflow-hidden rounded-xl border border-hairline bg-canvas"
                          >
                            <img
                              className="h-auto w-full object-contain"
                              src={activeDetailAssets.proofUrl}
                              alt={`Bukti pembayaran DP ${detailTarget.kode_pesanan}`}
                              width={960}
                              height={720}
                              loading="lazy"
                            />
                          </a>
                        ) : (
                          <p className="text-xs text-muted">Memuat bukti pembayaran...</p>
                        )}
                        {detailTarget.catatan_pembayaran ? (
                          <p className="text-[0.8125rem] leading-relaxed text-quiet">
                            Catatan pelanggan: {detailTarget.catatan_pembayaran}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      'Pelanggan belum mengunggah bukti pembayaran DP.'
                    )}
                  </DetailRow>
                ) : null}
                {detailTarget.alasan_tolak_dp ? (
                  <DetailRow label="Alasan Tolak Bukti DP">
                    {detailTarget.alasan_tolak_dp}
                  </DetailRow>
                ) : null}
              </dl>

              <DialogFooter>
                {detailTarget.status === 'Menunggu Konfirmasi' ? (
                  <Button type="button" variant="outline" onClick={() => openConfirm(detailTarget)}>
                    Konfirmasi
                  </Button>
                ) : null}
                {detailTarget.status === 'Menunggu Pembayaran DP' && detailTarget.bukti_dp_url ? (
                  <>
                    <Button
                      type="button"
                      variant="specular"
                      disabled={Boolean(actionKey)}
                      onClick={() => verifyDp(detailTarget)}
                    >
                      Verifikasi DP &amp; Mulai Proses
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setDpRejectTarget(detailTarget);
                        setDpRejectReason('');
                      }}
                    >
                      Tolak Bukti DP
                    </Button>
                  </>
                ) : null}
                {detailTarget.status === 'Diproses' ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openConfirm(detailTarget)}
                    >
                      Ubah Jadwal &amp; Estimasi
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
                    const next = nextStatus(target);
                    if (next === 'Diproses' && target.jenis_layanan === 'Konveksi' &&
                        target.status === 'Menunggu Pembayaran DP' && !target.dp_terverifikasi) {
                      setNotice({
                        type: 'error',
                        text: 'Verifikasi bukti pembayaran DP terlebih dahulu sebelum memulai proses.',
                      });
                      return;
                    }
                    if (next === 'Diproses' || next === 'Menunggu Pembayaran DP') {
                      openConfirm(target);
                      return;
                    }
                    moveOrder(target, next);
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
            setConfirmEstimasi('');
            setConfirmHarga('');
            setConfirmCatatan('');
            setConfirmError('');
          }
        }}
      >
        <DialogContent>
          <form onSubmit={submitConfirm} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Konfirmasi Pesanan {confirmTarget?.kode_pesanan}</DialogTitle>
              <DialogDescription>
                {confirmTarget?.jenis_layanan === 'Servis'
                  ? 'Isi jam pasti kedatangan dan estimasi lama pengerjaan. Pelanggan melihat keduanya di tiket.'
                  : 'Isi estimasi pengerjaan dan harga final. Pelanggan lalu diarahkan membayar DP minimal 50% via QRIS.'}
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

            {confirmTarget?.jenis_layanan === 'Servis' ? (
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
            ) : null}

            <div>
              <Label htmlFor="estimasi-hari">Estimasi Lama Pengerjaan (hari kerja)</Label>
              <Input
                id="estimasi-hari"
                type="number"
                min={1}
                max={365}
                step={1}
                inputMode="numeric"
                placeholder="Contoh: 3"
                value={confirmEstimasi}
                onChange={(event) => {
                  setConfirmEstimasi(event.target.value);
                  if (confirmError) setConfirmError('');
                }}
              />
            </div>

            {confirmTarget?.jenis_layanan !== 'Servis' ? (
              <div>
                <Label htmlFor="harga-final">Harga Final (Rp)</Label>
                <Input
                  id="harga-final"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  readOnly={role !== 'admin'}
                  disabled={role !== 'admin'}
                  value={confirmHarga}
                  onChange={(event) => {
                    setConfirmHarga(event.target.value.replace(/[^\d]/g, ''));
                    if (confirmError) setConfirmError('');
                  }}
                />
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  DP 50% dihitung otomatis:{' '}
                  {formatRupiah(Math.ceil((Number(confirmHarga) || 0) * 0.5))}. Harga awal{' '}
                  {formatRupiah(confirmTarget?.total_harga_rp)}.
                  {role !== 'admin' ? ' Harga final hanya dapat diubah oleh Admin.' : ''}
                </p>
              </div>
            ) : null}

            <div>
              <Label htmlFor="catatan-konfirmasi">Catatan Tambahan (opsional)</Label>
              <Textarea
                id="catatan-konfirmasi"
                rows={2}
                maxLength={500}
                placeholder="Contoh: bawa charger, atau konfirmasi bahan sebelum produksi."
                value={confirmCatatan}
                onChange={(event) => setConfirmCatatan(event.target.value)}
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
                  setConfirmEstimasi('');
                  setConfirmHarga('');
                  setConfirmCatatan('');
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
        open={Boolean(dpRejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDpRejectTarget(null);
            setDpRejectReason('');
          }
        }}
      >
        <DialogContent>
          <form onSubmit={submitDpReject} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Tolak Bukti DP {dpRejectTarget?.kode_pesanan}</DialogTitle>
              <DialogDescription>
                Bukti dihapus dan pelanggan dapat mengunggah ulang. Alasan tampil di tiket.
              </DialogDescription>
            </DialogHeader>

            <div>
              <Label htmlFor="alasan-tolak-dp">Alasan Penolakan</Label>
              <Textarea
                id="alasan-tolak-dp"
                rows={3}
                maxLength={300}
                placeholder="Contoh: nominal kurang dari DP 50% atau bukti tidak terbaca."
                value={dpRejectReason}
                onChange={(event) => setDpRejectReason(event.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDpRejectTarget(null);
                  setDpRejectReason('');
                }}
              >
                Batal
              </Button>
              <Button type="submit" variant="destructive" disabled={Boolean(actionKey) || !dpRejectReason.trim()}>
                Tolak Bukti DP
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
            setRejectJenis('');
          }
        }}
      >
        <DialogContent>
          <form onSubmit={submitReject} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Tolak Pesanan {rejectTarget?.kode_pesanan}</DialogTitle>
              <DialogDescription>
                Pilih jenis penolakan dan tulis catatan yang akan dilihat pelanggan.
              </DialogDescription>
            </DialogHeader>

            <div>
              <Label htmlFor="jenis-penolakan">Jenis Penolakan</Label>
              <Select
                id="jenis-penolakan"
                required
                value={rejectJenis}
                onChange={(event) => {
                  const value = event.target.value;
                  setRejectJenis(value);
                  setRejectReason(REJECT_TEMPLATES[value] || '');
                }}
              >
                <option value="" disabled>
                  Pilih jenis penolakan
                </option>
                {REJECT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="catatan-penolakan">Catatan Penolakan</Label>
              <Textarea
                id="catatan-penolakan"
                rows={4}
                maxLength={500}
                required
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
                  setRejectJenis('');
                }}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={Boolean(actionKey) || !rejectJenis || !rejectReason.trim()}
              >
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
