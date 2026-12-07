import { useEffect, useMemo, useState } from 'react';
import { Laptop, Shirt, Smartphone } from 'lucide-react';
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

function DocPhoto({ item, wide = false }) {
  const [failed, setFailed] = useState(false);
  const Icon = item.icon;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border border-hairline bg-canvas',
        wide ? 'h-[260px] md:h-full md:min-h-[280px]' : 'h-[260px]',
      )}
    >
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

function DocCard({ item, wide = false }) {
  return (
    <article
      className={cn(
        'flex h-full flex-col justify-between rounded-xl border border-hairline bg-surface p-2',
        wide && 'md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-stretch md:gap-2',
      )}
    >
      <DocPhoto item={item} wide={wide} />
      <div className="flex flex-1 flex-col px-1.5 pb-2 pt-3.5 md:justify-center">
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
  const docRemainder = visibleDocs.length % 3;
  const reviews = useMemo(
    () =>
      filter === 'Semua'
        ? reviewsData
        : reviewsData.filter((item) => !item.lane || item.lane === filter),
    [filter, reviewsData],
  );
  const marqueeSet =
    reviews.length === 0
      ? []
      : Array.from(
          { length: Math.max(1, Math.ceil(4 / reviews.length)) },
          () => reviews,
        ).flat();
  const marqueeReviews = [...marqueeSet, ...marqueeSet];

  function changeFilter(name) {
    setFilter(name);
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
        <header className="mb-4">
          <h2 id="dokumentasi-title" className="text-[1.75rem] font-semibold leading-tight tracking-tight text-balance">
            Dokumentasi pengerjaan
          </h2>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-quiet">
            Dokumentasi hasil pengerjaan servis dan konveksi.
          </p>
        </header>

        {visibleDocs.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-4 text-sm">
            Belum ada dokumentasi untuk kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {visibleDocs.map((item, index) => {
              const isWide = docRemainder === 1 && index === visibleDocs.length - 1;
              const isHalfWide = docRemainder === 2 && index === visibleDocs.length - 2;
              return (
                <div
                  key={item.id}
                  className={cn(
                    'min-w-0',
                    isWide && 'md:col-span-3',
                    isHalfWide && 'md:col-span-2',
                  )}
                >
                  <DocCard item={item} wide={isWide} />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section
        className="relative z-10 mx-auto w-[min(100%-2rem,80rem)] scroll-mt-20 border-t border-hairline py-12 lg:w-[min(100%-10rem,80rem)]"
        id="ulasan"
        aria-labelledby="ulasan-title"
      >
        <header className="mb-4">
          <h2 id="ulasan-title" className="text-2xl font-semibold tracking-tight">
            Ulasan pelanggan
          </h2>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-quiet">
            Cerita langsung dari mahasiswa dan staf Fakultas Teknik setelah menggunakan layanan
            INFORSA STORE.
          </p>
        </header>

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-4 text-sm">
            Belum ada ulasan untuk kategori ini.
          </div>
        ) : (
          <div
            className="group relative w-full overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
            role="region"
            aria-label="Daftar ulasan pelanggan"
          >
            <div className="marquee-track flex w-max flex-nowrap gap-5 animate-marquee group-hover:[animation-play-state:paused]">
              {marqueeReviews.map((item, index) => (
                <article
                  key={`${item.id}-${index}`}
                  className="flex min-h-[200px] w-[320px] shrink-0 flex-col justify-between gap-6 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:w-[360px]"
                  aria-hidden={index >= marqueeSet.length ? 'true' : undefined}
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
