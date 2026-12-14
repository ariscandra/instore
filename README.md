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

INFORSA STORE menyediakan layanan konveksi dan servis elektronik. Dalam proses pemesanan, pelanggan membutuhkan informasi yang jelas mengenai pesanan yang telah dibuat serta panduan dasar terkait proses pemesanan dan pemilihan jadwal servis.

Untuk mendukung kebutuhan tersebut, komponen AI Engineering mengembangkan dua fitur berbasis Generative AI:

1. **Order Confirmation Generator**

   Fitur ini menghasilkan kalimat konfirmasi berdasarkan data pesanan yang diterima sistem. Informasi seperti kode pesanan, nama pelanggan, layanan yang dipilih, dan status pesanan disusun menjadi kalimat yang mudah dipahami. Respons AI digunakan untuk menyampaikan bahwa pesanan telah diterima dan sedang diproses sesuai statusnya.

2. **Customer Service Chatbot**

   Fitur ini membantu pelanggan memperoleh informasi dasar mengenai proses pemesanan dan pemilihan jadwal servis melalui percakapan. Pertanyaan pelanggan diteruskan melalui backend aplikasi ke layanan AI untuk menghasilkan jawaban yang relevan dengan konteks INFORSA STORE.

Kedua fitur dikembangkan menggunakan data dummy untuk kebutuhan pengujian dan demonstrasi. AI berperan sebagai pendukung penyampaian informasi, bukan sebagai pengambil keputusan bisnis secara mandiri.

Apabila layanan AI tidak dapat diakses, sistem dirancang untuk menyediakan respons alternatif berbasis template atau jawaban yang telah disiapkan agar alur aplikasi tetap dapat digunakan.

### 2. Data Sources & Preprocessing

Pengembangan AI menggunakan dataset dummy yang disiapkan oleh tim Data Science. Dataset dibagi menjadi dua kelompok sesuai kebutuhan fitur.

#### 2.1 Dataset Overview

| Dataset | Jumlah Data | Penggunaan |
|---|---:|---|
| `pesanan.csv` | 178 | Pengujian Order Confirmation Generator |
| `layanan.csv` | 12 | Referensi informasi layanan |
| `slot_jadwal.csv` | 660 | Referensi jadwal servis |
| `teknisi.csv` | 3 | Referensi informasi teknisi |
| `intent_chatbot.csv` | 672 | Pengembangan intent classification |

Dataset chatbot memiliki enam kategori intent: `tanya_layanan`, `pemesanan`, `jadwal_servis`, `cek_status`, `keluhan`, dan `lainnya`.

Pembagian dataset intent terdiri dari 472 data training, 100 validation, dan 100 testing. Dataset bersifat sintetis dan dibentuk berdasarkan variasi template pertanyaan.

#### 2.2 Data Validation

Dataset operasional diperiksa untuk memastikan konsistensi referensi antar-data. Tidak ditemukan referensi layanan, slot jadwal, maupun teknisi yang tidak valid.

Dari 178 pesanan, 139 membutuhkan jadwal dan memiliki slot, sedangkan 39 pesanan tidak membutuhkan jadwal.

#### 2.3 Data Preprocessing

Preprocessing diterapkan pada dataset intent chatbot melalui tahapan:

- Text normalization menggunakan Unicode NFKC dan lowercase.
- Penghapusan spasi berlebih.
- Pemeriksaan missing values dan duplikasi.
- Pemisahan dataset untuk intent dan subintent classification.
- Validasi pembagian data berdasarkan grup template untuk mengurangi risiko data leakage.

Hasil pemeriksaan menunjukkan tidak terdapat duplikasi teks setelah normalisasi. Nilai kosong pada atribut `subintent` dipertahankan karena memang tidak semua kategori intent membutuhkan subintent.

#### 2.4 Feature Relevance

Order Confirmation Generator menggunakan kode pesanan, nama customer, nama layanan, dan status sebagai informasi utama.

Chatbot menggunakan dataset intent untuk mengenali maksud pertanyaan, sedangkan katalog layanan, jadwal, dan alur aplikasi menjadi referensi informasi jawaban.

Seluruh dataset menggunakan data dummy, bukan data pelanggan asli.

### 3. Model Selection & Experimentation

Eksperimen Generative AI dilakukan menggunakan Gemini API untuk memilih model yang sesuai dengan kebutuhan Order Confirmation Generator.

#### 3.1 Model Candidates

Beberapa model diperiksa melalui eksperimen awal dan smoke test. Gemini 3.5 Flash-Lite dan Gemini 3.1 Flash-Lite dipilih sebagai kandidat evaluasi lanjutan setelah keduanya berhasil melewati smoke test.

Model lain yang sempat diperiksa mengalami kendala generasi, ketersediaan endpoint, atau keterbatasan kuota API.

#### 3.2 Experiment Configuration

Kedua kandidat diuji menggunakan konfigurasi yang sama:

| Parameter | Konfigurasi |
|---|---|
| Provider | Google Gemini API |
| Dataset | 9 sampel pesanan |
| System Prompt | Sama untuk kedua model |
| Temperature | 0.2 |
| Max Output Tokens | 512 |
| Bahasa | Bahasa Indonesia |

Sampel pengujian mencakup tiga status pesanan dengan distribusi seimbang: Dikonfirmasi, Ditolak, dan Menunggu.

#### 3.3 Prompt Engineering

System prompt dirancang untuk memastikan respons mengikuti data pesanan dan aturan konfirmasi yang ditetapkan.

