<div align="center">

# INFORSA STORE

**Platform Layanan Servis Perangkat & Konveksi Organisasi Terintegrasi**  
*Himpunan Mahasiswa Sistem Informasi (INFORSA) — Fakultas Teknik, Universitas Mulawarman*

[![Build](https://img.shields.io/badge/Frontend%20Build-Passing-16A34A?style=for-the-badge&logo=vite&logoColor=white)](#6-panduan-instalasi--menjalankan-lokal)
[![API](https://img.shields.io/badge/REST%20API-v1%20Hardened-0F172A?style=for-the-badge&logo=express&logoColor=white)](#4-arsitektur--dokumentasi-api)
[![Database](https://img.shields.io/badge/PostgreSQL-16%2B-336791?style=for-the-badge&logo=postgresql&logoColor=white)](#6-panduan-instalasi--menjalankan-lokal)
[![Frontend](https://img.shields.io/badge/React-Tailwind%20%2B%20shadcn%2Fui-0284C7?style=for-the-badge&logo=react&logoColor=white)](#2-showcase-antarmuka)
[![Security](https://img.shields.io/badge/Security-Helmet%20%E2%80%A2%20RBAC%20%E2%80%A2%20RateLimit-1E293B?style=for-the-badge&logo=shield&logoColor=white)](#5-keamanan--kesiapan-produksi)

<br />

[Showcase Antarmuka](#2-showcase-antarmuka) •
[Alur Bisnis](#3-alur-bisnis--siklus-tiket) •
[Arsitektur & API](#4-arsitektur--dokumentasi-api) •
[Keamanan](#5-keamanan--kesiapan-produksi) •
[Instalasi Lokal](#6-panduan-instalasi--menjalankan-lokal)

</div>

---

## 1. Ringkasan Eksekutif

**INFORSA STORE** mendigitalisasi seluruh operasional unit usaha mahasiswa **INFORSA (Universitas Mulawarman)** dalam satu platform **PERN Stack** (*PostgreSQL, Express.js, React, Node.js*). Pelanggan dapat memesan layanan **Servis Perangkat** maupun **Produksi Konveksi**, memantau progres secara *real-time* melalui tiket **`INF-YYMMDD-XXX`**, mengunggah bukti DP QRIS, hingga memberikan ulasan terverifikasi.

> [!TIP]
> **Aturan Bisnis Terotomasi:** Kalkulasi harga Konveksi menghitung otomatis ukuran standar (`S–XL`), biaya tambahan ukuran jumbo (`XXL+` dengan penambahan `+Rp10.000` per tingkat `X`), panduan tabel ukuran `[A]`–`[F]`, serta verifikasi DP minimum **50%** sebelum pesanan masuk tahap produksi.

---

## 2. Showcase Antarmuka

<table>
  <tr>
    <td width="50%" align="center">
      <img src="https://placehold.co/800x450/0B132B/F8FAFC?text=INFORSA+STORE+%E2%80%94+Beranda+%26+Bento+Dokumentasi" alt="Beranda dan Bento Grid" />
      <br />
      <sub><b>Portal Publik & Bento Grid</b> — Katalog unggulan, galeri dokumentasi pengerjaan, & marquee ulasan</sub>
    </td>
    <td width="50%" align="center">
      <img src="https://placehold.co/800x450/0F172A/F8FAFC?text=Katalog+%26+Kalkulator+Order+Konveksi%2FServis" alt="Form Pemesanan" />
      <br />
      <sub><b>Formulir Pemesanan Cerdas</b> — Pemilihan sesi servis, kalkulator ukuran jumbo, & unggah berkas desain</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="https://placehold.co/800x450/111827/F8FAFC?text=Pelacakan+Tiket+INF-YYMMDD-XXX+%26+Upload+DP+QRIS" alt="Pelacakan Tiket" />
      <br />
      <sub><b>Pelacakan Tiket Real-Time</b> — Pemantauan progres status, unggah bukti DP 50%, & ulasan pelanggan</sub>
    </td>
    <td width="50%" align="center">
      <img src="https://placehold.co/800x450/1E293B/F8FAFC?text=Dasbor+Operasional+RBAC+%26+Peak+Hour+Heatmap" alt="Dashboard Admin" />
      <br />
      <sub><b>Dasbor Internal RBAC</b> — Analitik operasional, heatmap jam sibuk, papan status, & verifikasi DP</sub>
    </td>
  </tr>
</table>

### Matriks Fitur Berdasarkan Peran

| Modul / Kapabilitas | Pelanggan Publik | Admin | Teknisi | Konveksi |
| :--- | :---: | :---: | :---: | :---: |
| Katalog Layanan & Kalkulator Harga Otomatis | ✅ | ✅ | — | — |
| Pelacakan Tiket (`INF-YYMMDD-XXX`) & Upload Bukti DP | ✅ | ✅ | — | — |
| Pengiriman Ulasan Pasca-Selesai & Pusat Bantuan | ✅ | ✅ | — | — |
| Analitik Operasional, *Peak Hour Heatmap*, & Jadwal 7 Hari | — | ✅ | — | — |
| Papan Status Terpadu & Verifikasi Pembayaran DP 50% | — | ✅ | — | — |
| Konfirmasi Jadwal Kedatangan & Estimasi Durasi Servis | — | ✅ | ✅ | — |
| Manajemen Produksi & Unggah Foto Selesai Konveksi | — | ✅ | — | ✅ |
| Moderasi Ulasan, Galeri Dokumentasi (+Upload Foto), QRIS, & Akun | — | ✅ | — | — |

---

## 3. Alur Bisnis & Siklus Tiket

Setiap pesanan baru otomatis mendapatkan kode unik berformat **`INF-YYMMDD-XXX`** dan mengikuti mesin status (*state machine*) yang divalidasi ketat di sisi server:

```mermaid
stateDiagram-v2
    [*] --> Menunggu_Konfirmasi : Pelanggan Kirim Pesanan (INF-YYMMDD-XXX)

    state "Jalur Layanan Servis" as Servis {
        Menunggu_Konfirmasi --> Diproses_Servis : Teknisi Set Jam Kedatangan & Estimasi Hari
        Diproses_Servis --> Selesai_Servis : Perbaikan Selesai
    }

    state "Jalur Produksi Konveksi" as Konveksi {
        Menunggu_Konfirmasi --> Menunggu_DP : Admin / Konveksi Konfirmasi Pesanan
        Menunggu_DP --> Diproses_Konveksi : Pelanggan Upload Bukti DP 50% & Diverifikasi Admin
        Diproses_Konveksi --> Selesai_Konveksi : Konveksi Unggah Foto Hasil Produksi
    }

    Selesai_Servis --> [*] : Pelanggan Kirim Ulasan
    Selesai_Konveksi --> [*] : Pelanggan Kirim Ulasan
```

---

## 4. Arsitektur & Dokumentasi API

```mermaid
flowchart LR
    subgraph Frontend["Frontend (React + Vite + Tailwind)"]
        UI["Portal Publik & Dasbor RBAC"]
        GUARD["Error Boundary & Submit Guard"]
    end

    subgraph Backend["Backend (Express.js /api/v1)"]
        SEC["Helmet • CORS • Rate Limiter"]
        RBAC["JWT Auth & Role Middleware"]
        MULTER["Multer Upload Guard (MIME & Size)"]
    end

    subgraph Storage["Database & File Storage"]
        PG[("PostgreSQL 16+")]
        DIR["Isolated /uploads (bukti, desain, qris, testimoni)"]
    end

    UI --> GUARD --> SEC --> RBAC
    RBAC --> PG
    RBAC --> MULTER --> DIR
```

<details>
<summary><b>📂 Klik untuk melihat Struktur Direktori Monorepo</b></summary>

```text
.
├── README.md
└── inforsa_store/
    ├── backend/
    │   ├── database.sql          # Skema tabel, relasi, & constraint PostgreSQL
    │   ├── seed.js               # Data awal layanan, akun staf, & sampel operasional
    │   ├── index.js              # Server Express, REST API /api/v1, RBAC, Multer, & Security
    │   ├── uploads/              # Penyimpanan terisolasi (bukti, desain, qris, testimoni)
    │   └── package.json
    └── frontend/
        ├── public/
        │   ├── robots.txt        # Aturan indeksasi crawler mesin pencari
        │   ├── sitemap.xml       # Peta rute publik untuk SEO
        │   └── favicon.svg
        ├── src/
        │   ├── components/       # Navbar, Footer, ErrorBoundary, CekStatusSection, dll.
        │   ├── pages/
        │   │   ├── Home/         # Beranda, Katalog Unggulan, Bento Dokumentasi, Marquee Ulasan
        │   │   ├── Katalog/      # Daftar lengkap layanan Servis & Konveksi
        │   │   ├── OrderForm/    # Formulir pemesanan & kalkulator harga otomatis
        │   │   ├── Tiket/        # Pelacakan status tiket, upload DP, & form ulasan
        │   │   ├── Testimoni/    # Arsip dokumentasi pengerjaan & ulasan pelanggan
        │   │   ├── Masuk/        # Halaman autentikasi staf internal
        │   │   ├── Dashboard/    # OverviewView, BoardView, TestimoniView, Manajemen Staf
        │   │   └── Legal/        # Kebijakan Privasi & Syarat Ketentuan
        │   ├── api.js            # Konfigurasi klien HTTP & interceptor token
        │   ├── App.jsx           # Routing aplikasi & proteksi rute berbasis peran
        │   └── main.jsx
        ├── index.html
        └── package.json
```

</details>

<details>
<summary><b>🔌 Klik untuk melihat Daftar Endpoint REST API (<code>/api/v1</code>)</b></summary>

| Kelompok | Endpoint Utama | Metode | Hak Akses | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| **Sistem** | `/api/v1/health` | `GET` | Publik | Pemeriksaan status kesehatan server & koneksi database |
| **Autentikasi** | `/api/v1/auth/login` | `POST` | Publik | Login staf internal & penerbitan token JWT |
| **Layanan** | `/api/v1/layanan` | `GET`, `POST`, `PATCH`, `DELETE` | Publik (`GET`), Admin | Manajemen katalog layanan Servis & Konveksi |
| **Pesanan** | `/api/v1/pesanan` | `GET`, `POST` | Publik (`POST`), Staf (`GET`) | Pembuatan tiket pesanan baru & daftar antrean kerja |
| **Detail & Status** | `/api/v1/pesanan/:kode` | `GET`, `PATCH` | Publik (`GET`), Staf (`PATCH`) | Cek progres tiket & pembaruan status/jadwal pengerjaan |
| **Pembayaran DP** | `/api/v1/pesanan/:kode/pembayaran` | `POST`, `PATCH` | Publik (`POST`), Admin (`PATCH`) | Unggah bukti transfer DP 50% & verifikasi pembayaran |
| **Dokumentasi** | `/api/v1/dokumentasi` | `GET`, `POST`, `PATCH`, `DELETE` | Publik (`GET`), Admin | Pengelolaan & edit galeri foto hasil pengerjaan |
| **Ulasan** | `/api/v1/ulasan` | `GET`, `POST`, `PATCH`, `DELETE` | Publik (`GET`/`POST`), Admin | Pengiriman ulasan pelanggan & moderasi tampil |
| **Statistik & QRIS** | `/api/v1/statistik`, `/api/v1/qris` | `GET`, `POST` | Publik (`GET` QRIS), Admin | Analitik operasional dasbor & pengaturan gambar QRIS |
| **Pengguna** | `/api/v1/users` | `GET`, `POST`, `PATCH`, `DELETE` | Admin | Manajemen akun Admin, Teknisi, dan Konveksi |

</details>

---

## 5. Keamanan & Kesiapan Produksi

| Lapisan Proteksi | Implementasi Teknis |
| :--- | :--- |
| **HTTP & Origin Hardening** | Middleware `Helmet` (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Cross-Origin-Resource-Policy: cross-origin`), pembatasan `CORS` eksplisit, dan penghapusan header `X-Powered-By`. |
| **Anti-Brute Force & Spam** | `express-rate-limit` dengan header standar `Retry-After` pada login (`10 req / 15 menit`), pembuatan pesanan (`8 req / 10 menit`), dan unggah bukti DP (`10 req / 15 menit`). |
| **Validasi Berkas Anti-XSS** | Penyaringan *MIME type* & ekstensi ketat di `Multer` (memblokir `.svg`/skrip berbahaya; hanya mengizinkan `.png`, `.jpg`, `.jpeg`, `.webp`, `.pdf`, `.zip`) dengan batas `5 MB` (bukti/dokumentasi) dan `15 MB` (desain). |
| **Integritas Data & Server** | Seluruh kueri SQL memakai *parameterized queries* (`$1, $2, ...`), kalkulasi ulang tarif di server (anti-manipulasi harga klien), dan penanganan error terpusat tanpa kebocoran *stack trace*. |
| **Ketahanan UI & SEO** | Komponen React `ErrorBoundary`, *double-submit guard* pada tombol mutasi, tag Open Graph, `canonical`, `robots.txt`, `sitemap.xml`, serta halaman legal. |

---

## 6. Panduan Instalasi & Menjalankan Lokal

### Prasyarat
* **Node.js** v18 atau v20+
* **PostgreSQL** v15 atau v16+

### 1. Setup Database PostgreSQL
```bash
git clone <URL_REPOSITORY_ANDA>
cd <NAMA_FOLDER_REPOSITORY>

psql -U postgres -c "CREATE DATABASE inforsa_store;"
psql -U postgres -d inforsa_store -f inforsa_store/backend/database.sql
```

### 2. Jalankan Server Backend (`Port 5000`)
```bash
cd inforsa_store/backend
npm install
```

Buat file `.env` di dalam `inforsa_store/backend/`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password_postgres_anda
DB_NAME=inforsa_store
JWT_SECRET=ganti_dengan_kunci_rahasia_jwt_yang_panjang
FRONTEND_URL=http://localhost:5173
```

Isi data awal (*seeding*) dan nyalakan server:
```bash
node seed.js
npm run dev
```

### 3. Jalankan Aplikasi Frontend (`Port 5173`)
```bash
cd inforsa_store/frontend
npm install
npm run dev
```

<details>
<summary><b>🔑 Klik untuk melihat Akun Demo Staf Internal (<code>seed.js</code>)</b></summary>

Masuk melalui rute **`/masuk`** menggunakan kredensial pengembangan berikut:

| Peran (*Role*) | Username | Password | Ruang Lingkup Akses |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | Akses penuh seluruh modul, analitik, verifikasi DP, & manajemen staf |
| **Teknisi** | `teknisi1` | `teknisi123` | Antrean pesanan Servis, konfirmasi jadwal kedatangan, & estimasi hari |
| **Konveksi** | `konveksi1` | `konveksi123` | Antrean pesanan Konveksi, status produksi, & dokumentasi selesai |

> [!CAUTION]
> Segera ubah seluruh kata sandi bawaan dan nilai `JWT_SECRET` sebelum mendeploy aplikasi ke server produksi publik.

</details>

---

<div align="center">

Dikembangkan oleh **INFORSA** — Program Studi Sistem Informasi, Fakultas Teknik, Universitas Mulawarman

</div>