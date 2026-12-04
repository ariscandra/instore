# Penjelasan Pemakaian Data Dummy

INFORSA STORE. Tim A26-CS251. Disiapkan oleh jalur Data Science untuk Ketua Kelompok.

## 1. Ringkasan

Paket ini berisi data dummy untuk prototype sistem order dan appointment scheduling INFORSA STORE: katalog layanan, teknisi, slot jadwal, dan 178 pesanan yang sudah diperiksa dan dibersihkan. Semua nama customer, nomor telepon, dan pesanan adalah fiktif. Dari data PIC (sheet INSERVICE) hanya nama layanan servis dan harganya yang dipakai.

## 2. Isi paket

| File | Fungsi | Dipakai oleh |
| --- | --- | --- |
| Data Dummy INFORSA STORE - DS.xlsx | Paket lengkap: Petunjuk, Skema_ERD, tabel master, pesanan_raw, log_pembersihan, pesanan_bersih, Aturan_isian, Ringkasan | Seluruh tim |
| csv/layanan.csv | 12 layanan (8 servis, 4 konveksi) dan harga | FS (impor database) |
| csv/teknisi.csv | 3 teknisi dummy dan bidangnya | FS |
| csv/slot_jadwal.csv | 660 slot (Senin–Jumat, 09:00/11:00/13:00/15:00, 5 Okt–18 Des 2026) dan status slot | FS |
| csv/pesanan.csv | 178 pesanan bersih. Dataset utama untuk prototype dan model | FS, AI Engineer |
| csv/pesanan_raw.csv | Data mentah sebelum dibersihkan. Hanya untuk bukti pemeriksaan data, jangan diimpor | DS (dokumentasi) |

## 3. Cara memakai di prototype

- Buat tabel sesuai sheet Skema_ERD (contoh SQL di bawah).
- Impor CSV dengan urutan layanan → teknisi → slot_jadwal → pesanan (karena ada relasi antartabel). Format UTF-8, baris pertama nama kolom.
- Baca kolom `no_telepon` dan `id_slot` sebagai teks. Jika dibuka lewat Excel, angka 0 di depan nomor telepon bisa hilang.
- Tabel admin tidak ada datanya. Buat akun admin saat setup, simpan hash password, dan jangan taruh password di repositori.
- Slot berstatus Dipesan tidak boleh bisa dipilih lagi. Pesanan berstatus Ditolak membebaskan slotnya.

Catatan kolom CSV: `layanan.csv` punya kolom tambahan `sumber_harga`, dan `butuh_jadwal` berisi "Ya"/"Tidak" (bukan boolean). `pesanan.csv` punya kolom turunan `jenis_layanan` dan `nama_layanan` yang tidak ada di tabel pesanan pada Skema_ERD. Hapus kedua kolom itu sebelum impor, atau tambahkan di tabel.

```sql
CREATE TABLE layanan (
  id_layanan VARCHAR(4) PRIMARY KEY,
  kode_layanan VARCHAR(10) UNIQUE,
  nama_layanan VARCHAR(80) NOT NULL,
  jenis_layanan VARCHAR(10) CHECK (jenis_layanan IN ('Servis','Konveksi')),
  kategori_perangkat VARCHAR(12),
  harga_rp INTEGER NOT NULL,
  butuh_jadwal VARCHAR(5),
  sumber_harga TEXT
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
  id_teknisi VARCHAR(4) REFERENCES teknisi,
  status_slot VARCHAR(10) CHECK (status_slot IN ('Tersedia','Dipesan')),
  UNIQUE (id_teknisi, tanggal, jam_mulai)
);

CREATE TABLE pesanan (
  kode_pesanan VARCHAR(16) PRIMARY KEY,
  tanggal_pesan DATE NOT NULL,
  nama_customer VARCHAR(60) NOT NULL,
  no_telepon VARCHAR(13) NOT NULL,
  id_layanan VARCHAR(4) REFERENCES layanan,
  perangkat VARCHAR(12),
  id_slot VARCHAR(5) REFERENCES slot_jadwal,
  jumlah INTEGER CHECK (jumlah >= 1),
  total_harga_rp INTEGER,
  status VARCHAR(12) DEFAULT 'Menunggu' CHECK (status IN ('Menunggu','Dikonfirmasi','Selesai','Ditolak'))
);

-- satu slot hanya untuk satu pesanan aktif:
CREATE UNIQUE INDEX uq_slot_aktif ON pesanan (id_slot) WHERE status <> 'Ditolak';
```

