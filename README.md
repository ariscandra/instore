# INFORSA STORE
![Logo INFORSA STORE](inforsa_store/frontend/public/logo-inforsa-store.jpg)

## Platform Layanan Servis Perangkat dan Konveksi Fakultas Teknik, Universitas Mulawarman

[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/) [![Express.js](https://img.shields.io/badge/Express.js-404D2D?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/) [![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/) [![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/) [![Node.js](https://img.shields.io/badge/Node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/) [![JWT RBAC](https://img.shields.io/badge/JWT_RBAC-000000?style=for-the-badge&logo=jsonwebtoken&logoColor=white)](https://jwt.io/)

## Tentang Proyek

INFORSA STORE adalah aplikasi pemesanan layanan **Servis** (laptop, komputer, dan HP) dan **Konveksi** (organisasi dan event) untuk Fakultas Teknik, Universitas Mulawarman. Setiap pesanan mendapat kode tiket `INF-YYMMDD-XXX`, dapat dilacak secara publik, dan dikelola staf melalui dasbor berbasis peran.

Aplikasi mencakup kalkulasi harga konveksi, pembayaran DP QRIS, verifikasi bukti pembayaran, dokumentasi pengerjaan, serta ulasan pelanggan yang hanya dapat dikirim setelah pesanan selesai.

## Fitur Utama

### Pengguna publik

- Katalog Servis dengan kategori perangkat, estimasi harga, dan pilihan sesi kedatangan Pagi, Siang, atau Sore.
- Katalog Konveksi dengan ukuran `S` sampai `XXXXL`, biaya tambahan jumbo `+Rp10.000` per kenaikan `X` di atas `XL`, tabel ukuran `A` sampai `F`, dan unggah file desain.
- Harga dasar PDH per potong: `American Drill` Rp135.000 dan `Japanese Drill` Rp150.000.
- Pelacakan tiket `INF-YYMMDD-XXX` dengan status `Menunggu Konfirmasi`, `Menunggu Pembayaran DP`, `Diproses`, `Selesai`, atau `Ditolak`.
- Unggah bukti transfer DP 50% untuk pesanan Konveksi, maksimal 5 MB dengan format JPG, PNG, atau WEBP.
- Pengiriman ulasan setelah pesanan berstatus `Selesai`, lalu ditampilkan di halaman Testimoni.
- Galeri dokumentasi pengerjaan, halaman kebijakan privasi, syarat dan ketentuan, serta pusat bantuan.

### Dasbor staf

- **Admin:** ringkasan operasional, papan status pesanan, verifikasi bukti DP, pengaturan QRIS dan rekening alternatif, moderasi ulasan dan dokumentasi, serta pengelolaan akun staf.
- **Teknisi:** antrean Servis, konfirmasi jadwal kedatangan, estimasi hari pengerjaan, dan penyelesaian pesanan. Pesanan Servis harus memiliki dokumentasi pengerjaan sebelum ditandai `Selesai`.
- **Konveksi:** antrean produksi, tagihan DP otomatis `ceil(total × 50%)`, verifikasi pembayaran, dan pembaruan status sampai `Selesai`.

## Arsitektur dan Struktur Direktori

```text
instore/
├── README.md
└── inforsa_store/
    ├── ai_service/
    │   ├── app/                  # Endpoint FastAPI untuk chatbot dan konfirmasi pesanan
    │   ├── requirements.txt      # Dependensi Python
    │   └── .env.example          # Contoh konfigurasi Gemini dan API key internal
    ├── backend/
    │   ├── index.js              # Aplikasi Express, route API, dan konfigurasi upload
    │   ├── db.js                 # Koneksi PostgreSQL dari variabel lingkungan
    │   ├── seed.js               # Pembuat skema dan pengisi data master serta 50 pesanan demo
    │   ├── seed-pesanan.js       # Pengganti isi pesanan tanpa menghapus data master
    │   ├── migrate.js            # Pembaruan skema untuk database yang sudah ada
    │   ├── database.sql          # Referensi skema dan data awal
    │   ├── testimoniDefaults.js  # Dokumentasi dan ulasan awal
    │   ├── services/
    │   │   ├── aiService.js      # Adapter provider AI dan generator konfirmasi pesanan
    │   │   └── emailService.js   # Notifikasi email pesanan
    │   ├── data/                 # CSV layanan, teknisi, slot, dan pesanan lama
    │   ├── uploads/              # desain, bukti, qris, dan testimoni
    │   └── .env.example          # Contoh konfigurasi backend
    └── frontend/
        ├── index.html            # HTML utama, metadata SEO, dan Open Graph
        ├── vite.config.js        # Konfigurasi Vite dan plugin Tailwind
        ├── public/               # Logo, aset portfolio, robots.txt, sitemap.xml
        ├── src/
        │   ├── App.jsx           # Routing dan judul halaman
        │   ├── api.js            # Klien Axios dan helper error
        │   ├── components/       # Navbar, footer, dialog ukuran, dan komponen UI
        │   ├── data/             # Katalog Servis dan Konveksi
        │   ├── hooks/            # Hook tema
        │   ├── lib/              # Format Rupiah, ukuran file, dan utilitas lain
        │   └── pages/            # Home, Katalog, OrderForm, Tiket, Testimoni, Legal, Masuk, Obrolan, Dashboard
        └── .env.example          # Contoh konfigurasi frontend
```

## Ringkasan Endpoint API

Semua endpoint memakai prefiks `/api/v1`.

| Kelompok | Metode | Path | Akses |
| :--- | :--- | :--- | :--- |
| Health | `GET` | `/health` | Publik |
| Auth | `POST` | `/auth/login` | Publik, maksimal 10 percobaan per 15 menit per IP |
| Auth | `GET` | `/auth/me` | Staf ter-autentikasi |
| Layanan | `GET` | `/layanan` | Publik |
| Pesanan | `POST` | `/pesanan` | Publik, maksimal 8 pesanan per 10 menit per IP |
| Pesanan | `GET` | `/pesanan` | Staf ter-autentikasi, data dibatasi sesuai peran |
| Pesanan | `GET` | `/pesanan/:kode` | Publik untuk cek status tiket |
| Pesanan | `PATCH` | `/pesanan/:kode` | Staf ter-autentikasi, teknisi hanya Servis dan konveksi hanya Konveksi |
| Pembayaran | `POST` | `/pesanan/:kode/pembayaran` | Publik untuk pesanan Konveksi berstatus `Menunggu Pembayaran DP` |
| Pembayaran | `PATCH` | `/pesanan/:kode/pembayaran` | Admin untuk verifikasi atau penolakan DP |
| Ulasan | `GET` | `/ulasan` | Publik |
| Ulasan | `POST` | `/ulasan` | Publik, hanya untuk pesanan berstatus `Selesai` |
| Ulasan | `PATCH`, `DELETE` | `/ulasan/:id` | Admin |
| Dokumentasi | `GET` | `/dokumentasi` | Publik, admin dapat meminta semua status |
| Dokumentasi | `POST` | `/dokumentasi` | Admin, teknisi, dan konveksi |
| Dokumentasi | `PATCH` | `/dokumentasi/:id` | Admin semua data, teknisi dan konveksi hanya miliknya |
| Dokumentasi | `DELETE` | `/dokumentasi/:id` | Admin |
| QRIS | `GET` | `/pengaturan/qris` | Publik |
| QRIS | `POST` | `/pengaturan/qris` | Admin |
| Statistik | `GET` | `/statistik/ringkasan` | Admin |
| Pengguna | `GET`, `POST` | `/users` | Admin |
| Pengguna | `PATCH` | `/users/:id/password` | Admin |
| Pengguna | `DELETE` | `/users/:id` | Admin |
| Chat | `POST` | `/chat` | Publik, diproses backend melalui adapter AI dan mekanisme fallback |

## AI Engineering

INFORSA STORE memiliki dua fitur AI yang dilayani melalui FastAPI dan diakses dari backend Express. Frontend tidak memanggil Gemini API secara langsung.

### Fitur

- **Customer Service Chatbot:** menerima pertanyaan pelanggan beserta riwayat percakapan dan instruksi sistem dari backend. FastAPI meneruskan permintaan ke Gemini. Jika layanan AI gagal, backend dapat menggunakan mekanisme fallback yang tersedia.
- **Order Confirmation Generator:** menyusun kalimat konfirmasi dari kode pesanan, nama pelanggan, nama layanan, dan status pesanan. Status tetap ditentukan oleh sistem/backend, bukan oleh model. Jika generasi gagal, FastAPI mengembalikan template konfirmasi dengan `generated_by_ai: false`.

### Arsitektur integrasi

```text
React frontend
    │
    ▼
Express backend
    ├── Chatbot adapter ───────────────┐
    └── Email service → AI adapter ────┤
                                       ▼
                              FastAPI AI Service
                                       │
                                       ▼
                                  Gemini API
```

- `POST /predict` digunakan untuk permintaan chatbot dengan kontrak payload yang kompatibel dengan adapter AI di Express.
- `POST /order-confirmation` digunakan backend untuk menghasilkan kalimat konfirmasi yang disertakan dalam email pesanan.
- `GET /health` menyediakan health check layanan AI.
- `SERVICE_API_KEY` pada FastAPI dapat digunakan untuk membatasi akses internal. Jika diaktifkan, backend harus mengirim bearer token yang sama melalui konfigurasi `CUSTOM_AI_API_KEY` atau `SERVICE_API_KEY`.

Detail instalasi, konfigurasi, dan contoh request/response tersedia di [`inforsa_store/ai_service/README.md`](inforsa_store/ai_service/README.md).

### Data dan eksperimen AI

Eksplorasi AI menggunakan dataset dummy yang disiapkan untuk kebutuhan pengujian, bukan data pelanggan asli. Dataset intent chatbot terdiri dari enam kategori: `tanya_layanan`, `pemesanan`, `jadwal_servis`, `cek_status`, `keluhan`, dan `lainnya`. Dataset ini digunakan dalam eksplorasi intent classification; model klasifikasi tersebut tidak dinyatakan sebagai komponen produksi FastAPI.

Eksperimen pemilihan model Order Confirmation membandingkan Gemini 3.5 Flash-Lite dan Gemini 3.1 Flash-Lite menggunakan sembilan sampel, system prompt yang sama, temperature 0.2, dan batas 512 output tokens. Hasil penilaian awal menghasilkan rata-rata 4.82 untuk Gemini 3.5 Flash-Lite dan 4.96 untuk Gemini 3.1 Flash-Lite. Dengan ukuran sampel yang terbatas, hasil ini merupakan evaluasi awal, bukan klaim akurasi produksi. Gemini 3.1 Flash-Lite dipilih untuk implementasi Order Confirmation.

Notebook eksplorasi dan evaluasi disimpan di folder dokumentasi proyek.

## Keamanan

- **Helmet.js** memasang header keamanan dasar, termasuk kebijakan `cross-origin-resource-policy` untuk file unggahan.
- **CORS** hanya mengizinkan origin dari `FRONTEND_URL`, dengan nilai bawaan `http://localhost:5173`.
- **Rate limit** memakai tabel batas waktu per IP dan mengirim header `Retry-After` saat respons `429`. Login dibatasi 10 percobaan per 15 menit, pesanan 8 per 10 menit, unggahan bukti 10 per 15 menit, dan chat 20 pesan per 5 menit.
- **Upload** memakai MIME allowlist. Gambar hanya JPG, PNG, atau WEBP. Desain Konveksi boleh PDF atau ZIP. Ukuran maksimal 5 MB untuk gambar dan 15 MB untuk desain.
- **Nama file unggahan** dibuat acak dengan `crypto.randomUUID()` dan ekstensi ditentukan dari MIME, bukan dari nama file asli.
- **Query** yang menerima input pengguna memakai placeholder `$1`, `$2`, dan seterusnya.
- **Autentikasi staf** memakai JWT dan password di-hash dengan bcrypt. Route yang mengubah data memeriksa peran pengguna.
- **Error handler** mengubah JSON rusak dan kesalahan upload menjadi respons `400`, lalu menyembunyikan detail server pada respons `500`.

## Instalasi dan Menjalankan Lokal

### Prasyarat

- Node.js `20.19+` atau `22.12+` (dibutuhkan Vite 8)
- PostgreSQL 13 atau lebih baru
- npm

### 1. Siapkan database

```bash
createdb -U postgres inforsa_store
```

Bila `createdb` tidak tersedia, buat database lewat psql:

```bash
psql -U postgres -c "CREATE DATABASE inforsa_store;"
```

Skema dibuat otomatis oleh `seed.js`. File `database.sql` disediakan sebagai referensi skema dan tidak perlu dijalankan pada instalasi baru.

### 2. Konfigurasi backend

```bash
cd inforsa_store/backend
npm install
```

Salin contoh konfigurasi, lalu isi nilainya:

```bash
# PowerShell
Copy-Item .env.example .env

# Bash
cp .env.example .env
```

Contoh isi `.env`:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
APP_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password-postgres
DB_NAME=inforsa_store

JWT_SECRET=ganti-dengan-secret-acak-yang-panjang
JWT_EXPIRES_IN=8h

WA_CONTACT=6281234567890
WA_DISPLAY=+62 812-3456-7890

AI_PROVIDER=custom
GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.1-flash-lite
CUSTOM_AI_URL=http://127.0.0.1:8000/predict
AI_SERVICE_BASE_URL=http://127.0.0.1:8000
CUSTOM_AI_API_KEY=
```

Notifikasi email bersifat opsional. Isi `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `EMAIL_TEKNISI`, dan `EMAIL_KONVEKSI` bila fitur email ingin diaktifkan.

### 3. Isi data awal

```bash
npm run seed
```

Perintah ini membuat ulang seluruh tabel, mengisi data master, dan menambahkan tepat 50 pesanan demo:

- 25 pesanan Servis dan 25 pesanan Konveksi
- 10 `Menunggu Konfirmasi`, 10 `Menunggu Pembayaran DP`, 15 `Diproses`, 12 `Selesai`, dan 3 `Ditolak`
- 12 ulasan untuk pesanan yang sudah selesai

`npm run seed` bersifat destruktif. Semua data lama di database tujuan akan dihapus. Untuk mengganti pesanan saja tanpa menghapus layanan, dokumentasi, akun, dan pengaturan QRIS, gunakan:

```bash
npm run seed:pesanan
```

### 4. Jalankan backend

```bash
npm run dev
```

Backend berjalan di `http://localhost:5000`. Untuk mode produksi, gunakan `npm start`.

### 5. Jalankan frontend

Buka terminal kedua:

```bash
cd inforsa_store/frontend
npm install
```

Salin konfigurasi frontend:

```bash
# PowerShell
Copy-Item .env.example .env

# Bash
cp .env.example .env
```

Isi `.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Jalankan server development:

```bash
npm run dev
```

Aplikasi dapat dibuka di:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Halaman masuk staf: `http://localhost:5173/masuk`

### 6. Akun staf awal

Saat menjalankan `npm run seed` di lingkungan pengembangan, akun staf (`admin`, `teknisi1`, `konveksi1`) dibuat menggunakan `SEED_DEFAULT_PASSWORD` (bila diatur di `.env`) atau password acak sekali tampil di output terminal. Segera ubah password melalui dasbor Admin sebelum dipakai di produksi.

### 6. Jalankan AI Service (opsional untuk fitur AI)

Buka terminal ketiga dari root repository:

```cmd
cd inforsa_store\ai_service
py -3.13 -m venv .venv
.venv\Scripts\activate.bat
python -m pip install -r requirements.txt
copy .env.example .env
```

Isi `GEMINI_API_KEY` pada `inforsa_store\ai_service\.env`. Atur `GEMINI_MODEL=gemini-3.1-flash-lite`. `SERVICE_API_KEY` boleh dikosongkan untuk pengujian lokal; jika diisi, konfigurasi token yang sama pada backend Express. Jangan commit file `.env` atau mengirim API key ke frontend.

Jalankan layanan: 

```cmd
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Health check: `http://127.0.0.1:8000/health`. Dokumentasi interaktif: `http://127.0.0.1:8000/docs`.

Untuk integrasi lokal, backend menggunakan `CUSTOM_AI_URL` untuk endpoint chatbot `/predict` dan `AI_SERVICE_BASE_URL` untuk endpoint Order Confirmation. Pastikan URL mengarah ke host dan port FastAPI yang sedang berjalan.

## Perintah npm

### Backend

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server dengan nodemon |
| `npm start` | Menjalankan server tanpa nodemon |
| `npm run seed` | Membuat ulang skema dan seluruh data demo |
| `npm run seed:pesanan` | Mengganti pesanan demo tanpa menghapus data master |
| `npm run migrate` | Memperbarui skema database yang sudah ada |

### Frontend

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Vite |
| `npm run build` | Membuat build produksi di folder `dist` |
| `npm run preview` | Menjalankan hasil build secara lokal |
| `npm run lint` | Menjalankan ESLint |

## Catatan Operasional

- Kode tiket dibuat dengan format `INF-YYMMDD-XXX` dan unik untuk setiap pesanan.
- Alur status Servis: `Menunggu Konfirmasi` ke `Diproses`, lalu `Selesai`. Pesanan juga dapat ditolak.
- Alur status Konveksi: `Menunggu Konfirmasi` ke `Menunggu Pembayaran DP`, lalu `Diproses`, lalu `Selesai`.
- Nominal DP Konveksi dihitung dengan `Math.ceil(total_harga_rp × 0.5)`. Pembayaran baru dapat diverifikasi admin setelah bukti transfer diunggah.
- Pesanan harus memiliki dokumentasi pengerjaan sebelum ditandai `Selesai`. Pesanan Konveksi juga harus memiliki DP terverifikasi.
- File unggahan disimpan di `inforsa_store/backend/uploads/` dan disajikan melalui `/uploads`.

## Pengembang

INFORSA, Sistem Informasi, Fakultas Teknik, Universitas Mulawarman.

Repositori ini disiapkan untuk kebutuhan akademik dan operasional layanan fakultas.
