export default function SyaratKetentuan() {
  return (
    <div className="mx-auto w-[min(100%-2rem,80rem)] py-8 pb-16 lg:w-[min(100%-10rem,80rem)]">
      <div className="glass-panel rounded-2xl">
        <div className="rounded-[15px] bg-backing p-4 md:p-6">
          <header className="mb-6 max-w-3xl">
            <p className="mb-1.5 text-sm font-medium text-quiet">Legal</p>
            <h1 className="text-2xl font-semibold tracking-tight">Syarat Ketentuan</h1>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
              Dokumen ini merangkum syarat layanan pemesanan INFORSA STORE. Dokumen ini harus
              disesuaikan dengan keputusan tim sebelum dipublikasikan.
            </p>
          </header>

          <div className="grid gap-6">
            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Pemesanan</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Pelanggan memilih layanan, mengunggah file desain untuk konveksi, lalu membuat
                pesanan. Kode tiket unik dikirim ke email pelanggan untuk pengecekan status.
              </p>
            </section>

            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Harga dan pembayaran</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Harga awal bersifat perkiraan. Harga final disepakati setelah konfirmasi teknisi.
                Pesanan konveksi memakai DP 50% sebelum pengerjaan dimulai.
              </p>
            </section>

            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Pengerjaan</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Status pesanan mengikuti alur admin, antara menunggu konfirmasi, menunggu DP,
                diproses, dan selesai. Perubahan status dilakukan staf yang berwenang.
              </p>
            </section>

            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Batasan</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                INFORSA STORE beroperasi sebagai counter servis dengan jadwal layanan. Jadwal dan
                kapasitas bisa berubah mengikuti kebutuhan fakultas.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
