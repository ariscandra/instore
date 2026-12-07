import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Laptop,
  MessageSquareQuote,
  Shirt,
  Smartphone,
} from 'lucide-react';
import api, { getApiError, getAssetUrl } from '../../api';
import { formatJam, formatRupiah, formatTanggalRingkas, parseDetailUkuran } from '../../format';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';

function LaneIcon({ jenis, perangkat, size = 20 }) {
  const Icon = jenis === 'Konveksi' ? Shirt : perangkat === 'Laptop' ? Laptop : Smartphone;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />;
}

function TicketDetails({ pesanan }) {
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
  const sentence = pesanan.alasan_ditolak
    ? `Alasan penolakan: ${pesanan.alasan_ditolak}`
    : pesanan.kalimat || '';

  return (
    <article aria-label={`Tiket pesanan ${code}`}>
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
              {pesanan.jumlah} unit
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
            {totalIsStarting ? 'Mulai dari' : 'Total Estimasi'}
          </p>
          <p className="mt-0.5 font-mono text-xl font-medium tabular-nums">
            {formatRupiah(pesanan.total_harga_rp)}
          </p>
        </div>
        <p className="max-w-[22rem] text-[0.8125rem] leading-snug text-muted">
          Simpan kode ini untuk mengecek status pesanan di loket.
        </p>
      </div>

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
            maxLength={1000}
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
  const [loading, setLoading] = useState(Boolean(kodeFromRoute));
  const [error, setError] = useState('');

  async function fetchOrder(targetCode) {
    const normalized = String(targetCode ?? '').trim().toUpperCase();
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
            {isLookup ? (
              <>
                <header className="mb-4">
                  <h1 className="text-2xl font-semibold tracking-tight">Cek Status Pesanan</h1>
                  <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
                    Masukkan kode tiket yang tertera pada bukti pesanan Anda.
                  </p>
                </header>

                <form onSubmit={handleSubmit} className="grid gap-3" noValidate>
                  <div>
                    <Label htmlFor="kode_pesanan">Kode Pesanan</Label>
                    <Input
                      id="kode_pesanan"
                      name="kode_pesanan"
                      className="font-mono uppercase"
                      type="text"
                      autoComplete="off"
                      spellCheck="false"
                      placeholder="Masukkan kode tiket, mis. INS-0412"
                      value={code}
                      onChange={(event) => {
                        setCode(event.target.value.toUpperCase());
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
                    <TicketDetails pesanan={pesanan} />
                  </div>
                ) : null}
              </>
            ) : loading ? (
              <p className="text-sm text-muted">Memuat tiket pesanan...</p>
            ) : pesanan ? (
              <TicketDetails pesanan={pesanan} />
            ) : (
              <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 p-4 text-center">
                <h1 className="text-base font-medium">Tiket tidak ditemukan</h1>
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
