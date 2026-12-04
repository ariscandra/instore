# Asah 2026 — Wawancara dan Use Case INFORSA STORE

Dokumen ini adalah hasil `markitdown` atas `[Asah 2026] Interview dan Use Case UMKM.pdf`, disusun ulang supaya isinya bisa dipindai. PDF asli menggabungkan dua berkas: panduan wawancara yang sudah diisi, lalu template use case yang sudah diisi.

Isi substantif (jawaban UMKM dan use case) ada di bagian utama. Naskah pembuka, do/don't, dan petunjuk template ada di lampiran.

**Catatan penyuntingan**

- Tanda baca yang rusak di keluaran MarkItDown (titik dua, tanda kurung, tanda hubung) dipulihkan dari lapisan teks PDF.
- Nomor PIC tertulis dua cara: `+62 813-5091-8562` (ringkasan wawancara) dan `+62 813-509-18562` (template use case). Digitnya sama: `+62 81350918562`.
- Kolom yang kosong di PDF ditandai **belum diisi**. Placeholder kuning template dibiarkan apa adanya.
- Tahun pada nama dokumen referensi dipertahankan seperti di PDF: “Data laporan keuangan INFORSA STORE 2027”.

---

## Isi

1. [Sekilas](#sekilas)
2. [Identitas wawancara](#1-identitas-wawancara)
3. [Jawaban wawancara](#2-jawaban-wawancara)
4. [Identifikasi use case](#3-identifikasi-use-case)
5. [Use case capstone](#4-use-case-capstone)
6. [Lampiran A — Panduan wawancara](#lampiran-a--panduan-wawancara)
7. [Lampiran B — Petunjuk template](#lampiran-b--petunjuk-template)

---

## Sekilas

| | |
|---|---|
| UMKM | INFORSA STORE |
| Usaha | Jasa servis barang elektronik dan konveksi, operasional daring |
| Narasumber / PIC | Dinathan Fahrezi, Kepala INFORSA Store |
| Kontak | +62 813-5091-8562 · inforsa.unmul2019@gmail.com |
| Wawancara | Selasa, 27 Oktober 2026 · Gedung Prof. Dr. H. Masjaya, M.Si. |
| Tim | Wadai Cincin · ID A26-CS251 |
| Status use case | Sudah dikonfirmasi oleh UMKM |
| Use case yang dipilih | Proses pemesanan terhambat di admin |
| Judul | Pengembangan Sistem Order dan Appointment Scheduling Berbasis Web untuk INFORSA STORE |

**Yang terjadi sekarang.** Pelanggan menemukan layanan lewat Instagram, lalu memesan dengan menghubungi contact person (CP). Pesanan dicatat manual di spreadsheet. Untuk servis elektronik, belum ada jadwal yang menyelaraskan teknisi dan pelanggan.

**Yang diprioritaskan di wawancara.** Sistem pemesanan (order) dan sistem janji temu / penjadwalan servis.

**Yang dipilih sebagai satu use case.** Proses pemesanan terhambat di admin. MVP tetap mencakup pemesanan layanan dan pengajuan jadwal servis.

**Yang diharapkan.** Pesanan dan janji temu lebih mudah, cepat, dan tercatat, tanpa menunggu balasan CP.

---

## 1. Identitas wawancara

| Field | Isi |
|---|---|
| Nama UMKM | INFORSA STORE |
| Bidang usaha | Jasa (servis barang elektronik dan konveksi) |
| Narasumber | Dinathan Fahrezi |
| Jabatan | Kepala INFORSA Store |
| Tanggal | 27 Oktober 2026 (Selasa, menurut template use case) |
| Lokasi | Gedung Prof. Dr. H. Masjaya, M.Si. |
| ID tim | A26-CS251 |
| Nama tim | Wadai Cincin |
| Hadir saat wawancara | Muhammad Sadikin Samir, Musthafa Ahmad Maulana, Rizqy |
| Anggota tim (use case) | Muhammad Sadikin Samir, Aris Candra Muzaffar, Nabila Imtiyaz Agustin, Rizqy, Musthafa Ahmad Maulana, Andika Otemusu |
| Lokasi usaha | Sekretariat INFORSA, Lantai 2, Fakultas Teknik, Universitas Mulawarman, Jalan Sambaliung, Sempaja Selatan, Kecamatan Samarinda Utara, Kota Samarinda, Kalimantan Timur 75242 |
| Lama operasi | Sekitar 1–3 tahun |
| Ukuran tim usaha | Sekitar 6–10 orang |
| Target sekarang | Mahasiswa, khususnya di Universitas Mulawarman |
| Target ke depan | Masyarakat umum |
| Kanal utama | Instagram; pemesanan lewat CP, WhatsApp, dan spreadsheet |

---

## 2. Jawaban wawancara

### 1. Gambaran bisnis

**Pertanyaan.** “Bisa diceritakan secara singkat mengenai bisnis yang dijalankan saat ini?”

**Yang digali.** Produk atau layanan utama, target customer saat ini, customer yang ingin dijangkau berikutnya, dan kanal penjualan (toko, WhatsApp, media sosial, marketplace, atau website).

**Catatan.** INFORSA STORE adalah UMKM jasa yang beroperasi secara daring. Layanannya servis barang elektronik dan konveksi. Promosi dan jangkauan pelanggan memakai Instagram sebagai kanal utama.

Usaha sudah berjalan sekitar 1–3 tahun dengan 6–10 orang. Target pasar saat ini mahasiswa di lingkungan Universitas Mulawarman. Ke depan, jangkauannya ingin diperluas ke masyarakat umum.

Alamat usaha: Sekretariat INFORSA, Lantai 2, Fakultas Teknik, Universitas Mulawarman, Jalan Sambaliung, Sempaja Selatan, Kecamatan Samarinda Utara, Kota Samarinda, Kalimantan Timur 75242.

### 2. Proses bisnis saat ini

**Pertanyaan.** “Bagaimana proses bisnis berjalan dari customer pertama kali tertarik sampai transaksi selesai?”

**Alur yang diminta diceritakan berurutan.**

1. Customer menemukan produk.
2. Customer bertanya atau memesan.
3. UMKM mencatat dan memproses pesanan.
4. Customer melakukan pembayaran.
5. Produk diterima oleh customer.
6. Pertanyaan atau keluhan ditangani.

**Catatan.** Pelanggan mengetahui layanan lewat Instagram, lalu memesan dengan menghubungi CP. Pencatatan pesanan masih manual ke spreadsheet. Untuk servis barang elektronik, belum ada sistem yang mengatur jadwal teknisi dan pelanggan. Ini berpotensi mengganggu pengelolaan pesanan, penjadwalan servis, dan koordinasi teknisi–pelanggan.

### 3. Masalah utama

**Pertanyaan.** Apa kendala terbesar yang saat ini paling menghambat operasional atau perkembangan bisnis?

Jika jawaban masih umum, minta satu contoh kejadian terakhir.

**Catatan.** Masalah utamanya ada di pemesanan yang bergantung pada CP. Pelanggan harus menghubungi CP, tetapi responsnya terkadang lambat, sehingga pelayanan terhambat. Pencatatan masih manual, dan belum ada penjadwalan servis yang menghubungkan teknisi dengan pelanggan.

Pada layanan konveksi pernah ada produk cacat. UMKM langsung memberi ganti rugi. Kejadian ini menunjukkan perlunya pengelolaan pesanan dan pengendalian kualitas yang lebih terstruktur.

### 4. Proses manual atau berulang

**Pertanyaan.** Proses apa yang masih manual, berulang, atau paling banyak menghabiskan waktu?

**Catatan.** Tiga proses manual:

- Penerimaan pesanan lewat CP.
- Input data pesanan ke spreadsheet.
- Pengaturan jadwal servis antara teknisi dan pelanggan.

Koordinasinya makan waktu, terutama saat pesanan naik atau CP terlambat merespons. Pengelolaan pesanan dan jadwal jadi kurang efisien karena belum ada sistem terintegrasi.

### 5. Dampak masalah

**Pertanyaan.** Apa dampak masalah tersebut terhadap bisnis atau customer?

**Contoh dampak di panduan** (bukan semuanya diklaim terjadi): kehilangan atau penurunan penjualan, waktu kerja terbuang, kesalahan pencatatan atau pesanan, keluhan customer, pelayanan lambat, pekerjaan yang harus diulang, hambatan menjangkau customer baru.

**Catatan.** Dampak yang disebut:

- Pelayanan lambat karena respons CP terkadang terlambat. Pelanggan bisa menunggu lebih lama atau membatalkan pesanan.
- Pencatatan manual menambah waktu dan berisiko salah input.
- Tanpa sistem jadwal, waktu teknisi dan pelanggan kurang terorganisasi.
- Pada konveksi, produk cacat pernah langsung diganti rugi.
- Pada servis elektronik, belum ada keluhan pelanggan yang dilaporkan.

Perbaikan pemesanan, pencatatan, dan penjadwalan tetap diperlukan untuk efisiensi dan perluasan jangkauan pelanggan.

### 6. Prioritas masalah

**Pertanyaan.** Dari seluruh kendala tersebut, mana yang paling penting untuk diselesaikan terlebih dahulu?

Jika hanya satu masalah yang bisa dibantu capstone, minta UMKM memilih yang paling prioritas.

**Masalah prioritas.** Sistem pemesanan (order) dan sistem janji temu atau penjadwalan servis antara pelanggan dan teknisi.

**Alasan.** INFORSA STORE menyebut keduanya paling mendesak. Pemesanan masih bergantung pada CP, dan jadwal servis belum terintegrasi. Sistem yang mempermudah pemesanan dan mengatur jadwal diharapkan menaikkan efisiensi operasional dan kualitas pelayanan.

### 7. Tools dan kondisi saat ini

**Pertanyaan.** Tools atau platform apa yang saat ini digunakan dalam proses tersebut?

**Contoh di panduan.** WhatsApp, media sosial, marketplace, website, spreadsheet, aplikasi kasir, aplikasi keuangan, aplikasi stok, catatan manual.

Tanyakan juga contoh data, dokumen, atau informasi yang aman dipakai sebagai referensi.

| Field | Isi |
|---|---|
| Tools yang digunakan | Instagram, spreadsheet, dan WhatsApp |
| Data atau referensi yang tersedia | **Belum diisi** di catatan wawancara. Di use case (§L) disebut spreadsheet laporan keuangan dan kebutuhan contoh format pesanan. |
| Batasan akses atau privasi | **Belum diisi** di catatan wawancara. Batasan ada di bagian M use case. |

### 8. Outcome dan indikator keberhasilan

**Pertanyaan.** Jika masalah tersebut berhasil dibantu, perubahan apa yang paling diharapkan, dan bagaimana UMKM mengetahui bahwa hasilnya bermanfaat?

**Contoh indikator di panduan.** Proses lebih cepat, pekerjaan manual berkurang, kesalahan pencatatan berkurang, lebih banyak transaksi selesai, keluhan customer berkurang, informasi lebih mudah ditemukan, UMKM menjangkau customer baru, waktu penanganan pesanan berkurang.

**Perubahan yang diharapkan.** Pemesanan dan pengajuan janji temu servis lebih mudah, cepat, dan terorganisasi, tanpa terlalu bergantung pada respons CP. Pencatatan pesanan lewat sistem yang lebih terstruktur, sehingga ketergantungan pada catatan manual berkurang.

**Indikator keberhasilan.**

- Waktu respons dan proses pemesanan lebih cepat.
- Input data manual berkurang.
- Jadwal servis pelanggan dan teknisi tercatat jelas dan terorganisasi.
- Pemesanan dan penjadwalan lebih mudah dikelola UMKM.

---

## 3. Identifikasi use case

Ringkasan formulir di akhir panduan wawancara.

| Field | Isi |
|---|---|
| Nama UMKM | INFORSA STORE |
| Produk atau layanan utama | Jasa servis barang elektronik dan jasa konveksi |
| Target customer | Mahasiswa (saat ini), masyarakat umum (ke depan) |
| Proses bisnis yang dibahas | Order dan penjadwalan layanan konveksi dan servis melalui Instagram, WhatsApp, dan CP |
| Masalah utama | Order lewat CP yang terkadang lambat respons, pencatatan manual, dan belum ada sistem jadwal servis |
| Contoh kejadian | Barang konveksi cacat langsung diganti rugi oleh UMKM |
| Dampak | Customer berpotensi menunggu atau membatalkan order; pencatatan memakan waktu; jadwal servis sulit diatur; ganti rugi pada barang cacat konveksi |
| Proses manual atau berulang | Order via CP, input spreadsheet manual, dan pengaturan jadwal servis |
| Masalah prioritas | Sistem order dan janji temu jadwal customer dan teknisi |
| Tools saat ini | Instagram, spreadsheet, dan WhatsApp |
| Data atau referensi yang tersedia | **Belum diisi** |
| Perubahan yang diharapkan | Order dan janji temu lebih mudah, tidak bergantung pada respons CP, dan tercatat rapi |
| Indikator keberhasilan | Respons dan pemesanan lebih cepat, input manual berkurang, jadwal servis tercatat jelas, pengelolaan pesanan dan jadwal lebih mudah |
| Batasan yang perlu diperhatikan | **Belum diisi** |
| PIC tindak lanjut | Dinathan Fahrezi (Kepala INFORSA Store), +62 813-5091-8562, inforsa.unmul2019@gmail.com |

**Rumusan awal**

> INFORSA STORE (CP/admin dan teknisi) serta pelanggan layanan konveksi dan servis mengalami kendala dalam proses pemesanan yang masih bergantung pada respons CP, pencatatan manual, dan belum adanya sistem penjadwalan servis ketika menjalankan proses pemesanan melalui Instagram dan WhatsApp. Masalah tersebut menyebabkan pelanggan berpotensi menunggu lama atau membatalkan pesanan, pencatatan menjadi kurang efisien, serta janji temu servis sulit diatur. UMKM mengharapkan proses pemesanan dan penjadwalan yang lebih mudah, cepat, dan terorganisasi, dengan keberhasilan yang dapat dilihat melalui berkurangnya ketergantungan pada CP, berkurangnya input data manual, serta tercatatnya jadwal servis dengan jelas.

---

## 4. Use case capstone

### A. Informasi umum

| Field | Isi |
|---|---|
| Nama UMKM | INFORSA STORE |
| Bidang usaha | Jasa |
| Nama narasumber | Dinathan Fahrezi |
| Peran narasumber | Kepala INFORSA STORE |
| PIC UMKM | Dinathan Fahrezi |
| Kontak PIC | +62 813-509-18562 |
| Tanggal interview | Selasa, 27 Oktober 2026 |
| Nama tim | Wadai Cincin |
| Anggota tim | Muhammad Sadikin Samir, Aris Candra Muzaffar, Nabila Imtiyaz Agustin, Rizqy, Musthafa Ahmad Maulana, Andika Otemusu |
| Status validasi use case | Sudah dikonfirmasi oleh UMKM |

### B. Penentuan use case

Dari seluruh masalah wawancara, tim memilih **satu** masalah sebagai fokus capstone.

**Syarat use case yang dipilih**

- Diprioritaskan oleh UMKM.
- Dampaknya jelas terhadap bisnis atau customer.
- Sesuai skillset tim.
- Ada data, referensi, atau konteks yang cukup.
- Bisa dikembangkan, diuji, dan didemonstrasikan dalam empat minggu.
- Tidak bergantung pada integrasi atau akses yang belum tersedia.
- Bisa dipersempit menjadi satu MVP dengan alur utama yang jelas.
- Bisa didemonstrasikan dan dinilai oleh UMKM.

**Masalah yang ditemukan**

1. Proses pemesanan terhambat di admin.
2. Ketiadaan sistem penjadwalan servis.
3. Pencatatan data masih manual.

**Masalah yang dipilih.** Proses pemesanan terhambat di admin.

**Dampak**

- **Kehilangan calon pelanggan.** Target utama adalah mahasiswa yang menyukai kepraktisan dan respons cepat.
- **Penurunan kepuasan dan penilaian pelanggan.** Respons lambat memberi kesan kurang profesional dan menurunkan kepercayaan sejak awal transaksi.
- **Penumpukan pesanan.** Seluruh pertanyaan dan pemesanan menumpuk di satu pintu (admin/CP), sehingga pesanan tidak langsung masuk ke produksi atau servis.

**Alasan prioritas**

- Pemesanan adalah gerbang utama pemasukan. Jika jalur ini terhambat, masalah operasional lain tidak berjalan maksimal karena transaksi gagal di tahap paling awal.
- Menyelesaikan masalah ini langsung terasa pada konversi penjualan dan kenyamanan transaksi.

**Skill yang dibutuhkan** (daftar di template)

- **Fullstack.** HTML, CSS, dan JavaScript; satu framework frontend (React, Vue, atau sejenisnya); satu framework backend (Node.js/Express, Laravel, Django, atau sejenisnya); perancangan REST API; database relasional (MySQL atau PostgreSQL); autentikasi dasar; Git/GitHub; desain antarmuka dasar.
- **Data science.** Python (pandas, NumPy) dan SQL dasar; statistik dasar; data cleaning dan EDA; visualisasi (Matplotlib, Seaborn, Looker Studio, atau Power BI); machine learning klasik dengan scikit-learn; evaluasi model; Jupyter atau Colab.
- **AI engineer.** Python dan dasar machine learning; deep learning (TensorFlow atau PyTorch); dasar NLP atau computer vision; pelatihan dan evaluasi model; membungkus model menjadi API (FastAPI atau Flask); pemanfaatan LLM (prompting, pemanggilan API, RAG tingkat dasar).

**Skill yang dimiliki tim**

- **Fullstack web developer.** HTML/CSS/JS, framework frontend/backend, REST API, database relasional, Git/GitHub.
- **Data & AI engineer.** Pemrosesan data (Python, SQL), data cleaning, perancangan model/logika sistem, pengemasan model atau layanan ke API (FastAPI/Flask).
- **UI/UX & business analyst.** Desain antarmuka dasar, penerjemahan kebutuhan bisnis non-teknis, dokumentasi proyek.

**Skill yang belum dimiliki**

- **Fullstack.** Deployment, keamanan aplikasi (validasi input, hashing password, hak akses), dan testing.
- **Data science.** Data berantakan, menerjemahkan masalah bisnis menjadi pertanyaan data, menyampaikan analisis ke pihak non-teknis.
- **AI engineer.** Melayani model sebagai API, bekerja dengan data kecil milik UMKM, evaluasi di luar akurasi, serta biaya, batas penggunaan, dan risiko jawaban salah pada LLM.

**Cara mengatasi kekurangan skill.** Persempit scope MVP: fokus pada sistem pemesanan dan janji temu servis, dengan solusi sederhana.

**Pemeriksaan kelayakan 4 minggu** (di PDF berupa daftar periksa; tanda centang tidak terbaca dari teks)

- Alur utama dapat dikembangkan dalam empat minggu.
- Data atau data dummy dapat disiapkan.
- Solusi dapat diuji tanpa integrasi ke sistem produksi UMKM.
- Tim memiliki skill utama yang diperlukan.
- Ketergantungan kepada pihak lain dapat dihindari atau dikelola.
- UMKM bersedia menerima demonstrasi dan memberikan feedback.
- Tim memiliki waktu untuk pengujian dan perbaikan.

**Kesimpulan.** Use case ini dipilih karena pemesanan yang bergantung pada respons CP/admin menghambat pintu masuk pemasukan INFORSA STORE. Itu sesuai kemampuan tim di fullstack web, pengolahan data, dan desain antarmuka, dan bisa dikerjakan dalam empat minggu jika scope dibatasi pada alur pemesanan layanan plus pengajuan janji temu servis oleh pelanggan.

### C. Judul use case

Pengembangan Sistem Order dan Appointment Scheduling Berbasis Web untuk INFORSA STORE.

Panduan judul: gambarkan fokus bisnis, bukan sekadar nama teknologi.

### D. Ringkasan use case

INFORSA STORE (CP/admin dan teknisi) serta pelanggan layanan konveksi dan servis mengalami kendala pemesanan yang masih bergantung pada respons CP, pencatatan manual, dan belum adanya sistem penjadwalan servis, saat pemesanan lewat Instagram dan WhatsApp. Pelanggan berpotensi menunggu lama atau membatalkan pesanan, pencatatan kurang efisien, dan janji temu servis sulit diatur. UMKM mengharapkan pemesanan dan penjadwalan yang lebih mudah, cepat, dan terorganisasi. Keberhasilan dilihat dari berkurangnya ketergantungan pada CP, berkurangnya input manual, dan jadwal servis yang tercatat jelas.

### E. Latar belakang

| Field | Isi |
|---|---|
| Produk atau layanan utama | Konveksi dan jasa servis |
| Target customer | Mahasiswa |
| Kanal penjualan atau pelayanan | Instagram dan WhatsApp |
| Tools saat ini | Instagram, spreadsheet, WhatsApp |

**Gambaran bisnis.** INFORSA STORE menyediakan konveksi dan servis. Pemesanan dan komunikasi pelanggan lewat media sosial, terutama Instagram dan WhatsApp. CP/admin melayani pertanyaan, menerima pesanan, dan mencatat. Teknisi menangani servis.

Kendalanya: ketergantungan pada respons CP/admin, pencatatan manual, dan belum ada penjadwalan servis yang terorganisasi. Dibutuhkan sistem informasi yang mempermudah pemesanan kedua layanan, mengurangi kerja administratif manual, dan membantu pelanggan serta teknisi mengatur jadwal.

### F. Masalah prioritas

**Proses bisnis saat ini.** Pelanggan menemukan layanan lewat Instagram, lalu memesan dengan menghubungi CP. Pencatatan masuk spreadsheet secara manual. Untuk servis elektronik belum ada sistem yang menyelaraskan jadwal teknisi dan pelanggan. Akibatnya pengelolaan pesanan, penjadwalan, dan koordinasi mudah terkendala.

**Masalah utama.** Pemesanan bergantung pada CP. Respons terkadang lambat. Pencatatan masih manual. Belum ada penjadwalan yang menghubungkan teknisi dan pelanggan secara terorganisasi.

**Contoh kejadian.** Pada konveksi pernah ada produk cacat. UMKM segera memberi ganti rugi. Ini menunjukkan perlunya pengelolaan pesanan dan pengendalian kualitas yang lebih terstruktur.

**Frekuensi.** Tidak setiap hari, tetapi berkala, terutama saat pesanan ramai atau CP tidak bisa merespons cepat. Keterlambatan respons dan kesalahan pencatatan terjadi sesekali. Kendala koordinasi jadwal muncul setiap ada pesanan servis elektronik. Dampaknya tetap perlu diperhatikan karena proses sepenuhnya manual dan bergantung pada satu jalur komunikasi.

**Pihak yang terdampak.** Pelanggan konveksi dan servis, staf/admin (CP), teknisi servis, dan pemilik UMKM.

**Dampak.**

- **Waktu.** Respons lambat menunda pelayanan.
- **Biaya.** Salah catat dan penggantian produk cacat bisa merugikan UMKM.
- **Penjualan.** Calon pelanggan bisa membatalkan pesanan jika menunggu terlalu lama.
- **Tim.** Beban administratif naik: catat manual ke spreadsheet dan koordinasi jadwal satu per satu.
- **Customer.** Kurang kepastian status pesanan dan jadwal, sehingga pengalaman dan kepuasan bisa turun.

**Penanganan saat ini.** Pesanan masuk dari Instagram ke CP, lalu dicatat manual di spreadsheet. Jadwal servis diatur lewat chat atau telepon antara CP, teknisi, dan pelanggan. Kesalahan atau produk cacat ditangani kasus per kasus, misalnya dengan ganti rugi.

### G. Target pengguna

| Field | Isi |
|---|---|
| Pengguna utama | Staf INFORSA STORE |
| Pengguna lain yang terlibat | [Isi jika ada.] |
| Penerima manfaat | Customer / mahasiswa |

Di bagian I, pengguna utama MVP ditulis berbeda: customer (mahasiswa) yang memesan layanan.

### H. Tujuan dan outcome bisnis

**Tujuan utama.** Membantu staf dan customer menyelesaikan proses order yang berpaku pada admin, supaya bisnis berjalan lebih efisien.

**Outcome yang diharapkan.**

- Customer bisa langsung menerima jawaban terkait orderan.
- Customer mudah mengatur jadwal dengan teknisi.
- Staf tidak lagi bergantung pada input manual, karena pesanan dan jadwal tercatat otomatis di satu sistem.

### I. Arah solusi dan scope MVP

Scope MVP adalah bagian yang benar-benar dibuat dalam empat minggu, bukan seluruh kebutuhan UMKM.

**Cara menentukan scope** (petunjuk template)

1. Tulis satu masalah. Jangan menggabungkan beberapa masalah bisnis dalam satu capstone.
2. Tentukan satu hasil utama yang bisa dirasakan atau dilihat pengguna.
3. Tentukan satu alur demonstrasi, dari titik awal sampai titik akhir.
4. Pilih hanya fitur yang menjalankan alur itu. Sisanya di luar scope.
5. Alur utama selesai paling lambat minggu ketiga. Minggu keempat untuk pengujian, demonstrasi, feedback, perbaikan, dan dokumentasi.

**Arah solusi.** Web sederhana tempat pelanggan memesan layanan konveksi atau servis dan mengajukan janji temu sendiri, tanpa menunggu balasan CP/admin. Pesanan dan jadwal tercatat otomatis. Admin dan teknisi memeriksa lalu mengonfirmasi.

| Field | Isi |
|---|---|
| Pengguna utama MVP | Customer (mahasiswa) yang memesan layanan INFORSA STORE |
| Masalah yang diselesaikan | Proses pemesanan yang terhambat karena bergantung pada respons CP/admin |

**Alur utama MVP**

1. Customer membuka halaman layanan INFORSA STORE.
2. Customer memilih layanan (konveksi atau servis) dan mengisi data pesanan.
3. Untuk servis, customer memilih jadwal yang tersedia.
4. Sistem mencatat pesanan dan menampilkan konfirmasi kepada customer.
5. Admin melihat pesanan dan jadwal di daftar, lalu mengonfirmasinya.
6. Customer dapat melihat status pesanannya.

**Cakupan MVP**

- Formulir pemesanan layanan konveksi dan servis.
- Pengajuan dan pemilihan jadwal servis dengan teknisi.
- Pencatatan otomatis pesanan dan jadwal, plus daftar pesanan untuk admin.
- Status pesanan yang dapat dilihat customer.

**Bentuk demonstrasi.** Tim memperlihatkan alur lengkap dengan data contoh: customer membuat pesanan dan jadwal servis, lalu admin melihat dan mengonfirmasinya. Jika memungkinkan, pihak INFORSA STORE mencoba sendiri sebagai admin dan customer.

**Di luar scope**

- Pembayaran online dan integrasi dengan Instagram atau WhatsApp.
- Pengendalian kualitas produk konveksi dan penanganan ganti rugi.
- Laporan penjualan atau analitik.
- Penggunaan data pelanggan asli.
- Penggunaan di operasional produksi, notifikasi otomatis, dan pengembangan lanjutan setelah capstone.

### J. Hasil yang diharapkan

Pada akhir capstone:

- Prototype web sistem order dan penjadwalan servis untuk INFORSA STORE.
- Alur utama yang bisa didemonstrasikan, dari customer membuat pesanan sampai admin mengonfirmasi.
- Dokumentasi proyek dan panduan penggunaan singkat untuk admin dan customer.
- Evaluasi bersama UMKM lewat demonstrasi, uji coba, dan feedback.

Hasilnya prototype atau MVP untuk demonstrasi dan validasi. Pemakaian di operasional produksi butuh evaluasi dan pengembangan lanjutan.

### K. Indikator keberhasilan

**Indikator validasi selama capstone**

- Alur pemesanan dari awal sampai konfirmasi berjalan tanpa kendala.
- Customer dapat membuat pesanan dan memilih jadwal servis sendiri.
- Admin dapat melihat, mengelola, dan mengonfirmasi pesanan serta jadwal.
- Data pesanan dan jadwal tersimpan dengan benar dan tampil sesuai input.
- Ada feedback INFORSA STORE tentang kesesuaian prototype dengan kebutuhan mereka.

**Potensi indikator bisnis jika solusi diimplementasikan**

- Waktu respons dan proses pemesanan lebih cepat.
- Input data manual ke spreadsheet berkurang.
- Jadwal servis customer dan teknisi tercatat jelas.
- Pesanan yang tertunda atau dibatalkan karena menunggu CP berkurang.

Potensi indikator bisnis tidak boleh diklaim tercapai selama solusi masih berupa prototype.

### L. Data dan referensi

| Field | Isi |
|---|---|
| Website UMKM | [Isi tautan jika tersedia] |
| Media sosial UMKM | INFORSA STORE (tautan tidak diisi) |
| Dokumen atau contoh proses | Data laporan keuangan INFORSA STORE 2027 |
| Sumber data alternatif | [Isi sumber data dummy, synthetic, atau publik jika diperlukan] |

**Data yang dapat digunakan.** Struktur dan contoh laporan keuangan pada spreadsheet tersebut (misalnya kolom data pesanan, jenis layanan, dan status) sebagai acuan formulir pemesanan dan data di sistem.

**Data yang tidak dapat digunakan.** Data pribadi pelanggan asli (nama, nomor telepon, alamat), data keuangan, serta data jadwal teknisi yang belum tercatat terstruktur karena belum ada sistem penjadwalan.

**Ketentuan.** Data hanya untuk capstone dan tidak disebarluaskan. Data pelanggan asli tidak dipakai di prototype; diganti data dummy. Penggunaan data lain memerlukan izin PIC.

### M. Asumsi dan batasan

Asumsi tim harus ditulis sebagai asumsi, bukan sebagai fakta dari UMKM.

- Pelanggan dapat mengakses sistem lewat browser di ponsel atau laptop. Admin dan teknisi bersedia memakai sistem untuk melihat dan mengonfirmasi pesanan. Jenis layanan, alur pemesanan, dan jam kerja teknisi di prototype diasumsikan cukup mewakili INFORSA STORE. Semuanya perlu divalidasi saat demonstrasi.
- Prototype memakai data dummy. Jadwal teknisi belum tercatat terstruktur, jadi slot jadwal di prototype dibuat tim sebagai contoh.
- Prototype terpisah dari Instagram, WhatsApp, dan spreadsheet operasional. Tim tidak punya akses ke akun atau sistem produksi UMKM.
- Capstone empat minggu. Scope dibatasi pada alur pemesanan layanan dan pengajuan janji temu servis. Pembayaran online, notifikasi otomatis, laporan penjualan, dan pengendalian kualitas konveksi tidak dikerjakan.
- Prototype hanya untuk demonstrasi dan validasi, bukan operasional produksi. Keamanan, pengujian menyeluruh, dan deployment belum setara kebutuhan produksi.
- Jika INFORSA STORE berminat melanjutkan, perlu evaluasi lanjutan, penguatan keamanan dan pengujian, deployment, integrasi WhatsApp atau Instagram, serta fitur tambahan. Kerja sama lanjutan dibicarakan terpisah dan tidak wajib.

### N. Keterlibatan dan tindak lanjut

| Field | Isi |
|---|---|
| PIC | Dinathan Fahrezi |
| Kontak PIC | +62 813-509-18562 |
| Bersedia klarifikasi tambahan | Ya |
| Bersedia menerima demonstrasi | Ya |
| Bersedia mencoba prototype jika memungkinkan | Ya |
| Bersedia memberi feedback atau penilaian | Ya |

**Catatan tindak lanjut.** Lewat WhatsApp dengan PIC, untuk klarifikasi singkat selama pengembangan. Demonstrasi prototype dan pengumpulan feedback direncanakan pada minggu keempat, jadwal disepakati bersama. Tim juga butuh contoh format spreadsheet pesanan dan daftar layanan INFORSA STORE.

Kesediaan menerima demonstrasi dan memberi penilaian tidak mewajibkan UMKM mengadopsi solusi.

### O. Konfirmasi akhir

Sebelum dokumen dipakai sebagai acuan capstone, pastikan:

- Dokumen hanya berisi satu use case utama.
- Masalah berasal dari hasil wawancara.
- Masalah menjadi prioritas bagi UMKM.
- Masalah memiliki dampak yang jelas.
- Pengguna yang terdampak sudah diketahui.
- Use case sesuai skillset tim.
- Use case layak dikerjakan dalam empat minggu.
- Scope telah dipersempit menjadi satu MVP.
- Tim punya waktu untuk demonstrasi dan perbaikan.
- Bagian di luar scope sudah ditentukan.
- Data atau referensi yang diperlukan sudah diketahui.
- Indikator keberhasilan dapat dinilai.
- PIC UMKM sudah ditentukan.
- UMKM bersedia menerima demonstrasi dan memberikan penilaian.
- Dokumen tidak menjanjikan implementasi produksi atau adopsi wajib.

---

## Lampiran A — Panduan wawancara

Bagian ini adalah naskah dan aturan dari dokumen panduan. Bukan catatan hasil wawancara.

### Tujuan

Interview dilakukan untuk memahami gambaran bisnis, proses yang berjalan, masalah yang paling penting, dampaknya, tools dan data yang tersedia, serta hasil yang diharapkan UMKM.

Hasilnya dipakai menyusun use case capstone yang relevan, realistis, dan sesuai kebutuhan. Fokusnya memahami masalah. Solusi tidak perlu ditawarkan atau ditentukan saat interview.

### Persiapan

Sebelum kunjungan, siapkan:

- Informasi dasar UMKM, produk, dan kanal penjualannya.
- Daftar pertanyaan.
- Media untuk mencatat jawaban.
- Pembagian peran: pewawancara utama, pencatat, dan dokumentator.
- Perangkat catat atau rekam, jika sudah ada izin.
- Lembar Pengantar Kunjungan UMKM.
  - Ditujukan kepada UMKM untuk memperkenalkan Program Asah, Dicoding, GoTo, tim, dan tujuan kunjungan.
  - Siapkan minimal salah satu, lebih baik keduanya: satu lembar cetak untuk diserahkan, dan file PDF untuk diperlihatkan atau dikirim.
- Dokumen Panduan Wawancara UMKM (dokumen ini).
  - Dipakai peserta untuk mengarahkan wawancara dan mencatat hasil.
  - Dokumen kerja peserta; tidak harus diserahkan ke UMKM.

Datang 10–15 menit lebih awal. Durasi yang disarankan sekitar 30–45 menit.

### Do

- Datang tepat waktu, pakaian rapi dan sopan.
- Bawa Lembar Pengantar Kunjungan dan Dokumen Panduan Wawancara.
- Perkenalkan tim, Program Asah, Dicoding, dan GoTo secara singkat, lalu perlihatkan lembar pengantar.
- Jelaskan manfaat, tahapan, tidak adanya biaya selama capstone, dan adopsi yang opsional.
- Gunakan bahasa sederhana, dengarkan sampai selesai, minta contoh nyata jika jawaban masih umum.
- Catat sesuai keterangan UMKM dan konfirmasi ulang pemahaman tim.
- Dokumentasikan selama wawancara (foto proses atau rekaman) untuk ditinjau kembali.
- Minta izin sebelum foto atau rekam, dan jaga kerahasiaan informasi bisnis.
- Catat PIC dan konfirmasi kesediaan menerima demonstrasi, mencoba solusi, dan memberi penilaian.
- Hormati informasi bisnis yang pribadi atau rahasia.
- Jaga sikap profesional dan nama baik Program Asah 2026, Dicoding, serta GoTo.

### Don't

- Jangan terlambat atau datang tanpa dokumen final.
- Jangan mengaku mewakili Dicoding atau GoTo di luar kapasitas peserta Program Asah.
- Jangan memakai istilah teknis berlebihan, memotong pembicaraan, atau menghakimi proses bisnis UMKM.
- Jangan mengarahkan jawaban atau memaksakan solusi yang sudah dipikirkan tim.
- Jangan menjanjikan seluruh masalah selesai, atau bahwa solusi langsung siap dipakai operasional.
- Jangan meminta kata sandi, data pribadi customer, atau rahasia yang tidak diperlukan.
- Jangan foto atau rekam tanpa izin.
- Jangan memaksa adopsi, membahas harga terlalu dini, atau membuat kesepakatan komersial atas nama program.

Hindari pertanyaan mengarahkan, misalnya: “Berarti Bapak/Ibu membutuhkan aplikasi mobile, ya?”

Gunakan pertanyaan terbuka, misalnya: “Perubahan seperti apa yang paling membantu proses tersebut?”

### Naskah pembuka

> Selamat [pagi/siang/sore], Bapak/Ibu.
>
> Perkenalkan, kami [nama anggota tim] dari tim [nama tim]. Kami merupakan peserta Program Asah, yaitu program pengembangan talenta digital dari Dicoding bersama GoTo.
>
> Sebagai pengantar, kami membawa Lembar Pengantar Kunjungan yang berisi informasi singkat mengenai program, identitas tim, tujuan kegiatan, serta proses yang akan kami lakukan bersama UMKM.
>
> [Serahkan Lembar Pengantar Kunjungan UMKM atau perlihatkan versi PDF kepada narasumber.]
>
> Melalui kegiatan capstone ini, kami ingin membantu UMKM mengidentifikasi peluang digitalisasi atau perbaikan proses bisnis agar pekerjaan dapat berjalan lebih efektif dan efisien.
>
> Kegiatan interview dan pengembangan selama capstone ini tidak dipungut biaya. Kami membutuhkan bantuan Bapak/Ibu untuk menceritakan proses bisnis yang berjalan saat ini, masalah yang paling dirasakan, serta perubahan yang diharapkan.
>
> Berdasarkan hasil interview tersebut, kami akan mempelajari masalahnya dan mengembangkan prototype atau MVP sebagai solusi awal.
>
> Setelah dikembangkan, hasilnya akan kami demonstrasikan kepada Bapak/Ibu. Kami berharap Bapak/Ibu bersedia mencoba solusi tersebut dan memberikan penilaian atau feedback mengenai kesesuaiannya dengan kebutuhan bisnis.
>
> Bapak/Ibu tidak diwajibkan untuk menggunakan atau mengadopsi solusi yang kami buat. Jika setelah demonstrasi solusi tersebut dirasa bermanfaat, bentuk kerja sama lanjutan dapat dibicarakan secara terpisah sesuai kesepakatan kedua pihak antara kami [peserta] dan Bapak/Ibu. Jika belum sesuai atau Bapak/Ibu belum berminat melanjutkan, hal tersebut tidak menjadi masalah. Kami tetap mengharapkan kesediaan Bapak/Ibu untuk melihat demonstrasi dan memberikan penilaian.
>
> Apakah Bapak/Ibu bersedia menceritakan permasalahan bisnis yang sedang dihadapi dan, setelah solusi awal selesai dikembangkan, menerima demonstrasi, mencoba jika memungkinkan, serta memberikan penilaian?
>
> Apakah Bapak/Ibu berkenan jika kami mencatat pembicaraan selama sesi ini?

### Penutupan

**9. Konfirmasi hasil.** Sebelum menutup, sampaikan rangkuman:

> “Untuk memastikan pemahaman kami, proses yang berjalan saat ini adalah [ringkasan proses]. Kendala utamanya adalah [masalah], yang berdampak pada [dampak]. Dari beberapa kendala yang ada, prioritas utama Bapak/Ibu adalah [prioritas]. Perubahan yang diharapkan adalah [outcome]. Apakah pemahaman kami sudah tepat?”

Perbaiki catatan jika narasumber mengoreksi.

**10. Pertanyaan penutup**

- Apakah ada informasi penting yang belum sempat ditanyakan?
- Siapa yang dapat dihubungi untuk konfirmasi lanjutan?
- Apakah UMKM bersedia memberi feedback terhadap hasil capstone?

**11. Contoh penutup**

> Terima kasih atas waktu dan informasi yang telah Bapak/Ibu berikan.
>
> Berdasarkan pembicaraan hari ini, kami memahami bahwa masalah yang menjadi prioritas adalah [masalah prioritas], yang berdampak pada [dampak terhadap bisnis]. Perubahan yang Bapak/Ibu harapkan adalah [outcome yang diharapkan]. Apakah pemahaman kami sudah tepat?
>
> Setelah sesi ini, kami akan merangkum hasil interview dan mempelajari kemungkinan solusi yang dapat dikembangkan sesuai dengan scope capstone. Jika use case ini dapat dilanjutkan, kami mungkin akan menghubungi Bapak/Ibu atau PIC yang ditentukan untuk melakukan konfirmasi selama proses pengembangan.
>
> Kami juga ingin memastikan apakah Bapak/Ibu bersedia untuk menerima demonstrasi, mencoba solusi yang kami kembangkan jika memungkinkan, serta memberikan feedback atau penilaian terhadap relevansinya bagi bisnis?
>
> Bapak/Ibu tidak diwajibkan untuk menggunakan solusi tersebut. Apabila hasilnya sesuai dan Bapak/Ibu tertarik untuk melanjutkan, bentuk kerja sama selanjutnya dapat dibicarakan secara terpisah berdasarkan kesepakatan kedua pihak.
>
> Sekali lagi, terima kasih atas kesediaan Bapak/Ibu untuk berdiskusi dan mendukung proses capstone kami.

**Konfirmasi tindak lanjut sebelum interview ditutup**

- Masalah prioritas dan outcome sudah dikonfirmasi UMKM.
- PIC dan kontak tindak lanjut sudah ditentukan.
- UMKM bersedia memberi klarifikasi atau informasi tambahan jika diperlukan.
- UMKM bersedia menerima demonstrasi, mencoba solusi jika memungkinkan, serta memberi feedback atau penilaian.

### Pemeriksaan sebelum menetapkan use case

- Masalah disampaikan atau dikonfirmasi oleh UMKM.
- Masalah memiliki dampak yang jelas.
- UMKM telah menentukan masalah prioritas.
- Pengguna atau pihak yang terdampak sudah diketahui.
- Outcome yang diharapkan sudah diketahui.
- Terdapat indikator keberhasilan.
- Data, referensi, atau konteks yang diperlukan memungkinkan tersedia.
- Scope dapat dipersempit menjadi MVP capstone.
- Tim belum menjanjikan implementasi atau integrasi penuh.

---

## Lampiran B — Petunjuk template

Petunjuk pengisian template use case:

- Satu dokumen untuk satu UMKM dan satu use case.
- Isi bagian yang di-bold dan di-highlight kuning. Setelah diisi, highlight kuning tidak perlu dipertahankan.
- Informasi harus berasal dari wawancara.
- Jika ada beberapa masalah, pilih satu yang paling prioritas bagi UMKM.
- Use case sesuai skillset tim dan layak dikerjakan dalam empat minggu.
- Scope dipersempit menjadi MVP yang bisa dikembangkan, diuji, dan didemonstrasikan.
- Gunakan bahasa bisnis yang mudah dipahami.
- Jangan menentukan teknologi, arsitektur, atau fitur teknis secara berlebihan.
- Bedakan informasi yang dikonfirmasi UMKM dengan asumsi atau usulan tim.
- Konfirmasikan use case kepada PIC sebelum dipakai sebagai acuan capstone.

**Contoh rumusan** (contoh generik di panduan, bukan kasus INFORSA STORE):

> UMKM mengalami kesulitan mengubah ketertarikan customer dari media sosial dan website menjadi transaksi yang selesai. Customer masih perlu diarahkan ke WhatsApp untuk melanjutkan pesanan dan pembayaran, sehingga proses menjadi manual dan customer berpotensi berhenti sebelum membeli. UMKM mengharapkan proses pembelian yang lebih mudah, dengan keberhasilan yang dapat dilihat melalui peningkatan transaksi digital dan berkurangnya pesanan yang memerlukan bantuan melalui WhatsApp.

### Kontak program

- capstone@student.devacademy.id
- @dicoding
- +62 851-7342-2702 — Denada
- Dicoding Indonesia
