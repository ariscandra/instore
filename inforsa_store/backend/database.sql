-- INFORSA STORE database schema + seed for bidang Servis (INSERVICE).
-- Setara dengan backend/seed.js (createSchema + SERVIS_LAYANAN + konveksi CSV).
-- Jalankan pada PostgreSQL: psql -d inforsa_store -f database.sql
--
-- Harga:
--   harga_rp    nominal angka dasar (integer Rupiah, tanpa teks "Mulai dari"/"Rp")
--   harga_mulai boolean -> tampilan "Mulai dari Rp..." (butuh komponen/sparepart /
--               tergantung tingkat kerusakan); false -> harga tetap; harga_rp = 0 -> "Gratis"
-- sub_kategori Servis: 'Laptop & PC' | 'Handphone'

BEGIN;

CREATE TABLE IF NOT EXISTS layanan (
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

ALTER TABLE layanan ADD COLUMN IF NOT EXISTS harga_mulai BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS teknisi (
  id_teknisi VARCHAR(10) PRIMARY KEY,
  nama_teknisi VARCHAR(80) NOT NULL,
  bidang VARCHAR(80) NOT NULL
);

CREATE TABLE IF NOT EXISTS slot_jadwal (
  id_slot VARCHAR(10) PRIMARY KEY,
  tanggal DATE NOT NULL,
  jam_mulai TIME NOT NULL,
  id_teknisi VARCHAR(10) NOT NULL REFERENCES teknisi(id_teknisi),
  status_slot VARCHAR(20) NOT NULL DEFAULT 'Tersedia'
    CHECK (status_slot IN ('Tersedia', 'Dipesan')),
  CONSTRAINT uq_slot_teknisi_waktu UNIQUE (id_teknisi, tanggal, jam_mulai)
);

CREATE TABLE IF NOT EXISTS admin (
  id_admin SERIAL PRIMARY KEY,
  nama VARCHAR(80),
  username VARCHAR(40) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin'
    CHECK (role IN ('admin', 'teknisi', 'konveksi')),
  id_teknisi VARCHAR(10) REFERENCES teknisi(id_teknisi),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE admin ADD COLUMN IF NOT EXISTS nama VARCHAR(80);

CREATE TABLE IF NOT EXISTS pesanan (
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

ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan TEXT;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS daftar_layanan JSONB;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS tanggal_rencana DATE;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS sesi_kedatangan VARCHAR(20);
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_waktu TEXT;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS jadwal_konfirmasi TEXT;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS estimasi_hari INTEGER;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_konfirmasi TEXT;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS harga_final_rp INTEGER;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS nominal_dp NUMERIC;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS jumlah_dibayar NUMERIC;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS bukti_dp_url TEXT;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_pembayaran TEXT;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS waktu_upload_dp TIMESTAMPTZ;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS dp_terverifikasi BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS alasan_tolak_dp TEXT;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS bahan VARCHAR(40);
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS jenis_penolakan VARCHAR(30) DEFAULT NULL;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_penolakan TEXT DEFAULT NULL;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS file_revisi TEXT;
ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS akses_token TEXT;

ALTER TABLE pesanan DROP CONSTRAINT IF EXISTS pesanan_status_check;
ALTER TABLE pesanan ALTER COLUMN status TYPE VARCHAR(30);
ALTER TABLE pesanan ALTER COLUMN status SET DEFAULT 'Menunggu Konfirmasi';
UPDATE pesanan SET status = 'Menunggu Konfirmasi' WHERE status = 'Menunggu';
UPDATE pesanan SET status = 'Diproses' WHERE status = 'Dikonfirmasi';
ALTER TABLE pesanan
  ADD CONSTRAINT pesanan_status_check
  CHECK (status IN ('Menunggu Konfirmasi', 'Menunggu Pembayaran DP', 'Diproses', 'Selesai', 'Ditolak'));

CREATE TABLE IF NOT EXISTS pengaturan_toko (
  id_pengaturan VARCHAR(20) PRIMARY KEY DEFAULT 'utama',
  qris_url TEXT,
  nama_merchant VARCHAR(120) NOT NULL DEFAULT 'INFORSA STORE',
  rekening_alternatif TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO pengaturan_toko (id_pengaturan)
VALUES ('utama')
ON CONFLICT (id_pengaturan) DO NOTHING;

CREATE UNIQUE INDEX IF NOT EXISTS uq_slot_aktif
  ON pesanan (id_slot)
  WHERE id_slot IS NOT NULL AND status <> 'Ditolak';

CREATE INDEX IF NOT EXISTS idx_pesanan_status ON pesanan (status);
CREATE INDEX IF NOT EXISTS idx_pesanan_tanggal ON pesanan (tanggal_pesan);
CREATE INDEX IF NOT EXISTS idx_slot_tanggal ON slot_jadwal (tanggal, jam_mulai);

-- Dokumentasi testimoni (foto hasil pengerjaan) dan ulasan pelanggan.
CREATE TABLE IF NOT EXISTS dokumentasi_testimoni (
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

CREATE TABLE IF NOT EXISTS ulasan_pelanggan (
  id SERIAL PRIMARY KEY,
  kode_pesanan VARCHAR(32),
  nama_pelanggan VARCHAR(80) NOT NULL,
  layanan VARCHAR(120) NOT NULL,
  isi_ulasan TEXT NOT NULL,
  tampil BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Satu kode tiket hanya boleh menghasilkan satu ulasan pelanggan.
CREATE UNIQUE INDEX IF NOT EXISTS uq_ulasan_kode_pesanan
  ON ulasan_pelanggan (kode_pesanan)
  WHERE kode_pesanan IS NOT NULL;

-- Ulasan & dokumentasi awal hanya diisi jika tabel masih kosong.
INSERT INTO dokumentasi_testimoni
  (judul, bidang, kutipan, foto_url, tanggal_selesai, dibuat_oleh, status)
SELECT * FROM (VALUES
  ('Servis Layar & Baterai Laptop', 'Servis', 'Laptop saya mati total setelah terkena cairan. Layar dan baterai diganti, semua data tetap aman, dan teknisi menjelaskan prosesnya dengan detail.', '/testimoni/testimoni-1.jpg', DATE '2026-11-18', 'admin', 'approved'),
  ('Produksi PDH Angkatan', 'Konveksi', 'PDH angkatan kami selesai tepat waktu. Ukuran sesuai rincian yang dikirim dan jahitannya rapi, jadi tidak perlu revisi mendadak.', '/testimoni/testimoni-2.jpg', DATE '2026-11-09', 'admin', 'approved'),
  ('Cetak Lanyard Panitia', 'Konveksi', 'Lanyard panitia dicetak rapi dan warnanya sesuai file desain. Pengambilan juga bisa sebelum acara dimulai.', '/testimoni/testimoni-3.jpg', DATE '2026-10-31', 'admin', 'approved'),
  ('Tuneup & Cleaning Laptop', 'Servis', 'Laptop yang sering panas dan lambat kembali dingin dan responsif. Prosesnya cepat, saya bisa menunggu sambil mengerjakan tugas.', '/testimoni/testimoni-4.jpg', DATE '2026-10-24', 'admin', 'approved'),
  ('Service Minor HP', 'Servis', 'Tombol power dan port charger HP saya sudah normal lagi. Biayanya sesuai estimasi awal, tidak ada tambahan di luar kesepakatan.', '/testimoni/testimoni-5.jpg', DATE '2026-10-17', 'admin', 'approved'),
  ('Konveksi Kemeja Organisasi', 'Konveksi', 'Kemeja organisasi datang sesuai contoh kain dan bordir logo. Komunikasi soal jumlah dan ukuran juga mudah.', '/testimoni/testimoni-6.jpg', DATE '2026-10-08', 'admin', 'approved')
) AS seed(judul, bidang, kutipan, foto_url, tanggal_selesai, dibuat_oleh, status)
WHERE NOT EXISTS (SELECT 1 FROM dokumentasi_testimoni);

INSERT INTO ulasan_pelanggan
  (nama_pelanggan, layanan, isi_ulasan, tampil, status)
SELECT * FROM (VALUES
  ('Nadia Puspita', 'Servis & Cleaning Laptop', 'Servis laptop saya selesai lebih cepat dari perkiraan. Penjelasan kerusakannya jelas dan harga tidak berubah dari estimasi awal.', TRUE, 'approved'),
  ('Fajar Nugroho', 'Service Minor HP', 'Service minor HP saya selesai cepat dan saya bisa langsung mengambilnya. Pengecekan sebelum perbaikan jelas dan tidak ada tambahan tak terduga.', TRUE, 'approved'),
  ('Intan Maharani', 'Instal Ulang & Optimasi SSD', 'Laptop yang sering panas sudah dibersihkan, diinstal ulang, dan dioptimasi. Sekarang booting cepat dan tidak gampang ngehang.', TRUE, 'approved'),
  ('Rizky Ananda', 'PDH Angkatan', 'PDH angkatan kami jadi tepat waktu dan ukurannya sesuai rincian yang dikirim. Komunikasi soal desain juga enak.', TRUE, 'approved'),
  ('Salsabila Putri', 'Lanyard & ID Card', 'Lanyard dan ID card panitia dicetak jelas, warnanya sesuai mockup, dan selesai sebelum acara.', TRUE, 'approved'),
  ('Himpunan Teknik Elektro', 'Kemeja Organisasi', 'Kemeja organisasi rapi, kain sesuai contoh, dan logo tidak buram. Diterima sebelum kampus dimulai.', TRUE, 'approved')
) AS seed(nama_pelanggan, layanan, isi_ulasan, tampil, status)
WHERE NOT EXISTS (SELECT 1 FROM ulasan_pelanggan);

-- 26 layanan resmi INSERVICE bidang Servis
-- (A. Laptop & PC murni jasa harga tetap, B. Laptop & PC butuh sparepart "Mulai dari", C. Handphone paket harga tetap)
INSERT INTO layanan
  (id_layanan, kode_layanan, nama_layanan, jenis_layanan, kategori_perangkat, harga_rp,
   butuh_jadwal, butuh_ukuran, aktif, sumber_harga, sub_kategori, keterangan_harga, estimasi_harga, harga_mulai)
VALUES
  ('S01', 'SRV-WIN', 'Install ulang Windows 7, 8, 8.1, 10, 11 (include basic aplikasi)', 'Servis', 'Laptop', 50000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 50000, FALSE),
  ('S02', 'SRV-LNX', 'Install Linux (kalau kompatibel)', 'Servis', 'Laptop', 50000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 50000, FALSE),
  ('S03', 'SRV-OFF', 'Install Aplikasi Office & Multimedia (Adobe, Corel, SketchUp, dll)', 'Servis', 'Laptop', 35000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 35000, FALSE),
  ('S04', 'SRV-TUN', 'Tuneup / Maintenance Laptop', 'Servis', 'Laptop', 60000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 60000, FALSE),
  ('S05', 'SRV-CLN', 'Cleaning Hardware Komputer / Laptop', 'Servis', 'Laptop', 60000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 60000, FALSE),
  ('S06', 'SRV-ANT', 'Bersihkan Sarang Semut di Laptop', 'Servis', 'Laptop', 75000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 75000, FALSE),
  ('S07', 'SRV-DRV', 'Perbaikan Penyimpanan Drive C Penuh', 'Servis', 'Laptop', 35000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 35000, FALSE),
  ('S08', 'SRV-BSD', 'Perbaikan Bluescreen (BSOD)', 'Servis', 'Laptop', 50000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 50000, FALSE),
  ('S09', 'SRV-BKP', 'Backup Data (kalau bisa diselamatkan)', 'Servis', 'Laptop', 50000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 50000, FALSE),
  ('S10', 'SRV-ENC', 'Data Encrypted (kalau bisa diselamatkan, estimasi pengerjaan lama)', 'Servis', 'Laptop', 100000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', 'estimasi pengerjaan lama', 100000, FALSE),
  ('S11', 'SRV-SSD', 'Pemasangan SSD + Install OS (jasa pasang, unit dari pelanggan)', 'Servis', 'Laptop', 65000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 65000, FALSE),
  ('S12', 'SRV-RAM', 'Pemasangan RAM Laptop / PC (jasa pasang, unit dari pelanggan)', 'Servis', 'Laptop', 30000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 30000, FALSE),
  ('S13', 'SRV-MIG', 'Migrasi HDD ke SSD (kalau kompatibel)', 'Servis', 'Laptop', 65000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 65000, FALSE),
  ('S14', 'SRV-PCJ', 'Jasa Rakit PC', 'Servis', 'Laptop', 100000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 100000, FALSE),
  ('S15', 'SRV-FRC', 'Free Konsul', 'Servis', 'Laptop', 0, FALSE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', 'Gratis', 0, FALSE),
  ('S16', 'SRV-KBD', 'Servis Keyboard Laptop', 'Servis', 'Laptop', 150000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 150000, TRUE),
  ('S17', 'SRV-LAY', 'Servis Layar Laptop', 'Servis', 'Laptop', 450000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 450000, TRUE),
  ('S18', 'SRV-BAT', 'Servis Baterai Laptop', 'Servis', 'Laptop', 250000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 250000, TRUE),
  ('S19', 'SRV-WFI', 'Servis WiFi Laptop Bermasalah', 'Servis', 'Laptop', 75000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 75000, TRUE),
  ('S20', 'SRV-ENG', 'Servis Engsel / Body Laptop', 'Servis', 'Laptop', 150000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 150000, TRUE),
  ('S21', 'SRV-MBD', 'Servis Mesin / Mainboard Laptop', 'Servis', 'Laptop', 250000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 250000, TRUE),
  ('S22', 'SRV-MTT', 'Servis Laptop / PC Mati Total', 'Servis', 'Laptop', 200000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 200000, TRUE),
  ('S23', 'SRV-PRN', 'Servis Printer', 'Servis', 'Laptop', 100000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Laptop & PC', '', 100000, TRUE),
  ('S24', 'SRV-HMN', 'Service Minor HP', 'Servis', 'Handphone', 20000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Handphone', '', 20000, FALSE),
  ('S25', 'SRV-HMD', 'Service Mid HP', 'Servis', 'Handphone', 90000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Handphone', '', 90000, FALSE),
  ('S26', 'SRV-HBK', 'Service Hard HP', 'Servis', 'Handphone', 150000, TRUE, FALSE, TRUE, 'Sheet INSERVICE', 'Handphone', '', 150000, FALSE)
ON CONFLICT (id_layanan) DO NOTHING;

COMMIT;
