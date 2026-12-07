import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Laptop, Shirt, Smartphone, Wrench } from 'lucide-react';
import api, { getAssetUrl } from '../../api';
import { formatTanggalDokumentasi } from '../../format';
import { useTheme } from '../../hooks/useTheme';
import SoftAurora from '../../components/SoftAurora/SoftAurora';
import CekStatusSection from '../../components/CekStatusSection';
import HelpCenterPanel from '../../components/HelpCenterPanel';
import { Button } from '../../components/ui/button';
import { KONVEKSI_CATALOG } from '../../data/konveksiCatalog';
import { REVIEWS } from '../../data/reviews';

const TESTIMONI = [
  {
    id: 'servis-layar-baterai',
    title: 'Servis Layar & Baterai Laptop',
    lane: 'Servis',
    customer: 'Raka Pratama',
    date: '18 November 2026',
    image: '/testimoni/testimoni-1.jpg',
    icon: Laptop,
    quote:
      'Laptop saya mati total setelah terkena cairan. Layar dan baterai diganti, semua data tetap aman, dan teknisi menjelaskan prosesnya dengan detail.',
  },
  {
    id: 'pdh-angkatan',
    title: 'Produksi PDH Angkatan',
    lane: 'Konveksi',
    customer: 'Panitia Angkatan Teknik Sipil',
    date: '09 November 2026',
    image: '/testimoni/testimoni-2.jpg',
    icon: Shirt,
    quote:
      'PDH angkatan kami selesai tepat waktu. Ukuran sesuai rincian yang dikirim dan jahitannya rapi, jadi tidak perlu revisi mendadak.',
  },
  {
    id: 'lanyard-panitia',
    title: 'Cetak Lanyard Panitia',
    lane: 'Konveksi',
    customer: 'Salsabila Putri',
    date: '31 Oktober 2026',
    image: '/testimoni/testimoni-3.jpg',
    icon: Shirt,
    quote:
      'Lanyard panitia dicetak rapi dan warnanya sesuai file desain. Pengambilan juga bisa sebelum acara dimulai.',
  },
  {
    id: 'tuneup-cleaning',
    title: 'Tuneup & Cleaning Laptop',
    lane: 'Servis',
    customer: 'Fajar Nugroho',
    date: '24 Oktober 2026',
    image: '/testimoni/testimoni-4.jpg',
    icon: Laptop,
    quote:
      'Laptop yang sering panas dan lambat kembali dingin dan responsif. Prosesnya cepat, saya bisa menunggu sambil mengerjakan tugas.',
  },
  {
    id: 'service-minor-hp',
    title: 'Service Minor HP',
    lane: 'Servis',
    customer: 'Intan Maharani',
    date: '17 Oktober 2026',
    image: '/testimoni/testimoni-5.jpg',
    icon: Smartphone,
    quote:
      'Tombol power dan port charger HP saya sudah normal lagi. Biayanya sesuai estimasi awal, tidak ada tambahan di luar kesepakatan.',
  },
  {
    id: 'kemeja-organisasi',
    title: 'Konveksi Kemeja Organisasi',
    lane: 'Konveksi',
    customer: 'Himpunan Teknik Elektro',
    date: '08 Oktober 2026',
    image: '/testimoni/testimoni-6.jpg',
    icon: Shirt,
    quote:
      'Kemeja organisasi datang sesuai contoh kain dan bordir logo. Komunikasi soal jumlah dan ukuran juga mudah.',
  },
];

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
    customer: '',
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
    lane: '',
    initials: initialsFromName(item.nama_pelanggan),
  };
}

