import { useEffect, useMemo, useState } from 'react';
import { Laptop, ChevronLeft, ChevronRight, Shirt, Smartphone } from 'lucide-react';
import api, { getAssetUrl } from '../../api';
import { formatTanggalDokumentasi } from '../../format';
import { Button } from '../../components/ui/button';
import { REVIEWS } from '../../data/reviews';
import { cn } from '../../lib/utils';

const DOCUMENTASI = [
  {
    id: 'ganti-layar-kipas-laptop',
    title: 'Ganti Layar & Bersihkan Kipas Laptop',
    lane: 'Servis',
    date: 'Des 2026',
    image: '/testimoni/testimoni-1.jpg',
    icon: Laptop,
    quote:
      'Layar mati dan kipas berbunyi keras, setelah diperiksa bagian ini diganti dan dirapikan. Laptop saya kembali dipakai tanpa kendala.',
  },
  {
    id: 'pdh-angkatan-sistem-informasi',
    title: 'Produksi PDH Angkatan Sistem Informasi',
    lane: 'Konveksi',
    date: 'Nov 2026',
    image: '/testimoni/testimoni-2.jpg',
    icon: Shirt,
    quote:
      'PDH angkatan Sistem Informasi diserahkan rapi, ukuran sesuai rincian, dan jahitan bersih. Panitia kami tidak perlu mengejar satu pun.',
  },
  {
    id: 'lanyard-id-card-panitia',
    title: 'Cetak Lanyard & ID Card Panitia',
    lane: 'Konveksi',
    date: 'Nov 2026',
    image: '/testimoni/testimoni-3.jpg',
    icon: Shirt,
    quote:
      'Lanyard dan ID card panitia dicetak jelas dan tahan saat acara, hasilnya sesuai mockup yang kami kirim.',
  },
  {
    id: 'baterai-port-cas-hp',
    title: 'Ganti Baterai & Port Cas HP',
    lane: 'Servis',
    date: 'Okt 2026',
    image: '/testimoni/testimoni-5.jpg',
    icon: Smartphone,
    quote:
      'Baterai yang cepat habis dan port cas bermasalah diganti; kini pengisian daya kembali stabil.',
  },
  {
    id: 'instal-ulang-ssd',
    title: 'Instal Ulang & Optimasi SSD',
    lane: 'Servis',
    date: 'Okt 2026',
    image: '/testimoni/testimoni-4.jpg',
    icon: Laptop,
    quote:
      'Laptop lambat sudah dibersihkan, diinstal ulang, dan SSD dioptimasi. Booting jadi jauh lebih cepat.',
  },
  {
    id: 'konveksi-kemeja-himpunan',
    title: 'Konveksi Kemeja Himpunan',
    lane: 'Konveksi',
    date: 'Okt 2026',
    image: '/testimoni/testimoni-6.jpg',
    icon: Shirt,
    quote:
      'Kemeja himpunan rapi, kain sesuai contoh, dan logo tidak buram. Diterima sebelum kampus dimulai.',
  },
];

const FILTERS = ['Semua', 'Servis', 'Konveksi'];

function inferLane(text) {
  const value = String(text ?? '').toLowerCase();
  if (/konveksi|pdh|kaos|lanyard|jaket|hoodie|rompi|kemeja|polo|topi/.test(value)) {
    return 'Konveksi';
  }
  if (/servis|service|laptop|handphone|hp|komputer|ssd|baterai|layar|printer/.test(value)) {
    return 'Servis';
  }
  return '';
}

