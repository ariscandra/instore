const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const csv = require('csv-parser');
const bcrypt = require('bcryptjs');
const pool = require('./db');
const { seedTestimoniDefaults } = require('./testimoniDefaults');

const DATA_DIR = path.join(__dirname, 'data');
const STAFF_ACCOUNTS = [
  { username: 'admin', role: 'admin', id_teknisi: null },
  { username: 'teknisi1', role: 'teknisi', id_teknisi: 'T01' },
  { username: 'konveksi1', role: 'konveksi', id_teknisi: null },
];

const EXPECTED = {
  pesanan: 50,
  menunggu: 10,
  dikonfirmasi: 15,
  ditolak: 3,
  servis: 25,
  konveksi: 25,
  konveksiAktif: 6,
  staffAccounts: 3,
  slot: 660,
  slotDipesan: 0,
  slotTersedia: 660,
};

function readCsv(fileName) {
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(path.join(DATA_DIR, fileName))
      .pipe(
        csv({
          mapHeaders: ({ header }) => header.replace(/^\uFEFF/, '').trim(),
        }),
      )
      .on('data', (row) => {
        const clean = {};
        for (const [key, value] of Object.entries(row)) {
          clean[key.trim()] = typeof value === 'string' ? value.trim() : value;
        }
        rows.push(clean);
      })
      .on('end', () => resolve(rows))
      .on('error', reject);
  });
}

function toBoolean(value) {
  return String(value).toLowerCase() === 'ya' || String(value).toLowerCase() === 'true';
}

function toNullable(value) {
  const text = String(value ?? '').trim();
  return text === '' || text === '-' || text === 'NULL' ? null : text;
}

function normalizeCsvPhone(value) {
  let phone = String(value ?? '').trim();
  // Jaga angka 0 di depan ketika file CSV sempat dibuka di spreadsheet.
  if (/^8\d{8,12}$/.test(phone)) phone = `0${phone}`;
  if (/^62\d{8,13}$/.test(phone)) phone = `0${phone.slice(2)}`;
  return phone;
}

async function createSchema(client) {
  await client.query(`
    DROP TABLE IF EXISTS dokumentasi_testimoni CASCADE;
    DROP TABLE IF EXISTS ulasan_pelanggan CASCADE;
    DROP TABLE IF EXISTS pengaturan_toko CASCADE;
    DROP TABLE IF EXISTS pesanan CASCADE;
    DROP TABLE IF EXISTS slot_jadwal CASCADE;
    DROP TABLE IF EXISTS admin CASCADE;
    DROP TABLE IF EXISTS teknisi CASCADE;
    DROP TABLE IF EXISTS layanan CASCADE;

    CREATE TABLE layanan (
      id_layanan VARCHAR(10) PRIMARY KEY,
      kode_layanan VARCHAR(24) NOT NULL UNIQUE,
      nama_layanan VARCHAR(120) NOT NULL,
      jenis_layanan VARCHAR(20) NOT NULL CHECK (jenis_layanan IN ('Servis', 'Konveksi')),
      kategori_perangkat VARCHAR(30),
      harga_rp INTEGER NOT NULL CHECK (harga_rp >= 0),
      butuh_jadwal BOOLEAN NOT NULL DEFAULT FALSE,
      butuh_ukuran BOOLEAN NOT NULL DEFAULT FALSE,
      aktif BOOLEAN NOT NULL DEFAULT TRUE,
      sumber_harga TEXT,
      sub_kategori VARCHAR(60) NOT NULL DEFAULT 'Handphone',
      keterangan_harga TEXT NOT NULL DEFAULT '',
      estimasi_harga INTEGER NOT NULL DEFAULT 0,
      harga_mulai BOOLEAN NOT NULL DEFAULT FALSE
    );

    CREATE TABLE teknisi (
      id_teknisi VARCHAR(10) PRIMARY KEY,
      nama_teknisi VARCHAR(80) NOT NULL,
      bidang VARCHAR(80) NOT NULL
    );

    CREATE TABLE slot_jadwal (
      id_slot VARCHAR(10) PRIMARY KEY,
      tanggal DATE NOT NULL,
      jam_mulai TIME NOT NULL,
      id_teknisi VARCHAR(10) NOT NULL REFERENCES teknisi(id_teknisi),
      status_slot VARCHAR(20) NOT NULL DEFAULT 'Tersedia'
        CHECK (status_slot IN ('Tersedia', 'Dipesan')),
      CONSTRAINT uq_slot_teknisi_waktu UNIQUE (id_teknisi, tanggal, jam_mulai)
    );

    CREATE TABLE admin (
      id_admin SERIAL PRIMARY KEY,
      username VARCHAR(40) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'admin'
        CHECK (role IN ('admin', 'teknisi', 'konveksi')),
      id_teknisi VARCHAR(10) REFERENCES teknisi(id_teknisi),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE pesanan (
      id_pesanan BIGSERIAL PRIMARY KEY,
      kode_pesanan VARCHAR(32) NOT NULL UNIQUE,
      tanggal_pesan DATE NOT NULL DEFAULT CURRENT_DATE,
      nama_customer VARCHAR(60) NOT NULL,
      no_telepon VARCHAR(20) NOT NULL,
      email_pelanggan VARCHAR(120),
      id_layanan VARCHAR(10) NOT NULL REFERENCES layanan(id_layanan),
      perangkat VARCHAR(20) CHECK (perangkat IN ('Handphone', 'Laptop')),
      id_slot VARCHAR(10) REFERENCES slot_jadwal(id_slot),
      jumlah INTEGER NOT NULL CHECK (jumlah >= 1),
      total_harga_rp INTEGER NOT NULL CHECK (total_harga_rp >= 0),
      detail_ukuran JSONB,
      daftar_layanan JSONB,
      file_desain TEXT,
      catatan TEXT,
      tanggal_rencana DATE,
      sesi_kedatangan VARCHAR(20),
      catatan_waktu TEXT,
      jadwal_konfirmasi TEXT,
      estimasi_hari INTEGER,
      catatan_konfirmasi TEXT,
      harga_final_rp INTEGER,
      nominal_dp NUMERIC,
      jumlah_dibayar NUMERIC,
      bukti_dp_url TEXT,
      catatan_pembayaran TEXT,
      waktu_upload_dp TIMESTAMPTZ,
      dp_terverifikasi BOOLEAN NOT NULL DEFAULT FALSE,
      alasan_tolak_dp TEXT,
      bahan VARCHAR(40),
      status VARCHAR(30) NOT NULL DEFAULT 'Menunggu Konfirmasi'
        CHECK (status IN ('Menunggu Konfirmasi', 'Menunggu Pembayaran DP', 'Diproses', 'Selesai', 'Ditolak')),
      dikonfirmasi_oleh INTEGER REFERENCES admin(id_admin),
      alasan_ditolak TEXT,
      jenis_penolakan VARCHAR(30) DEFAULT NULL,
      catatan_penolakan TEXT DEFAULT NULL,
      file_revisi TEXT,
      akses_token TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT chk_pesanan_jalur CHECK (
        (id_slot IS NULL OR perangkat IS NOT NULL)
      )
    );

    CREATE UNIQUE INDEX uq_slot_aktif
      ON pesanan (id_slot)
      WHERE id_slot IS NOT NULL AND status <> 'Ditolak';

    CREATE INDEX idx_pesanan_status ON pesanan (status);
    CREATE INDEX idx_pesanan_tanggal ON pesanan (tanggal_pesan);
    CREATE INDEX idx_slot_tanggal ON slot_jadwal (tanggal, jam_mulai);

    CREATE TABLE pengaturan_toko (
      id_pengaturan VARCHAR(20) PRIMARY KEY DEFAULT 'utama',
      qris_url TEXT,
      nama_merchant VARCHAR(120) NOT NULL DEFAULT 'INFORSA STORE',
      rekening_alternatif TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    INSERT INTO pengaturan_toko (id_pengaturan)
    VALUES ('utama');

    CREATE TABLE dokumentasi_testimoni (
      id SERIAL PRIMARY KEY,
      kode_pesanan VARCHAR(32),
      judul VARCHAR(120) NOT NULL,
      bidang VARCHAR(20) NOT NULL CHECK (bidang IN ('Servis', 'Konveksi')),
      kutipan TEXT NOT NULL,
      foto_url TEXT,
      tanggal_selesai DATE,
      dibuat_oleh VARCHAR(20) NOT NULL DEFAULT 'admin',
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE ulasan_pelanggan (
      id SERIAL PRIMARY KEY,
      kode_pesanan VARCHAR(32),
      nama_pelanggan VARCHAR(80) NOT NULL,
      layanan VARCHAR(120) NOT NULL,
      isi_ulasan TEXT NOT NULL,
      tampil BOOLEAN NOT NULL DEFAULT TRUE,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX uq_ulasan_kode_pesanan
      ON ulasan_pelanggan (kode_pesanan)
      WHERE kode_pesanan IS NOT NULL;
  `);
}

