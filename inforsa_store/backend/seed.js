const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const bcrypt = require('bcryptjs');
const pool = require('./db');
const { seedTestimoniDefaults } = require('./testimoniDefaults');

const DATA_DIR = path.join(__dirname, 'data');
const STAFF_ACCOUNTS = [
  { username: 'admin', password: 'admin123', role: 'admin', id_teknisi: null },
  { username: 'teknisi1', password: 'teknisi123', role: 'teknisi', id_teknisi: 'T01' },
  { username: 'konveksi1', password: 'konveksi123', role: 'konveksi', id_teknisi: null },
];

const EXPECTED = {
  pesanan: 178,
  menunggu: 15,
  dikonfirmasi: 146,
  ditolak: 17,
  servis: 139,
  konveksi: 39,
  konveksiAktif: 6,
  staffAccounts: 3,
  slot: 660,
  slotDipesan: 125,
  slotTersedia: 535,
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
      kode_pesanan VARCHAR(20) NOT NULL UNIQUE,
      tanggal_pesan DATE NOT NULL DEFAULT CURRENT_DATE,
      nama_customer VARCHAR(60) NOT NULL,
      no_telepon VARCHAR(20) NOT NULL,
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
      kode_pesanan VARCHAR(24),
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
      kode_pesanan VARCHAR(24),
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
  for (const row of rows) {
    await client.query(
      `INSERT INTO slot_jadwal (id_slot, tanggal, jam_mulai, id_teknisi, status_slot)
       VALUES ($1, $2, $3, $4, $5)`,
      [row.id_slot, row.tanggal, row.jam_mulai, row.id_teknisi, row.status_slot || 'Tersedia'],
    );
  }
}

async function insertPesanan(client, rows, adminId) {
  for (const row of rows) {
    const status =
      row.status === 'Menunggu'
        ? 'Menunggu Konfirmasi'
        : row.status === 'Dikonfirmasi'
          ? 'Diproses'
          : row.status;
    const idSlot = toNullable(row.id_slot);
    await client.query(
      `INSERT INTO pesanan
        (kode_pesanan, tanggal_pesan, nama_customer, no_telepon, id_layanan,
         perangkat, id_slot, jumlah, total_harga_rp, status, dikonfirmasi_oleh)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        row.kode_pesanan,
        row.tanggal_pesan,
        row.nama_customer,
        normalizeCsvPhone(row.no_telepon),
        row.id_layanan,
        toNullable(row.perangkat),
        idSlot,
        Number.parseInt(row.jumlah, 10),
        Number.parseInt(row.total_harga_rp, 10),
        status,
        status === 'Diproses' ? adminId : null,
      ],
    );
  }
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
    ['Pesanan Dikonfirmasi', result.dikonfirmasi, EXPECTED.dikonfirmasi],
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
    throw new Error('Validasi seeder gagal. Periksa kembali file CSV di backend/data.');
  }
}

async function main() {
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
    let adminId = null;
    for (const account of STAFF_ACCOUNTS) {
      const passwordHash = await bcrypt.hash(account.password, 10);
      const accountRes = await client.query(
        `INSERT INTO admin (username, password_hash, role, id_teknisi)
         VALUES ($1, $2, $3, $4)
         RETURNING id_admin`,
        [account.username, passwordHash, account.role, account.id_teknisi],
      );
      if (account.role === 'admin') adminId = accountRes.rows[0].id_admin;
    }

    console.log('Mengimpor pesanan.csv...');
    const pesanan = await readCsv('pesanan.csv');
    await insertPesanan(client, pesanan, adminId);

    // Sinkronkan status bench dari pesanan aktif, tanpa mengubah hasil akhir CSV.
    await client.query(`UPDATE slot_jadwal SET status_slot = 'Tersedia'`);
    await client.query(`
      UPDATE slot_jadwal s
      SET status_slot = 'Dipesan'
      FROM pesanan p
      WHERE p.id_slot = s.id_slot AND p.status <> 'Ditolak'
    `);

    await validate(client);
    await client.query('COMMIT');

    console.log('\nSeeder selesai.');
    console.log('Akun staf siap pakai:');
    for (const account of STAFF_ACCOUNTS) {
      const teknisi = account.id_teknisi ? ` | id_teknisi: ${account.id_teknisi}` : '';
      console.log(
        `  ${account.username.padEnd(10)} / ${account.password.padEnd(12)} | role: ${account.role}${teknisi}`,
      );
    }
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('\nSeeder gagal:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
