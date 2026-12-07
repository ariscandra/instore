import { useCallback, useEffect, useState } from 'react';
import { RotateCw, Shirt, Wrench } from 'lucide-react';
import api, { clearAdminSession, getApiError } from '../../api';
import { formatRupiah, formatTanggalPendek } from '../../format';
import { Button } from '../../components/ui/button';
import { cn } from '../../lib/utils';

const EMPTY_ANALYTICS = {
  total_revenue_rp: 0,
  total_orders: 0,
  status: { menunggu: 0, dikonfirmasi: 0, selesai: 0, ditolak: 0 },
  top_layanan: [],
  lanes: [],
  monthly: [],
  recent_orders: [],
};

const STATUS_ROWS = [
  { key: 'menunggu', label: 'Menunggu' },
  { key: 'dikonfirmasi', label: 'Dikonfirmasi' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'ditolak', label: 'Ditolak' },
];

const STATUS_TONE = {
  Menunggu: 'border-hairline bg-canvas text-muted',
  Dikonfirmasi: 'border-ink/40 bg-surface text-ink',
  Selesai: 'border-ink/60 bg-ink text-surface',
  Ditolak: 'border-hairline bg-backing text-quiet',
};

function MetricCard({ label, value, hint, mono = false }) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface p-4">
      <p className="text-xs font-medium leading-snug text-quiet">{label}</p>
      <p
        className={cn(
          'mt-2 text-3xl font-medium leading-tight tracking-[-0.02em]',
          mono && 'font-mono tabular-nums',
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">{hint}</p> : null}
    </div>
  );
}

