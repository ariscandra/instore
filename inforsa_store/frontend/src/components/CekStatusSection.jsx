import { useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import api, { getApiError, parseTicketLookupInput } from '../api';
import { formatJam, formatTanggalPanjang } from '../format';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';

const STATUSES = [
  'Menunggu Konfirmasi',
  'Menunggu Pembayaran DP',
  'Diproses',
  'Selesai',
  'Ditolak',
];

function getServiceNames(order) {
  const listed = Array.isArray(order?.daftar_layanan)
    ? order.daftar_layanan
        .map((item) => item?.nama || item?.nama_layanan)
        .filter(Boolean)
    : [];
  if (listed.length > 0) return [...new Set(listed)];
  return order?.nama_layanan ? [order.nama_layanan] : [];
}

function getSchedule(order) {
  if (order?.slot_tanggal) {
    return `${formatTanggalPanjang(order.slot_tanggal)} pukul ${formatJam(order.jam_mulai)}`;
  }
  if (order?.tanggal_pesan) {
    return `Tanggal pesan ${formatTanggalPanjang(order.tanggal_pesan)}`;
  }
  return '-';
}

export default function CekStatusSection({ navigate }) {
  const [kode, setKode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submitStatus(event) {
    event.preventDefault();
    const parsed = parseTicketLookupInput(kode);
    const normalized = parsed.kode;

    if (!normalized) {
      setResult(null);
      setError('Masukkan kode tiket terlebih dahulu.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await api.get(`/pesanan/${encodeURIComponent(normalized)}`);
      setKode(normalized);
      setResult(response.data);
    } catch (requestError) {
      setError(
        requestError?.response?.status === 404
          ? 'Kode tiket tidak ditemukan. Periksa kembali kode dari email Anda.'
          : getApiError(requestError, 'Status pesanan gagal diperiksa. Coba lagi.'),
      );
    } finally {
      setLoading(false);
    }
  }

  function openTicket(event, kodePesanan) {
    event.preventDefault();
    const params = new URLSearchParams({ kode: kodePesanan });
    const target = `/tiket?${params.toString()}`;
    if (navigate) {
      navigate(target);
      return;
    }
    window.location.assign(target);
  }

  const services = result ? getServiceNames(result) : [];
  const activeTicketHref = result?.kode_pesanan
    ? `/tiket?${new URLSearchParams({ kode: result.kode_pesanan }).toString()}`
    : '/tiket';

  return (
    <section
      id="cek-status"
      className="mx-auto max-w-5xl scroll-mt-20 border-t border-[var(--hairline)] px-4 py-12 sm:px-6"
      aria-labelledby="cek-status-title"
    >
      <Card className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-start">
          <div className="max-w-md">
            <h2
              id="cek-status-title"
              className="text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Cek status pesanan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              Masukkan kode tiket (contoh: INF-261209-001) untuk melihat progres pengerjaan atau membuka
              halaman tiket.
            </p>
          </div>

          <div>
            <form className="grid gap-2" onSubmit={submitStatus} noValidate>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={kode}
                  onChange={(event) => {
                    const parsed = parseTicketLookupInput(event.target.value);
                    setKode(parsed.kode);
                    if (error) setError('');
                    if (result) setResult(null);
                  }}
                  className="h-11 font-mono uppercase tracking-wide"
                  placeholder="Masukkan kode tiket, mis. INF-261209-001"
                  aria-label="Kode tiket pesanan"
                  autoComplete="off"
                  spellCheck={false}
                />
                <Button
                  type="submit"
                  variant="specular"
                  className="h-11 shrink-0 px-5"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 size={18} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Search size={18} strokeWidth={1.75} aria-hidden="true" />
                  )}
                  {loading ? 'Memeriksa...' : 'Cek Status'}
                </Button>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Kode tiket tertera pada email pesanan dan halaman tiket setelah pemesanan.
              </p>
            </form>

            {error ? (
              <p
                className="mt-3 rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2 text-sm leading-relaxed text-[var(--text-muted)]"
                role="alert"
              >
                {error}
              </p>
            ) : null}

            {result ? (
              <Card className="mt-4 animate-[status-in_220ms_cubic-bezier(0.2,0,0,1)] rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-4 shadow-none">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-sm font-semibold tracking-tight">
                    {result.kode_pesanan}
                  </p>
                  <Badge variant="neutral" dot>
                    {STATUSES.includes(result.status) ? result.status : 'Menunggu Konfirmasi'}
                  </Badge>
                </div>

                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Pemesan</dt>
                    <dd className="mt-0.5 font-medium">{result.nama_customer || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Bidang</dt>
                    <dd className="mt-0.5 font-medium">{result.jenis_layanan || '-'}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[var(--text-muted)]">Layanan</dt>
                    <dd className="mt-0.5 leading-relaxed">
                      {services.length > 0 ? services.join(' · ') : '-'}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[var(--text-muted)]">Jadwal kedatangan</dt>
                    <dd className="mt-0.5 font-medium">{getSchedule(result)}</dd>
                  </div>
                </dl>

                <Button asChild variant="outline" size="sm" className="mt-4">
                  <a
                    href={activeTicketHref}
                    onClick={(event) => openTicket(event, result.kode_pesanan)}
                  >
                    Lihat Detail Tiket →
                  </a>
                </Button>
              </Card>
            ) : null}
          </div>
        </div>
      </Card>
    </section>
  );
}
