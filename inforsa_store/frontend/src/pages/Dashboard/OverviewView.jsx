import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  ClipboardList,
  Layers3,
  RotateCw,
  Upload,
} from 'lucide-react';
import api, { clearAdminSession, getApiError, getAssetUrl } from '../../api';
import { KONVEKSI_CATALOG } from '../../data/konveksiCatalog';
import { formatTanggalPendek } from '../../format';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select } from '../../components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { cn } from '../../lib/utils';

const CHART_NAVY = '#1E3A5F';
const CHART_ORANGE = '#F97316';
const CHART_NEUTRAL = '#A1A1AA';

const DATE_PRESETS = [
  { value: '7', label: '7 Hari Terakhir' },
  { value: '30', label: '30 Hari Terakhir' },
  { value: 'month', label: 'Bulan Ini' },
  { value: 'all', label: 'Semua Waktu' },
];

const PERIOD_OPTIONS = [
  { value: 'harian', label: 'Harian' },
  { value: 'mingguan', label: 'Mingguan' },
  { value: 'bulanan', label: 'Bulanan' },
];

const PERIOD_LABEL = {
  harian: 'Harian',
  mingguan: 'Mingguan',
  bulanan: 'Bulanan',
};

const JENIS_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'Servis', label: 'Servis' },
  { value: 'Konveksi', label: 'Konveksi' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua Status' },
  { value: 'Menunggu Konfirmasi', label: 'Menunggu Konfirmasi' },
  { value: 'Menunggu Pembayaran DP', label: 'Menunggu Pembayaran DP' },
  { value: 'Diproses', label: 'Diproses' },
  { value: 'Selesai', label: 'Selesai' },
  { value: 'Ditolak', label: 'Ditolak' },
];

const STATUS_VALUES = STATUS_OPTIONS.filter((option) => option.value !== 'all').map(
  (option) => option.value,
);

const STATUS_BADGE_VARIANT = {
  'Menunggu Konfirmasi': 'neutral',
  'Menunggu Pembayaran DP': 'quiet',
  Diproses: 'outline',
  Selesai: 'solid',
  Ditolak: 'quiet',
};

const FALLBACK_SUB_LAYANAN = {
  Servis: [
    'Install ulang Windows 7, 8, 8.1, 10, 11 (include basic aplikasi)',
    'Tuneup / Maintenance Laptop',
    'Cleaning Hardware Komputer / Laptop',
    'Pemasangan SSD + Install OS (jasa pasang, unit dari pelanggan)',
    'Servis Baterai Laptop',
    'Servis Keyboard Laptop',
    'Servis Mesin / Mainboard Laptop',
    'Servis Printer',
    'Service Hard HP',
    'Service Mid HP',
    'Service Minor HP',
  ],
};

// Daftar resmi Konveksi, diambil langsung dari KONVEKSI_CATALOG di halaman /konveksi.
const KONVEKSI_SUB_ORDER = [
  'konveksi-kaos-angkatan-event',
  'konveksi-jaket-hoodie-rompi',
  'konveksi-pdh-kemeja-organisasi',
  'konveksi-lanyard-id-card',
];
const KONVEKSI_SUB_LAYANAN = KONVEKSI_SUB_ORDER.flatMap((id) => {
  const item = KONVEKSI_CATALOG.find((entry) => entry.id_layanan === id);
  return item ? [item.nama_layanan] : [];
});

function normalizeKonveksiName(name) {
  const value = String(name ?? '').toLowerCase();
  if (!value) return '';
  if (/kaos|t-shirt|tshirt/.test(value)) return 'Kaos Angkatan / Event';
  if (/jaket|hoodie|rompi|sweater|crewneck/.test(value)) return 'Jaket / Hoodie / Rompi';
  if (/pdh|kemeja|organisasi|seragam|polo/.test(value)) return 'PDH / Kemeja Organisasi';
  if (/lanyard|id\s*card|idcard|tali/.test(value)) return 'Lanyard & ID Card';
  return '';
}

const DAY_LABELS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const HOUR_BLOCKS = ['08–10', '10–12', '12–14', '14–16', '16–18', '18–20', '20–22', '22–08'];
const WEEKDAY_INDEX = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
const SESI_WINDOW = { Pagi: '09.00–12.00', Siang: '13.00–15.30', Sore: '15.30–17.30' };
const SESI_RANK = { Pagi: 0, Siang: 1, Sore: 2 };

const DATE_PARTS_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Makassar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const DAY_LABEL_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'UTC',
  day: '2-digit',
  month: 'short',
});

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'UTC',
  month: 'short',
  year: '2-digit',
});

const ORDER_CLOCK_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Makassar',
  weekday: 'short',
  hour: '2-digit',
  hourCycle: 'h23',
});

