import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Laptop, RotateCw, Search, Shirt, Smartphone, Wrench } from 'lucide-react';
import api, { getApiError } from '../../api';
import { formatRupiah } from '../../format';
import { KONVEKSI_CATALOG } from '../../data/konveksiCatalog';
import { SERVIS_CATALOG, SERVIS_FILTERS } from '../../data/servisCatalog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { cn } from '../../lib/utils';

const LANE_ICONS = { Servis: Wrench, Konveksi: Shirt };
const SERVICE_ICONS = { Handphone: Smartphone, Laptop: Laptop };
const KONVEKSI_ORDER = [
  'konveksi-kaos-angkatan-event',
  'konveksi-jaket-hoodie-rompi',
  'konveksi-pdh-kemeja-organisasi',
  'konveksi-lanyard-id-card',
];

// Katalog Servis memakai SERVIS_CATALOG (26 layanan resmi INSERVICE) sebagai sumber/fallback.
export { SERVIS_CATALOG, SERVIS_FILTERS } from '../../data/servisCatalog';

export default function Katalog({ lane, route, navigate }) {
  const [services, setServices] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [subFilter, setSubFilter] = useState('Semua');
  const [searchText, setSearchText] = useState(String(route.query?.q || ''));

  const loadCatalog = useCallback(() => {
    setServices(null);
    setLoadError('');
    if (lane === 'Konveksi') {
      setServices(KONVEKSI_CATALOG);
      return;
    }
    api
      .get('/layanan', { params: { bidang: lane } })
      .then((response) => {
        const rows = Array.isArray(response.data)
          ? response.data.filter((item) => item.aktif !== false && item.jenis_layanan === lane)
          : [];
        setServices(rows.length > 0 ? rows : lane === 'Servis' ? SERVIS_CATALOG : rows);
      })
      .catch((error) => {
        if (lane === 'Servis') {
          // Fallback katalog resmi INSERVICE bila API sedang tidak dapat dijangkau.
          setServices(SERVIS_CATALOG);
          setLoadError('');
          return;
        }
        setLoadError(
          error?.response?.status === 404
            ? 'Layanan belum tersedia.'
            : getApiError(error, 'Gagal memuat daftar layanan. Coba lagi.'),
        );
        setServices([]);
      });
  }, [lane]);

  useEffect(() => {
    let alive = true;
    if (lane === 'Konveksi') {
      Promise.resolve().then(() => {
        if (!alive) return;
        setServices(KONVEKSI_CATALOG);
        setLoadError('');
      });
      return () => {
        alive = false;
      };
    }
    api
      .get('/layanan', { params: { bidang: lane } })
      .then((response) => {
        if (!alive) return;
        const rows = Array.isArray(response.data)
          ? response.data.filter((item) => item.aktif !== false && item.jenis_layanan === lane)
          : [];
        setServices(rows.length > 0 ? rows : lane === 'Servis' ? SERVIS_CATALOG : rows);
        setLoadError('');
      })
      .catch((error) => {
        if (!alive) return;
        if (lane === 'Servis') {
          // Fallback katalog resmi INSERVICE bila API sedang tidak dapat dijangkau.
          setServices(SERVIS_CATALOG);
          setLoadError('');
          return;
        }
        setLoadError(
          error?.response?.status === 404
            ? 'Layanan belum tersedia.'
            : getApiError(error, 'Gagal memuat daftar layanan. Coba lagi.'),
        );
        setServices([]);
      });

    return () => {
      alive = false;
    };
  }, [lane]);

  const loading = services === null;

  const subCategories = useMemo(() => {
    if (lane === 'Servis') return SERVIS_FILTERS;
    const subs = new Set();
    for (const service of services || []) {
      if (service.sub_kategori) subs.add(service.sub_kategori);
    }
    return ['Semua', ...[...subs].sort((a, b) => a.localeCompare(b))];
  }, [lane, services]);

  const visibleServices = useMemo(() => {
    if (!services) return [];
    const base =
      lane === 'Konveksi'
        ? [...services].sort((a, b) => {
            const ai = KONVEKSI_ORDER.indexOf(a.id_layanan);
            const bi = KONVEKSI_ORDER.indexOf(b.id_layanan);
            return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
          })
        : [...services].sort((a, b) => String(a.id_layanan).localeCompare(String(b.id_layanan)));
    const query = searchText.trim().toLowerCase();
    const searched = query
      ? base.filter(
          (service) =>
            service.nama_layanan.toLowerCase().includes(query) ||
            String(service.kode_layanan || '').toLowerCase().includes(query),
        )
      : base;

    if (lane === 'Konveksi' || subFilter === 'Semua') return searched;
    const mapped = subFilter === 'Laptop & PC' ? 'Laptop' : 'Handphone';
    return searched.filter((service) => service.kategori_perangkat === mapped);
  }, [services, searchText, subFilter, lane]);

  const LaneIcon = LANE_ICONS[lane] || Wrench;

  return (
    <div className="mx-auto w-[min(100%-2rem,80rem)] py-8 pb-16 lg:w-[min(100%-10rem,80rem)] lg:py-10">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <a
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted no-underline transition-colors hover:text-ink"
          onClick={(event) => {
            event.preventDefault();
            navigate('/');
          }}
        >
          <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          Beranda
        </a>
      </div>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">{lane}</h1>
        <p className="mt-2.5 max-w-[62ch] text-base leading-relaxed text-muted">
          {lane === 'Servis'
            ? 'Pilih layanan perbaikan handphone atau laptop, lalu tentukan tanggal rencana datang.'
            : 'Produksi seragam, kaos, jaket, dan aksesoris organisasi maupun event kampus dengan desain sesuai kebutuhan Anda.'}
        </p>
      </header>

      {lane === 'Konveksi' ? (
        <div className="mb-4">
          <div className="relative">
            <Search
              size={18}
              strokeWidth={1.75}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <Input
              id="catalog-search"
              type="search"
              className="h-11 pl-10"
              placeholder="Cari layanan konveksi..."
              aria-label="Cari layanan konveksi"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="mb-4 grid gap-3 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] md:items-end">
          <div>
            <Label htmlFor="catalog-search">Cari Layanan</Label>
            <Input
              id="catalog-search"
              type="search"
              placeholder="Nama atau kode layanan"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          {subCategories.length > 1 ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter sub kategori">
              {subCategories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-xl border px-3.5 py-2 text-sm font-medium transition-[border-color,color,background-color,transform] active:scale-[0.97]',
                    subFilter === item
                      ? 'border-ink/40 bg-surface text-ink shadow-[inset_0_0_0_1px_rgba(127,127,127,0.18)]'
                      : 'border-hairline bg-transparent text-muted hover:border-ink/30 hover:text-ink',
                  )}
                  aria-pressed={subFilter === item}
                  onClick={() => setSubFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}

      {loadError ? (
        <div className="rounded-xl border border-red-500/40 bg-surface p-4 text-sm" role="alert">
          <p>{loadError}</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={loadCatalog}>
            <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
            Muat Ulang
          </Button>
        </div>
      ) : loading ? (
        <div className="glass-panel rounded-2xl">
          <div className="rounded-[15px] bg-backing p-4 md:p-6">
            <div className="grid gap-2" aria-label="Memuat katalog layanan">
              <div className="h-16 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-canvas" />
              <div className="h-16 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-canvas" />
              <div className="h-16 animate-[pulse_1.2s_ease-in-out_infinite] rounded-xl bg-canvas" />
            </div>
          </div>
        </div>
      ) : visibleServices.length === 0 ? (
        <div className="glass-panel rounded-2xl">
          <div className="rounded-[15px] bg-backing p-4 md:p-6">
            <p className="text-sm text-muted">Tidak ada layanan yang sesuai dengan pencarian atau filter.</p>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl">
          <div className="rounded-[15px] bg-backing p-4 md:p-6">
            <div className="grid gap-2 md:grid-cols-2">
              {visibleServices.map((service) => {
                const Icon = SERVICE_ICONS[service.kategori_perangkat] || LaneIcon;
                const isStartingPrice = Boolean(
                  service.isStartingPrice ?? service.harga_mulai ?? false,
                );
                const harga = Number(service.harga ?? service.harga_rp ?? 0) || 0;
                return (
                  <button
                    key={service.id_layanan}
                    type="button"
                    className="group flex min-h-[60px] w-full items-center gap-3 rounded-xl border border-hairline bg-surface p-3 text-left text-ink transition-[border-color,background-color,transform] hover:border-ink/30 hover:bg-backing active:scale-[0.98]"
                    onClick={() => navigate(`/pesan?layanan=${encodeURIComponent(service.id_layanan)}`)}
                  >
                    <Icon
                      className="flex-none text-muted transition-[transform,color] group-hover:-rotate-6 group-hover:text-ink"
                      size={20}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.9375rem] font-medium leading-snug break-words">
                        {service.nama_layanan}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-muted">
                        {service.kode_layanan}
                        {service.keterangan_harga ? ` · ${service.keterangan_harga}` : ''}
                      </span>
                      <span className="mt-1 block text-xs font-medium leading-snug text-ink">
                        Pesan Sekarang
                      </span>
                    </span>
                    <div className="flex min-h-[33px] flex-none flex-col items-end justify-center gap-0.5">
                      {isStartingPrice ? (
                        <span className="text-[0.6875rem] font-normal leading-none text-quiet">
                          Mulai dari
                        </span>
                      ) : null}
                      <span className="whitespace-nowrap font-mono text-base font-medium leading-tight tabular-nums">
                        {harga === 0 ? 'Gratis' : formatRupiah(harga)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}