## 4. Aturan isian untuk tim FS

Aturan ini berasal dari temuan pemeriksaan data (detail dan jumlah temuan ada di sheet Aturan_isian).

| Kolom | Aturan | Pesan error contoh |
| --- | --- | --- |
| nama_customer | Wajib, 2–60 karakter. Pangkas spasi, kapital di awal kata | Nama wajib diisi. |
| no_telepon | Wajib. Hanya angka; ubah awalan +62/62 menjadi 0; harus 08 + 8–11 digit | Nomor tidak valid. Contoh: 081234567890. |
| layanan | Pilih dari daftar (dropdown), simpan id_layanan, bukan teks bebas | Pilih salah satu layanan dari daftar. |
| jenis_layanan | Diturunkan otomatis dari layanan | (otomatis) |
| id_slot | Servis: wajib, hanya slot Tersedia. Konveksi: tidak ada pilihan slot | Pilih jadwal teknisi terlebih dahulu. |
| slot bentrok | Server cek slot sebelum simpan, ditambah indeks unik di database | Slot sudah dipesan. Pilih slot lain. |
| jumlah | Konveksi: bilangan bulat ≥ 1. Servis: otomatis 1 | Jumlah minimal 1. |
| total_harga_rp | Dihitung server: harga × jumlah. Customer tidak mengisi | (otomatis) |
| tanggal_pesan, kode_pesanan | Diisi sistem (format yyyy-mm-dd; INF-YYMMDD-NNN) | (otomatis) |
| status | Hanya Menunggu, Dikonfirmasi, Selesai, Ditolak. Default Menunggu. Diubah admin lewat tombol | (otomatis) |
| kirim ganda | Nonaktifkan tombol kirim setelah diklik | Pesanan sudah terkirim. |

## 5. Angka acuan untuk dashboard dan pengujian

Setelah data diimpor, angka di dashboard seharusnya sama dengan di bawah ini. Jika berbeda, ada yang salah di impor atau perhitungan.

| Ukuran | Nilai |
| --- | --- |
| Total pesanan | 178 |
| Per status | Menunggu 15 · Dikonfirmasi 146 · Ditolak 17 |
| Per jenis layanan | Servis 139 · Konveksi 39 |
| Per bulan | Oktober 2026: 97 · November 2026: 81 |
| Slot | 660 slot: 125 Dipesan, 535 Tersedia |

## 6. Untuk tim lain

- AI Engineer: pakai `pesanan.csv` sebagai dataset bersih. Kolom yang relevan untuk kalimat konfirmasi: `nama_customer`, `nama_layanan`, `jumlah`, `status`, `id_slot` (jadwal ada di `slot_jadwal.csv`).
- FS: pakai aturan isian di atas dan indeks unik slot. Angka di bagian 5 bisa dijadikan patokan uji kesesuaian data.
- DS: lanjut ke uji kesesuaian data (isian = daftar admin = status customer) setelah formulir terhubung ke database, lalu dashboard ringkasan.

## 7. Batasan dan hal yang perlu dikonfirmasi PIC

- Layanan konveksi, harganya, teknisi, dan slot jadwal adalah dummy. Harga konveksi yang dipakai prototype adalah angka di `layanan.csv`. Tidak menunggu angka baru dari PIC, dan tidak ditampilkan sebagai daftar harga asli toko.
- Harga servis diambil dari sheet INSERVICE, satu angka per layanan. Cleaning dan Repasta Laptop memakai 42.000. Harga tidak berubah menurut subtipe perangkat.
- Masalah di `pesanan_raw` (format campur, kosong, kembar, slot bentrok) sengaja dibuat tim untuk latihan pemeriksaan data, meniru jenis masalah yang terlihat di spreadsheet PIC. Bukan temuan dari data asli.
- Status "Selesai" dikunci sebagai status keempat pada 4 Desember 2026. "Pending" pada data mentah tetap Menunggu. File `pesanan.csv` tidak diubah, jadi muatan bersih tetap Menunggu 15, Dikonfirmasi 146, Ditolak 17, dan Selesai 0 sampai admin memindahkan kartu.
- Nilai pesanan konveksi jauh lebih besar daripada servis karena memakai jumlah 6–60 pcs dengan harga dummy. Jangan dibaca sebagai gambaran bisnis sebenarnya.
- Spreadsheet asli dari PIC tidak diubah. Kolom Dokumentasi di dalamnya berisi nama depan customer asli, jadi jangan disalin ke repositori.