function parseIsoDate(value) {
  const normalized = String(value ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return null;
  const date = new Date(`${normalized}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isoFromDate(date) {
  return date.toISOString().slice(0, 10);
}

function todayIso() {
  const parts = Object.fromEntries(
    DATE_PARTS_FORMATTER.formatToParts(new Date()).map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function addDays(iso, amount) {
  const date = parseIsoDate(iso);
  if (!date) return '';
  date.setUTCDate(date.getUTCDate() + amount);
  return isoFromDate(date);
}

function formatDayLabel(iso) {
  const date = parseIsoDate(iso);
  return date ? DAY_LABEL_FORMATTER.format(date) : iso;
}

function formatMonthKey(key) {
  const date = parseIsoDate(`${key}-01`);
  return date ? MONTH_LABEL_FORMATTER.format(date) : key;
}

function formatDuration(milliseconds) {
  const safe = Math.max(0, Number(milliseconds) || 0);
  const minutes = Math.floor(safe / 60000);
  if (minutes < 60) return `${minutes} menit`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam`;
  const days = Math.floor(hours / 24);
  const remainder = hours % 24;
  return remainder > 0 ? `${days} hari ${remainder} jam` : `${days} hari`;
}

function normalizeJenis(order) {
  const value = String(order?.jenis_layanan ?? '').trim().toLowerCase();
  if (value === 'servis') return 'Servis';
  if (value === 'konveksi') return 'Konveksi';
  return '';
}

function parseItemArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function getOrderItems(order) {
  const jenis = normalizeJenis(order);
  const names = new Set();
  for (const item of parseItemArray(order?.daftar_layanan)) {
    const raw = item?.nama ?? item?.nama_layanan;
    if (!raw) continue;
    const trimmed = String(raw).trim();
    if (!trimmed) continue;
    const name = jenis === 'Konveksi' ? normalizeKonveksiName(trimmed) : trimmed;
    if (name) names.add(name);
  }
  if (names.size === 0 && order?.nama_layanan) {
    const trimmed = String(order.nama_layanan).trim();
    const name = jenis === 'Konveksi' ? normalizeKonveksiName(trimmed) : trimmed;
    if (name) names.add(name);
  }
  return [...names].filter(Boolean);
}

function getOrderDate(order) {
  const date = String(order?.tanggal_pesan ?? '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '';
}

function getAgendaDate(order) {
  const date = String(order?.tanggal_rencana ?? order?.slot_tanggal ?? '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '';
}

function matchesSubLayanan(order, selectedSub) {
  if (!selectedSub || selectedSub === 'all') return true;
  const separator = selectedSub.indexOf('|');
  if (separator < 0) return true;
  const jenis = selectedSub.slice(0, separator);
  const name = selectedSub.slice(separator + 1);
  return normalizeJenis(order) === jenis && getOrderItems(order).includes(name);
}

function startOfWeek(iso) {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  const offset = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - offset);
  return isoFromDate(date);
}

function buildTrendBuckets(orders, period) {
  const buckets = new Map();

  for (const order of orders) {
    const date = getOrderDate(order);
    if (!date) continue;

    let key = date;
    let label = formatDayLabel(date);

    if (period === 'mingguan') {
      key = startOfWeek(date);
      label = formatDayLabel(key);
    } else if (period === 'bulanan') {
      key = date.slice(0, 7);
      label = formatMonthKey(key);
    }

    if (!buckets.has(key)) {
      buckets.set(key, { key, label, servis: 0, konveksi: 0 });
    }
    const bucket = buckets.get(key);
    if (normalizeJenis(order) === 'Servis') bucket.servis += 1;
    else if (normalizeJenis(order) === 'Konveksi') bucket.konveksi += 1;
  }

  return [...buckets.values()].sort((a, b) => a.key.localeCompare(b.key));
}

function hourBlockIndex(hour) {
  if (hour >= 22 || hour < 8) return 7;
  if (hour < 10) return 0;
  if (hour < 12) return 1;
  if (hour < 14) return 2;
  if (hour < 16) return 3;
  if (hour < 18) return 4;
  if (hour < 20) return 5;
  return 6;
}

function buildHeatmap(orders) {
  const matrix = DAY_LABELS.map(() => HOUR_BLOCKS.map(() => 0));
  let max = 0;
  let peak = null;

  for (const order of orders) {
    if (!order?.created_at) continue;
    const createdAt = new Date(order.created_at);
    if (Number.isNaN(createdAt.getTime())) continue;

    const parts = Object.fromEntries(
      ORDER_CLOCK_FORMATTER.formatToParts(createdAt).map((part) => [part.type, part.value]),
    );
    const dayIndex = WEEKDAY_INDEX[parts.weekday];
    const hour = Number(parts.hour);
    if (dayIndex === undefined || !Number.isInteger(hour)) continue;

    const blockIndex = hourBlockIndex(hour);
    matrix[dayIndex][blockIndex] += 1;
    const count = matrix[dayIndex][blockIndex];
    if (count > max) {
      max = count;
      peak = { dayIndex, blockIndex, count };
    }
  }

  return { matrix, max, peak };
}

function MetricCard({ label, value, hint, icon: Icon, loading = false }) {
  return (
    <div className="min-w-0 rounded-2xl border border-hairline bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium leading-snug text-muted">{label}</p>
        {Icon ? (
          <Icon size={16} strokeWidth={1.75} className="shrink-0 text-quiet" aria-hidden="true" />
        ) : null}
      </div>
      {loading ? (
        <div className="mt-3 h-9 w-24 animate-[pulse_1.2s_ease-in-out_infinite] rounded-lg bg-backing" />
      ) : (
        <p className="mt-2 font-mono text-3xl font-medium leading-tight tracking-[-0.02em] tabular-nums">
          {value}
        </p>
      )}
      <p className="mt-1.5 min-h-10 break-words text-[0.8125rem] leading-relaxed text-muted">
        {loading ? 'Memuat angka...' : hint}
      </p>
    </div>
  );
}

function Panel({ title, description, children, className }) {
  return (
    <section
      className={cn('w-full min-w-0 rounded-2xl border border-hairline bg-surface p-5', className)}
      aria-label={title}
    >
      <h2 className="text-base font-medium leading-snug">{title}</h2>
      {description ? (
        <p className="mt-1 max-w-[75ch] text-[0.8125rem] leading-relaxed text-muted">
          {description}
        </p>
      ) : null}
      {children}
    </section>
  );
}

function EmptyPanel({ children }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-hairline px-4 py-8 text-center text-[0.8125rem] leading-relaxed text-muted">
      {children}
    </div>
  );
}

function TrendChart({ buckets, period }) {
  const [activeIndex, setActiveIndex] = useState(null);

  if (buckets.length === 0) {
    return <EmptyPanel>Tidak ada pesanan pada kombinasi filter dan periode ini.</EmptyPanel>;
  }

  const max = Math.max(...buckets.map((bucket) => Math.max(bucket.servis, bucket.konveksi)), 1);
  const active = activeIndex === null ? null : buckets[activeIndex];

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs font-medium text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: CHART_NAVY }}
              aria-hidden="true"
            />
            Servis
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: CHART_ORANGE }}
              aria-hidden="true"
            />
            Konveksi
          </span>
        </div>
        <p
          className="min-h-10 rounded-xl border border-hairline bg-[var(--surface)] px-3 py-2 text-xs leading-relaxed text-muted"
          aria-live="polite"
        >
          {active
            ? `${active.label}: Servis ${active.servis} pesanan, Konveksi ${active.konveksi} pesanan.`
            : 'Arahkan kursor atau fokuskan batang untuk melihat angka.'}
        </p>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted xl:hidden">
        Geser grafik ke samping untuk melihat seluruh periode.
      </p>

      <div className="mt-3 overflow-x-auto xl:mt-5">
        <div
          className="flex h-64 min-w-full items-end gap-3 border-b border-hairline pb-2"
          role="img"
          aria-label={`Tren jumlah pesanan per ${PERIOD_LABEL[period]}, dipisah Servis dan Konveksi.`}
          onMouseLeave={() => setActiveIndex(null)}
        >
          {buckets.map((bucket, index) => (
            <div
              key={bucket.key}
              className="flex min-w-12 flex-1 flex-col items-center gap-2"
            >
              <div className="flex h-52 w-full items-end justify-center gap-1">
                <div
                  tabIndex={0}
                  className="flex h-full w-5 max-w-6 cursor-help items-end rounded-t-sm outline-offset-4"
                  aria-label={`${bucket.label}, Servis ${bucket.servis} pesanan`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                >
                  <div
                    className="w-full rounded-t-sm transition-opacity hover:opacity-80"
                    style={{
                      height: bucket.servis ? `max(${(bucket.servis / max) * 100}%, 6px)` : '0',
                      backgroundColor: CHART_NAVY,
                    }}
                  />
                </div>
                <div
                  tabIndex={0}
                  className="flex h-full w-5 max-w-6 cursor-help items-end rounded-t-sm outline-offset-4"
                  aria-label={`${bucket.label}, Konveksi ${bucket.konveksi} pesanan`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                >
                  <div
                    className="w-full rounded-t-sm transition-opacity hover:opacity-80"
                    style={{
                      height: bucket.konveksi
                        ? `max(${(bucket.konveksi / max) * 100}%, 6px)`
                        : '0',
                      backgroundColor: CHART_ORANGE,
                    }}
                  />
                </div>
              </div>
              <span className="whitespace-nowrap text-[0.6875rem] leading-tight text-muted">
                {bucket.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatusDonut({ groups, total }) {
  if (total === 0) {
    return <EmptyPanel>Tidak ada pesanan pada kombinasi filter ini.</EmptyPanel>;
  }

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = groups
    .filter((group) => group.value > 0)
    .reduce((accumulator, group) => {
      const previous = accumulator[accumulator.length - 1];
      const offset = previous ? previous.offset + previous.length : 0;
      const length = (group.value / total) * circumference;
      return [...accumulator, { ...group, length, offset }];
    }, []);

  return (
    <div className="mt-4 grid gap-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center">
      <div className="relative mx-auto h-40 w-40">
        <svg
          viewBox="0 0 160 160"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={groups
            .map((group) => `${group.label} ${group.value} pesanan`)
            .join(', ')}
        >
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="var(--backing)"
            strokeWidth="18"
          />
          {segments.map((segment) => (
            <circle
              key={segment.key}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="18"
              strokeDasharray={`${segment.length} ${circumference - segment.length}`}
              strokeDashoffset={-segment.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="font-mono text-3xl font-medium leading-none tabular-nums">{total}</span>
          <span className="mt-1 text-xs leading-tight text-muted">pesanan</span>
        </div>
      </div>

      <div className="grid gap-3">
        {groups.map((group) => {
          const percent = total > 0 ? Math.round((group.value / total) * 100) : 0;
          return (
            <div key={group.key}>
              <div className="flex items-center justify-between gap-3 text-sm leading-snug">
                <span className="inline-flex min-w-0 items-center gap-2 font-medium">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: group.color }}
                    aria-hidden="true"
                  />
                  <span>{group.label}</span>
                </span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
                  {group.value} · {percent}%
                </span>
              </div>
              <ul className="mt-1 grid list-none gap-1 pl-4">
                {group.parts.map((part) => {
                  const partPercent = total > 0 ? Math.round((part.value / total) * 100) : 0;
                  return (
                    <li
                      key={part.label}
                      className="flex items-center justify-between gap-3 text-xs leading-snug text-muted"
                    >
                      <span>{part.label}</span>
                      <span className="shrink-0 font-mono tabular-nums">
                        {part.value} · {partPercent}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TopSubLayananChart({ rows }) {
  if (rows.length === 0) {
    return <EmptyPanel>Tidak ada item sub-layanan pada pesanan yang lolos filter.</EmptyPanel>;
  }

  const max = Math.max(...rows.map((row) => row.count), 1);

  return (
    <ul className="mt-4 grid max-h-[22rem] list-none gap-3 overflow-y-auto pr-1">
      {rows.map((row) => (
        <li key={row.key} className="grid gap-1.5">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <span className="min-w-0 break-words text-sm font-medium leading-snug">
                {row.name}
              </span>
              <Badge variant={row.jenis === 'Servis' ? 'outline' : 'neutral'}>{row.jenis}</Badge>
            </div>
            <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
              {row.count} pesanan
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-backing" aria-hidden="true">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max((row.count / max) * 100, 3)}%`,
                backgroundColor: row.jenis === 'Servis' ? CHART_NAVY : CHART_ORANGE,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Heatmap({ heatmap }) {
  const [activeCell, setActiveCell] = useState(null);
  const { matrix, max, peak } = heatmap;
  const mediumThreshold = max > 0 ? Math.ceil(max / 2) : 0;

  return (
    <div className="mt-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-separate border-spacing-1">
          <caption className="sr-only">
            Jumlah pesanan masuk per hari dan blok jam dalam zona waktu WITA
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-20 pb-1 text-left text-xs font-medium text-muted">
                Hari
              </th>
              {HOUR_BLOCKS.map((block) => (
                <th
                  key={block}
                  scope="col"
                  className="pb-1 text-center font-mono text-[0.6875rem] font-medium leading-tight text-muted"
                >
                  {block}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAY_LABELS.map((day, dayIndex) => (
              <tr key={day}>
                <th
                  scope="row"
                  className="pr-2 text-left text-xs font-medium leading-tight text-muted"
                >
                  {day}
                </th>
                {HOUR_BLOCKS.map((block, blockIndex) => {
                  const count = matrix[dayIndex][blockIndex];
                  const isPeak = count > 0 && count === max;
                  const isMedium = count > 0 && !isPeak && count >= mediumThreshold;
                  const isLow = count > 0 && !isPeak && !isMedium;
                  return (
                    <td key={block}>
                      <div
                        className={cn(
                          'flex h-10 items-center justify-center rounded-lg border text-sm transition-colors',
                          count === 0 && 'border-hairline bg-[var(--backing)]/50 text-quiet',
                          isLow && 'border-transparent bg-[#1E3A5F]/25 text-ink',
                          isMedium && 'border-transparent bg-[#1E3A5F]/65 text-ink',
                          isPeak && 'border-[#F97316] bg-[#F97316] text-white',
                        )}
                        title={`${day} ${block}: ${count} pesanan`}
                        aria-label={`${day} ${block}, ${count} pesanan`}
                        onMouseEnter={() =>
                          setActiveCell({ day, block, count, isPeak, isMedium })
                        }
                        onMouseLeave={() => setActiveCell(null)}
                      >
                        {isPeak ? (
                          <span className="inline-flex min-w-6 items-center justify-center rounded-md bg-[#7C2D12] px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-white">
                            {count}
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'font-mono text-xs tabular-nums',
                              isLow || isMedium ? 'font-medium text-ink' : 'text-quiet',
                            )}
                          >
                            {count}
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-muted sm:hidden">
        Geser heatmap ke samping untuk melihat seluruh blok jam.
      </p>

      <div className="mt-3 min-h-10 rounded-xl border border-hairline bg-[var(--surface)] px-3 py-2 text-xs leading-relaxed text-muted">
        {activeCell
          ? `${activeCell.day} ${activeCell.block}: ${activeCell.count} pesanan${
              activeCell.isPeak ? ' (kepadatan puncak)' : activeCell.isMedium ? ' (kepadatan sedang)' : ''
            }.`
          : 'Arahkan kursor ke sel untuk membaca kepadatan pesanan pada hari dan blok jam tersebut.'}
      </div>

      <p className="mt-3 text-sm leading-relaxed">
        {peak && peak.count > 0 ? (
          <>
            Puncak pesanan masuk terjadi pada hari{' '}
            <strong className="font-semibold">{DAY_LABELS[peak.dayIndex]}</strong> pukul{' '}
            <strong className="font-semibold">{HOUR_BLOCKS[peak.blockIndex]}</strong> ({peak.count}{' '}
            pesanan). Prioritaskan respons CP pada blok ini.
          </>
        ) : (
          'Belum ada pesanan pada rentang filter ini, jadi belum ada blok jam sibuk yang bisa disimpulkan.'
        )}
      </p>
    </div>
  );
}

function ScheduleTable({ orders }) {
  if (orders.length === 0) {
    return (
      <div className="mt-4 rounded-xl border border-dashed border-hairline px-4 py-8 text-center">
        <CalendarDays
          size={20}
          strokeWidth={1.75}
          className="mx-auto text-quiet"
          aria-hidden="true"
        />
        <p className="mt-2 text-sm font-medium">Tidak ada jadwal servis dalam 7 hari ke depan.</p>
        <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
          Jadwal akan muncul otomatis saat pesanan servis memiliki tanggal rencana datang pada H+0
          sampai H+7 dan belum selesai atau ditolak.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <p className="mb-2 text-xs leading-relaxed text-muted xl:hidden">
        Geser tabel ke samping untuk melihat seluruh kolom.
      </p>
      <Table className="min-w-[900px]">
        <caption className="sr-only">
          Jadwal servis 7 hari ke depan, diurutkan berdasarkan tanggal dan sesi kedatangan.
        </caption>
        <TableHeader>
          <TableRow>
            <TableHead>Tanggal &amp; Sesi</TableHead>
            <TableHead>Kode Tiket</TableHead>
            <TableHead>Nama Pelanggan</TableHead>
            <TableHead>Perangkat &amp; Sub-Layanan Servis</TableHead>
            <TableHead>Estimasi Pengerjaan</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => {
            const sesiWindow = SESI_WINDOW[order.sesi_kedatangan];
            const sesi = order.sesi_kedatangan
              ? sesiWindow
                ? `${order.sesi_kedatangan} · ${sesiWindow}`
                : order.sesi_kedatangan
              : 'Sesi belum dipilih';
            const items = getOrderItems(order);
            return (
              <TableRow key={order.kode_pesanan}>
                <TableCell className="min-w-40 align-top">
                  <p className="font-medium leading-snug">
                    {formatTanggalPendek(getAgendaDate(order))}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-muted">{sesi}</p>
                  <p className="mt-0.5 text-xs leading-snug text-quiet">
                    {order.jadwal_konfirmasi
                      ? `Konfirmasi teknisi: ${order.jadwal_konfirmasi}`
                      : 'Jam pasti menunggu konfirmasi teknisi'}
                  </p>
                </TableCell>
                <TableCell className="align-top">
                  <span className="whitespace-nowrap font-mono text-xs tabular-nums">
                    {order.kode_pesanan}
                  </span>
                </TableCell>
                <TableCell className="min-w-36 align-top">
                  <p className="font-medium leading-snug">{order.nama_customer}</p>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-muted">
                    {order.no_telepon || '-'}
                  </p>
                </TableCell>
                <TableCell className="min-w-52 align-top">
                  <p className="text-xs font-medium leading-snug text-muted">
                    {order.perangkat || 'Perangkat belum diisi'}
                  </p>
                  <p className="mt-1 break-words text-sm leading-snug">
                    {items.length > 0 ? items.join(', ') : 'Sub-layanan belum tercatat'}
                  </p>
                </TableCell>
                <TableCell className="min-w-36 align-top text-sm leading-snug">
                  {order.estimasi_hari
                    ? `± ${order.estimasi_hari} hari kerja`
                    : 'Menunggu konfirmasi teknisi'}
                </TableCell>
                <TableCell className="align-top">
                  <Badge variant={STATUS_BADGE_VARIANT[order.status] || 'neutral'}>
                    {order.status}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <p className="mt-2 px-3 text-xs leading-relaxed text-muted">
        Diurutkan dari tanggal dan sesi kedatangan terdekat. Rentang tanggal di filter atas tidak
        membatasi tabel ini.
      </p>
    </div>
  );
}

function QrisSettingsCard() {
  const [settings, setSettings] = useState(null);
  const [merchant, setMerchant] = useState('INFORSA STORE');
  const [rekening, setRekening] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const previewRef = useRef('');

  useEffect(() => {
    let alive = true;
    api
      .get('/pengaturan/qris')
      .then((response) => {
        if (!alive) return;
        setSettings(response.data);
        setMerchant(response.data?.nama_merchant || 'INFORSA STORE');
        setRekening(response.data?.rekening_alternatif || '');
      })
      .catch((error) => {
        if (alive) setStatus({ type: 'error', text: getApiError(error, 'QRIS gagal dimuat.') });
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function handleFile(event) {
    const picked = event.target.files?.[0] || null;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = '';
    if (!picked) {
      setFile(null);
      setPreview('');
      return;
    }
    const dotIndex = picked.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? picked.name.slice(dotIndex).toLowerCase() : '';
    if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
      setStatus({ type: 'error', text: 'Format QRIS harus JPG, JPEG, PNG, atau WEBP.' });
      event.target.value = '';
      setFile(null);
      setPreview('');
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      setStatus({ type: 'error', text: 'Ukuran gambar QRIS maksimal 5 MB.' });
      event.target.value = '';
      setFile(null);
      setPreview('');
      return;
    }
    previewRef.current = URL.createObjectURL(picked);
    setPreview(previewRef.current);
    setFile(picked);
    setStatus({ type: '', text: '' });
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const formData = new FormData();
      formData.append('nama_merchant', merchant.trim() || 'INFORSA STORE');
      formData.append('rekening_alternatif', rekening.trim());
      if (file) formData.append('qris', file);
      const response = await api.post('/pengaturan/qris', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSettings(response.data);
      setFile(null);
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = '';
      setPreview('');
      setStatus({ type: 'ok', text: 'Pengaturan QRIS tersimpan.' });
    } catch (error) {
      setStatus({ type: 'error', text: getApiError(error, 'QRIS gagal disimpan.') });
    } finally {
      setSaving(false);
    }
  }

  const qrisUrl = getAssetUrl(settings?.qris_url || '');

  return (
    <section
      className="w-full min-w-0 rounded-2xl border border-hairline bg-surface p-5"
      aria-labelledby="qris-settings-title"
    >
      <h2 id="qris-settings-title" className="text-base font-medium leading-snug">
        Pengaturan QRIS INFORSA STORE
      </h2>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
        Gambar ini tampil di tiket konveksi yang menunggu pembayaran DP.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-hairline bg-canvas p-2">
          {loading ? (
            <div className="aspect-square animate-[pulse_1.2s_ease-in-out_infinite] rounded-lg bg-surface" />
          ) : qrisUrl ? (
            <img
              className="mx-auto block h-auto w-full max-w-[240px]"
              src={qrisUrl}
              alt="Pratinjau QRIS toko"
              width={720}
              height={720}
              loading="lazy"
            />
          ) : (
            <p className="p-4 text-center text-sm text-muted">QRIS belum tersedia.</p>
          )}
          {settings?.qris_placeholder ? (
            <p className="mt-2 text-center text-xs leading-relaxed text-muted">
              Masih placeholder. Unggah QRIS resmi.
            </p>
          ) : null}
        </div>

        <form onSubmit={submit} className="grid gap-3" noValidate>
          <div>
            <Label htmlFor="qris-merchant">Nama Merchant</Label>
            <Input
              id="qris-merchant"
              type="text"
              maxLength={120}
              value={merchant}
              onChange={(event) => setMerchant(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="qris-rekening">Rekening Alternatif (opsional)</Label>
            <Input
              id="qris-rekening"
              type="text"
              maxLength={300}
              placeholder="Contoh: BCA 1234567890 a.n. INFORSA STORE"
              value={rekening}
              onChange={(event) => setRekening(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="qris-file">Gambar QRIS</Label>
            <label
              className="flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-hairline bg-canvas p-4 text-center text-muted transition-colors hover:border-ink/35 hover:text-ink"
              htmlFor="qris-file"
            >
              <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
              <span className="text-sm font-medium">
                {file ? file.name : 'Pilih gambar QRIS'}
              </span>
              <span className="text-[0.8125rem] leading-relaxed">
                JPG, JPEG, PNG, WEBP · maks 5 MB
              </span>
              <input
                id="qris-file"
                className="sr-only"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleFile}
              />
            </label>
            {preview ? (
              <div className="mt-2 max-w-[200px] overflow-hidden rounded-xl border border-hairline bg-canvas">
                <img className="h-auto w-full" src={preview} alt="Pratinjau QRIS baru" />
              </div>
            ) : null}
          </div>

          {status.text ? (
            <p
              className={cn(
                'text-sm font-medium',
                status.type === 'error' ? 'text-red-500' : 'text-muted',
              )}
              role="status"
            >
              {status.text}
            </p>
          ) : null}

          <Button type="submit" variant="specular" disabled={saving || loading}>
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan QRIS'}
          </Button>
        </form>
      </div>
    </section>
  );
}

export default function OverviewView({ navigate }) {
  const [orders, setOrders] = useState([]);
  const [layanan, setLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [datePreset, setDatePreset] = useState('all');
  const [filterJenis, setFilterJenis] = useState('all');
  const [selectedSub, setSelectedSub] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [period, setPeriod] = useState('harian');

  const fetchOverview = useCallback(async () => {
    const [ordersResponse, layananResponse] = await Promise.all([
      api.get('/pesanan'),
      api.get('/layanan').catch(() => ({ data: [] })),
    ]);
    const payload = ordersResponse.data;
    const orderRows = Array.isArray(payload) ? payload : payload?.data;
    return {
      orderRows: Array.isArray(orderRows) ? orderRows : [],
      layananRows: Array.isArray(layananResponse.data) ? layananResponse.data : [],
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchOverview();
      setOrders(result.orderRows);
      setLayanan(result.layananRows);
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
  }, [fetchOverview, navigate]);

  useEffect(() => {
    let alive = true;
    fetchOverview()
      .then((result) => {
        if (!alive) return;
        setOrders(result.orderRows);
        setLayanan(result.layananRows);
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
  }, [fetchOverview, navigate]);

  function applyPreset(preset) {
    const today = todayIso();
    setDatePreset(preset);
    if (preset === '7') {
      setDateFrom(addDays(today, -6));
      setDateTo(today);
    } else if (preset === '30') {
      setDateFrom(addDays(today, -29));
      setDateTo(today);
    } else if (preset === 'month') {
      setDateFrom(`${today.slice(0, 7)}-01`);
      setDateTo(today);
    } else {
      setDateFrom('');
      setDateTo('');
    }
  }

  const subGroups = useMemo(() => {
    const sets = { Servis: new Set(), Konveksi: new Set() };

    for (const row of layanan) {
      const jenis = normalizeJenis(row);
      if (!jenis) continue;
      const raw = row?.nama_layanan ? String(row.nama_layanan).trim() : '';
      if (!raw) continue;
      const name = jenis === 'Konveksi' ? normalizeKonveksiName(raw) : raw;
      if (name) sets[jenis].add(name);
    }

    for (const order of orders) {
      const jenis = normalizeJenis(order);
      if (!jenis) continue;
      for (const name of getOrderItems(order)) sets[jenis].add(name);
    }

    return ['Servis', 'Konveksi']
      .filter((jenis) => filterJenis === 'all' || filterJenis === jenis)
      .map((jenis) => {
        if (jenis === 'Konveksi') {
          return { jenis, names: [...KONVEKSI_SUB_LAYANAN] };
        }
        const names = [...sets.Servis].filter(Boolean).sort((a, b) => a.localeCompare(b, 'id'));
        return {
          jenis,
          names: names.length > 0 ? names : FALLBACK_SUB_LAYANAN.Servis,
        };
      });
  }, [layanan, orders, filterJenis]);

  const effectiveSub = useMemo(() => {
    if (selectedSub === 'all') return 'all';
    const exists = subGroups.some((group) =>
      group.names.some((name) => `${group.jenis}|${name}` === selectedSub),
    );
    return exists ? selectedSub : 'all';
  }, [selectedSub, subGroups]);

  const dateInvalid = Boolean(dateFrom && dateTo && dateFrom > dateTo);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (filterJenis !== 'all' && normalizeJenis(order) !== filterJenis) return false;
      if (filterStatus !== 'all' && order.status !== filterStatus) return false;
      if (!matchesSubLayanan(order, effectiveSub)) return false;

      if (dateFrom || dateTo) {
        const orderDate = getOrderDate(order);
        if (!orderDate) return false;
        if (dateFrom && orderDate < dateFrom) return false;
        if (dateTo && orderDate > dateTo) return false;
      }
      return true;
    });
  }, [orders, filterJenis, filterStatus, effectiveSub, dateFrom, dateTo]);

  const stats = useMemo(() => {
    const total = filteredOrders.length;
    const statusCounts = Object.fromEntries(STATUS_VALUES.map((value) => [value, 0]));
    let servisTotal = 0;
    let konveksiTotal = 0;

    for (const order of filteredOrders) {
      if (order.status in statusCounts) statusCounts[order.status] += 1;
      const jenis = normalizeJenis(order);
      if (jenis === 'Servis') servisTotal += 1;
      else if (jenis === 'Konveksi') konveksiTotal += 1;
    }

    const pendingOrders = filteredOrders.filter(
      (order) => order.status === 'Menunggu Konfirmasi',
    );
    // Waktu tunggu dihitung dari jam render agar angka mengikuti data terbaru.
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    const waits = pendingOrders
      .map((order) => {
        const createdAt = new Date(order.created_at).getTime();
        return Number.isFinite(createdAt) ? Math.max(0, now - createdAt) : null;
      })
      .filter((value) => value !== null);
    const averageWait =
      waits.length > 0 ? waits.reduce((sum, value) => sum + value, 0) / waits.length : 0;
    const longestWait = waits.length > 0 ? Math.max(...waits) : 0;

    const statusGroups = [
      {
        key: 'menunggu',
        label: 'Menunggu',
        color: CHART_NAVY,
        value: statusCounts['Menunggu Konfirmasi'] + statusCounts['Menunggu Pembayaran DP'],
        parts: [
          { label: 'Menunggu Konfirmasi', value: statusCounts['Menunggu Konfirmasi'] },
          { label: 'Menunggu Pembayaran DP', value: statusCounts['Menunggu Pembayaran DP'] },
        ],
      },
      {
        key: 'diproses',
        label: 'Diproses / Selesai',
        color: CHART_ORANGE,
        value: statusCounts.Diproses + statusCounts.Selesai,
        parts: [
          { label: 'Diproses', value: statusCounts.Diproses },
          { label: 'Selesai', value: statusCounts.Selesai },
        ],
      },
      {
        key: 'ditolak',
        label: 'Ditolak',
        color: CHART_NEUTRAL,
        value: statusCounts.Ditolak,
        parts: [{ label: 'Ditolak', value: statusCounts.Ditolak }],
      },
    ];

    return {
      total,
      servisTotal,
      konveksiTotal,
      statusCounts,
      pendingCount: pendingOrders.length,
      averageWait,
      longestWait,
      activeQueue:
        statusCounts.Diproses + statusCounts['Menunggu Pembayaran DP'],
      statusGroups,
    };
  }, [filteredOrders]);

  const trendBuckets = useMemo(
    () => buildTrendBuckets(filteredOrders, period),
    [filteredOrders, period],
  );

  const topSubLayanan = useMemo(() => {
    const rows = new Map();
    for (const order of filteredOrders) {
      const jenis = normalizeJenis(order);
      if (!jenis) continue;
      for (const name of getOrderItems(order)) {
        const key = `${jenis}|${name}`;
        const existing = rows.get(key) || { key, jenis, name, count: 0 };
        existing.count += 1;
        rows.set(key, existing);
      }
    }
    return [...rows.values()].sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id'),
    );
  }, [filteredOrders]);

  const heatmap = useMemo(() => buildHeatmap(filteredOrders), [filteredOrders]);

  const agendaOrders = useMemo(() => {
    const today = todayIso();
    const end = addDays(today, 7);

    return orders
      .filter((order) => {
        if (normalizeJenis(order) !== 'Servis') return false;
        if (filterJenis !== 'all' && filterJenis !== 'Servis') return false;
        if (filterStatus !== 'all' && order.status !== filterStatus) return false;
        if (!matchesSubLayanan(order, effectiveSub)) return false;
        if (order.status === 'Ditolak' || order.status === 'Selesai') return false;

        const date = getAgendaDate(order);
        return Boolean(date) && date >= today && date <= end;
      })
      .sort((a, b) => {
        const dateCompare = getAgendaDate(a).localeCompare(getAgendaDate(b));
        if (dateCompare !== 0) return dateCompare;
        const sesiCompare =
          (SESI_RANK[a.sesi_kedatangan] ?? 9) - (SESI_RANK[b.sesi_kedatangan] ?? 9);
        if (sesiCompare !== 0) return sesiCompare;
        const jamCompare = String(a.jam_mulai || '').localeCompare(String(b.jam_mulai || ''));
        if (jamCompare !== 0) return jamCompare;
        return String(a.kode_pesanan).localeCompare(String(b.kode_pesanan));
      });
  }, [orders, filterJenis, filterStatus, effectiveSub]);

  const pendingHint =
    stats.pendingCount > 0
      ? `Rata-rata menunggu ${formatDuration(stats.averageWait)} · terlama ${formatDuration(
          stats.longestWait,
        )}.`
      : 'Tidak ada pesanan menunggu respons pada filter aktif.';

  const queueHint = `Diproses ${stats.statusCounts.Diproses} · Menunggu Pembayaran DP ${stats.statusCounts['Menunggu Pembayaran DP']}.`;

  const totalHint = `Servis ${stats.servisTotal} pesanan · Konveksi ${stats.konveksiTotal} pesanan.`;

  const agendaHint =
    agendaOrders.length > 0
      ? `Mulai ${formatTanggalPendek(getAgendaDate(agendaOrders[0]))} sampai ${formatTanggalPendek(
          getAgendaDate(agendaOrders[agendaOrders.length - 1]),
        )}.`
      : 'Tidak ada agenda servis pada H+0 sampai H+7.';

  return (
    <div className="w-full max-w-none">
      <header className="mb-6">
        <p className="mb-1.5 text-sm leading-snug text-muted">Admin · Ringkasan Operasional</p>
        <h1 className="text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-tight tracking-tight">
          Ringkasan Data
        </h1>
        <p className="mt-2 max-w-[68ch] text-[0.9375rem] leading-relaxed text-muted">
          Pantau respons CP, antrean pesanan yang menumpuk, dan agenda servis mendatang dari data
          pesanan yang masuk.
        </p>
      </header>

      <section
        className="w-full rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-3.5"
        aria-labelledby="filter-title"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="filter-title" className="text-sm font-medium leading-snug">
            Filter data
          </h2>
          <p className="text-xs leading-relaxed text-muted">
            Semua kartu dan grafik di bawah mengikuti filter ini secara langsung.
          </p>
        </div>

        <div className="mt-4 grid w-full grid-cols-1 items-end gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="min-w-0 sm:col-span-2 xl:col-span-4">
            <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <p className="mb-1.5 text-xs font-medium leading-snug text-ink">Rentang Tanggal</p>
                <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
                  {DATE_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      aria-pressed={datePreset === preset.value}
                      onClick={() => applyPreset(preset.value)}
                      className={cn(
                        'inline-flex h-10 items-center justify-center rounded-xl border px-2.5 text-xs font-medium transition-colors sm:justify-start',
                        datePreset === preset.value
                          ? 'border-ink bg-ink text-canvas'
                          : 'border-hairline bg-[var(--backing)] text-muted hover:border-ink/25 hover:text-ink',
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
                <div className="sm:w-44">
                  <Label htmlFor="date-from" className="text-xs text-muted">
                    Dari
                  </Label>
                  <Input
                    id="date-from"
                    type="date"
                    className="h-10 rounded-xl border-[var(--hairline)] bg-[var(--backing)] text-sm"
                    value={dateFrom}
                    max={dateTo || undefined}
                    onChange={(event) => {
                      setDateFrom(event.target.value);
                      setDatePreset('custom');
                    }}
                  />
                </div>
                <div className="sm:w-44">
                  <Label htmlFor="date-to" className="text-xs text-muted">
                    Sampai
                  </Label>
                  <Input
                    id="date-to"
                    type="date"
                    className="h-10 rounded-xl border-[var(--hairline)] bg-[var(--backing)] text-sm"
                    value={dateTo}
                    min={dateFrom || undefined}
                    onChange={(event) => {
                      setDateTo(event.target.value);
                      setDatePreset('custom');
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2">
            <p
              id="filter-jenis-label"
              className="text-xs font-medium text-[var(--text-muted)] leading-none"
            >
              Jenis Layanan
            </p>
            <div
              className="grid h-11 w-full grid-cols-3 items-center gap-1 rounded-xl border border-[var(--hairline)] bg-[var(--backing)] p-1"
              role="group"
              aria-labelledby="filter-jenis-label"
            >
              {JENIS_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={filterJenis === option.value}
                  onClick={() => {
                    setFilterJenis(option.value);
                    setSelectedSub('all');
                  }}
                  className={cn(
                    'flex h-full w-full items-center justify-center rounded-lg text-xs font-medium transition-colors',
                    filterJenis === option.value
                      ? 'bg-ink text-canvas'
                      : 'text-muted hover:bg-ink/5 hover:text-ink',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex w-full flex-col gap-2">
            <label
              htmlFor="sub-layanan"
              className="text-xs font-medium text-[var(--text-muted)] leading-none"
            >
              Sub-Layanan
            </label>
            <Select
              id="sub-layanan"
              className="flex h-11 w-full items-center justify-between rounded-xl border border-[var(--hairline)] bg-[var(--backing)] px-3.5 pr-9 text-sm"
              value={effectiveSub}
              onChange={(event) => setSelectedSub(event.target.value)}
            >
              <option value="all">Semua Sub-Layanan</option>
              {subGroups.map((group) => (
                <optgroup key={group.jenis} label={group.jenis}>
                  {group.names.map((name) => (
                    <option key={`${group.jenis}|${name}`} value={`${group.jenis}|${name}`}>
                      {name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </div>

          <div className="flex w-full flex-col gap-2">
            <label
              htmlFor="status-pesanan"
              className="text-xs font-medium text-[var(--text-muted)] leading-none"
            >
              Status Pesanan
            </label>
            <Select
              id="status-pesanan"
              className="flex h-11 w-full items-center justify-between rounded-xl border border-[var(--hairline)] bg-[var(--backing)] px-3.5 pr-9 text-sm"
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex w-full flex-col gap-2">
            <p
              id="filter-periode-label"
              className="text-xs font-medium text-[var(--text-muted)] leading-none"
            >
              Periode Tren
            </p>
            <div
              className="grid h-11 w-full grid-cols-3 items-center gap-1 rounded-xl border border-[var(--hairline)] bg-[var(--backing)] p-1"
              role="group"
              aria-labelledby="filter-periode-label"
            >
              {PERIOD_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={period === option.value}
                  onClick={() => setPeriod(option.value)}
                  className={cn(
                    'flex h-full w-full items-center justify-center rounded-lg text-xs font-medium transition-colors',
                    period === option.value
                      ? 'bg-ink text-canvas'
                      : 'text-muted hover:bg-ink/5 hover:text-ink',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
          <p className="text-xs leading-relaxed text-muted">
            {dateInvalid
              ? 'Tanggal mulai melewati tanggal akhir. Perbaiki rentang agar data tampil.'
              : effectiveSub === 'all'
                ? 'Menampilkan seluruh sub-layanan yang sesuai.'
                : `Sub-layanan aktif: ${effectiveSub.slice(effectiveSub.indexOf('|') + 1)}.`}
          </p>
          <p className="font-mono text-xs tabular-nums text-muted">
            {loading ? 'Memuat pesanan...' : `${filteredOrders.length} pesanan cocok filter`}
          </p>
        </div>
        {dateInvalid ? (
          <p className="mt-2 text-xs font-medium text-red-500" role="alert">
            Rentang tanggal tidak valid.
          </p>
        ) : null}
      </section>

      {loadError ? (
        <div className="mt-5 rounded-xl border border-red-500/40 bg-surface p-4 text-sm" role="alert">
          <p>{loadError}</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={loadData}>
            <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
            Muat Ulang
          </Button>
        </div>
      ) : null}

      <div className="mt-5 grid w-full min-w-0 grid-cols-1 gap-5">
        <section aria-labelledby="summary-metrics-title" className="min-w-0">
          <h2 id="summary-metrics-title" className="sr-only">
            Kartu ringkasan deskriptif
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Menunggu Respons CP"
              value={loading ? '...' : String(stats.pendingCount)}
              hint={pendingHint}
              icon={Clock3}
              loading={loading}
            />
            <MetricCard
              label="Pesanan Sedang Berjalan"
              value={loading ? '...' : String(stats.activeQueue)}
              hint={queueHint}
              icon={Layers3}
              loading={loading}
            />
            <MetricCard
              label="Total Pesanan Terfilter"
              value={loading ? '...' : String(stats.total)}
              hint={totalHint}
              icon={ClipboardList}
              loading={loading}
            />
            <MetricCard
              label="Agenda Servis 7 Hari ke Depan"
              value={loading ? '...' : String(agendaOrders.length)}
              hint={agendaHint}
              icon={CalendarDays}
              loading={loading}
            />
          </div>
        </section>

        <Panel
          title="Tren Jumlah Pesanan"
          description={`Menampilkan perbandingan volume pesanan masuk Konveksi dan Servis berdasarkan pengelompokan ${PERIOD_LABEL[period]} dalam rentang filter aktif.`}
        >
          {loading ? (
            <div className="mt-4 h-64 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-backing" />
          ) : (
            <TrendChart buckets={trendBuckets} period={period} />
          )}
        </Panel>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Panel
            title="Komposisi Status Pesanan"
            description="Kelompok status dari seluruh pesanan yang lolos filter, dengan rincian tiap tahap di daftar keterangan."
          >
            {loading ? (
              <div className="mt-4 h-56 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-backing" />
            ) : (
              <StatusDonut groups={stats.statusGroups} total={stats.total} />
            )}
          </Panel>

          <Panel
            title="Sub-Layanan Paling Banyak Dipesan"
            description="Jumlah pesanan per item, terurut dari yang paling banyak. Satu pesanan servis multi-jasa dihitung pada tiap item yang dipilih."
          >
            {loading ? (
              <div className="mt-4 h-56 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-backing" />
            ) : (
              <TopSubLayananChart rows={topSubLayanan} />
            )}
          </Panel>
        </div>

        <Panel
          title="Heatmap Hari x Jam Pemesanan"
          description="Waktu masuk pesanan berdasarkan timestamp created_at dalam zona waktu WITA. Blok 22–08 menggabungkan pesanan malam hingga pagi."
        >
          {loading ? (
            <div className="mt-4 h-72 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-backing" />
          ) : (
            <Heatmap heatmap={heatmap} />
          )}
        </Panel>

        <Panel
          title="Jadwal Servis 7 Hari ke Depan"
          description="Pesanan servis aktif dengan tanggal rencana datang H+0 sampai H+7, diurutkan dari agenda terdekat."
        >
          {loading ? (
            <div className="mt-4 h-44 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-backing" />
          ) : (
            <ScheduleTable orders={agendaOrders} />
          )}
        </Panel>

        <QrisSettingsCard />
      </div>
    </div>
  );
}