function initialsFromName(name) {
  return String(name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function mapDokumentasi(item) {
  return {
    id: `api-doc-${item.id}`,
    title: item.judul,
    lane: item.bidang,
    date: item.tanggal_selesai ? formatTanggalDokumentasi(item.tanggal_selesai) : '',
    image: String(item.foto_url || '').startsWith('/uploads/')
      ? getAssetUrl(item.foto_url)
      : item.foto_url || '',
    icon: item.bidang === 'Konveksi' ? Shirt : Laptop,
    quote: item.kutipan,
  };
}

function mapUlasan(item) {
  return {
    id: `api-ulasan-${item.id}`,
    quote: item.isi_ulasan,
    name: item.nama_pelanggan,
    service: item.layanan,
    lane: inferLane(item.layanan),
    initials: initialsFromName(item.nama_pelanggan),
  };
}

function DocPhoto({ item }) {
  const [failed, setFailed] = useState(false);
  const Icon = item.icon;

  return (
    <div className="relative h-[260px] overflow-hidden rounded-lg border border-hairline bg-canvas">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-[0.8125rem] leading-snug text-muted">
        <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
        <span>Foto dokumentasi pengerjaan</span>
      </div>
      {failed ? null : (
        <img
          className="absolute inset-0 block h-full w-full object-cover"
          src={item.image}
          alt={`Dokumentasi ${item.title}`}
          width={800}
          height={520}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export default function Testimoni({ navigate }) {
  const [filter, setFilter] = useState('Semua');
  const [dokumentasi, setDokumentasi] = useState(DOCUMENTASI);
  const [reviewsData, setReviewsData] = useState(REVIEWS);

  useEffect(() => {
    let alive = true;
    Promise.all([
      api.get('/dokumentasi', { params: { status: 'approved' } }),
      api.get('/ulasan', { params: { status: 'approved' } }),
    ])
      .then(([docsResponse, ulasanResponse]) => {
        if (!alive) return;
        const docs = Array.isArray(docsResponse.data) ? docsResponse.data : [];
        const ulasan = Array.isArray(ulasanResponse.data) ? ulasanResponse.data : [];
        if (docs.length > 0) setDokumentasi(docs.map(mapDokumentasi));
        if (ulasan.length > 0) setReviewsData(ulasan.map(mapUlasan));
      })
      .catch(() => {
        // Tampilkan data bawaan bila API belum dapat dijangkau.
      });
    return () => {
      alive = false;
    };
  }, []);

  const visibleDocs =
    filter === 'Semua' ? dokumentasi : dokumentasi.filter((item) => item.lane === filter);
  const [docPage, setDocPage] = useState(0);
  const docPages = useMemo(() => {
    const pages = [];
    for (let i = 0; i < visibleDocs.length; i += 3) pages.push(visibleDocs.slice(i, i + 3));
    return pages;
  }, [visibleDocs]);
  const safeDocPage = Math.min(docPage, Math.max(0, docPages.length - 1));
  const docPageItems = docPages[safeDocPage] || [];
  const reviews = useMemo(
    () =>
      filter === 'Semua'
        ? reviewsData
        : reviewsData.filter((item) => !item.lane || item.lane === filter),
    [filter, reviewsData],
  );

  const total = reviews.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  const track = useMemo(() => [...reviews, ...reviews.slice(0, 3)], [reviews]);

  useEffect(() => {
    if (isPaused || total === 0) return undefined;
    const timer = setInterval(() => {
      setTransitionEnabled(true);
      setActiveIndex((current) => current + 1);
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused, total]);

  useEffect(() => {
    if (activeIndex < total) return undefined;
    const timer = setTimeout(() => {
      setTransitionEnabled(false);
      setActiveIndex(0);
      window.requestAnimationFrame(() => setTransitionEnabled(true));
    }, 450);
    return () => clearTimeout(timer);
  }, [activeIndex, total]);

  function changeFilter(name) {
    setFilter(name);
    setActiveIndex(0);
    setTransitionEnabled(true);
  }

  function go(event, to) {
    event.preventDefault();
    navigate(to);
  }

  return (
    <div className="w-full">
      <section
        className="mx-auto w-[min(100%-2rem,80rem)] py-8 pb-12 text-center lg:w-[min(100%-10rem,80rem)] lg:py-12"
        aria-labelledby="testimoni-hero-title"
      >
        <div className="mx-auto w-full max-w-3xl">
          <p className="mb-3 text-sm leading-snug text-quiet">REKAM JEJAK &amp; ULASAN</p>
          <h1
            id="testimoni-hero-title"
            className="text-[clamp(1.75rem,5vw,3rem)] font-semibold leading-tight tracking-[-0.025em] text-balance"
          >
            Bukti pengerjaan dan cerita dari mahasiswa Unmul.
          </h1>
          <p className="mx-auto mt-3 max-w-[600px] text-base leading-relaxed text-quiet">
            Dokumentasi asli hasil servis laptop, HP, serta produksi konveksi yang selesai
            dikerjakan di loket INFORSA STORE.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button type="button" variant="specular" onClick={() => navigate('/servis')}>
              Pesan Layanan
            </Button>
            <Button asChild variant="outline">
              <a href="/konveksi" onClick={(event) => go(event, '/konveksi')}>
                Lihat Konveksi
              </a>
            </Button>
          </div>

          <div
            className="mt-4 flex flex-wrap justify-center gap-2 border-t border-hairline pt-4"
            role="group"
            aria-label="Filter kategori"
          >
            {FILTERS.map((name) => {
              const active = filter === name;
              return (
                <button
                  key={name}
                  type="button"
                  className={cn(
                    'min-h-11 rounded-xl border px-3 py-2 text-sm font-medium transition-[background-color,border-color,transform] active:scale-[0.97]',
                    active
                      ? 'border-ink/35 bg-ink/[0.06] text-ink'
                      : 'border-hairline bg-transparent text-ink hover:border-ink/25 hover:bg-ink/5',
                  )}
                  aria-pressed={active}
                  onClick={() => changeFilter(name)}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section
        className="mx-auto w-[min(100%-2rem,80rem)] py-8 lg:w-[min(100%-10rem,80rem)]"
        aria-labelledby="dokumentasi-title"
      >
        <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="dokumentasi-title" className="text-[1.75rem] font-semibold leading-tight tracking-tight text-balance">
              Dokumentasi pengerjaan
            </h2>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-quiet">
              Dokumentasi hasil pengerjaan servis dan konveksi.
            </p>
          </div>
          {docPages.length > 1 ? (
            <div className="flex items-center gap-2">
              <span className="mr-1 font-mono text-xs tabular-nums text-quiet">
                {safeDocPage + 1} / {docPages.length}
              </span>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-colors hover:border-ink/35 disabled:opacity-40"
                onClick={() => setDocPage((current) => Math.max(0, current - 1))}
                disabled={safeDocPage === 0}
                aria-label="Dokumentasi sebelumnya"
              >
                <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-colors hover:border-ink/35 disabled:opacity-40"
                onClick={() =>
                  setDocPage((current) => Math.min(docPages.length - 1, current + 1))
                }
                disabled={safeDocPage >= docPages.length - 1}
                aria-label="Dokumentasi berikutnya"
              >
                <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </header>

        {visibleDocs.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-4 text-sm">
            Belum ada dokumentasi untuk kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {docPageItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-1 flex-col justify-between rounded-xl border border-hairline bg-surface p-2"
              >
                <DocPhoto item={item} />
                <div className="flex flex-1 flex-col px-1.5 pb-2 pt-3.5">
                  <h3 className="text-base font-medium leading-snug tracking-tight break-words">
                    {item.title}
                  </h3>
                  <blockquote className="mt-2 text-sm leading-relaxed">“{item.quote}”</blockquote>
                  <p className="mt-auto pt-3 truncate text-xs leading-snug text-quiet">
                    {item.lane} selesai
                    {item.date ? ` · ${item.date}` : ''}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section
        className="mx-auto w-[min(100%-2rem,80rem)] border-t border-hairline py-12 lg:w-[min(100%-10rem,80rem)]"
        aria-labelledby="ulasan-title"
      >
        <header className="mb-4">
          <h2 id="ulasan-title" className="text-[1.75rem] font-semibold leading-tight tracking-tight text-balance">
            Ulasan pelanggan
          </h2>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-quiet">
            Catatan langsung dari pemesan setelah mengambil barang atau menyelesaikan servis.
          </p>
        </header>

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-4 text-sm">
            Belum ada ulasan untuk kategori ini.
          </div>
        ) : (
          <div
            className="home-carousel w-full max-w-full overflow-hidden"
            role="region"
            aria-label="Daftar ulasan pelanggan"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
            onTouchCancel={() => setIsPaused(false)}
          >
            <div
              className="flex w-max will-change-transform"
              style={{
                gap: 'var(--home-gap)',
                transform: `translateX(calc(-${activeIndex} * (var(--home-card-w) + var(--home-gap))))`,
                transition: transitionEnabled
                  ? 'transform 450ms cubic-bezier(0.2, 0, 0, 1)'
                  : 'none',
              }}
            >
              {track.map((item, index) => (
                <article
                  key={`${item.id}-${index < total ? 'a' : 'b'}`}
                  className="home-card flex min-h-[190px] min-w-0 flex-col justify-between gap-6 rounded-xl border border-hairline bg-surface p-6"
                  aria-hidden={index >= total ? 'true' : undefined}
                >
                  <blockquote className="text-base leading-snug">“{item.quote}”</blockquote>
                  <div className="mt-auto flex items-center gap-3">
                    <span
                      className="inline-grid h-9 w-9 flex-none place-items-center rounded-full border border-hairline bg-canvas font-mono text-xs font-medium tracking-tight"
                      aria-hidden="true"
                    >
                      {item.initials}
                    </span>
                    <div>
                      <p className="text-[0.9375rem] font-medium leading-snug">{item.name}</p>
                      <p className="mt-0.5 text-xs leading-snug text-quiet">{item.service}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <section
        className="mx-auto w-[min(100%-2rem,80rem)] py-8 lg:w-[min(100%-10rem,80rem)]"
        aria-labelledby="cta-title"
      >
        <div className="grid gap-4 rounded-2xl border border-hairline bg-surface p-6 md:grid-cols-[1fr_auto] md:items-center md:gap-6">
          <div>
            <h2 id="cta-title" className="text-lg font-semibold leading-snug tracking-tight">
              Punya perangkat bermasalah atau kebutuhan konveksi kegiatan?
            </h2>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-quiet">
              Mulai dari katalog layanan, kirim detail pesanan, lalu pantau statusnya.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <a href="/servis" onClick={(event) => go(event, '/servis')}>
                Layanan Servis
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="/konveksi" onClick={(event) => go(event, '/konveksi')}>
                Layanan Konveksi
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
