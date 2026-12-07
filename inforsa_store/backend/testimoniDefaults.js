// Data testimoni awal yang dipakai bersama oleh seeder, migrasi, dan fallback API.
// Semua item awal berstatus approved agar langsung tampil di publik dan antrean admin.

const DEFAULT_DOKUMENTASI = [
  {
    judul: 'Servis Layar & Baterai Laptop',
    bidang: 'Servis',
    kutipan:
      'Laptop saya mati total setelah terkena cairan. Layar dan baterai diganti, semua data tetap aman, dan teknisi menjelaskan prosesnya dengan detail.',
    foto_url: '/testimoni/testimoni-1.jpg',
    tanggal_selesai: '2026-11-18',
  },
  {
    judul: 'Produksi PDH Angkatan',
    bidang: 'Konveksi',
    kutipan:
      'PDH angkatan kami selesai tepat waktu. Ukuran sesuai rincian yang dikirim dan jahitannya rapi, jadi tidak perlu revisi mendadak.',
    foto_url: '/testimoni/testimoni-2.jpg',
    tanggal_selesai: '2026-11-09',
  },
  {
    judul: 'Cetak Lanyard Panitia',
    bidang: 'Konveksi',
    kutipan:
      'Lanyard panitia dicetak rapi dan warnanya sesuai file desain. Pengambilan juga bisa sebelum acara dimulai.',
    foto_url: '/testimoni/testimoni-3.jpg',
    tanggal_selesai: '2026-10-31',
  },
  {
    judul: 'Tuneup & Cleaning Laptop',
    bidang: 'Servis',
    kutipan:
      'Laptop yang sering panas dan lambat kembali dingin dan responsif. Prosesnya cepat, saya bisa menunggu sambil mengerjakan tugas.',
    foto_url: '/testimoni/testimoni-4.jpg',
    tanggal_selesai: '2026-10-24',
  },
  {
    judul: 'Service Minor HP',
    bidang: 'Servis',
    kutipan:
      'Tombol power dan port charger HP saya sudah normal lagi. Biayanya sesuai estimasi awal, tidak ada tambahan di luar kesepakatan.',
    foto_url: '/testimoni/testimoni-5.jpg',
    tanggal_selesai: '2026-10-17',
  },
  {
    judul: 'Konveksi Kemeja Organisasi',
    bidang: 'Konveksi',
    kutipan:
      'Kemeja organisasi datang sesuai contoh kain dan bordir logo. Komunikasi soal jumlah dan ukuran juga mudah.',
    foto_url: '/testimoni/testimoni-6.jpg',
    tanggal_selesai: '2026-10-08',
  },
];

const DEFAULT_ULASAN = [
  {
    nama_pelanggan: 'Nadia Puspita',
    layanan: 'Servis & Cleaning Laptop',
    isi_ulasan:
      'Servis laptop saya selesai lebih cepat dari perkiraan. Penjelasan kerusakannya jelas dan harga tidak berubah dari estimasi awal.',
  },
  {
    nama_pelanggan: 'Fajar Nugroho',
    layanan: 'Service Minor HP',
    isi_ulasan:
      'Service minor HP saya selesai cepat dan saya bisa langsung mengambilnya. Pengecekan sebelum perbaikan jelas dan tidak ada tambahan tak terduga.',
  },
  {
    nama_pelanggan: 'Intan Maharani',
    layanan: 'Instal Ulang & Optimasi SSD',
    isi_ulasan:
      'Laptop yang sering panas sudah dibersihkan, diinstal ulang, dan dioptimasi. Sekarang booting cepat dan tidak gampang ngehang.',
  },
  {
    nama_pelanggan: 'Rizky Ananda',
    layanan: 'PDH Angkatan',
    isi_ulasan:
      'PDH angkatan kami jadi tepat waktu dan ukurannya sesuai rincian yang dikirim. Komunikasi soal desain juga enak.',
  },
  {
    nama_pelanggan: 'Salsabila Putri',
    layanan: 'Lanyard & ID Card',
    isi_ulasan:
      'Lanyard dan ID card panitia dicetak jelas, warnanya sesuai mockup, dan selesai sebelum acara.',
  },
  {
    nama_pelanggan: 'Himpunan Teknik Elektro',
    layanan: 'Kemeja Organisasi',
    isi_ulasan:
      'Kemeja organisasi rapi, kain sesuai contoh, dan logo tidak buram. Diterima sebelum kampus dimulai.',
  },
];

async function seedTestimoniDefaults(client) {
  const dokCount = await client.query(
    'SELECT COUNT(*)::int AS total FROM dokumentasi_testimoni',
  );
  if (dokCount.rows[0].total === 0) {
    for (const item of DEFAULT_DOKUMENTASI) {
      await client.query(
        `INSERT INTO dokumentasi_testimoni
           (judul, bidang, kutipan, foto_url, tanggal_selesai, dibuat_oleh, status)
         VALUES ($1, $2, $3, $4, $5, 'admin', 'approved')`,
        [item.judul, item.bidang, item.kutipan, item.foto_url, item.tanggal_selesai],
      );
    }
  }

  const ulasanCount = await client.query('SELECT COUNT(*)::int AS total FROM ulasan_pelanggan');
  if (ulasanCount.rows[0].total === 0) {
    for (const item of DEFAULT_ULASAN) {
      await client.query(
        `INSERT INTO ulasan_pelanggan
           (nama_pelanggan, layanan, isi_ulasan, tampil, status)
         VALUES ($1, $2, $3, TRUE, 'approved')`,
        [item.nama_pelanggan, item.layanan, item.isi_ulasan],
      );
    }
  }
}

module.exports = {
  DEFAULT_DOKUMENTASI,
  DEFAULT_ULASAN,
  seedTestimoniDefaults,
};
