import BrandLogo from '../BrandLogo';

export default function Footer({ navigate }) {
  function go(event, to) {
    if (!navigate) return;
    event.preventDefault();
    navigate(to);
  }

  const linkClass = 'text-sm text-muted no-underline transition-colors hover:text-ink';

  return (
    <footer className="mt-16 border-t border-hairline bg-canvas">
      <div className="mx-auto grid w-[min(100%-2rem,80rem)] gap-10 py-12 lg:w-[min(100%-10rem,80rem)] md:grid-cols-[1.2fr_2fr]">
        <div>
          <BrandLogo variant="full" className="h-9" />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Counter servis laptop, HP, dan konveksi mahasiswa Fakultas Teknik Universitas Mulawarman.
          </p>
        </div>

        <nav className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" aria-label="Tautan footer">
          <div className="grid content-start gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-quiet">Layanan</p>
            <a className={linkClass} href="/servis" onClick={(e) => go(e, '/servis')}>
              Servis
            </a>
            <a className={linkClass} href="/konveksi" onClick={(e) => go(e, '/konveksi')}>
              Konveksi
            </a>
            <a className={linkClass} href="/cek-status" onClick={(e) => go(e, '/cek-status')}>
              Cek Status
            </a>
            <a className={linkClass} href="/#bantuan" onClick={(e) => go(e, '/#bantuan')}>
              Pusat Bantuan
            </a>
          </div>

          <div className="grid content-start gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-quiet">Jelajahi</p>
            <a className={linkClass} href="/testimoni" onClick={(e) => go(e, '/testimoni')}>
              Testimoni
            </a>
            <a className={linkClass} href="/masuk" onClick={(e) => go(e, '/masuk')}>
              Masuk admin
            </a>
          </div>

          <div className="grid content-start gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-quiet">Kunjungi</p>
            <p className="text-sm text-muted">Kampus Gunung Kelua</p>
            <p className="text-sm text-muted">Fakultas Teknik Unmul, Samarinda</p>
            <p className="text-sm text-muted">Senin - Sabtu · 09.00 - 18.00</p>
          </div>

          <div className="grid content-start gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-quiet">Legal</p>
            <a className={linkClass} href="/kebijakan-privasi" onClick={(e) => go(e, '/kebijakan-privasi')}>
              Kebijakan Privasi
            </a>
            <a className={linkClass} href="/syarat-ketentuan" onClick={(e) => go(e, '/syarat-ketentuan')}>
              Syarat Ketentuan
            </a>
          </div>
        </nav>
      </div>

      <p className="mx-auto w-[min(100%-2rem,80rem)] border-t border-hairline py-5 text-xs text-quiet lg:w-[min(100%-10rem,80rem)]">
        © 2026 INFORSA STORE
      </p>
    </footer>
  );
}
