<div align="center">
  <picture>
    <img width="1778" alt="logo instore" src="https://github.com/user-attachments/assets/af6a48f2-45c2-44d0-8c20-3f94593e73db" />
  </picture>

  <h1>INFORSA STORE (<code>INSTORE</code>)</h1>

  <p>
    <a href="https://github.com/ariscandra/instore">
      <img src="https://readme-typing-svg.demolab.com?font=Schibsted+Grotesk&weight=600&size=18&pause=1200&color=6366F1&center=true&vCenter=true&width=680&lines=Platform+Pemesanan+Konveksi+%26+Servis+Perangkat;Asisten+AI+Terintegrasi+dengan+FastAPI+%26+Gemini;Pelacakan+Tiket+Real-Time+%26+Notifikasi+Email+Otomatis" alt="Typing Animation" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/github/last-commit/ariscandra/instore/main?style=flat-square&logo=github&label=Last%20Update" alt="Last Commit" />
    <img src="https://img.shields.io/github/repo-size/ariscandra/instore?style=flat-square&label=Repo%20Size" alt="Repo Size" />
    <img src="https://img.shields.io/website?url=https%3A%2F%2Finforsastore.my.id&style=flat-square&up_message=Online&down_message=Standby&label=Live%20App" alt="Live Status" />
  </p>

  <p>
    <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express-REST%20API-000000?style=flat-square&logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
    <img src="https://img.shields.io/badge/FastAPI-AI%20Service-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/PostgreSQL-14%2B-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Capstone-ASAH%202026%20%7C%20A26--CS251-6366F1?style=flat-square" alt="Capstone" />
  </p>
</div>

---