function TestimoniPhoto({ item }) {
  const [failed, setFailed] = useState(false);
  const Icon = item.icon;

  return (
    <div className="relative h-[260px] overflow-hidden rounded-lg border border-hairline bg-canvas">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-sm leading-snug text-muted">
        <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
        <span>Foto testimoni pelanggan</span>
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

export default function Home({ route, navigate }) {
  const { theme } = useTheme();
  const [dokumentasi, setDokumentasi] = useState(TESTIMONI);
  const [reviews, setReviews] = useState(REVIEWS);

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
        if (ulasan.length > 0) setReviews(ulasan.map(mapUlasan));
      })
      .catch(() => {
        // Tampilkan data bawaan bila API belum dapat dijangkau.
      });
    return () => {
      alive = false;
    };
  }, []);

  const total = reviews.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  const track = useMemo(() => [...reviews, ...reviews.slice(0, 3)], [reviews]);

  const [docPage, setDocPage] = useState(0);
  const docPages = useMemo(() => {
    const pages = [];
    for (let i = 0; i < dokumentasi.length; i += 3) pages.push(dokumentasi.slice(i, i + 3));
    return pages;
  }, [dokumentasi]);
  const safeDocPage = Math.min(docPage, Math.max(0, docPages.length - 1));
  const docPageItems = docPages[safeDocPage] || [];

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

  useEffect(() => {
    if (route?.hash !== '#bantuan') return;
    const target = document.getElementById('bantuan');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [route?.hash]);

  function go(event, to) {
    event.preventDefault();
    navigate(to);
  }

  function scrollToHelp() {
    document.getElementById('bantuan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="relative flex min-h-[calc(100svh-65px)] flex-col">
      <section className="relative z-10 mx-auto w-[min(100%-2rem,80rem)] py-8 pb-12 lg:w-[min(100%-10rem,80rem)] lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(2.25rem,6vw,4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-balance">
              Servis laptop atau HP dan konveksi, pesan dari satu loket.
            </h1>
            <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-quiet">
              Perbaikan handphone dan laptop serta pembuatan PDH, lanyard, kaos, kemeja, polo, dan
              topi di counter Fakultas Teknik Unmul.
            </p>

            <ol className="mt-6 grid list-none gap-2.5 p-0" aria-label="Tiga langkah pemesanan">
              {[
                'Pilih layanan dan item dari katalog.',
                'Kirim detail, ukuran, atau tanggal rencana datang.',
                'Simpan kode pesanan dan pantau statusnya.',
              ].map((text, index) => (
                <li key={text} className="flex items-baseline gap-3 text-[0.9375rem] leading-snug text-quiet">
                  <span className="flex-none font-mono text-xs font-medium tracking-tight text-muted">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <a href="/cek-status" onClick={(event) => go(event, '/cek-status')}>
                  Cek Status Pesanan
                </a>
              </Button>
              <Button type="button" variant="ghost" onClick={scrollToHelp}>
                Pusat Bantuan
              </Button>
            </div>
          </div>

          <div className="glass-panel flex rounded-2xl">
            <div className="w-full rounded-[15px] bg-backing p-4 md:p-6">
              <div className="grid gap-2 sm:grid-cols-2">
                <a
                  href="/servis"
                  className="group flex min-h-[280px] flex-col items-start gap-2 rounded-xl border border-hairline bg-surface p-5 text-ink no-underline transition-[border-color,background-color,transform] hover:border-ink/30 hover:bg-backing active:scale-[0.98]"
                  onClick={(event) => go(event, '/servis')}
                >
                  <span className="inline-grid h-13 w-13 place-items-center rounded-xl border border-hairline bg-canvas transition-transform group-hover:-rotate-6">
                    <Wrench size={24} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="mt-auto pt-6 text-[clamp(1.75rem,3vw,2.25rem)] font-semibold leading-none tracking-[-0.025em]">
                    Pesan Servis
                  </span>
                  <span className="text-sm leading-snug text-quiet">
                    Handphone · Laptop · Rencana datang
                  </span>
                </a>

                <a
                  href="/konveksi"
                  className="group flex min-h-[280px] flex-col items-start gap-2 rounded-xl border border-hairline bg-surface p-5 text-ink no-underline transition-[border-color,background-color,transform] hover:border-ink/30 hover:bg-backing active:scale-[0.98]"
                  onClick={(event) => go(event, '/konveksi')}
                >
                  <span className="inline-grid h-13 w-13 place-items-center rounded-xl border border-hairline bg-canvas transition-transform group-hover:-rotate-6">
                    <Shirt size={24} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="mt-auto pt-6 text-[clamp(1.75rem,3vw,2.25rem)] font-semibold leading-none tracking-[-0.025em]">
                    Pesan Konveksi
                  </span>
                  <span className="text-sm leading-snug text-quiet">
                    {KONVEKSI_CATALOG.map((item) => item.nama_layanan).join(' · ')}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="relative z-10 mx-auto w-[min(100%-2rem,80rem)] scroll-mt-20 py-8 lg:w-[min(100%-10rem,80rem)]"
        id="testimoni"
        aria-labelledby="testimoni-title"
      >
        <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="testimoni-title" className="text-2xl font-semibold tracking-tight">
              Testimoni
            </h2>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-quiet">
              Dokumentasi hasil pengerjaan servis dan konveksi beserta pengalaman pelanggan.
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

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {docPageItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-1 flex-col justify-between rounded-xl border border-hairline bg-surface p-2"
            >
              <TestimoniPhoto item={item} />
              <div className="flex flex-1 flex-col px-1.5 pb-2 pt-3.5">
                <h3 className="text-base font-medium leading-snug tracking-tight">{item.title}</h3>
                <blockquote className="mt-2 text-sm leading-relaxed">“{item.quote}”</blockquote>
                <p className="mt-auto pt-3 truncate text-xs leading-snug text-quiet">
                  {item.lane} selesai
                  {item.date ? ` · ${item.date}` : ''}
                </p>
              </div>
            </article>
          ))}
        </div>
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
      </section>

      <section
        className="relative z-10 mx-auto w-[min(100%-2rem,80rem)] scroll-mt-20 border-t border-hairline py-12 lg:w-[min(100%-10rem,80rem)]"
        id="bantuan"
        aria-labelledby="bantuan-title"
      >
        <header className="mb-6">
          <h2 id="bantuan-title" className="text-2xl font-semibold tracking-tight">
            Pusat Bantuan &amp; Tanya Admin
          </h2>
          <p className="mt-1.5 max-w-2xl text-[0.9375rem] leading-relaxed text-quiet">
            Pertanyaan yang sering diajukan dan obrolan langsung dengan Asisten INFORSA Store.
          </p>
        </header>

        <HelpCenterPanel />
      </section>

      <CekStatusSection navigate={navigate} />

      <SoftAurora
        bandHeight={0.18}
        bandSpread={0.45}
        color1="#F1CC01"
        color2="#444BA3"
        opacity={0.35}
        lightMode={theme === 'light'}
        enableMouseInteraction
        mouseInfluence={0.25}
      />

    </div>
  );
}