Instruksi utama mencakup penggunaan kode pesanan dan nama layanan secara akurat, larangan mengubah status pesanan, serta penyesuaian kalimat berdasarkan status Dikonfirmasi, Ditolak, atau Menunggu.

User prompt menerima data pesanan secara dinamis dari input terstruktur.

### 4. Model Evaluation

Evaluasi dilakukan dengan membandingkan kualitas respons dan performa operasional kedua kandidat menggunakan sembilan sampel pesanan yang sama.

#### 4.1 Evaluation Metrics

Setiap respons dinilai menggunakan lima metrik dengan skala 1–5:

- **Factual Accuracy:** ketepatan informasi terhadap data pesanan.
- **Completeness:** kelengkapan informasi konfirmasi.
- **Relevance:** kesesuaian respons dengan tujuan konfirmasi.
- **Clarity:** kejelasan dan kemudahan memahami respons.
- **Instruction Adherence:** kepatuhan terhadap system prompt.

#### 4.2 Quality Evaluation Results

| Metric | Gemini 3.5 Flash-Lite | Gemini 3.1 Flash-Lite |
|---|---:|---:|
| Factual Accuracy | 4.56 | 5.00 |
| Completeness | 5.00 | 4.89 |
| Relevance | 5.00 | 5.00 |
| Clarity | 5.00 | 5.00 |
| Instruction Adherence | 4.56 | 4.89 |
| **Overall Average** | **4.82** | **4.96** |

Gemini 3.1 Flash-Lite memperoleh nilai keseluruhan lebih tinggi. Gemini 3.5 Flash-Lite mengalami ketidaksesuaian penulisan kode pesanan pada dua sampel, sedangkan Gemini 3.1 Flash-Lite memiliki kekurangan kecil pada kelengkapan informasi di satu sampel.

#### 4.3 Operational Performance

Kedua model berhasil menyelesaikan sembilan sampel setelah proses retry.

| Metric | Gemini 3.5 Flash-Lite | Gemini 3.1 Flash-Lite |
|---|---:|---:|
| Successful Requests | 9 | 9 |
| Failed Requests (Final) | 0 | 0 |
| Average Output Tokens | 39.44 | 41.00 |
| Average Total Tokens | 280.67 | 282.22 |

Gemini 3.5 Flash-Lite menggunakan sedikit lebih sedikit token. Namun, model tersebut sempat mengalami HTTP 503 pada satu sampel dan berhasil diproses setelah retry.
Detail eksperimen, preprocessing, dan hasil evaluasi dapat dilihat pada [AI Engineering Notebook](docs/active/data-science-stuff/AI_ENGINEERING_DATA_EKSPLORASI.ipynb).

### 5. Selected Model

**Gemini 3.1 Flash-Lite** dipilih sebagai model untuk implementasi Order Confirmation Generator.

Pemilihan didasarkan pada nilai Overall Average sebesar 4.96, lebih tinggi dibandingkan Gemini 3.5 Flash-Lite sebesar 4.82. Model ini menunjukkan hasil lebih baik dalam ketepatan informasi pesanan dan kepatuhan terhadap instruksi.

Gemini 3.5 Flash-Lite digunakan sebagai model pembanding dalam eksperimen, bukan sebagai fallback otomatis.

Evaluasi masih terbatas pada sembilan sampel pesanan sehingga hasilnya dapat ditinjau kembali menggunakan data pengujian yang lebih banyak.

### 6. AI Integration

Komponen AI dirancang untuk diakses melalui backend aplikasi, bukan secara langsung dari frontend.

#### 6.1 Integration Architecture

Arsitektur integrasi yang direncanakan:

- **Frontend:** React mengirimkan permintaan melalui backend aplikasi.
- **Application Backend:** Express menangani data pesanan dan komunikasi dengan layanan AI.
- **AI Service:** FastAPI menyediakan REST API untuk menghubungkan aplikasi dengan model AI.
- **AI Provider:** Gemini API menghasilkan respons berdasarkan input dan instruksi yang diberikan.

#### 6.2 Order Confirmation Generator

Backend mengirimkan informasi pesanan terstruktur ke layanan AI. Gemini 3.1 Flash-Lite menyusun informasi tersebut menjadi kalimat konfirmasi yang ditampilkan kepada customer.

Status pesanan tetap bersumber dari sistem dan tidak ditentukan oleh model AI.

#### 6.3 Customer Service Chatbot

Chatbot dirancang untuk menjawab pertanyaan dasar mengenai layanan, pemesanan, dan jadwal servis.

Dataset intent digunakan sebagai dasar pengenalan maksud pertanyaan, sedangkan informasi layanan dan alur aplikasi menjadi referensi jawaban. Pertanyaan di luar cakupan diarahkan kepada Contact Person (CP).

#### 6.4 Error Handling & Fallback

Apabila layanan AI tidak tersedia atau mengalami kegagalan, sistem menyediakan respons alternatif:

- Order Confirmation Generator menggunakan template konfirmasi statis.
- Chatbot menggunakan jawaban alternatif yang telah disiapkan.

Mekanisme fallback bertujuan menjaga alur aplikasi tetap dapat digunakan meskipun layanan AI mengalami kendala.

**Implementation Status:** Eksperimen dan pemilihan model Order Confirmation Generator telah selesai. Pengembangan layanan FastAPI dan integrasi kedua fitur AI dengan backend aplikasi dilakukan pada tahap implementasi berikutnya.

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