function StatusBar({ label, value, total }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-3 text-[0.8125rem] leading-snug">
        <span className="text-muted">{label}</span>
        <span className="font-mono tabular-nums text-ink">
          {value} <span className="text-quiet">· {percent}%</span>
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
        <div
          className="h-full rounded-full bg-ink/70 transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function OverviewView({ navigate }) {
  const [data, setData] = useState(EMPTY_ANALYTICS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/statistik/ringkasan');
      setData(response.data);
      setLoadError('');
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setLoadError(getApiError(error, 'Ringkasan data gagal dimuat.'));
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let alive = true;
    api
      .get('/statistik/ringkasan')
      .then((response) => {
        if (!alive) return;
        setData(response.data);
        setLoadError('');
      })
      .catch((error) => {
        if (!alive) return;
        if (error?.response?.status === 401) {
          clearAdminSession();
          navigate('/masuk', { replace: true });
          return;
        }
        setLoadError(getApiError(error, 'Ringkasan data gagal dimuat.'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [navigate]);

  const laneRow = (name) => data.lanes?.find((lane) => lane.lane === name);
  const servis = laneRow('Servis') || { jumlah: 0, pendapatan_rp: 0 };
  const konveksiRows = ['PDH', 'Lanyard', 'Konveksi Lain']
    .map(laneRow)
    .filter(Boolean);
  const konveksi = konveksiRows.reduce(
    (acc, row) => ({
      jumlah: acc.jumlah + (row.jumlah || 0),
      pendapatan_rp: acc.pendapatan_rp + (row.pendapatan_rp || 0),
    }),
    { jumlah: 0, pendapatan_rp: 0 },
  );
  const totalOrders = data.total_orders || 0;
  const recent = Array.isArray(data.recent_orders) ? data.recent_orders : [];

  return (
    <div>
      <header className="mb-6">
        <p className="mb-1.5 text-sm leading-snug text-quiet">Admin · Ringkasan</p>
        <h1 className="text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-tight tracking-tight">
          Ringkasan Data
        </h1>
        <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-relaxed text-muted">
          Jumlah pesanan per status, perbandingan bidang layanan, dan pergerakan pesanan terbaru.
        </p>
      </header>

      {loadError ? (
        <div className="mb-5 rounded-xl border border-red-500/40 bg-surface p-4 text-sm" role="alert">
          <p>{loadError}</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={loadAnalytics}>
            <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
            Muat Ulang
          </Button>
        </div>
      ) : (
        <div className="grid gap-6">
          <section aria-labelledby="summary-metrics-title">
            <h2 id="summary-metrics-title" className="sr-only">
              Metrik ringkasan
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Total Pesanan"
                value={loading ? '...' : String(totalOrders)}
                hint="Seluruh status"
                mono
              />
              <MetricCard
                label="Perlu Dikonfirmasi"
                value={loading ? '...' : String(data.status?.menunggu || 0)}
                hint="Status Menunggu"
                mono
              />
              <MetricCard
                label="Pesanan Selesai"
                value={loading ? '...' : String(data.status?.selesai || 0)}
                hint="Sudah didokumentasikan"
                mono
              />
              <MetricCard
                label="Estimasi Pendapatan Masuk"
                value={loading ? '...' : formatRupiah(data.total_revenue_rp)}
                hint="Dikonfirmasi dan Selesai"
                mono
              />
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section
              className="rounded-2xl border border-hairline bg-surface p-4"
              aria-labelledby="summary-lane-title"
            >
              <h2 id="summary-lane-title" className="text-base font-medium leading-snug">
                Ringkasan per Bidang &amp; Status
              </h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-hairline bg-canvas p-3">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium leading-snug text-quiet">
                    <Wrench size={14} strokeWidth={1.75} aria-hidden="true" />
                    Servis
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-medium leading-tight tabular-nums">
                    {servis.jumlah}
                  </p>
                  <p className="mt-0.5 text-[0.8125rem] leading-snug text-muted">
                    {formatRupiah(servis.pendapatan_rp)} masuk
                  </p>
                </div>
                <div className="rounded-xl border border-hairline bg-canvas p-3">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium leading-snug text-quiet">
                    <Shirt size={14} strokeWidth={1.75} aria-hidden="true" />
                    Konveksi
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-medium leading-tight tabular-nums">
                    {konveksi.jumlah}
                  </p>
                  <p className="mt-0.5 text-[0.8125rem] leading-snug text-muted">
                    {formatRupiah(konveksi.pendapatan_rp)} masuk
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-2.5">
                {STATUS_ROWS.map((row) => (
                  <StatusBar
                    key={row.key}
                    label={row.label}
                    value={data.status?.[row.key] ?? 0}
                    total={totalOrders}
                  />
                ))}
              </div>
            </section>

            <section
              className="rounded-2xl border border-hairline bg-surface p-4"
              aria-labelledby="summary-recent-title"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="summary-recent-title" className="text-base font-medium leading-snug">
                  Aktivitas &amp; Pesanan Terbaru
                </h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/dashboard/status')}
                >
                  Papan Status
                </Button>
              </div>

              {loading ? (
                <div className="mt-3 grid gap-2">
                  <div className="h-14 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-canvas" />
                  <div className="h-14 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-canvas" />
                  <div className="h-14 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-canvas" />
                </div>
              ) : recent.length === 0 ? (
                <p className="mt-3 rounded-xl border border-dashed border-hairline px-3 py-5 text-center text-[0.8125rem] text-muted">
                  Belum ada pesanan masuk.
                </p>
              ) : (
                <ul className="mt-3 grid list-none gap-2 p-0">
                  {recent.map((order) => (
                    <li
                      key={order.kode_pesanan}
                      className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-hairline bg-canvas p-2.5 sm:flex-nowrap"
                    >
                      <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-hairline bg-surface text-quiet">
                        {order.jenis_layanan === 'Servis' ? (
                          <Wrench size={16} strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                          <Shirt size={16} strokeWidth={1.75} aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium leading-snug">
                          {order.nama_customer}
                        </p>
                        <p className="truncate text-xs leading-snug text-muted">
                          <span className="font-mono tabular-nums">{order.kode_pesanan}</span>
                          {' · '}
                          {order.nama_layanan}
                          {order.tanggal_pesan
                            ? ` · ${formatTanggalPendek(order.tanggal_pesan)}`
                            : ''}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'flex-none rounded-full border px-2 py-0.5 text-[0.6875rem] font-medium leading-snug',
                          STATUS_TONE[order.status] || STATUS_TONE.Menunggu,
                        )}
                      >
                        {order.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
