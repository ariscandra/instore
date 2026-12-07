DROP TABLE IF EXISTS pesanan;
DROP TABLE IF EXISTS slot_jadwal;
DROP TABLE IF EXISTS teknisi;
DROP TABLE IF EXISTS layanan;
DROP TABLE IF EXISTS admin;

CREATE TABLE admin (
  id_admin SERIAL PRIMARY KEY,
  username VARCHAR(30) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE layanan (
  id_layanan VARCHAR(4) PRIMARY KEY,
  kode_layanan VARCHAR(10) UNIQUE NOT NULL,
  nama_layanan VARCHAR(80) NOT NULL,
  jenis_layanan VARCHAR(10) NOT NULL CHECK (jenis_layanan IN ('Servis', 'Konveksi')),
  kategori_perangkat VARCHAR(12),
  harga_rp INTEGER NOT NULL,
  butuh_jadwal BOOLEAN NOT NULL
);

CREATE TABLE teknisi (
  id_teknisi VARCHAR(4) PRIMARY KEY,
  nama_teknisi VARCHAR(60) NOT NULL,
  bidang VARCHAR(30)
);

CREATE TABLE slot_jadwal (
  id_slot VARCHAR(5) PRIMARY KEY,
  tanggal DATE NOT NULL,
  jam_mulai TIME NOT NULL,
  id_teknisi VARCHAR(4) NOT NULL REFERENCES teknisi (id_teknisi),
  status_slot VARCHAR(10) NOT NULL CHECK (status_slot IN ('Tersedia', 'Dipesan')),
  UNIQUE (id_teknisi, tanggal, jam_mulai)
);

CREATE TABLE pesanan (
  kode_pesanan VARCHAR(16) PRIMARY KEY,
  tanggal_pesan DATE NOT NULL,
  nama_customer VARCHAR(60) NOT NULL,
  no_telepon TEXT NOT NULL,
  id_layanan VARCHAR(4) NOT NULL REFERENCES layanan (id_layanan),
  perangkat VARCHAR(12),
  id_slot VARCHAR(5) REFERENCES slot_jadwal (id_slot),
  jumlah INTEGER NOT NULL CHECK (jumlah >= 1),
  total_harga_rp INTEGER NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Menunggu Konfirmasi'
    CHECK (status IN ('Menunggu Konfirmasi', 'Menunggu Pembayaran DP', 'Diproses', 'Selesai', 'Ditolak')),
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
  kalimat TEXT
);

CREATE TABLE pengaturan_toko (
  id_pengaturan VARCHAR(20) PRIMARY KEY DEFAULT 'utama',
  qris_url TEXT,
  nama_merchant VARCHAR(120) NOT NULL DEFAULT 'INFORSA STORE',
  rekening_alternatif TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO pengaturan_toko (id_pengaturan) VALUES ('utama');

CREATE UNIQUE INDEX uq_slot_aktif ON pesanan (id_slot) WHERE status <> 'Ditolak';
