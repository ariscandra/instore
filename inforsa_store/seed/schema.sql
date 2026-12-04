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
  status VARCHAR(12) NOT NULL DEFAULT 'Menunggu' CHECK (status IN ('Menunggu', 'Dikonfirmasi', 'Selesai', 'Ditolak')),
  kalimat TEXT
);

CREATE UNIQUE INDEX uq_slot_aktif ON pesanan (id_slot) WHERE status <> 'Ditolak';
