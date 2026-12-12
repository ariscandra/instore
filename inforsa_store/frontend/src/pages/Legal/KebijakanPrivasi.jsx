export default function KebijakanPrivasi() {
  return (
    <div className="mx-auto w-[min(100%-2rem,80rem)] py-8 pb-16 lg:w-[min(100%-10rem,80rem)]">
      <div className="glass-panel rounded-2xl">
        <div className="rounded-[15px] bg-backing p-4 md:p-6">
          <header className="mb-6 max-w-3xl">
            <p className="mb-1.5 text-sm font-medium text-quiet">Legal</p>
            <h1 className="text-2xl font-semibold tracking-tight">Kebijakan Privasi</h1>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
              Dokumen ini merangkum kebijakan data pribadi INFORSA STORE. Isi sisa kebijakan ini
              dengan keputusan produk yang sudah disepakati tim sebelum go-live.
            </p>
          </header>

          <div className="grid gap-6">
            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Data yang kami kumpulkan</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Saat pelanggan memesan, kami menyimpan nama lengkap, alamat email aktif, nomor
                telepon, isi keluhan atau catatan pesanan, serta bukti pembayaran DP berupa foto
                yang diunggah pelanggan.
              </p>
            </section>

            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Tujuan pengumpulan</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Data dipakai untuk memproses pesanan layanan servis dan konveksi, mengirim kode
                tiket, dan menampilkan progres pengerjaan kepada pelanggan.
              </p>
            </section>

            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Penyimpanan dan penggunaan</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Data pesanan disimpan selama proses pengerjaan berjalan. Data tidak dipakai untuk
                pemasaran tanpa izin tambahan dari pelanggan.
              </p>
            </section>

            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Hak pelanggan</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Pelanggan dapat meminta koreksi atau hapus data pesanan melalui admin INFORSA
                STORE sebelum dan selama proses pengerjaan.
              </p>
            </section>

            <section className="grid gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Kontak</h2>
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Pertanyaan tentang data pribadi bisa diajukan ke admin INFORSA STORE melalui
                nomor WhatsApp yang tertera di halaman Beranda.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
