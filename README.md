# INFORSA STORE

Prototype pemesanan Servis dan Konveksi untuk tugas capstone. Customer memilih layanan, mengisi pesanan, dan mendapat kode. Admin masuk lewat layar Home, lalu memindahkan pesanan di papan status. Data yang dipakai dummy. Ini untuk demo, bukan kasir toko yang sebenarnya.

Dokumen tampilan ada di `DESIGN.md`. Urutan pengerjaan ada di `implementation_plan/IMPLEMENTATION_PHASES.md`. Bentuk sistem ada di `implementation_plan/ARCHITECTURE.md`.

## Isi folder

| Folder | Isi |
|---|---|
| `inforsa_store/web` | Tampilan React. Dijalankan dengan Vite. |
| `inforsa_store/api` | Server Express. Ini yang bicara ke database. |
| `inforsa_store/seed` | Skema tabel dan skrip isi data. |
| `active_docs/data_dummy` | Empat CSV sumber data: layanan, teknisi, slot, pesanan. |
| `active_docs` | Rencana proyek, ERD, dan catatan data dummy. |
| `implementation_plan` | Fase, arsitektur, dan rencana tiap layar. |

Perintah singkat untuk menjalankan aplikasi juga ada di `inforsa_store/README.md`.

## Yang sudah bisa dicoba

Fase P0 sampai P7 sudah selesai.

- Home, katalog Servis dan Konveksi, formulir pesanan, dan tiket berkode.
- Masuk admin, papan empat kolom, serta geser kartu untuk mengubah status.
- Tombol admin ada di pojok kanan bawah Home.

Yang berikutnya adalah P8, pencarian kode oleh customer. Setelah itu menyusul kalimat konfirmasi, chat, ringkasan, serta cari dan filter. Daftar lengkap dan statusnya ada di `implementation_plan/IMPLEMENTATION_PHASES.md`. Kerjakan satu fase sampai selesai sebelum membuka fase berikutnya.

Pembayaran, WhatsApp, Instagram, spreadsheet hidup, dan status kelima tidak masuk prototype ini.

## AI Engineering

### 1. Problem Statement

Ada dua fitur AI yang dikembangkan untuk membantu customer mendapatkan informasi dan konfirmasi pesanan.

1. **Kalimat konfirmasi pesanan.** Sistem menggunakan Generative AI untuk menyusun informasi pesanan menjadi kalimat konfirmasi yang mudah dipahami customer. Kalimat tersebut menyatakan bahwa pesanan sedang diproses.

2. **Chatbot.** Customer dapat bertanya mengenai informasi dasar, seperti cara pemesanan dan pemilihan jadwal. Pertanyaan diteruskan melalui server aplikasi ke layanan AI. Jika layanan AI mengalami kendala, sistem menggunakan jawaban alternatif yang sudah disiapkan.

Kedua fitur menggunakan data dummy untuk kebutuhan demonstrasi. AI tidak digunakan untuk mengambil keputusan
bisnis secara mandiri.

## Yang perlu terpasang

- Node.js 20 atau lebih baru. Perintah `--env-file` dipakai untuk membaca `.env`. Mesin pengembangan saat ini memakai Node 24.
- npm, ikut bersama Node.
- PostgreSQL, berjalan di mesin sendiri. Database-nya `inforsa_store`. Jangan diganti MySQL atau SQLite.

Python dan FastAPI belum dipakai. Keduanya masuk saat fase kalimat konfirmasi dan chat.

## Menyiapkan proyek

Perintah di bawah untuk PowerShell, dari folder root repositori ini.

1. Pasang dependensi.

```powershell
cd inforsa_store\web
npm install
cd ..\api
npm install
cd ..
```

2. Salin template environment, lalu isi di mesin sendiri.

```powershell
Copy-Item .env.example .env
```

Buka `inforsa_store/.env`. Isi dua baris ini. Tiga baris model boleh dibiarkan kosong.

```text
DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:5432/inforsa_store
ADMIN_PASSWORD=kata-sandi-yang-kalian-sepakati
```

Ganti `USER` dan `PASSWORD` dengan akun PostgreSQL di mesin itu. `ADMIN_PASSWORD` adalah kata sandi untuk masuk admin. Username di layar tetap `admin`. Berkas `.env` tidak ikut commit. Nilainya dibagikan lewat chat tim, bukan lewat repositori.

3. Isi database. PostgreSQL harus sudah berjalan. Skrip ini membuat database `inforsa_store` kalau belum ada, lalu mengisi tabel dari CSV. Akun PostgreSQL di `DATABASE_URL` perlu bisa tersambung ke database `postgres` untuk membuat database baru.

```powershell
node --env-file=.env seed/load.mjs
```

Perintah itu selesai tanpa tulisan error kalau berhasil. Menjalankannya lagi menghapus tabel dan mengisi ulang dari CSV. Pesanan percobaan di mesin itu ikut terhapus.

## Menjalankan

Buka dua terminal. Keduanya mulai dari folder `inforsa_store`.

Terminal API:

```powershell
node --env-file=.env api/src/server.js
```

API mendengarkan `http://127.0.0.1:3001`.

Terminal web:

```powershell
cd web
npm run dev
```

Buka `http://localhost:5173`. Website memakai API lewat proxy Vite, jadi yang dibuka di browser adalah port 5173. API tetap harus hidup di terminal satunya.

Masuk admin dari lingkaran pengguna di pojok kanan bawah Home. Username `admin`. Kata sandinya nilai `ADMIN_PASSWORD` di `.env` mesin itu.

## Kerja bersama

Satu repositori privat untuk seluruh folder ini, termasuk `active_docs` dan `implementation_plan`. Repositori yang hanya berisi `inforsa_store` kehilangan CSV untuk seed.

- `main` adalah salinan yang bisa dijalankan.
- Tiap orang bekerja di cabang pendek, lalu menggabungkannya lewat pull request.
- Jangan commit `.env`, `node_modules`, atau `web/dist`.
- Kata sandi admin dan kata sandi database dibagikan di chat tim.
- Sebelum mengubah layar, baca fase yang sedang dikerjakan dan `DESIGN.md`.

Zip dipakai nanti untuk pengumpulan Asah, diunduh dari GitHub. Untuk kerja harian, pakai repositori.

## Kalau tidak jalan

- Halaman katalog kosong atau formulir gagal: terminal API belum hidup, atau `.env` belum terisi.
- Seed berhenti di awal: PostgreSQL belum berjalan, atau `DATABASE_URL` salah.
- Masuk admin ditolak: username bukan `admin`, atau `ADMIN_PASSWORD` berbeda dari yang dipakai saat seed terakhir. Jalankan seed lagi setelah kata sandinya disepakati.