// 26 layanan resmi INSERVICE bidang Servis. Nominal `harga_rp` selalu angka dasar;
// `harga_mulai` = true untuk layanan butuh komponen/sparepart / tergantung tingkat kerusakan
// (tampil "Mulai dari Rp..."), false untuk layanan murni jasa harga tetap (harga 0 = "Gratis").
const SERVIS_LAYANAN = [
  // A. Laptop & PC - Murni Jasa (Harga Tetap)
  { id_layanan: 'S01', kode_layanan: 'SRV-WIN', nama_layanan: 'Install ulang Windows 7, 8, 8.1, 10, 11 (include basic aplikasi)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 50000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 50000, harga_mulai: false },
  { id_layanan: 'S02', kode_layanan: 'SRV-LNX', nama_layanan: 'Install Linux (kalau kompatibel)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 50000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 50000, harga_mulai: false },
  { id_layanan: 'S03', kode_layanan: 'SRV-OFF', nama_layanan: 'Install Aplikasi Office & Multimedia (Adobe, Corel, SketchUp, dll)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 35000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 35000, harga_mulai: false },
  { id_layanan: 'S04', kode_layanan: 'SRV-TUN', nama_layanan: 'Tuneup / Maintenance Laptop', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 60000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 60000, harga_mulai: false },
  { id_layanan: 'S05', kode_layanan: 'SRV-CLN', nama_layanan: 'Cleaning Hardware Komputer / Laptop', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 60000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 60000, harga_mulai: false },
  { id_layanan: 'S06', kode_layanan: 'SRV-ANT', nama_layanan: 'Bersihkan Sarang Semut di Laptop', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 75000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 75000, harga_mulai: false },
  { id_layanan: 'S07', kode_layanan: 'SRV-DRV', nama_layanan: 'Perbaikan Penyimpanan Drive C Penuh', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 35000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 35000, harga_mulai: false },
  { id_layanan: 'S08', kode_layanan: 'SRV-BSD', nama_layanan: 'Perbaikan Bluescreen (BSOD)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 50000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 50000, harga_mulai: false },
  { id_layanan: 'S09', kode_layanan: 'SRV-BKP', nama_layanan: 'Backup Data (kalau bisa diselamatkan)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 50000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 50000, harga_mulai: false },
  { id_layanan: 'S10', kode_layanan: 'SRV-ENC', nama_layanan: 'Data Encrypted (kalau bisa diselamatkan, estimasi pengerjaan lama)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 100000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: 'estimasi pengerjaan lama', estimasi_harga: 100000, harga_mulai: false },
  { id_layanan: 'S11', kode_layanan: 'SRV-SSD', nama_layanan: 'Pemasangan SSD + Install OS (jasa pasang, unit dari pelanggan)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 65000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 65000, harga_mulai: false },
  { id_layanan: 'S12', kode_layanan: 'SRV-RAM', nama_layanan: 'Pemasangan RAM Laptop / PC (jasa pasang, unit dari pelanggan)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 30000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 30000, harga_mulai: false },
  { id_layanan: 'S13', kode_layanan: 'SRV-MIG', nama_layanan: 'Migrasi HDD ke SSD (kalau kompatibel)', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 65000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 65000, harga_mulai: false },
  { id_layanan: 'S14', kode_layanan: 'SRV-PCJ', nama_layanan: 'Jasa Rakit PC', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 100000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 100000, harga_mulai: false },
  { id_layanan: 'S15', kode_layanan: 'SRV-FRC', nama_layanan: 'Free Konsul', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 0, butuh_jadwal: false, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: 'Gratis', estimasi_harga: 0, harga_mulai: false },
  // B. Laptop & PC - Butuh Sparepart / Perbaikan Komponen ("Mulai dari")
  { id_layanan: 'S16', kode_layanan: 'SRV-KBD', nama_layanan: 'Servis Keyboard Laptop', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 150000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 150000, harga_mulai: true },
  { id_layanan: 'S17', kode_layanan: 'SRV-LAY', nama_layanan: 'Servis Layar Laptop', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 450000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 450000, harga_mulai: true },
  { id_layanan: 'S18', kode_layanan: 'SRV-BAT', nama_layanan: 'Servis Baterai Laptop', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 250000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 250000, harga_mulai: true },
  { id_layanan: 'S19', kode_layanan: 'SRV-WFI', nama_layanan: 'Servis WiFi Laptop Bermasalah', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 75000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 75000, harga_mulai: true },
  { id_layanan: 'S20', kode_layanan: 'SRV-ENG', nama_layanan: 'Servis Engsel / Body Laptop', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 150000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 150000, harga_mulai: true },
  { id_layanan: 'S21', kode_layanan: 'SRV-MBD', nama_layanan: 'Servis Mesin / Mainboard Laptop', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 250000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 250000, harga_mulai: true },
  { id_layanan: 'S22', kode_layanan: 'SRV-MTT', nama_layanan: 'Servis Laptop / PC Mati Total', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 200000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 200000, harga_mulai: true },
  { id_layanan: 'S23', kode_layanan: 'SRV-PRN', nama_layanan: 'Servis Printer', jenis_layanan: 'Servis', kategori_perangkat: 'Laptop', harga_rp: 100000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Laptop & PC', keterangan_harga: '', estimasi_harga: 100000, harga_mulai: true },
  // C. Handphone - Paket Servis (Harga Tetap per Tingkat)
  { id_layanan: 'S24', kode_layanan: 'SRV-HMN', nama_layanan: 'Service Minor HP', jenis_layanan: 'Servis', kategori_perangkat: 'Handphone', harga_rp: 20000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Handphone', keterangan_harga: '', estimasi_harga: 20000, harga_mulai: false },
  { id_layanan: 'S25', kode_layanan: 'SRV-HMD', nama_layanan: 'Service Mid HP', jenis_layanan: 'Servis', kategori_perangkat: 'Handphone', harga_rp: 90000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Handphone', keterangan_harga: '', estimasi_harga: 90000, harga_mulai: false },
  { id_layanan: 'S26', kode_layanan: 'SRV-HBK', nama_layanan: 'Service Hard HP', jenis_layanan: 'Servis', kategori_perangkat: 'Handphone', harga_rp: 150000, butuh_jadwal: true, butuh_ukuran: false, aktif: true, sumber_harga: 'Sheet INSERVICE', sub_kategori: 'Handphone', keterangan_harga: '', estimasi_harga: 150000, harga_mulai: false },
];

async function insertLayanan(client, rows) {
  for (const row of rows) {
    const hargaRp = Number.parseInt(row.harga_rp ?? row.harga, 10) || 0;
    // `harga_mulai` (DB) == `isStartingPrice` (frontend): butuh komponen/sparepart /
    // tergantung tingkat kerusakan -> tampil "Mulai dari Rp...". Nominal tetap angka dasar.
    const hargaMulai = toBoolean(row.harga_mulai ?? row.isStartingPrice ?? false);
    await client.query(
      `INSERT INTO layanan
        (id_layanan, kode_layanan, nama_layanan, jenis_layanan, kategori_perangkat, harga_rp,
         butuh_jadwal, butuh_ukuran, aktif, sumber_harga, sub_kategori, keterangan_harga, estimasi_harga, harga_mulai)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        row.id_layanan,
        row.kode_layanan,
        row.nama_layanan,
        row.jenis_layanan,
        toNullable(row.kategori_perangkat),
        hargaRp,
        toBoolean(row.butuh_jadwal),
        toBoolean(row.butuh_ukuran),
        row.aktif === undefined || row.aktif === '' ? true : toBoolean(row.aktif),
        toNullable(row.sumber_harga),
        String(row.sub_kategori ?? ''),
        toNullable(row.keterangan_harga) || '',
        Number.parseInt(row.estimasi_harga, 10) || hargaRp,
        hargaMulai,
      ],
    );
  }
}

async function insertTeknisi(client, rows) {
  for (const row of rows) {
    await client.query(
      `INSERT INTO teknisi (id_teknisi, nama_teknisi, bidang) VALUES ($1, $2, $3)`,
      [row.id_teknisi, row.nama_teknisi, row.bidang],
    );
  }
}

async function insertSlot(client, rows) {
  if (!rows.length) return;
  const values = [];
  const placeholders = rows.map((row, idx) => {
    const base = idx * 5;
    values.push(row.id_slot, row.tanggal, row.jam_mulai, row.id_teknisi, row.status_slot || 'Tersedia');
    return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`;
  });
  await client.query(
    `INSERT INTO slot_jadwal (id_slot, tanggal, jam_mulai, id_teknisi, status_slot)
     VALUES ${placeholders.join(', ')}`,
    values,
  );
}

const DEMO_DESIGN_FILES = [
  '/uploads/desain/1796620819336-2af08f5f-fd27-4d44-a16f-04e80e871051.png',
  '/uploads/desain/1796620906003-b09a718c-81a8-44dd-a13f-1eb2f2b398e8.jpeg',
  '/uploads/desain/1796622107066-b8cd56fd-e1f9-4b1e-8b84-930f9b172b58.jpeg',
];
const DEMO_BUKTI_FILE =
  '/uploads/bukti/1796621011471-84a9f0bd-4e0d-4990-8a8a-4591f215c09a.jpeg';
const DEMO_JAM_KONFIRMASI = [
  '08:30 di loket servis',
  '10:00 di loket servis',
  '13:00, teknisi menghubungi via WhatsApp',
  '15:30 di loket servis',
];

// 25 pesanan Servis dan 25 pesanan Konveksi. Komposisi status dijaga tepat:
// 10 Menunggu Konfirmasi, 10 Menunggu Pembayaran DP, 15 Diproses,
// 12 Selesai (masing-masing punya ulasan), dan 3 Ditolak.
const DEMO_SERVIS = [
  {
    daysAgo: 0,
    hour: 8,
    minute: 45,
    nama: 'Aulia Rahmadani',
    telepon: '081250110021',
    email: 'aulia.rahmadani@student.unmul.ac.id',
    services: ['S01', 'S03'],
    perangkat: 'Laptop',
    status: 'Menunggu Konfirmasi',
    arrivalInDays: 1,
    sesi: 'Pagi',
    catatan: 'Laptop ASUS Vivobook, Windows sempat gagal boot dan Office belum terpasang.',
  },
  {
    daysAgo: 1,
    hour: 10,
    minute: 15,
    nama: 'Bagas Prakoso',
    telepon: '081347220114',
    email: 'bagas.prakoso@student.unmul.ac.id',
    services: ['S04', 'S05'],
    perangkat: 'Laptop',
    status: 'Menunggu Konfirmasi',
    arrivalInDays: 2,
    sesi: 'Siang',
    catatan: 'Laptop sering panas saat dipakai untuk rendering tugas.',
  },
  {
    daysAgo: 2,
    hour: 13,
    minute: 30,
    nama: 'Citra Wulandari',
    telepon: '082159330087',
    email: 'citra.wulandari@student.unmul.ac.id',
    services: ['S17'],
    perangkat: 'Laptop',
    status: 'Menunggu Konfirmasi',
    arrivalInDays: 3,
    sesi: 'Pagi',
    catatan: 'Layar berkedip dan kadang mati saat laptop digerakkan.',
  },
  {
    daysAgo: 3,
    hour: 15,
    minute: 10,
    nama: 'Dimas Febrian',
    telepon: '085751440092',
    email: 'dimas.febrian@student.unmul.ac.id',
    services: ['S24'],
    perangkat: 'Handphone',
    status: 'Menunggu Konfirmasi',
    arrivalInDays: 1,
    sesi: 'Sore',
    catatan: 'Layar sentuh tidak merespons setelah terkena air hujan.',
  },
  {
    daysAgo: 4,
    hour: 11,
    minute: 20,
    nama: 'Eka Nurhaliza',
    telepon: '081255660143',
    email: 'eka.nurhaliza@student.unmul.ac.id',
    services: ['S08'],
    perangkat: 'Laptop',
    status: 'Menunggu Konfirmasi',
    arrivalInDays: 5,
    sesi: 'Pagi',
    catatan: 'Muncul bluescreen saat membuka aplikasi desain.',
  },
  {
    daysAgo: 5,
    hour: 16,
    minute: 0,
    nama: 'Fajar Ramadhan',
    telepon: '082148770056',
    email: 'fajar.ramadhan@student.unmul.ac.id',
    services: ['S19'],
    perangkat: 'Laptop',
    status: 'Menunggu Konfirmasi',
    arrivalInDays: 6,
    sesi: 'Siang',
    catatan: 'WiFi laptop tidak menemukan jaringan kampus.',
  },
  {
    daysAgo: 6,
    hour: 14,
    minute: 40,
    nama: 'Gita Permata',
    telepon: '085349880071',
    email: 'gita.permata@student.unmul.ac.id',
    services: ['S11'],
    perangkat: 'Laptop',
    status: 'Menunggu Konfirmasi',
    arrivalInDays: 7,
    sesi: 'Pagi',
    catatan: 'SSD sudah dibeli sendiri, minta bantuan pemasangan dan install OS.',
  },
  {
    daysAgo: 8,
    hour: 9,
    minute: 5,
    nama: 'Hendra Wijaya',
    telepon: '081256990034',
    email: 'hendra.wijaya@student.unmul.ac.id',
    services: ['S02'],
    perangkat: 'Laptop',
    status: 'Diproses',
    catatan: 'Minta install Linux untuk kebutuhan praktikum pemrograman.',
  },
  {
    daysAgo: 10,
    hour: 13,
    minute: 15,
    nama: 'Intan Sari',
    telepon: '082251110067',
    email: 'intan.sari@student.unmul.ac.id',
    services: ['S05'],
    perangkat: 'Laptop',
    status: 'Diproses',
    catatan: 'Cleaning menyeluruh karena kipas berdebu dan suhu cepat naik.',
  },
  {
    daysAgo: 12,
    hour: 10,
    minute: 50,
    nama: 'Joko Prasetyo',
    telepon: '085752220045',
    email: 'joko.prasetyo@student.unmul.ac.id',
    services: ['S12'],
    perangkat: 'Laptop',
    status: 'Diproses',
    catatan: 'RAM 8 GB sudah dibeli, minta dipasang dan dicek stabilitasnya.',
  },
  {
    daysAgo: 14,
    hour: 14,
    minute: 25,
    nama: 'Kurniawan Adi',
    telepon: '081357330078',
    email: 'kurniawan.adi@student.unmul.ac.id',
    services: ['S13'],
    perangkat: 'Laptop',
    status: 'Diproses',
    catatan: 'Migrasi dari HDD ke SSD, data perkuliahan harus tetap aman.',
  },
  {
    daysAgo: 16,
    hour: 9,
    minute: 40,
    nama: 'Lestari Ningrum',
    telepon: '082149440089',
    email: 'lestari.ningrum@student.unmul.ac.id',
    services: ['S20'],
    perangkat: 'Laptop',
    status: 'Diproses',
    catatan: 'Engsel kanan longgar dan body retak di bagian belakang.',
  },
  {
    daysAgo: 18,
    hour: 11,
    minute: 5,
    nama: 'M. Rizky Pratama',
    telepon: '085350550012',
    email: 'rizky.pratama@student.unmul.ac.id',
    services: ['S23'],
    perangkat: 'Laptop',
    status: 'Diproses',
    catatan: 'Printer inkjet tidak menarik kertas dan hasil cetak bergaris.',
  },
  {
    daysAgo: 20,
    hour: 15,
    minute: 35,
    nama: 'Nadia Safitri',
    telepon: '081251660023',
    email: 'nadia.safitri@student.unmul.ac.id',
    services: ['S25'],
    perangkat: 'Handphone',
    status: 'Diproses',
    catatan: 'HP sering restart sendiri dan baterai cepat habis.',
  },
  {
    daysAgo: 22,
    hour: 8,
    minute: 50,
    nama: 'Oktavianus Saputra',
    telepon: '082252770034',
    email: 'oktavianus.saputra@student.unmul.ac.id',
    services: ['S26'],
    perangkat: 'Handphone',
    status: 'Diproses',
    catatan: 'HP mati setelah terjatuh, minta dicek kerusakan mainboard.',
  },
  {
    daysAgo: 24,
    hour: 10,
    minute: 45,
    nama: 'Putri Ayu Lestari',
    telepon: '085753880045',
    email: 'putri.ayu@student.unmul.ac.id',
    services: ['S06'],
    perangkat: 'Laptop',
    status: 'Diproses',
    catatan: 'Ada sarang semut di dalam laptop dan beberapa tombol terasa keras.',
  },
  {
    daysAgo: 26,
    hour: 9,
    minute: 25,
    nama: 'Qori Ananda',
    telepon: '081358990056',
    email: 'qori.ananda@student.unmul.ac.id',
    services: ['S03'],
    perangkat: 'Laptop',
    status: 'Selesai',
    review:
      'Install ulang dan pemasangan Office selesai dalam sehari. Laptop kembali normal dan data kuliah tetap aman.',
  },
  {
    daysAgo: 28,
    hour: 13,
    minute: 10,
    nama: 'Rendra Kusuma',
    telepon: '082150110067',
    email: 'rendra.kusuma@student.unmul.ac.id',
    services: ['S07'],
    perangkat: 'Laptop',
    status: 'Selesai',
    review:
      'Drive C yang penuh sudah dibersihkan tanpa menghapus file penting. Sekarang laptop tidak lemot lagi.',
  },
  {
    daysAgo: 30,
    hour: 15,
    minute: 55,
    nama: 'Sari Melati',
    telepon: '085351220078',
    email: 'sari.melati@student.unmul.ac.id',
    services: ['S09'],
    perangkat: 'Laptop',
    status: 'Selesai',
    review:
      'Backup data berhasil dan file tugas diserahkan dalam kondisi lengkap. Prosesnya cepat dan jelas.',
  },
  {
    daysAgo: 32,
    hour: 10,
    minute: 30,
    nama: 'Taufik Hidayat',
    telepon: '081252330089',
    email: 'taufik.hidayat@student.unmul.ac.id',
    services: ['S14'],
    perangkat: 'Laptop',
    status: 'Selesai',
    review:
      'Rakit PC sesuai budget dan komponen yang dipilih cocok untuk rendering tugas akhir. Kabel rapi.',
  },
  {
    daysAgo: 34,
    hour: 14,
    minute: 5,
    nama: 'Umi Kalsum',
    telepon: '082253440090',
    email: 'umi.kalsum@student.unmul.ac.id',
    services: ['S16'],
    perangkat: 'Laptop',
    status: 'Selesai',
    review:
      'Keyboard laptop yang beberapa tombol mati sudah diganti. Respons tombol normal dan tidak ada keluhan.',
  },
  {
    daysAgo: 36,
    hour: 9,
    minute: 45,
    nama: 'Vino Bastian',
    telepon: '085754550001',
    email: 'vino.bastian@student.unmul.ac.id',
    services: ['S21'],
    perangkat: 'Laptop',
    status: 'Selesai',
    review:
      'Mainboard yang bermasalah sudah diperbaiki. Laptop menyala stabil dan sudah diuji lebih dari sehari.',
  },
  {
    daysAgo: 38,
    hour: 11,
    minute: 30,
    nama: 'Winda Lestari',
    telepon: '081359660012',
    email: 'winda.lestari@student.unmul.ac.id',
    services: ['S22'],
    perangkat: 'Laptop',
    status: 'Selesai',
    review:
      'Laptop mati total bisa hidup lagi dan data tetap ada. Estimasi biaya di awal sesuai dengan tagihan akhir.',
  },
  {
    daysAgo: 7,
    hour: 16,
    minute: 20,
    nama: 'Yusuf Maulana',
    telepon: '082151770023',
    email: 'yusuf.maulana@student.unmul.ac.id',
    services: ['S10'],
    perangkat: 'Laptop',
    status: 'Ditolak',
    alasan:
      'Pelanggan menunda pengerjaan karena data penting akan diambil sendiri terlebih dahulu.',
    catatan: 'Drive terenkripsi, butuh waktu lama dan persetujuan pemilik data.',
  },
  {
    daysAgo: 13,
    hour: 12,
    minute: 15,
    nama: 'Zahra Amelia',
    telepon: '085352880034',
    email: 'zahra.amelia@student.unmul.ac.id',
    services: ['S18'],
    perangkat: 'Laptop',
    status: 'Ditolak',
    alasan: 'Stok baterai original untuk tipe laptop ini sedang tidak tersedia.',
    catatan: 'Baterai laptop menggelembung dan harus segera diganti.',
  },
];

const DEMO_KONVEKSI = [
  {
    daysAgo: 1,
    hour: 9,
    minute: 10,
    nama: 'Panitia PKKMB FT UNMUL',
    telepon: '081260110022',
    email: 'pkkmb.ft@unmul.ac.id',
    layanan: 'L40',
    status: 'Menunggu Konfirmasi',
    sizes: { S: 2, M: 8, L: 10, XL: 5 },
    catatan: 'Kaos panitia 25 pcs, desain depan dan belakang, sablon plastisol.',
  },
  {
    daysAgo: 3,
    hour: 13,
    minute: 40,
    nama: 'Himpunan Mahasiswa Teknik Sipil',
    telepon: '081361220033',
    email: 'hmts.ft@unmul.ac.id',
    layanan: 'L14',
    bahan: 'Japanese Drill',
    status: 'Menunggu Konfirmasi',
    sizes: { S: 3, M: 6, L: 6, XL: 3 },
    catatan: 'PDH HMTS, bordir logo dada kiri dan nama di punggung.',
  },
  {
    daysAgo: 5,
    hour: 15,
    minute: 25,
    nama: 'Komunitas Robotika FT',
    telepon: '082162330044',
    email: 'robotika.ft@unmul.ac.id',
    layanan: 'L39',
    status: 'Menunggu Konfirmasi',
    sizes: { M: 4, L: 5, XL: 2, XXL: 1 },
    catatan: 'Hoodie komunitas robotika, sablon punggung dan bordir logo kecil.',
  },
  {
    daysAgo: 1,
    hour: 10,
    minute: 5,
    nama: 'Himpunan Mahasiswa Teknik Sipil',
    telepon: '081361220033',
    email: 'hmts.ft@unmul.ac.id',
    layanan: 'L14',
    bahan: 'Japanese Drill',
    status: 'Menunggu Pembayaran DP',
    sizes: { S: 4, M: 10, L: 14, XL: 8, XXL: 4 },
    catatan: 'PDH HMTS untuk pengurus baru, bahan Japanese Drill.',
  },
  {
    daysAgo: 2,
    hour: 11,
    minute: 35,
    nama: 'BEM FT UNMUL',
    telepon: '081263440055',
    email: 'bem.ft@unmul.ac.id',
    layanan: 'L40',
    status: 'Menunggu Pembayaran DP',
    sizes: { S: 5, M: 15, L: 25, XL: 10, XXL: 5 },
    catatan: 'Kaos BEM FT untuk 60 panitia, ukuran campuran.',
  },
  {
    daysAgo: 4,
    hour: 14,
    minute: 50,
    nama: 'Himpunan Mahasiswa Mesin',
    telepon: '082164550066',
    email: 'hmm.ft@unmul.ac.id',
    layanan: 'L39',
    status: 'Menunggu Pembayaran DP',
    sizes: { M: 6, L: 10, XL: 6, XXL: 2 },
    catatan: 'Jaket HMM, tambahan nama di lengan kanan.',
  },
  {
    daysAgo: 6,
    hour: 9,
    minute: 30,
    nama: 'BEM FT UNMUL',
    telepon: '081263440055',
    email: 'bem.ft@unmul.ac.id',
    layanan: 'L14',
    bahan: 'American Drill',
    status: 'Menunggu Pembayaran DP',
    sizes: { S: 2, M: 8, L: 10, XL: 6, XXL: 3, XXXL: 1 },
    catatan: 'PDH BEM FT, bahan American Drill, bordir logo fakultas.',
  },
  {
    daysAgo: 7,
    hour: 16,
    minute: 10,
    nama: 'Mahasiswa Teknik Informatika 2024',
    telepon: '085365660077',
    email: 'informatika2024@student.unmul.ac.id',
    layanan: 'L40',
    status: 'Menunggu Pembayaran DP',
    sizes: { S: 6, M: 12, L: 15, XL: 8, XXL: 4 },
    catatan: 'Kaos angkatan Informatika 2024, sablon dua sisi.',
  },
  {
    daysAgo: 8,
    hour: 10,
    minute: 55,
    nama: 'Panitia Seminar Nasional FT',
    telepon: '081266770088',
    email: 'seminar.ft@unmul.ac.id',
    layanan: 'L13',
    status: 'Menunggu Pembayaran DP',
    jumlah: 100,
    catatan: 'Lanyard panitia seminar, cetak nama dan nomor peserta.',
  },
  {
    daysAgo: 9,
    hour: 13,
    minute: 20,
    nama: 'Himpunan Mahasiswa Teknik Elektro',
    telepon: '082167880099',
    email: 'hme.ft@unmul.ac.id',
    layanan: 'L14',
    bahan: 'Japanese Drill',
    status: 'Menunggu Pembayaran DP',
    sizes: { S: 2, M: 5, L: 8, XL: 5, XXL: 2 },
    catatan: 'PDH HME, bahan Japanese Drill, ukuran dominan L.',
  },
  {
    daysAgo: 11,
    hour: 15,
    minute: 45,
    nama: 'Komunitas Sepeda Kampus',
    telepon: '085368990010',
    email: 'sepeda.kampus@unmul.ac.id',
    layanan: 'L39',
    status: 'Menunggu Pembayaran DP',
    sizes: { M: 3, L: 5, XL: 4, XXL: 2, XXXL: 1 },
    proof: true,
    catatan: 'Hoodie komunitas sepeda, sablon punggung dan bordir dada.',
  },
  {
    daysAgo: 12,
    hour: 9,
    minute: 15,
    nama: 'Panitia Dies Natalis FT',
    telepon: '081269110011',
    email: 'diesnatalis.ft@unmul.ac.id',
    layanan: 'L40',
    status: 'Menunggu Pembayaran DP',
    sizes: { S: 4, M: 10, L: 12, XL: 6, XXL: 3 },
    catatan: 'Kaos Dies Natalis FT, desain panitia dan tanggal acara.',
  },
  {
    daysAgo: 14,
    hour: 11,
    minute: 40,
    nama: 'Mahasiswa Arsitektur Angkatan 2023',
    telepon: '082170220022',
    email: 'arsitektur2023@student.unmul.ac.id',
    layanan: 'L14',
    bahan: 'American Drill',
    status: 'Menunggu Pembayaran DP',
    sizes: { S: 3, M: 7, L: 9, XL: 6, XXL: 3 },
    proof: true,
    catatan: 'PDH arsitektur 2023, bahan American Drill, bordir nama angkatan.',
  },
  {
    daysAgo: 9,
    hour: 8,
    minute: 55,
    nama: 'Himpunan Mahasiswa Teknik Kimia',
    telepon: '081371330033',
    email: 'hmk.ft@unmul.ac.id',
    layanan: 'L14',
    bahan: 'Japanese Drill',
    status: 'Diproses',
    sizes: { S: 2, M: 6, L: 8, XL: 4, XXL: 2 },
    proof: true,
    catatan: 'PDH HMK, bahan Japanese Drill, bordir logo himpunan.',
  },
  {
    daysAgo: 11,
    hour: 10,
    minute: 25,
    nama: 'Panitia Orientasi Jurusan Mesin',
    telepon: '082172440044',
    email: 'orientasi.mesin@unmul.ac.id',
    layanan: 'L40',
    status: 'Diproses',
    sizes: { S: 3, M: 9, L: 12, XL: 6 },
    proof: true,
    catatan: 'Kaos orientasi jurusan mesin, 30 pcs.',
  },
  {
    daysAgo: 15,
    hour: 14,
    minute: 15,
    nama: 'Tim Debat FT UNMUL',
    telepon: '085373550055',
    email: 'debat.ft@unmul.ac.id',
    layanan: 'L39',
    status: 'Diproses',
    sizes: { M: 4, L: 6, XL: 3, XXL: 1 },
    proof: true,
    catatan: 'Jaket tim debat, bordir nama tim di dada.',
  },
  {
    daysAgo: 19,
    hour: 9,
    minute: 35,
    nama: 'Himpunan Mahasiswa Geologi',
    telepon: '081274660066',
    email: 'hmg.ft@unmul.ac.id',
    layanan: 'L14',
    bahan: 'American Drill',
    status: 'Diproses',
    sizes: { S: 3, M: 8, L: 10, XL: 5, XXL: 2 },
    proof: true,
    catatan: 'PDH geologi, bahan American Drill, ukuran jumbo beberapa pcs.',
  },
  {
    daysAgo: 23,
    hour: 13,
    minute: 5,
    nama: 'Panitia Bakti Sosial FT',
    telepon: '082175770077',
    email: 'baksos.ft@unmul.ac.id',
    layanan: 'L40',
    status: 'Diproses',
    sizes: { S: 5, M: 12, L: 14, XL: 7, XXL: 2 },
    proof: true,
    catatan: 'Kaos bakti sosial, sablon sederhana satu sisi.',
  },
  {
    daysAgo: 27,
    hour: 15,
    minute: 30,
    nama: 'Panitia Wisuda FT',
    telepon: '085376880088',
    email: 'wisuda.ft@unmul.ac.id',
    layanan: 'L13',
    status: 'Diproses',
    jumlah: 80,
    proof: true,
    catatan: 'Lanyard panitia wisuda, 80 pcs dengan cetak nama.',
  },
  {
    daysAgo: 29,
    hour: 10,
    minute: 20,
    nama: 'Himpunan Mahasiswa Teknik Sipil',
    telepon: '081361220033',
    email: 'hmts.ft@unmul.ac.id',
    layanan: 'L14',
    bahan: 'Japanese Drill',
    status: 'Selesai',
    sizes: { S: 4, M: 9, L: 12, XL: 6, XXL: 3 },
    proof: true,
    review:
      'PDH himpunan selesai tepat waktu, ukuran sesuai rincian, dan bordir logo rapi. Komunikasi desain juga jelas.',
  },
  {
    daysAgo: 31,
    hour: 11,
    minute: 50,
    nama: 'Panitia PKKMB FT UNMUL',
    telepon: '081260110022',
    email: 'pkkmb.ft@unmul.ac.id',
    layanan: 'L40',
    status: 'Selesai',
    sizes: { S: 5, M: 14, L: 18, XL: 8, XXL: 4 },
    proof: true,
    review:
      'Kaos panitia PKKMB datang sebelum acara, sablon tajam, dan jumlah sesuai pesanan.',
  },
  {
    daysAgo: 35,
    hour: 14,
    minute: 35,
    nama: 'Himpunan Mahasiswa Mesin',
    telepon: '082164550066',
    email: 'hmm.ft@unmul.ac.id',
    layanan: 'L39',
    status: 'Selesai',
    sizes: { M: 5, L: 8, XL: 5, XXL: 2 },
    proof: true,
    review: 'Jaket himpunan pas di badan, jahitan rapi, dan warna sesuai contoh kain.',
  },
  {
    daysAgo: 40,
    hour: 9,
    minute: 0,
    nama: 'BEM FT UNMUL',
    telepon: '081263440055',
    email: 'bem.ft@unmul.ac.id',
    layanan: 'L13',
    status: 'Selesai',
    jumlah: 120,
    proof: true,
    review:
      'Lanyard dan ID card BEM dicetak bersih, tali kuat, dan selesai sebelum rapat kerja.',
  },
  {
    daysAgo: 45,
    hour: 13,
    minute: 50,
    nama: 'BEM FT UNMUL',
    telepon: '081263440055',
    email: 'bem.ft@unmul.ac.id',
    layanan: 'L14',
    bahan: 'American Drill',
    status: 'Selesai',
    sizes: { S: 3, M: 7, L: 9, XL: 5, XXL: 2 },
    proof: true,
    review:
      'PDH BEM dengan bahan American Drill sesuai contoh, tidak panas, dan jahitan rapi.',
  },
  {
    daysAgo: 17,
    hour: 16,
    minute: 5,
    nama: 'Panitia Festival Musik Kampus',
    telepon: '082177990099',
    email: 'festival.musik@unmul.ac.id',
    layanan: 'L14',
    bahan: 'American Drill',
    status: 'Ditolak',
    sizes: { S: 2, M: 5, L: 6, XL: 3 },
    alasan: 'Desain belum final dan rincian ukuran belum lengkap saat batas konfirmasi.',
    catatan: 'PDH panitia festival, desain masih berubah.',
  },
];

function pad2(value) {
  return String(value).padStart(2, '0');
}

function addDays(dateISO, days) {
  const date = new Date(`${dateISO}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function todayMakassar() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function jumboSurcharge(size) {
  const match = String(size ?? '')
    .trim()
    .toUpperCase()
    .match(/^(X{2,})L$/);
  if (!match) return 0;
  return (match[1].length - 1) * 10000;
}

async function seedPesananDemo(client, adminId = null) {
  const layananRes = await client.query(
    `SELECT id_layanan, kode_layanan, nama_layanan, jenis_layanan, harga_rp,
            harga_mulai, butuh_jadwal, sub_kategori, aktif
     FROM layanan`,
  );
  const layananById = new Map(layananRes.rows.map((row) => [row.id_layanan, row]));

  const requiredIds = [
    ...new Set([
      ...DEMO_SERVIS.flatMap((spec) => spec.services),
      ...DEMO_KONVEKSI.map((spec) => spec.layanan),
    ]),
  ];
  const missing = requiredIds.filter((id) => !layananById.has(id));
  if (missing.length > 0) {
    throw new Error(`Layanan demo tidak ditemukan: ${missing.join(', ')}`);
  }

  let admin = adminId;
  if (!admin) {
    const adminRes = await client.query(
      `SELECT id_admin FROM admin WHERE role = 'admin' ORDER BY id_admin LIMIT 1`,
    );
    admin = adminRes.rows[0]?.id_admin ?? null;
  }

  await client.query('TRUNCATE TABLE pesanan RESTART IDENTITY CASCADE');
  await client.query('DELETE FROM ulasan_pelanggan WHERE kode_pesanan IS NOT NULL');
  await client.query(`UPDATE slot_jadwal SET status_slot = 'Tersedia'`);

  const today = todayMakassar();
  const sequences = new Map();
  const orders = [];

  function codeFor(dateISO) {
    const next = (sequences.get(dateISO) ?? 0) + 1;
    sequences.set(dateISO, next);
    const tanggal = dateISO.slice(2).replace(/-/g, '');
    return `INF-${tanggal}-${String(next).padStart(3, '0')}`;
  }

  DEMO_SERVIS.forEach((spec, index) => {
    const tanggalPesan = addDays(today, -spec.daysAgo);
    const items = spec.services.map((id) => {
      const row = layananById.get(id);
      return {
        id: row.id_layanan,
        nama: row.nama_layanan,
        harga: Number(row.harga_rp),
        isStartingPrice: row.harga_mulai === true,
      };
    });
    const total = items.reduce((sum, item) => sum + item.harga, 0);
    const finalHarga =
      spec.status === 'Diproses' || spec.status === 'Selesai'
        ? total +
          (items.some((item) => item.isStartingPrice)
            ? 25000 + (index % 3) * 25000
            : 0)
        : null;
    const confirmed = spec.status === 'Diproses' || spec.status === 'Selesai';
    const tanggalRencana = spec.arrivalInDays
      ? addDays(today, spec.arrivalInDays)
      : addDays(tanggalPesan, 1 + (index % 2));

    orders.push({
      kode: codeFor(tanggalPesan),
      tanggalPesan,
      createdAt: `${tanggalPesan}T${pad2(spec.hour)}:${pad2(spec.minute)}:00+08:00`,
      nama: spec.nama,
      telepon: spec.telepon,
      email: spec.email,
      idLayanan: spec.services[0],
      perangkat: spec.perangkat ?? null,
      jumlah: 1,
      totalHarga: total,
      detailUkuran: null,
      daftarLayanan: JSON.stringify(items),
      fileDesain: null,
      catatan: spec.catatan ?? null,
      status: spec.status,
      dikonfirmasiOleh: spec.status === 'Menunggu Konfirmasi' ? null : admin,
      alasanDitolak: spec.alasan ?? null,
      tanggalRencana,
      sesi: spec.sesi ?? ['Pagi', 'Siang', 'Sore'][index % 3],
      catatanWaktu: null,
      jadwalKonfirmasi: confirmed
        ? DEMO_JAM_KONFIRMASI[index % DEMO_JAM_KONFIRMASI.length]
        : null,
      estimasiHari: confirmed ? 1 + (index % 5) : null,
      catatanKonfirmasi: confirmed
        ? spec.status === 'Selesai'
          ? 'Pengerjaan selesai, unit sudah diuji dan siap diambil.'
          : 'Unit sudah dicek, pengerjaan berjalan sesuai estimasi.'
        : null,
      hargaFinal: finalHarga,
      nominalDp: null,
      jumlahDibayar: spec.status === 'Selesai' ? finalHarga : null,
      buktiDpUrl: null,
      catatanPembayaran: null,
      waktuUploadDp: null,
      dpTerverifikasi: false,
      bahan: null,
      review: spec.review ?? null,
      reviewLayanan: items.map((item) => item.nama).join(' + '),
    });
  });

  DEMO_KONVEKSI.forEach((spec, index) => {
    const layanan = layananById.get(spec.layanan);
    const bahanHarga = spec.bahan
      ? { 'American Drill': 135000, 'Japanese Drill': 150000 }[spec.bahan]
      : null;
    const hargaDasar = bahanHarga || Number(layanan.harga_rp) || 0;
    const sizes = spec.sizes ?? null;
    const jumlah = sizes
      ? Object.values(sizes).reduce((sum, qty) => sum + qty, 0)
      : spec.jumlah;
    const total = sizes
      ? Object.entries(sizes).reduce(
          (sum, [size, qty]) => sum + qty * (hargaDasar + jumboSurcharge(size)),
          0,
        )
      : hargaDasar * jumlah;
    const nominalDp = Math.ceil(total * 0.5);
    const tanggalPesan = addDays(today, -spec.daysAgo);
    const confirmed = ['Menunggu Pembayaran DP', 'Diproses', 'Selesai'].includes(spec.status);

    orders.push({
      kode: codeFor(tanggalPesan),
      tanggalPesan,
      createdAt: `${tanggalPesan}T${pad2(spec.hour)}:${pad2(spec.minute)}:00+08:00`,
      nama: spec.nama,
      telepon: spec.telepon,
      email: spec.email,
      idLayanan: spec.layanan,
      perangkat: null,
      jumlah,
      totalHarga: total,
      detailUkuran: sizes ? JSON.stringify(sizes) : null,
      daftarLayanan: null,
      fileDesain: DEMO_DESIGN_FILES[index % DEMO_DESIGN_FILES.length],
      catatan: spec.catatan ?? null,
      status: spec.status,
      dikonfirmasiOleh: spec.status === 'Menunggu Konfirmasi' ? null : admin,
      alasanDitolak: spec.alasan ?? null,
      tanggalRencana: null,
      sesi: null,
      catatanWaktu: null,
      jadwalKonfirmasi: null,
      estimasiHari: confirmed ? 14 + (index % 4) * 3 : null,
      catatanKonfirmasi: confirmed
        ? 'Ukuran dan bahan sudah dikonfirmasi via WhatsApp.'
        : null,
      hargaFinal: confirmed ? total : null,
      nominalDp,
      jumlahDibayar: spec.proof ? (spec.status === 'Selesai' ? total : nominalDp) : null,
      buktiDpUrl: spec.proof ? DEMO_BUKTI_FILE : null,
      catatanPembayaran: spec.proof ? 'Transfer DP 50% melalui mobile banking.' : null,
      waktuUploadDp: spec.proof
        ? `${addDays(tanggalPesan, 1)}T10:15:00+08:00`
        : null,
      dpTerverifikasi: spec.status === 'Diproses' || spec.status === 'Selesai',
      bahan: spec.bahan ?? null,
      review: spec.review ?? null,
      reviewLayanan: layanan.nama_layanan,
    });
  });

  for (const order of orders) {
    const aksesToken = crypto.randomBytes(24).toString('base64url');
    await client.query(
      `INSERT INTO pesanan
        (kode_pesanan, tanggal_pesan, created_at, nama_customer, no_telepon,
         email_pelanggan, id_layanan, perangkat, total_harga_rp,
         detail_ukuran, daftar_layanan, file_desain, catatan, status,
         dikonfirmasi_oleh, alasan_ditolak, tanggal_rencana, sesi_kedatangan,
         catatan_waktu, jadwal_konfirmasi, estimasi_hari, catatan_konfirmasi,
         harga_final_rp, nominal_dp, jumlah_dibayar, bukti_dp_url,
         catatan_pembayaran, waktu_upload_dp, dp_terverifikasi, bahan, jumlah, akses_token)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb,
               $11::jsonb, $12, $13, $14, $15, $16, $17, $18, $19, $20,
               $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32)`,
      [
        order.kode,
        order.tanggalPesan,
        order.createdAt,
        order.nama,
        order.telepon,
        order.email,
        order.idLayanan,
        order.perangkat,
        order.totalHarga,
        order.detailUkuran,
        order.daftarLayanan,
        order.fileDesain,
        order.catatan,
        order.status,
        order.dikonfirmasiOleh,
        order.alasanDitolak,
        order.tanggalRencana,
        order.sesi,
        order.catatanWaktu,
        order.jadwalKonfirmasi,
        order.estimasiHari,
        order.catatanKonfirmasi,
        order.hargaFinal,
        order.nominalDp,
        order.jumlahDibayar,
        order.buktiDpUrl,
        order.catatanPembayaran,
        order.waktuUploadDp,
        order.dpTerverifikasi,
        order.bahan,
        order.jumlah,
        aksesToken,
      ],
    );
  }

  const reviewOrders = orders.filter((order) => order.review);
  for (const order of reviewOrders) {
    await client.query(
      `INSERT INTO ulasan_pelanggan
        (kode_pesanan, nama_pelanggan, layanan, isi_ulasan, tampil, status, created_at)
       VALUES ($1, $2, $3, $4, TRUE, 'approved', $5)`,
      [
        order.kode,
        order.nama,
        order.reviewLayanan,
        order.review,
        `${addDays(order.tanggalPesan, 3)}T10:00:00+08:00`,
      ],
    );
  }

  const countsRes = await client.query(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE p.status = 'Menunggu Konfirmasi')::int AS menunggu,
      COUNT(*) FILTER (WHERE p.status = 'Menunggu Pembayaran DP')::int AS dp,
      COUNT(*) FILTER (WHERE p.status = 'Diproses')::int AS diproses,
      COUNT(*) FILTER (WHERE p.status = 'Selesai')::int AS selesai,
      COUNT(*) FILTER (WHERE p.status = 'Ditolak')::int AS ditolak,
      COUNT(*) FILTER (WHERE l.jenis_layanan = 'Servis')::int AS servis,
      COUNT(*) FILTER (WHERE l.jenis_layanan = 'Konveksi')::int AS konveksi,
      COUNT(*) FILTER (
        WHERE l.jenis_layanan = 'Konveksi'
          AND p.nominal_dp <> CEIL(p.total_harga_rp * 0.5)
      )::int AS dp_salah,
      COUNT(*) FILTER (
        WHERE l.jenis_layanan = 'Servis'
          AND p.status IN ('Menunggu Konfirmasi', 'Diproses')
          AND p.tanggal_rencana BETWEEN CURRENT_DATE AND CURRENT_DATE + 7
      )::int AS servis_aktif
    FROM pesanan p
    JOIN layanan l ON l.id_layanan = p.id_layanan
  `);
  const counts = countsRes.rows[0];
  const expected = {
    total: 50,
    menunggu: 10,
    dp: 10,
    diproses: 15,
    selesai: 12,
    ditolak: 3,
    servis: 25,
    konveksi: 25,
    dp_salah: 0,
  };
  const mismatches = Object.entries(expected).filter(
    ([key, value]) => Number(counts[key]) !== value,
  );
  if (mismatches.length > 0) {
    const detail = mismatches
      .map(([key, value]) => `${key}: ${counts[key]} (diharapkan ${value})`)
      .join(', ');
    throw new Error(`Komposisi pesanan demo tidak sesuai: ${detail}`);
  }
  if (Number(counts.servis_aktif) < 5 || Number(counts.servis_aktif) > 7) {
    throw new Error(
      `Pesanan Servis aktif dengan kedatangan 7 hari ke depan harus 5 sampai 7, ditemukan ${counts.servis_aktif}.`,
    );
  }

  const ulasanRes = await client.query(
    `SELECT COUNT(*)::int AS total FROM ulasan_pelanggan WHERE kode_pesanan IS NOT NULL`,
  );
  if (Number(ulasanRes.rows[0].total) !== reviewOrders.length) {
    throw new Error(
      `Ulasan pesanan demo tidak sesuai: ${ulasanRes.rows[0].total} (diharapkan ${reviewOrders.length}).`,
    );
  }

  return { ...counts, ulasan: reviewOrders.length };
}

async function validate(client) {
  const counts = await client.query(`
    SELECT
      (SELECT COUNT(*)::int FROM pesanan) AS pesanan,
      (SELECT COUNT(*)::int FROM pesanan WHERE status = 'Menunggu Konfirmasi') AS menunggu,
      (SELECT COUNT(*)::int FROM pesanan WHERE status = 'Diproses') AS dikonfirmasi,
      (SELECT COUNT(*)::int FROM pesanan WHERE status = 'Ditolak') AS ditolak,
      (SELECT COUNT(*)::int FROM pesanan p JOIN layanan l ON l.id_layanan = p.id_layanan
        WHERE l.jenis_layanan = 'Servis') AS servis,
      (SELECT COUNT(*)::int FROM pesanan p JOIN layanan l ON l.id_layanan = p.id_layanan
        WHERE l.jenis_layanan = 'Konveksi') AS konveksi,
      (SELECT COUNT(*)::int FROM layanan WHERE jenis_layanan = 'Konveksi' AND aktif = TRUE) AS konveksi_aktif,
      (SELECT COUNT(*)::int FROM admin WHERE role IN ('admin', 'teknisi', 'konveksi')) AS staff_accounts,
      (SELECT COUNT(*)::int FROM slot_jadwal) AS slot,
      (SELECT COUNT(*)::int FROM slot_jadwal WHERE status_slot = 'Dipesan') AS slot_dipesan,
      (SELECT COUNT(*)::int FROM slot_jadwal WHERE status_slot = 'Tersedia') AS slot_tersedia
  `);

  const result = counts.rows[0];
  const checks = [
    ['Total pesanan', result.pesanan, EXPECTED.pesanan],
    ['Pesanan Menunggu', result.menunggu, EXPECTED.menunggu],
    ['Pesanan Diproses', result.dikonfirmasi, EXPECTED.dikonfirmasi],
    ['Pesanan Ditolak', result.ditolak, EXPECTED.ditolak],
    ['Pesanan Servis', result.servis, EXPECTED.servis],
    ['Pesanan Konveksi', result.konveksi, EXPECTED.konveksi],
    ['Layanan Konveksi aktif', result.konveksi_aktif, EXPECTED.konveksiAktif],
    ['Akun staf multi-role', result.staff_accounts, EXPECTED.staffAccounts],
    ['Total slot', result.slot, EXPECTED.slot],
    ['Slot Dipesan', result.slot_dipesan, EXPECTED.slotDipesan],
    ['Slot Tersedia', result.slot_tersedia, EXPECTED.slotTersedia],
  ];

  console.log('\nValidasi data seeder:');
  let failed = false;
  for (const [label, actual, expected] of checks) {
    const mark = actual === expected ? 'OK ' : 'GAGAL';
    if (actual !== expected) failed = true;
    console.log(`  [${mark}] ${label}: ${actual} (diharapkan ${expected})`);
  }

  const layananRes = await client.query(`SELECT COUNT(*)::int AS total FROM layanan`);
  const layananTotal = layananRes.rows[0].total;
  if (layananTotal < 30) {
    failed = true;
    console.log(`  [GAGAL] Total layanan: ${layananTotal} (diharapkan >= 30)`);
  } else {
    console.log(`  [OK ] Total layanan: ${layananTotal} (>= 30)`);
  }

  if (failed) {
    throw new Error('Validasi seeder gagal. Periksa kembali data master dan pesanan demo.');
  }
}

async function main() {
  if (process.env.NODE_ENV === 'production' && process.env.FORCE_SEED !== '1') {
    console.error(
      'Penolakan keamanan: seed.js tidak dapat dijalankan pada NODE_ENV=production tanpa FORCE_SEED=1.',
    );
    await pool.end();
    process.exit(1);
  }

  const client = await pool.connect();
  try {
    console.log('Menyiapkan skema database...');
    await client.query('BEGIN');
    await createSchema(client);

    console.log('Mengisi dokumentasi & ulasan awal...');
    await seedTestimoniDefaults(client);

    console.log('Mengimpor 26 layanan Servis INSERVICE...');
    await insertLayanan(client, SERVIS_LAYANAN);

    console.log('Mengimpor layanan.csv (Konveksi)...');
    const layanan = await readCsv('layanan.csv');
    await insertLayanan(client, layanan);

    console.log('Mengimpor teknisi.csv...');
    const teknisi = await readCsv('teknisi.csv');
    await insertTeknisi(client, teknisi);

    console.log('Mengimpor slot_jadwal.csv...');
    const slot = await readCsv('slot_jadwal.csv');
    await insertSlot(client, slot);

    console.log('Membuat akun staf multi-role...');
    const envDefaultPassword = String(process.env.SEED_DEFAULT_PASSWORD || '').trim();
    const fallbackPasswords = {
      admin: 'admin123',
      teknisi1: 'teknisi123',
      konveksi1: 'konveksi123',
    };
    let adminId = null;
    for (const account of STAFF_ACCOUNTS) {
      const accountPassword = envDefaultPassword || fallbackPasswords[account.username];
      const passwordHash = await bcrypt.hash(accountPassword, 10);
      const accountRes = await client.query(
        `INSERT INTO admin (username, password_hash, role, id_teknisi)
         VALUES ($1, $2, $3, $4)
         RETURNING id_admin`,
        [account.username, passwordHash, account.role, account.id_teknisi],
      );
      if (account.role === 'admin') adminId = accountRes.rows[0].id_admin;
    }

    console.log('Mengisi 50 pesanan demo yang bervariasi...');
    await seedPesananDemo(client, adminId);

    await validate(client);
    await client.query('COMMIT');

    console.log('\nSeeder selesai. Akun staf siap: admin, teknisi1, konveksi1.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('\nSeeder gagal:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

module.exports = { seedPesananDemo };

if (require.main === module) {
  main();
}
