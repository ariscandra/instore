import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Laptop,
  MessageSquareQuote,
  QrCode,
  Shirt,
  Smartphone,
  Upload,
} from 'lucide-react';
import api, { getApiError, getAssetUrl, parseTicketLookupInput } from '../../api';
import { formatJam, formatRupiah, formatTanggalRingkas, parseDetailUkuran } from '../../format';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import BrandLogo from '../../components/BrandLogo';

function LaneIcon({ jenis, perangkat, size = 20 }) {
  const Icon = jenis === 'Konveksi' ? Shirt : perangkat === 'Laptop' ? Laptop : Smartphone;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />;
}

const BUKTI_ACCEPT = ['.jpg', '.jpeg', '.png', '.webp'];
const BUKTI_MAX_BYTES = 5 * 1024 * 1024;
const REVISI_DESAIN_ACCEPT = ['.png', '.jpg', '.jpeg', '.webp', '.pdf', '.zip'];
const REVISI_DESAIN_MAX_BYTES = 15 * 1024 * 1024;
const REJECTION_LABEL = {
  desain: 'Desain Ditolak',
  qris: 'Pembayaran QRIS Tidak Valid',
  lainnya: 'Pesanan Ditolak',
};

function formatWaktuUpload(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Makassar',
  }).format(date);
}

