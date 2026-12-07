import { useEffect, useState } from 'react';
import { Laptop, Shirt, Smartphone, Wrench } from 'lucide-react';
import api, { getAssetUrl } from '../../api';
import { formatTanggalDokumentasi } from '../../format';
import { useTheme } from '../../hooks/useTheme';
import SoftAurora from '../../components/SoftAurora/SoftAurora';
import CekStatusSection from '../../components/CekStatusSection';
import HelpCenterPanel from '../../components/HelpCenterPanel';
import { Button } from '../../components/ui/button';
import { KONVEKSI_CATALOG } from '../../data/konveksiCatalog';
import { REVIEWS } from '../../data/reviews';
import { cn } from '../../lib/utils';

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

function TestimoniPhoto({ item, wide = false }) {
  const [failed, setFailed] = useState(false);
  const Icon = item.icon;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border border-hairline bg-canvas',
        wide ? 'h-[260px] md:h-full md:min-h-[280px]' : 'h-[260px]',
      )}
    >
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

function TestimoniCard({ item, wide = false }) {
  return (
    <article
      className={cn(
        'flex h-full flex-col justify-between rounded-xl border border-hairline bg-surface p-2',
        wide && 'h-full md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-stretch md:gap-2',
      )}
    >
      <TestimoniPhoto item={item} wide={wide} />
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

  const docRemainder = dokumentasi.length % 3;
  const marqueeSet =
    reviews.length === 0
      ? []
      : Array.from(
          { length: Math.max(1, Math.ceil(4 / reviews.length)) },
          () => reviews,
        ).flat();
  const marqueeReviews = [...marqueeSet, ...marqueeSet];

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
        <header className="mb-4">
          <h2 id="testimoni-title" className="text-2xl font-semibold tracking-tight">
            Testimoni
          </h2>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-quiet">
            Dokumentasi hasil pengerjaan servis dan konveksi beserta pengalaman pelanggan.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {dokumentasi.map((item, index) => {
            const isWide = docRemainder === 1 && index === dokumentasi.length - 1;
            const isHalfWide = docRemainder === 2 && index === dokumentasi.length - 2;
            return (
              <div
                key={item.id}
                className={cn(
                  'min-w-0',
                  isWide && 'md:col-span-3',
                  isHalfWide && 'md:col-span-2',
                )}
              >
                <TestimoniCard item={item} wide={isWide} />
              </div>
            );
          })}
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

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-4 text-sm">
            Belum ada ulasan pelanggan.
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