**INFORSA STORE (`instore`)** adalah platform web manajemen pemesanan, penjadwalan layanan, dan operasional berbasis AI untuk unit usaha kewirausahaan **INFORSA** (*Information System Association*, Universitas Mulawarman). Aplikasi ini menghubungkan pelanggan dan tim operasional dalam mengelola dua lini layanan utama: **Konveksi** (PDH, lanyard, merchandise organisasi) dan **Servis Perangkat** (instalasi sistem, perawatan, perakitan PC, serta perbaikan perangkat keras).

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Arsitektur Sistem](#arsitektur-sistem)
- [Tech Stack](#tech-stack)
- [Struktur Direktori](#struktur-direktori)
- [Panduan Instalasi Lokal](#panduan-instalasi-lokal)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Referensi API Utama](#referensi-api-utama)
- [Checklist Deployment Produksi](#checklist-deployment-produksi)
- [Tim Pengembang](#tim-pengembang)

---

## Fitur Utama

### Sisi Pelanggan (Publik)
- **Katalog Layanan & Estimasi Transparan:** Eksplorasi daftar layanan Konveksi (dilengkapi *size chart* interaktif) dan Servis Perangkat beserta estimasi biaya dan durasi pengerjaan.
- **Pemesanan & Penjadwalan Slot Mandiri:** Formulir pemesanan terpadu dengan pemilihan jadwal sesi teknisi, unggah berkas desain (Konveksi), serta kalkulasi otomatis nominal *Down Payment* (DP).
- **Pelacakan Tiket Berbasis Kode Acak (`INF-YYMMDD-XXXXXXXX`):** Pemantauan status pengerjaan secara *real-time*, unggah bukti transfer DP/pelunasan (QRIS), pengajuan revisi berkas (*resubmit*), hingga pengiriman ulasan publik.
- **Asisten Virtual AI ("Tanya Admin"):** Chatbot interaktif yang membaca katalog dan harga terkini dari database secara langsung, dengan tampilan balasan terformat rapi (*Markdown rendering*).
- **Notifikasi Email Otomatis:** Pengiriman bukti tiket pesanan dan pembaruan status ke email pelanggan dengan kalimat konfirmasi personal yang dihasilkan oleh AI.

### Sisi Staf & Operasional (Dashboard)
- **Kanban Board & Manajemen Status:** Pengelolaan alur pesanan (`Menunggu Konfirmasi` → `Menunggu Pembayaran DP` → `Diproses` → `Selesai` / `Ditolak`) beserta penugasan teknisi dan penyesuaian harga final.
- **Kontrol Akses Berbasis Peran (RBAC):** Pemisahan hak akses untuk peran `admin`, `konveksi`, dan `servis`.
- **Manajemen Testimoni, Dokumentasi & Akun:** Moderasi ulasan pelanggan, pengelolaan galeri dokumentasi pengerjaan, ringkasan analitik pesanan, serta manajemen akun staf.

### Keamanan & Keandalan (*Security Hardening*)
- **Arsitektur AI *Graceful Fallback*:** Rantai penyedia AI berlapis (**FastAPI Gemini 3.1 Flash-Lite → Groq → Template Statis**) dengan batas waktu ketat (*timeout*) sehingga layanan chat dan *checkout* tetap berjalan normal meskipun layanan AI sedang tidak aktif.
- **Proteksi API & Unggahan Berkas:** Validasi *magic bytes* pada seluruh unggahan gambar/desain, pembatasan laju permintaan (*rate limiting*), sanitasi riwayat percakapan untuk mencegah *history injection*, *Content Security Policy* (CSP), serta kode tiket acak kriptografis non-sekuensial.

<details>
<summary><strong>Lihat Preview Antarmuka Aplikasi (Demo GIF)</strong></summary>
<br />
<div align="center">
  <img src="inforsa_store/frontend/public/assets/demo-instore.gif" alt="Preview Demo INFORSA STORE" width="760" />
</div>
</details>

---

## Arsitektur Sistem

Frontend hanya berkomunikasi dengan **Backend Express** (`/api/v1`). Backend Express bertanggung jawab penuh atas autentikasi, transaksi **PostgreSQL**, penyimpanan berkas, pengiriman email SMTP, serta orkestrasi permintaan ke layanan mikro **FastAPI** yang bersifat *stateless*.

```mermaid
flowchart LR
    Client["Frontend<br/>(React + Vite :5173)"] <-->|REST JSON /api/v1| Express["Backend Utama<br/>(Node.js + Express :5000)"]
    Express <-->|SQL Queries| DB[("PostgreSQL :5432")]
    Express <-->|POST /predict &<br/>POST /order-confirmation| FastAPI["AI Microservice<br/>(Python FastAPI :8000)"]
    FastAPI <-->|Google GenAI SDK| Gemini["Gemini 3.1 Flash-Lite"]
    Express -.->|Graceful Fallback| Groq["Groq / Template Statis"]
    Express -->|SMTP| Mail["Email Pelanggan"]
```

---

## Tech Stack

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, `react-markdown`, Lucide Icons | Antarmuka pelanggan, pelacakan tiket, chatbot, dan dashboard staf |
| **Backend Utama** | Node.js, Express, `pg`, `jsonwebtoken`, `bcryptjs`, `multer`, `nodemailer` | REST API, otorisasi RBAC, upload handler, SMTP, dan adaptor AI |
| **AI Service** | Python 3.10+, FastAPI, Uvicorn, Pydantic, `google-genai` | Layanan pemrosesan bahasa alami untuk chatbot dan *order confirmation* |
| **Database** | PostgreSQL 14+ | Penyimpanan data layanan, pesanan, jadwal slot, teknisi, ulasan, dan akun staf |

---

## Struktur Direktori

```text
instore/
├── README.md
└── inforsa_store/
    ├── ai_service/                 # Layanan mikro Python FastAPI (port 8000)
    │   ├── app/
    │   │   ├── main.py             # Endpoint /health, /predict, /order-confirmation
    │   │   └── schemas.py          # Validasi skema request/response Pydantic
    │   ├── .env.example
    │   └── requirements.txt
    ├── backend/                    # Server utama Express + PostgreSQL (port 5000)
    │   ├── services/
    │   │   ├── aiService.js        # Adaptor HTTP FastAPI + fallback Groq/statis
    │   │   └── emailService.js     # Pengirim email notifikasi + integrasi konfirmasi AI
    │   ├── utils/
    │   │   └── emailValidator.js   # Validasi sintaks & DNS MX email
    │   ├── database.sql            # Skema DDL PostgreSQL
    │   ├── index.js                # Entry point & routing REST API /api/v1
    │   ├── migrate.js              # Skrip migrasi tabel & akun default
    │   ├── seed.js                 # Skrip pengisian data awal katalog & slot
    │   └── .env.example
    └── frontend/                   # Aplikasi web React + Vite (port 5173)
        ├── public/assets/          # Aset logo gelap/terang aplikasi
        ├── src/
        │   ├── components/         # Komponen UI, HelpCenterPanel (Chatbot), CekStatusSection
        │   ├── pages/              # Home, Katalog, OrderForm, Tiket, Masuk, Dashboard
        │   └── api.js              # HTTP client terpusat ke Express
        └── .env.example
```

---

## Panduan Instalasi Lokal

### Prasyarat
- **Node.js** versi `18.x` atau lebih baru
- **Python** versi `3.10` atau lebih baru
- **PostgreSQL** versi `14` atau lebih baru (berjalan di lokal)

### 1. Clone Repository
```bash
git clone [https://github.com/ariscandra/instore.git](https://github.com/ariscandra/instore.git)
cd instore/inforsa_store
```

### 2. Setup Database & Backend Express (`port 5000`)
Buat database kosong di PostgreSQL lokal (misalnya `inforsa_store`), lalu masuk ke folder `backend`:

```bash
cd backend
cp .env.example .env
```
Sesuaikan kredensial PostgreSQL, `JWT_SECRET`, dan SMTP di dalam `inforsa_store/backend/.env`, lalu jalankan instalasi, migrasi, dan *seeding*:

```bash
npm install
npm run migrate
npm run seed
npm start
```
Server Express akan berjalan di `http://localhost:5000`. Verifikasi dengan membuka `http://localhost:5000/api/v1/health` (`{"status":"ok"}`).

### 3. Setup AI Service FastAPI (`port 8000`)
Buka terminal baru dan masuk ke folder `ai_service`:

<details>
<summary><strong>Perintah Setup Windows (PowerShell)</strong></summary>

```powershell
cd inforsa_store/ai_service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
</details>

<details>
<summary><strong>Perintah Setup Linux / macOS (Bash)</strong></summary>

```bash
cd inforsa_store/ai_service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```
</details>

Isi `GEMINI_API_KEY` di dalam `inforsa_store/ai_service/.env`, kemudian jalankan server FastAPI:
```bash
uvicorn app.main:app --reload --port 8000
```
Dokumentasi interaktif Swagger tersedia di `http://127.0.0.1:8000/docs`.

### 4. Setup Frontend (`port 5173`)
Buka terminal baru dan masuk ke folder `frontend`:

```bash
cd inforsa_store/frontend
cp .env.example .env
npm install
npm run dev
```
Buka aplikasi di browser melalui `http://localhost:5173`.

---

## Konfigurasi Environment

> **Catatan:** Untuk backend Express, gunakan template dari `inforsa_store/backend/.env.example` (bukan `.env.example` di root).

<details>
<summary><strong>1. Konfigurasi <code>inforsa_store/backend/.env</code></strong></summary>

```env
NODE_ENV=development
PORT=5000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inforsa_store
DB_USER=postgres
DB_PASSWORD=password_lokal_anda

# Keamanan & CORS (Wajib minimal 32 karakter saat NODE_ENV=production)
JWT_SECRET=ganti_dengan_string_acak_minimal_32_karakter
CORS_ORIGIN=http://localhost:5173

# Integrasi AI Service (FastAPI)
AI_PROVIDER=custom
CUSTOM_AI_URL=[http://127.0.0.1:8000/predict](http://127.0.0.1:8000/predict)
AI_SERVICE_BASE_URL=[http://127.0.0.1:8000](http://127.0.0.1:8000)
# GROQ_API_KEY=opsional_sebagai_cadangan_fallback

# Email Notifikasi (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=email_anda@gmail.com
SMTP_PASS=app_password_smtp
SMTP_FROM="INFORSA Store <email_anda@gmail.com>"
```
</details>

<details>
<summary><strong>2. Konfigurasi <code>inforsa_store/ai_service/.env</code></strong></summary>

```env
GEMINI_API_KEY=isi_dengan_api_key_google_ai_studio
```
</details>

<details>
<summary><strong>3. Konfigurasi <code>inforsa_store/frontend/.env</code></strong></summary>

```env
VITE_API_URL=http://localhost:5000/api/v1
```
</details>

---

## Referensi API Utama

### Backend Express (`/api/v1`)

| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Publik | Pengecekan status server dan koneksi database |
| `GET` | `/api/v1/layanan` | Publik | Mengambil daftar katalog layanan Konveksi & Servis |
| `POST` | `/api/v1/pesanan` | Publik | Membuat pesanan baru & mengirim tiket ke email |
| `GET` | `/api/v1/pesanan/:kode` | Publik | Melacak detail dan status tiket berdasarkan kode pesanan |
| `POST` | `/api/v1/pesanan/:kode/pembayaran` | Publik | Mengunggah bukti pembayaran DP / pelunasan |
| `PATCH` | `/api/v1/pesanan/:kode/resubmit` | Publik | Mengajukan ulang berkas/desain pesanan |
| `POST` | `/api/v1/chat` | Publik | Mengirim pertanyaan ke asisten AI (diteruskan ke FastAPI) |
| `GET` / `POST` | `/api/v1/ulasan` | Publik | Melihat daftar ulasan terverifikasi dan mengirim ulasan |
| `POST` | `/api/v1/auth/login` | Publik | Autentikasi staf dashboard (`admin`, `konveksi`, `servis`) |
| `PATCH` | `/api/v1/pesanan/:kode` | Staf | Memperbarui status pesanan, harga final, dan verifikasi DP |

### AI Microservice FastAPI (`:8000`)

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check layanan Python FastAPI |
| `POST` | `/predict` | Menerima `{ message, history, system_prompt }` dan mengembalikan `{ reply }` |
| `POST` | `/order-confirmation` | Menerima `{ kode_pesanan, nama_customer, nama_layanan, status }` dan menghasilkan narasi konfirmasi pesanan |

---

## Checklist Deployment Produksi

1. **Mode Produksi & Secret:** Atur `NODE_ENV=production` di `backend/.env` dan pastikan `JWT_SECRET` memiliki panjang **minimal 32 karakter acak** (server secara otomatis menolak berjalan di mode produksi jika syarat ini tidak terpenuhi).
2. **Inisialisasi Database Produksi:** Jalankan `npm run migrate` dan aktifkan flag `FORCE_SEED=1` saat menjalankan `npm run seed` untuk pertama kali (`FORCE_SEED=1 npm run seed`).
3. **Koneksi Antar-Layanan:**
   - Jika **Express** dan **FastAPI** di-deploy pada **satu VPS yang sama**, biarkan `CUSTOM_AI_URL=http://127.0.0.1:8000/predict` dan `AI_SERVICE_BASE_URL=http://127.0.0.1:8000` agar komunikasi tetap internal.
   - Jika di-deploy pada **layanan/container terpisah**, arahkan kedua variabel tersebut ke domain HTTPS layanan FastAPI dan jalankan Uvicorn dengan `--host 0.0.0.0`.
4. **Penyimpanan Persisten:** Pastikan direktori `inforsa_store/backend/uploads/` menggunakan volume penyimpanan persisten agar berkas desain, QRIS, dan bukti pembayaran tidak terhapus saat *redeploy*.

---

## Data Science

Data dummy, notebook analisis, dan dataset intent chatbot dikelola oleh tim Data Science dan tersedia di Google Drive:

**[Folder Hasil Kerja Data Science](https://drive.google.com/drive/folders/1Hv5CKRy_LaWll_A3vspE4hNzj-UQXLm9?usp=drive_link)**

| Isi | Keterangan |
| :--- | :--- |
| Data dummy (Excel dan CSV) | Layanan, teknisi, slot jadwal, dan pesanan. Seluruhnya dummy, kecuali nama dan harga layanan servis yang mengacu pada data UMKM |
| Notebook analisis | Data wrangling, EDA, visualisasi, dan kesimpulan |
| Dataset intent chatbot | Kalimat pertanyaan sintetis berlabel intent beserta notebook persiapan datanya |
| Dokumentasi | README, kamus data, dan penjelasan pemakaian data |

> Seluruh data di folder tersebut adalah data dummy atau sintetis dan bukan data operasional INFORSA STORE.

---

## Tim Pengembang

Dikembangkan oleh **Tim Capstone A26-CS251** pada program **ASAH 2026** bekerja sama dengan **INFORSA Universitas Mulawarman**.