function DpProofCard({ pesanan }) {
  const proofUrl = getAssetUrl(pesanan.bukti_dp_url);
  const total = Number(pesanan.harga_final_rp ?? pesanan.total_harga_rp) || 0;
  const nominalDp = Number(pesanan.nominal_dp) || Math.ceil(total * 0.5);

  return (
    <section className="mt-6 rounded-2xl border border-hairline bg-surface p-4">
      <div className="flex items-start gap-2">
        <CheckCircle2
          className="mt-0.5 flex-none text-muted"
          size={20}
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <div>
          <h2 className="text-base font-medium leading-snug">Bukti pembayaran DP sudah diterima</h2>
          <p className="mt-1 text-[0.9375rem] leading-relaxed text-quiet">
            Sedang diperiksa oleh Admin. Status akan berubah menjadi Diproses setelah bukti
            pembayaran cocok.
          </p>
        </div>
      </div>

      <dl className="mt-4 grid gap-3 border-t border-hairline pt-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium leading-snug text-muted">Total Biaya</dt>
          <dd className="mt-0.5 font-mono text-base font-medium tabular-nums">
            {formatRupiah(total)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-snug text-muted">Nominal DP Minimal 50%</dt>
          <dd className="mt-0.5 font-mono text-base font-medium tabular-nums">
            {formatRupiah(nominalDp)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-snug text-muted">Nominal Ditransfer</dt>
          <dd className="mt-0.5 font-mono text-base font-medium tabular-nums">
            {formatRupiah(pesanan.jumlah_dibayar)}
          </dd>
        </div>
        {pesanan.waktu_upload_dp ? (
          <div>
            <dt className="text-xs font-medium leading-snug text-muted">Waktu Unggah</dt>
            <dd className="mt-0.5 text-[0.9375rem] leading-relaxed">
              {formatWaktuUpload(pesanan.waktu_upload_dp)}
            </dd>
          </div>
        ) : null}
      </dl>

      {pesanan.catatan_pembayaran ? (
        <p className="mt-3 border-t border-hairline pt-3 text-[0.9375rem] leading-relaxed">
          Catatan: {pesanan.catatan_pembayaran}
        </p>
      ) : null}

      {proofUrl ? (
        <div className="mt-3 aspect-[4/3] overflow-hidden rounded-xl border border-hairline bg-canvas">
          <img
            className="h-full w-full object-contain"
            src={proofUrl}
            alt="Pratinjau bukti pembayaran DP"
            width={960}
            height={720}
            loading="lazy"
          />
        </div>
      ) : null}
    </section>
  );
}

function QrisPaymentCard({ pesanan, qrisSettings, onRefresh }) {
  const total = Number(pesanan.harga_final_rp ?? pesanan.total_harga_rp) || 0;
  const nominalDp = Number(pesanan.nominal_dp) || Math.ceil(total * 0.5);
  const qrisUrl = getAssetUrl(qrisSettings?.qris_url || '');
  const [nominal, setNominal] = useState(String(nominalDp));
  const [catatan, setCatatan] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function handleFile(event) {
    const picked = event.target.files?.[0] || null;
    if (!picked) {
      setFile(null);
      if (preview) URL.revokeObjectURL(preview);
      setPreview('');
      return;
    }
    const dotIndex = picked.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? picked.name.slice(dotIndex).toLowerCase() : '';
    if (!BUKTI_ACCEPT.includes(ext)) {
      setError('Format bukti tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.');
      event.target.value = '';
      setFile(null);
      return;
    }
    if (picked.size > BUKTI_MAX_BYTES) {
      setError('Ukuran bukti pembayaran maksimal 5 MB.');
      event.target.value = '';
      setFile(null);
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(picked));
    setFile(picked);
    setError('');
  }

  async function submitPayment(event) {
    event.preventDefault();
    if (saving) return;

    const nominalValue = Number(nominal);
    if (!Number.isFinite(nominalValue) || nominalValue < nominalDp) {
      setError(`Nominal transfer minimal ${formatRupiah(nominalDp)} (DP 50%).`);
      return;
    }
    if (!file) {
      setError('Unggah foto atau screenshot bukti pembayaran.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('nominal_transfer', String(Math.round(nominalValue)));
      formData.append('metode', 'QRIS');
      if (catatan.trim()) formData.append('catatan_pembayaran', catatan.trim());
      formData.append('bukti_bayar', file);
      await api.post(
        `/pesanan/${encodeURIComponent(pesanan.kode_pesanan)}/pembayaran`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );
      await onRefresh?.();
    } catch (requestError) {
      setError(getApiError(requestError, 'Bukti pembayaran gagal dikirim.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      className="mt-6 rounded-2xl border border-hairline bg-surface p-4"
      aria-labelledby="dp-payment-title"
    >
      <div className="flex items-start gap-2">
        <QrCode size={20} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 flex-none" />
        <div>
          <h2 id="dp-payment-title" className="text-base font-medium leading-snug">
            Pembayaran DP Konveksi
          </h2>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
            Pindai QRIS, transfer DP minimal 50%, lalu unggah bukti pembayaran di bawah.
          </p>
        </div>
      </div>

      {pesanan.alasan_tolak_dp ? (
        <p className="mt-3 rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm leading-relaxed">
          Bukti sebelumnya ditolak Admin: {pesanan.alasan_tolak_dp}. Silakan unggah ulang.
        </p>
      ) : null}

      <dl className="mt-4 grid gap-3 border-y border-hairline py-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium leading-snug text-muted">Total Biaya</dt>
          <dd className="mt-0.5 font-mono text-xl font-semibold tabular-nums">
            {formatRupiah(total)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-snug text-muted">Nominal DP Minimal 50%</dt>
          <dd className="mt-0.5 font-mono text-xl font-semibold tabular-nums">
            {formatRupiah(nominalDp)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:items-start">
        <div>
          <div className="overflow-hidden rounded-xl border border-hairline bg-canvas p-2">
            {qrisUrl ? (
              <img
                className="mx-auto block h-auto w-full max-w-[280px]"
                src={qrisUrl}
                alt={`QRIS ${qrisSettings?.nama_merchant || 'INFORSA STORE'}`}
                width={720}
                height={720}
                loading="lazy"
              />
            ) : (
              <p className="p-4 text-center text-sm text-muted">QRIS belum tersedia.</p>
            )}
          </div>
          <p className="mt-2 text-center text-[0.8125rem] font-medium leading-snug">
            {qrisSettings?.nama_merchant || 'INFORSA STORE'}
          </p>
          {qrisSettings?.qris_placeholder ? (
            <p className="mt-1 text-center text-xs leading-relaxed text-muted">
              Gambar QRIS masih placeholder. Hubungi Admin untuk QRIS resmi.
            </p>
          ) : null}
          {qrisUrl ? (
            <p className="mt-1 text-center text-xs leading-relaxed">
              <a
                className="font-medium underline underline-offset-4"
                href={qrisUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Perbesar / unduh QRIS
              </a>
            </p>
          ) : null}
          {qrisSettings?.rekening_alternatif ? (
            <p className="mt-2 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs leading-relaxed text-quiet">
              Rekening alternatif: {qrisSettings.rekening_alternatif}
            </p>
          ) : null}
        </div>

        <form onSubmit={submitPayment} className="grid gap-3" noValidate>
          <div>
            <Label htmlFor="nominal-transfer">Nominal yang Ditransfer</Label>
            <Input
              id="nominal-transfer"
              type="number"
              min={nominalDp}
              step={1}
              inputMode="numeric"
              value={nominal}
              onChange={(event) => {
                setNominal(event.target.value);
                if (error) setError('');
              }}
            />
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Minimal {formatRupiah(nominalDp)}. Nominal sudah terisi DP 50%.
            </p>
          </div>

          <div>
            <Label htmlFor="catatan-pembayaran">Catatan Pembayaran (opsional)</Label>
            <Textarea
              id="catatan-pembayaran"
              rows={2}
              maxLength={300}
              placeholder="Contoh: transfer dari rekening a.n. Budi"
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="bukti-bayar">Foto / Screenshot Bukti Pembayaran</Label>
            <label
              className="flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-hairline bg-canvas p-4 text-center text-muted transition-colors hover:border-ink/35 hover:text-ink"
              htmlFor="bukti-bayar"
            >
              <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
              <span className="text-sm font-medium">
                {file ? file.name : 'Pilih bukti pembayaran'}
              </span>
              <span className="text-[0.8125rem] leading-relaxed">
                JPG, JPEG, PNG, WEBP · maks 5 MB
              </span>
              <input
                id="bukti-bayar"
                className="sr-only"
                type="file"
                accept={BUKTI_ACCEPT.join(',')}
                onChange={handleFile}
              />
            </label>
            {preview ? (
              <div className="mt-2 aspect-[4/3] overflow-hidden rounded-xl border border-hairline bg-canvas">
                <img
                  className="h-full w-full object-contain"
                  src={preview}
                  alt="Pratinjau bukti pembayaran"
                  width={960}
                  height={720}
                />
              </div>
            ) : null}
          </div>

          {error ? (
            <p className="text-sm font-medium text-red-500" role="alert">
              {error}
            </p>
          ) : null}

          <Button type="submit" variant="specular" disabled={saving}>
            {saving ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
          </Button>
          <p className="inline-flex items-start gap-1.5 text-xs leading-relaxed text-muted">
            <Clock size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 flex-none" />
            Admin memeriksa bukti pembayaran pada jam kerja.
          </p>
        </form>
      </div>
    </section>
  );
}


function RejectedOrderCard({ pesanan, qrisSettings, onUpdated }) {
  const jenis = ['desain', 'qris', 'lainnya'].includes(pesanan.jenis_penolakan)
    ? pesanan.jenis_penolakan
    : 'lainnya';
  const isQris = jenis === 'qris';
  const accept = isQris ? BUKTI_ACCEPT : REVISI_DESAIN_ACCEPT;
  const maxBytes = isQris ? BUKTI_MAX_BYTES : REVISI_DESAIN_MAX_BYTES;
  const total = Number(pesanan.harga_final_rp ?? pesanan.total_harga_rp) || 0;
  const nominalDp = Number(pesanan.nominal_dp) || Math.ceil(total * 0.5);
  const qrisUrl = getAssetUrl(qrisSettings?.qris_url || '');
  const note = pesanan.catatan_penolakan || pesanan.alasan_ditolak || '';

  const [file, setFile] = useState(null);
  const [nominal, setNominal] = useState(String(nominalDp));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleFile(event) {
    const picked = event.target.files?.[0] || null;
    if (!picked) {
      setFile(null);
      return;
    }
    const dotIndex = picked.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? picked.name.slice(dotIndex).toLowerCase() : '';
    if (!accept.includes(ext)) {
      setError(
        isQris
          ? 'Format bukti tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.'
          : 'Format file tidak didukung. Gunakan PNG, JPG, JPEG, WEBP, PDF, atau ZIP.',
      );
      event.target.value = '';
      setFile(null);
      return;
    }
    if (picked.size === 0) {
      setError('File yang dipilih kosong. Pilih file revisi yang valid.');
      event.target.value = '';
      setFile(null);
      return;
    }
    if (picked.size > maxBytes) {
      setError(
        isQris
          ? 'Ukuran bukti pembayaran maksimal 5 MB.'
          : 'Ukuran file desain maksimal 15 MB.',
      );
      event.target.value = '';
      setFile(null);
      return;
    }
    setFile(picked);
    setError('');
  }

  async function submitResubmit(event) {
    event.preventDefault();
    if (saving) return;

    if (isQris) {
      const nominalValue = Number(nominal);
      if (!Number.isFinite(nominalValue) || nominalValue < nominalDp) {
        setError(`Nominal transfer minimal ${formatRupiah(nominalDp)} (DP 50%).`);
        return;
      }
    }
    if (!file) {
      setError('Pilih file revisi terlebih dahulu.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file_revisi', file);
      if (isQris) formData.append('nominal_transfer', String(Number(nominal)));
      const response = await api.patch(
        `/pesanan/${encodeURIComponent(pesanan.kode_pesanan)}/resubmit`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );
      onUpdated?.(response.data);
    } catch (requestError) {
      setError(getApiError(requestError, 'File revisi gagal dikirim.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-hairline bg-surface p-4" aria-live="polite">
      <h2 className="text-base font-medium leading-snug">{REJECTION_LABEL[jenis]}</h2>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
        {note || 'Admin meminta revisi sebelum pesanan dapat diproses.'}
      </p>

      {isQris ? (
        <div className="mt-4 rounded-xl border border-hairline bg-canvas p-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium leading-snug text-muted">DP Minimal 50%</p>
              <p className="mt-0.5 font-mono text-lg font-medium tabular-nums">
                {formatRupiah(nominalDp)}
              </p>
            </div>
            {qrisSettings?.rekening_alternatif ? (
              <p className="max-w-[24rem] text-xs leading-relaxed text-quiet">
                Rekening alternatif: {qrisSettings.rekening_alternatif}
              </p>
            ) : null}
          </div>
          {qrisUrl ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:items-center">
              <a
                className="block overflow-hidden rounded-xl border border-hairline bg-surface"
                href={qrisUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="mx-auto block h-auto w-full max-w-[220px]"
                  src={qrisUrl}
                  alt={`QRIS ${qrisSettings?.nama_merchant || 'INFORSA STORE'}`}
                  width={720}
                  height={720}
                  loading="lazy"
                />
              </a>
              <p className="text-[0.8125rem] leading-relaxed text-muted">
                Pindai QRIS {qrisSettings?.nama_merchant || 'INFORSA STORE'}, transfer
                minimal {formatRupiah(nominalDp)}, lalu unggah bukti pembayaran baru.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={submitResubmit} className="mt-4 grid gap-3" noValidate>
        {isQris ? (
          <div>
            <Label htmlFor="revisi-nominal">Nominal yang Ditransfer</Label>
            <Input
              id="revisi-nominal"
              type="number"
              min={nominalDp}
              step={1}
              inputMode="numeric"
              value={nominal}
              onChange={(event) => {
                setNominal(event.target.value);
                if (error) setError('');
              }}
            />
          </div>
        ) : null}

        <div>
          <Label htmlFor="revisi-file">
            {isQris ? 'Bukti Pembayaran QRIS Baru' : jenis === 'desain' ? 'File Desain Baru' : 'File Revisi'}
          </Label>
          <label
            className="flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-hairline bg-canvas p-4 text-center text-muted transition-colors hover:border-ink/35 hover:text-ink"
            htmlFor="revisi-file"
          >
            <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
            <span className="text-sm font-medium">
              {file ? file.name : isQris ? 'Pilih bukti pembayaran baru' : 'Pilih file revisi'}
            </span>
            <span className="text-[0.8125rem] leading-relaxed">
              {isQris ? 'JPG, JPEG, PNG, WEBP · maks 5 MB' : 'PNG, JPG, JPEG, WEBP, PDF, ZIP · maks 15 MB'}
            </span>
            <input
              id="revisi-file"
              className="sr-only"
              type="file"
              accept={accept.join(',')}
              required
              onChange={handleFile}
            />
          </label>
        </div>

        {error ? (
          <p className="text-sm font-medium text-red-500" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" variant="specular" disabled={saving}>
          {saving ? 'Mengirim...' : 'Kirim Revisi'}
        </Button>
        <p className="text-xs leading-relaxed text-muted">
          Setelah dikirim, status pesanan diperbarui otomatis dan Admin memeriksa revisi Anda.
        </p>
      </form>
    </section>
  );
}

function TicketDetails({ pesanan, qrisSettings, onRefresh, onUpdated }) {
  const [copyState, setCopyState] = useState('idle');
  const timerRef = useRef(null);
  const code = pesanan?.kode_pesanan || '';

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  function flash(state) {
    setCopyState(state);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 1200);
  }

  async function copyCode() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      flash('copied');
    } catch {
      try {
        const area = document.createElement('textarea');
        area.value = code;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(area);
        flash(copied ? 'copied' : 'manual');
      } catch {
        flash('manual');
      }
    }
  }

  const servis = pesanan.jenis_layanan === 'Servis';
  const daftarLayanan = Array.isArray(pesanan.daftar_layanan) ? pesanan.daftar_layanan : [];
  const totalIsStarting = daftarLayanan.some((item) => item.isStartingPrice);
  const rincianUkuran = parseDetailUkuran(pesanan.detail_ukuran);
  const sesiLabel = {
    Pagi: 'Pagi · 09.00–12.00 WITA',
    Siang: 'Siang · 13.00–15.30 WITA',
    Sore: 'Sore · 15.30–17.30 WITA',
  };
  const jadwalTentatif = pesanan.tanggal_rencana
    ? `${formatTanggalRingkas(pesanan.tanggal_rencana)}${
        sesiLabel[pesanan.sesi_kedatangan] ? ` · ${sesiLabel[pesanan.sesi_kedatangan]}` : ''
      }`
    : null;
  const jadwal =
    pesanan.slot_tanggal && pesanan.jam_mulai
      ? `${formatTanggalRingkas(pesanan.slot_tanggal)} · ${formatJam(pesanan.jam_mulai)}${
          pesanan.nama_teknisi ? ` · ${pesanan.nama_teknisi}` : ''
        }`
      : jadwalTentatif;
  const designUrl = getAssetUrl(pesanan.file_desain);
  const revisiUrl = getAssetUrl(pesanan.file_revisi);
  const sentence =
    pesanan.status !== 'Ditolak' && pesanan.alasan_ditolak
      ? `Alasan penolakan: ${pesanan.alasan_ditolak}`
      : pesanan.kalimat || '';

  return (
    <article aria-label={`Tiket pesanan ${code}`}>
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-hairline pb-3">
        <BrandLogo variant="full" className="h-7" />
        <span className="font-mono text-xs leading-snug text-muted">Bukti Pesanan</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 text-base font-medium">
          <LaneIcon jenis={pesanan.jenis_layanan} perangkat={pesanan.perangkat} />
          <span>{pesanan.jenis_layanan || 'Pesanan'}</span>
        </p>
        <Badge variant="outline" className="status-word">
          {pesanan.status}
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-full break-words font-mono text-[clamp(1.75rem,6vw,2.75rem)] font-medium leading-tight tracking-tight tabular-nums">
          {code}
        </p>
        <button
          type="button"
          onClick={copyCode}
          className="inline-flex min-h-11 flex-none items-center gap-1.5 rounded-xl border border-hairline bg-canvas px-3.5 py-2 text-sm font-medium transition-[border-color,transform] hover:border-ink/35 active:scale-[0.97]"
          aria-label="Salin kode pesanan"
        >
          {copyState === 'copied' ? (
            <Check size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{copyState === 'copied' ? 'Tersalin' : 'Salin Kode'}</span>
        </button>
        <span className="sr-only" aria-live="polite">
          {copyState === 'copied'
            ? 'Kode tersalin.'
            : copyState === 'manual'
              ? 'Silakan salin kode secara manual.'
              : ''}
        </span>
      </div>

      <dl className="mt-6 grid gap-3.5 border-t border-hairline pt-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium leading-snug text-muted">Layanan</dt>
          <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
            {servis && daftarLayanan.length > 1 ? (
              <ol className="grid list-decimal gap-1.5 pl-5">
                {daftarLayanan.map((item, index) => (
                  <li
                    key={`${item.id || 'layanan'}-${index}`}
                    className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1"
                  >
                    <span>{item.nama}</span>
                    <span className="inline-flex items-baseline gap-1 text-[0.8125rem] text-quiet">
                      {item.isStartingPrice ? (
                        <span className="text-[0.6875rem]">Mulai dari</span>
                      ) : null}
                      <span className="font-mono tabular-nums">
                        {Number(item.harga) === 0 ? 'Gratis' : formatRupiah(item.harga)}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              pesanan.nama_layanan
            )}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium leading-snug text-muted">Nama Pemesan</dt>
          <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">{pesanan.nama_customer}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium leading-snug text-muted">No. Telepon</dt>
          <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
            {pesanan.no_telepon ? (
              <a
                className="font-medium underline underline-offset-4"
                href={`tel:${String(pesanan.no_telepon).replace(/[^\d+]/g, '')}`}
              >
                {pesanan.no_telepon}
              </a>
            ) : (
              '-'
            )}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium leading-snug text-muted">Email</dt>
          <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-all">
            {pesanan.email_pelanggan ? (
              <a
                className="font-medium underline underline-offset-4"
                href={`mailto:${pesanan.email_pelanggan}`}
              >
                {pesanan.email_pelanggan}
              </a>
            ) : (
              '-'
            )}
          </dd>
        </div>

        {servis ? (
          <div>
            <dt className="text-xs font-medium leading-snug text-muted">Perangkat</dt>
            <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
              {pesanan.perangkat || 'Tidak ada'}
            </dd>
          </div>
        ) : (
          <div>
            <dt className="text-xs font-medium leading-snug text-muted">Jumlah</dt>
            <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
              {pesanan.jumlah} pcs
            </dd>
          </div>
        )}

        {servis ? (
          <>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium leading-snug text-muted">Rencana Kedatangan</dt>
              <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
                {jadwal || 'Belum ditentukan'}
              </dd>
            </div>
            {pesanan.catatan_waktu ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium leading-snug text-muted">Catatan Waktu</dt>
                <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
                  {pesanan.catatan_waktu}
                </dd>
              </div>
            ) : null}
            {pesanan.jadwal_konfirmasi ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium leading-snug text-muted">
                  Jadwal Terkonfirmasi
                </dt>
                <dd className="mt-0.5 rounded-lg border border-hairline bg-canvas px-3 py-2 text-[0.9375rem] font-medium leading-relaxed break-words">
                  {pesanan.jadwal_konfirmasi}
                </dd>
              </div>
            ) : null}
          </>
        ) : null}

        {!servis && pesanan.bahan ? (
          <div>
            <dt className="text-xs font-medium leading-snug text-muted">Bahan</dt>
            <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">{pesanan.bahan}</dd>
          </div>
        ) : null}

        {!servis && rincianUkuran.length > 0 ? (
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium leading-snug text-muted">Rincian Ukuran</dt>
            <dd className="mt-0.5 font-mono text-[0.9375rem] leading-relaxed break-words">
              {rincianUkuran.map((item) => `${item.key} ${item.value}`).join(' · ')}
            </dd>
          </div>
        ) : null}

        {designUrl ? (
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium leading-snug text-muted">File Desain</dt>
            <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
              <a
                href={designUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline underline-offset-4"
              >
                Lihat / Unduh Desain
              </a>
            </dd>
          </div>
        ) : null}

        {revisiUrl ? (
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium leading-snug text-muted">File Revisi</dt>
            <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
              <a
                href={revisiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline underline-offset-4"
              >
                Lihat / Unduh File Revisi
              </a>
            </dd>
          </div>
        ) : null}

        {pesanan.catatan ? (
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium leading-snug text-muted">Keluhan / Catatan</dt>
            <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">{pesanan.catatan}</dd>
          </div>
        ) : null}
      </dl>

      {sentence ? (
        <p className="mt-4 max-w-[65ch] border-t border-hairline pt-4 text-[0.9375rem] leading-relaxed">
          {sentence}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-hairline pt-4">
        <div>
          <p className="text-xs font-medium leading-snug text-muted">
            {totalIsStarting && !pesanan.harga_final_rp ? 'Mulai dari' : 'Total Biaya'}
          </p>
          <p className="mt-0.5 font-mono text-xl font-medium tabular-nums">
            {formatRupiah(pesanan.harga_final_rp ?? pesanan.total_harga_rp)}
          </p>
        </div>
        <p className="max-w-[22rem] text-[0.8125rem] leading-snug text-muted">
          Simpan kode ini untuk mengecek status pesanan di loket.
        </p>
      </div>

      {pesanan.estimasi_hari ? (
        <p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-hairline bg-canvas px-3 py-2 text-[0.9375rem] font-medium leading-relaxed">
          <Clock size={16} strokeWidth={1.75} aria-hidden="true" className="flex-none" />
          Estimasi selesai: ± {pesanan.estimasi_hari} hari kerja
        </p>
      ) : null}

      {pesanan.dp_terverifikasi ? (
        <p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-hairline bg-canvas px-3 py-2 text-[0.9375rem] font-medium leading-relaxed">
          <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden="true" className="flex-none" />
          DP sudah terverifikasi. Pesanan sedang diproses.
        </p>
      ) : null}

      {pesanan.status === 'Ditolak' ? (
        <RejectedOrderCard
          pesanan={pesanan}
          qrisSettings={qrisSettings}
          onUpdated={onUpdated}
        />
      ) : null}

      {pesanan.status === 'Menunggu Pembayaran DP' ? (
        pesanan.bukti_dp_url ? (
          <DpProofCard pesanan={pesanan} />
        ) : (
          <QrisPaymentCard
            pesanan={pesanan}
            qrisSettings={qrisSettings}
            onRefresh={onRefresh}
          />
        )
      ) : null}

      {pesanan.status === 'Selesai' ? (
        pesanan.sudah_diulas || pesanan.ulasan ? (
          <UlasanTerkirim ulasan={pesanan.ulasan} />
        ) : (
          <UlasanForm pesanan={pesanan} />
        )
      ) : null}
    </article>
  );
}

function UlasanTerkirim({ ulasan }) {
  const status = String(ulasan?.status || 'pending').toLowerCase();
  const statusLabel =
    status === 'approved'
      ? 'Sudah tayang'
      : status === 'hidden'
        ? 'Tidak ditampilkan oleh Admin'
        : 'Menunggu persetujuan Admin';

  return (
    <section
      className="mt-6 rounded-2xl border border-hairline bg-surface p-4"
      aria-live="polite"
    >
      <div className="flex items-start gap-2">
        <CheckCircle2
          className="mt-0.5 flex-none text-muted"
          size={20}
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-medium leading-snug">Ulasan Anda telah terkirim</h2>
          {ulasan?.isi_ulasan ? (
            <blockquote className="mt-2 border-l-2 border-hairline pl-3 text-[0.9375rem] leading-relaxed text-quiet">
              “{ulasan.isi_ulasan}”
            </blockquote>
          ) : null}
          <div className="mt-3">
            <Badge variant="neutral" dot>
              {statusLabel}
            </Badge>
          </div>
        </div>
      </div>
    </section>
  );
}

function UlasanForm({ pesanan }) {
  const [isiUlasan, setIsiUlasan] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (done) {
    return <UlasanTerkirim ulasan={{ isi_ulasan: isiUlasan.trim(), status: 'pending' }} />;
  }

  async function submitUlasan(event) {
    event.preventDefault();
    if (saving) return;

    const text = isiUlasan.trim();
    const name = String(pesanan.nama_customer || '').trim();
    if (name.length < 2 || name.length > 80) {
      setError('Nama pelanggan pada pesanan tidak valid. Hubungi Admin.');
      return;
    }
    if (text.length < 5) {
      setError('Tulis ulasan minimal 5 karakter.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await api.post('/ulasan', {
        kode_pesanan: pesanan.kode_pesanan,
        nama_pelanggan: name,
        isi_ulasan: text,
      });
      setDone(true);
    } catch (requestError) {
      setError(
        requestError?.response?.status === 409
          ? 'Ulasan untuk kode pesanan ini sudah pernah dikirim.'
          : getApiError(requestError, 'Ulasan gagal dikirim.'),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      className="mt-6 grid gap-3 rounded-2xl border border-hairline bg-surface p-4"
      aria-labelledby="ulasan-tiket-title"
    >
      <div className="flex items-start gap-2">
        <MessageSquareQuote size={20} strokeWidth={1.5} aria-hidden="true" />
        <div>
          <h2 id="ulasan-tiket-title" className="text-base font-medium leading-snug">
            Beri Ulasan
          </h2>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
            Pesanan sudah selesai. Ulasan akan tampil setelah disetujui Admin.
          </p>
        </div>
      </div>

      <form onSubmit={submitUlasan} className="grid gap-3" noValidate>
        <div>
          <Label htmlFor="nama-ulasan">Nama Pelanggan</Label>
          <Input
            id="nama-ulasan"
            type="text"
            value={pesanan.nama_customer || ''}
            readOnly
            className="bg-backing text-muted"
          />
        </div>
        <div>
          <Label htmlFor="isi-ulasan">Ulasan Anda</Label>
          <Textarea
            id="isi-ulasan"
            rows={3}
            maxLength={500}
            placeholder="Ceritakan hasil pengerjaan atau pelayanan yang Anda terima."
            value={isiUlasan}
            onChange={(event) => {
              setIsiUlasan(event.target.value);
              if (error) setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'error-ulasan' : undefined}
          />
          {error ? (
            <p id="error-ulasan" className="mt-1.5 text-sm font-medium text-red-500" role="alert">
              {error}
            </p>
          ) : null}
        </div>
        <Button type="submit" variant="specular" disabled={saving}>
          {saving ? 'Mengirim...' : 'Kirim Ulasan'}
        </Button>
      </form>
    </section>
  );
}

export default function Tiket({ route, navigate, mode = 'ticket' }) {
  const kodeFromRoute = String(route.query?.kode || '').trim().toUpperCase();
  const isLookup = mode === 'lookup';

  const [code, setCode] = useState(kodeFromRoute);
  const [pesanan, setPesanan] = useState(null);
  const [qrisSettings, setQrisSettings] = useState(null);
  const [loading, setLoading] = useState(Boolean(kodeFromRoute));
  const [error, setError] = useState('');

  const needsQris =
    (pesanan?.status === 'Menunggu Pembayaran DP' && !pesanan?.bukti_dp_url) ||
    (pesanan?.status === 'Ditolak' && pesanan?.jenis_penolakan === 'qris');

  useEffect(() => {
    if (!needsQris) return undefined;
    let alive = true;
    api
      .get('/pengaturan/qris')
      .then((response) => {
        if (alive) setQrisSettings(response.data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [needsQris]);

  async function fetchOrder(targetCode) {
    const parsed = parseTicketLookupInput(targetCode);
    const normalized = parsed.kode;
    if (!normalized) {
      setError('Masukkan kode pesanan terlebih dahulu.');
      return;
    }

    setLoading(true);
    setError('');
    setPesanan(null);

    try {
      const response = await api.get(`/pesanan/${encodeURIComponent(normalized)}`);
      setPesanan(response.data);
      setCode(normalized);
    } catch (requestError) {
      setError(
        requestError?.response?.status === 404
          ? 'Kode pesanan tidak ditemukan.'
          : getApiError(requestError, 'Gagal memeriksa kode pesanan.'),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!kodeFromRoute) return undefined;
    let alive = true;
    api
      .get(`/pesanan/${encodeURIComponent(kodeFromRoute)}`)
      .then((response) => {
        if (!alive) return;
        setPesanan(response.data);
        setCode(kodeFromRoute);
        setError('');
      })
      .catch((requestError) => {
        if (!alive) return;
        setError(
          requestError?.response?.status === 404
            ? 'Kode pesanan tidak ditemukan.'
            : getApiError(requestError, 'Gagal memeriksa kode pesanan.'),
        );
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [kodeFromRoute]);

  function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    fetchOrder(code);
  }

  function handleOrderUpdated(updated) {
    if (updated) setPesanan((current) => ({ ...current, ...updated }));
  }

  return (
    <div className="mx-auto w-[min(100%-2rem,80rem)] py-8 pb-16 lg:w-[min(100%-10rem,80rem)]">
      <a
        href="/"
        className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted no-underline transition-colors hover:text-ink"
        onClick={(event) => {
          event.preventDefault();
          navigate('/');
        }}
      >
        <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
        Beranda
      </a>

      <div className="mx-auto w-full max-w-2xl">
        <div className="glass-panel rounded-2xl">
          <div className="rounded-[15px] bg-backing p-4 md:p-6">
            <h1 className="text-2xl font-semibold tracking-tight">
              {isLookup ? 'Cek Status Pesanan' : 'Tiket Pesanan'}
            </h1>
            {isLookup ? (
              <>
                <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
                  Masukkan kode tiket yang tertera pada email pesanan Anda.
                </p>
                <form onSubmit={handleSubmit} className="mt-4 grid gap-3" noValidate>
                  <div>
                    <Label htmlFor="kode_pesanan">Kode Pesanan</Label>
                    <Input
                      id="kode_pesanan"
                      name="kode_pesanan"
                      className="font-mono uppercase"
                      type="text"
                      autoComplete="off"
                      spellCheck="false"
                      placeholder="Masukkan kode tiket, mis. INF-261209-001"
                      value={code}
                      onChange={(event) => {
                        const parsed = parseTicketLookupInput(event.target.value);
                        setCode(parsed.kode);
                        if (error) setError('');
                      }}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'error-kode' : undefined}
                    />
                    {error ? (
                      <p id="error-kode" className="mt-1.5 text-sm font-medium text-red-500" role="alert">
                        {error}
                      </p>
                    ) : null}
                  </div>

                  <Button type="submit" variant="specular" className="w-full" disabled={loading}>
                    {loading ? 'Memeriksa...' : 'Cek Status'}
                  </Button>
                </form>

                {pesanan ? (
                  <div className="mt-6 border-t border-hairline pt-6">
                    <TicketDetails
                      pesanan={pesanan}
                      qrisSettings={qrisSettings}
                      onRefresh={() => fetchOrder(pesanan.kode_pesanan)}
                      onUpdated={handleOrderUpdated}
                    />
                  </div>
                ) : null}
              </>
            ) : loading ? (
              <p className="text-sm text-muted">Memuat tiket pesanan...</p>
            ) : pesanan ? (
              <div className="mt-4">
                <TicketDetails
                  pesanan={pesanan}
                  qrisSettings={qrisSettings}
                  onRefresh={() => fetchOrder(pesanan.kode_pesanan)}
                  onUpdated={handleOrderUpdated}
                />
              </div>
            ) : (
              <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 p-4 text-center">
                <h2 className="text-base font-medium">Tiket tidak ditemukan</h2>
                <p className="max-w-[30ch] text-[0.8125rem] leading-relaxed text-muted">
                  {error || `Kode ${kodeFromRoute || 'kosong'} belum tersedia. Periksa kembali kode tiket Anda.`}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <Button asChild variant="outline">
                    <a
                      href="/cek-status"
                      onClick={(event) => {
                        event.preventDefault();
                        navigate('/cek-status');
                      }}
                    >
                      Cari Kode Pesanan
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
