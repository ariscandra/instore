# Asah 2026

### *Capstone Project*

### *Project Plan*

**Dokumen Project Plan**
**Asah 2026 led by Dicoding supported by GoTo**

---

## Instruksi

1. Bagian berwarna kuning muda perlu diisi oleh tim. Ganti teks isian dengan jawaban tim, lalu hilangkan warna highlight setelah diisi. Hapus petunjuk dan halaman instruksi sebelum mengumpulkan. Pertahankan judul bagian dan tabel. Tambahkan atau kurangi baris sesuai kebutuhan.
2. Setiap tim hanya mengumpulkan satu project plan melalui salah satu anggota sebagai perwakilan.
3. Susun project plan setelah tim mewawancarai UMKM, mendaftarkan use case dan use case telah disetujui oleh Tim Asah. Gunakan dokumen use case tersebut sebagai dasar untuk menentukan pekerjaan tim.
4. Rencanakan pengembangan versi awal aplikasi dengan fitur utama yang dapat digunakan (MVP) selama empat minggu. Targetkan seluruh fitur utama sudah terhubung dan berjalan pada akhir minggu ketiga. Gunakan minggu keempat untuk menguji aplikasi, memperbaiki masalah, dan melengkapi dokumentasi. Jika rencana berbeda dari use case yang didaftarkan, jelaskan perubahan dan alasannya.
5. Masukkan pekerjaan untuk memenuhi seluruh checklist teknis wajib (Main Quest) pada setiap learning path. Gunakan dokumen [Checklist Tech Stack](https://docs.google.com/spreadsheets/d/1KQt5pzkzQ_lr2u2i9nrtfvtklh4ODeONp8RpAHE0Ea4/edit?usp=sharing) sebagai acuan.
6. Perhatikan tata cara penulisan berikut:
   - **Font:** Inter
   - **Ukuran font:** 12
   - **Spasi:** 1,5
   - **Format file:** .pdf
7. Format penamaan file: `[Asah 2026] Project Plan - ID Tim Capstone.pdf`

---

## Identitas Tim

- **ID Tim Capstone Project:** A26-CS251
- **Nama UMKM:** INFORSA STORE
- **Bidang UMKM:** Jasa
- **Judul Use Case:** Pengembangan Sistem Order dan Appointment Scheduling Berbasis Web untuk INFORSA STORE
- **Tautan Dokumen Use Case:** https://docs.google.com/document/d/18pZ6g_B6IweRYd2NT-HYIaz7XGCnnTkHAuRoWO0U2Uk/edit?usp=sharing

### Daftar Anggota

> *Sesuaikan jumlah baris anggota dengan komposisi tim saat pengumpulan.*

| No. | ID | Nama | Peran | Status |
| --- | --- | --- | --- | --- |
| 1 | fs269b6y1263 | Muhammad Sadikin Samir | AI Full-Stack Developer | **[Aktif]** |
| 2 | fs269b6y0243 | Aris Candra Muzaffar | AI Full-Stack Developer | **[Aktif]** |
| 3 | fs269b6x1305 | Nabila Imtiyaz Agustin | AI Full-Stack Developer | **[Aktif]** |
| 4 | ds269b6y1600 | Rizqy | Data Science Specialist | **[Aktif]** |
| 5 | ds269b6y1940 | Musthafa Ahmad Maulana | Data Science Specialist | **[Aktif]** |
| 6 | ae012b6y0186 | Andika Otemusu | Next-Gen AI Engineer | **[Aktif]** |

---

## 1. Ringkasan Eksekutif

> *Tuliskan gambaran singkat proyek (maks. 2.000 karakter). Jelaskan masalah utama UMKM, siapa yang akan menggunakan aplikasi, solusi yang akan dibuat, fitur utama, dan manfaat yang diharapkan.*

INFORSA STORE adalah UMKM jasa konveksi dan servis barang elektronik yang berlokasi di lingkungan Fakultas Teknik Universitas Mulawarman, Samarinda, dengan target utama mahasiswa. Saat ini pelanggan mengetahui layanan melalui Instagram, lalu memesan lewat Contact Person (CP)/admin di WhatsApp. Pesanan dicatat manual ke spreadsheet, dan jadwal servis diatur satu per satu lewat chat atau telepon. Hasilnya, respons CP terkadang lambat, pelanggan berpotensi menunggu lama atau membatalkan pesanan, pencatatan memakan waktu dan rawan salah, serta jadwal antara teknisi dan pelanggan sulit diatur. Dalam wawancara, UMKM menyatakan sistem pemesanan dan penjadwalan servis sebagai prioritas utama.

Solusi yang akan dibuat adalah prototype web sederhana untuk pemesanan layanan dan pengajuan janji temu servis secara mandiri, tanpa menunggu balasan CP. Pengguna utama adalah customer (mahasiswa) yang memesan layanan, sedangkan staf/admin INFORSA STORE dan teknisi menggunakannya untuk memeriksa dan mengonfirmasi pesanan serta jadwal.

**Fitur utama MVP:**

- Formulir pemesanan layanan konveksi dan servis
- Pemilihan jadwal servis dengan teknisi
- Pencatatan otomatis pesanan dan jadwal, beserta daftar pesanan untuk admin
- Status pesanan yang dapat dilihat customer

**Manfaat yang diharapkan:** respons dan proses pemesanan lebih cepat, ketergantungan pada CP dan input manual berkurang, serta jadwal servis tercatat jelas dan terorganisasi.

Proyek dikerjakan selama empat minggu menggunakan data dummy dan berjalan terpisah dari Instagram, WhatsApp, maupun spreadsheet operasional. Hasilnya berupa prototype untuk demonstrasi dan validasi bersama UMKM, bukan sistem untuk operasional produksi.

---

## 2. Cakupan Proyek dan Hasil Kerja

> *Tuliskan fitur dan hasil kerja berdasarkan use case, termasuk pengolahan data, model AI, integrasi aplikasi, pengujian, dan dokumentasi. Dahulukan pekerjaan wajib sebelum fitur tambahan. Untuk setiap pekerjaan, jelaskan tanda pekerjaan selesai dan penanggung jawabnya. Pastikan seluruh anggota memiliki tugas yang jelas. Baris contoh berikut dapat diganti sesuai proyek tim.*

### Alur Penggunaan Utama

1. Customer (mahasiswa) membuka halaman layanan INFORSA STORE.
2. Customer memilih layanan (konveksi atau servis) dan mengisi data pesanan.
3. Untuk servis, customer memilih jadwal teknisi yang tersedia.
4. Customer mengirim pesanan dan menerima konfirmasi beserta kode pesanan.
5. Admin melihat pesanan dan jadwal di daftar, lalu mengonfirmasi.
6. Customer memeriksa status pesanan dengan kode pesanannya.

### Daftar Fitur dan Hasil Kerja

| No. | Fitur / hasil kerja | Wajib / tambahan | Indikator keberhasilan | Penanggung jawab |
| --- | --- | --- | --- | --- |
| 1 | Flowchart dan ERD | Wajib | Flowchart mencakup seluruh alur utama (customer pesan, admin konfirmasi, customer lihat status). ERD memuat tabel pesanan, layanan, jadwal, dan admin beserta relasinya. Keduanya disepakati tim dan dipakai sebagai acuan pengembangan. | AI Full-Stack Developer, Data Science Specialist, dan Next-Gen AI Engineer |
| 2 | UI/UX | Wajib | Wireframe dan desain akhir mencakup semua halaman alur utama (customer dan admin). Tim dan PIC dapat mengikuti alur dari awal sampai akhir tanpa bingung, dan tampilan nyaman dipakai di ponsel maupun laptop. | AI Full-Stack Developer |
| 3 | Data dummy pesanan dan jadwal, plus penjelasan pemakaiannya | Wajib | Data dummy layanan, pesanan, dan slot jadwal teknisi tersedia tanpa memakai data pelanggan asli. Strukturnya mengacu pada contoh spreadsheet INFORSA STORE. Ada penjelasan tertulis cara memakainya di prototype. | Data Science Specialist |
| 4 | Pemeriksaan data sebelum dipakai prototype, plus temuan untuk aturan isian | Wajib | Data dummy diperiksa (kolom kosong, duplikat, format tidak sesuai) dan masalahnya dibersihkan. Temuan dirangkum menjadi aturan isian formulir (misalnya format nomor telepon, kolom wajib, pilihan layanan) yang dipakai tim FS. | Data Science Specialist |
| 5 | Model pada data dummy tim Data Science, dan kalimat konfirmasi | Wajib | Model berjalan pada data dummy dan hasilnya dapat dijelaskan dengan bahasa sederhana. Kalimat konfirmasi yang dihasilkan sesuai dengan data pesanan dan tampil di halaman konfirmasi customer. Hasil dievaluasi dan keterbatasannya dicatat. | Next-Gen AI Engineer |
| 6 | Halaman layanan dan formulir pemesanan konveksi dan servis | Wajib | Customer dapat memilih layanan dan mengisi formulir. Data yang kosong atau salah format ditolak dengan pesan yang jelas. | AI Full-Stack Developer |
| 7 | Pemilihan jadwal servis dengan teknisi | Wajib | Customer hanya melihat slot yang tersedia. Slot yang sudah dipesan tidak bisa dipilih ulang (tidak ada jadwal bentrok). | AI Full-Stack Developer |
| 8 | Halaman admin: login dasar dan daftar pesanan | Wajib | Hanya admin yang sudah login yang dapat membuka daftar. Semua pesanan dan jadwal tampil sesuai data yang diinput customer. | AI Full-Stack Developer |
| 9 | Dashboard admin: ringkasan laporan penjualan | Wajib | Dashboard menampilkan ringkasan dari data pesanan dummy, yaitu jumlah pesanan per status, jumlah pesanan per jenis layanan (konveksi atau servis), dan jumlah pesanan per periode (harian atau bulanan). Angka sesuai dengan data di daftar pesanan. Dikerjakan hanya jika alur wajib sudah stabil. | AI Full-Stack Developer, Data Science Specialist |
| 10 | Konfirmasi pesanan dan jadwal oleh admin | Wajib | Admin dapat mengubah status pesanan, dan perubahan langsung tampil di daftar admin. | AI Full-Stack Developer |
| 11 | Pencatatan otomatis pesanan dan jadwal, konfirmasi ke customer | Wajib | Setelah dikirim, pesanan tersimpan di database dengan data sesuai input, dan customer melihat halaman konfirmasi dengan kode pesanan. | AI Full-Stack Developer, Data Science Specialist |
| 12 | Status pesanan yang dapat dilihat customer | Wajib | Customer memasukkan kode pesanan dan melihat status terbaru (menunggu, dikonfirmasi, selesai, ditolak) yang sesuai dengan keputusan admin. | AI Full-Stack Developer |
| 13 | Chatbot | Wajib | Chatbot menjawab pertanyaan dasar customer (jenis layanan, cara memesan, alur jadwal servis) tanpa menunggu CP. Untuk pertanyaan di luar jangkauan, chatbot mengarahkan customer ke CP. Dikerjakan hanya jika alur wajib sudah stabil. | AI Full-Stack Developer, Next-Gen AI Engineer |
| 14 | Pengujian alur utama dan perbaikan bug | Wajib | Alur dari customer membuat pesanan sampai admin mengonfirmasi dan customer melihat status berjalan tanpa kendala. Semua bug kritis yang ditemukan sudah diperbaiki. | AI Full-Stack Developer, Data Science Specialist, dan Next-Gen AI Engineer |
| 15 | Dokumentasi dan panduan penggunaan singkat untuk admin dan customer | Wajib | Panduan dapat diikuti orang yang belum pernah memakai sistem. Dokumentasi mencakup alur, struktur data, dan cara menjalankan prototype. | AI Full-Stack Developer, Data Science Specialist, dan Next-Gen AI Engineer |
| 16 | Uji coba dengan PIC dan pencatatan feedback | Wajib | PIC mencoba sebagai admin dan customer, feedback tercatat, dan perbaikan prioritas sudah dikerjakan. | AI Full-Stack Developer, Data Science Specialist, dan Next-Gen AI Engineer |
| 17 | Pencarian dan filter pesanan di halaman admin (berdasarkan status atau jenis layanan) | Tambahan | Admin dapat menyaring daftar pesanan. Dikerjakan hanya jika alur wajib sudah stabil. | AI Full-Stack Developer |

### Yang Tidak Dikerjakan

- Pembayaran online
- Integrasi dengan Instagram, WhatsApp, atau spreadsheet operasional INFORSA STORE
- Notifikasi otomatis
- Pengendalian kualitas produk konveksi dan penanganan ganti rugi
- Analitik lanjutan (misalnya prediksi penjualan atau laporan keuangan lengkap)
- Penggunaan data pelanggan asli
- Penggunaan di operasional produksi
- Pengembangan model AI yang kompleks atau dipakai untuk keputusan bisnis (komponen AI dibatasi pada kalimat konfirmasi pesanan dan chatbot sederhana untuk pertanyaan dasar)

### Hasil Akhir yang Dikumpulkan

- Prototype web sistem order dan penjadwalan servis yang dapat dijalankan dan didemonstrasikan
- Kode sumber di GitHub
- Data dummy
- Panduan penggunaan singkat untuk admin dan customer
- Dokumentasi proyek
- Catatan hasil pengujian dan feedback dari INFORSA STORE

### Perubahan dari Use Case

Alur utama, pengguna, dan masalah prioritas tidak berubah. Tim menambahkan dashboard ringkasan pesanan dummy (use case menempatkan laporan penjualan di luar scope, sehingga dibatasi pada ringkasan sederhana), chatbot untuk pertanyaan dasar, kalimat konfirmasi berbasis AI yang menyatakan pesanan sedang diproses, serta pencarian dan filter pesanan. Penambahan ini untuk memenuhi checklist teknis wajib Data Science dan AI Engineer, dan dikerjakan setelah alur wajib stabil sehingga tidak mengganggu target MVP.

Pada 4 Desember 2026 status Selesai dikunci sebagai status keempat. Data dummy yang sudah dibersihkan tidak dirombak. Harga konveksi memakai angka dummy yang ada, dan harga servis tetap satu angka per layanan. Logo di layar mengikuti tema. Hosting belum ditentukan.

---

## 3. Jadwal Pengerjaan

> *Buat jadwal sesuai periode pengerjaan program. Pilih salah satu format: tabel di bawah, Gantt chart, atau format jadwal lain yang mudah dibaca. Jadwal harus memuat waktu pengerjaan, pekerjaan, hasil yang ditargetkan, dan penanggung jawab. Jika menggunakan format lain, ganti tabel dengan gambar jadwal yang terbaca atau tautan yang dapat diakses asesor.*

> *Masukkan waktu untuk membuat fitur, menghubungkan bagian-bagian aplikasi, menguji, memperbaiki masalah, dan menulis dokumentasi. Mulai pengujian sejak fitur dikembangkan. Targetkan alur utama berjalan pada akhir minggu ketiga; minggu keempat untuk pengujian menyeluruh, perbaikan, dan dokumentasi.*

| Waktu | Pekerjaan | Hasil yang ditargetkan | Penanggung jawab |
| --- | --- | --- | --- |
| Minggu 1 | Flowchart dan ERD. UI/UX: wireframe halaman customer dan admin. Data dummy pesanan dan jadwal beserta penjelasan pemakaiannya. Setup repositori Git dan proyek. Klarifikasi ke PIC dan minta contoh spreadsheet pesanan dan daftar layanan. | Flowchart dan ERD disepakati, wireframe selesai, data dummy siap, repositori aktif. | AI Full-Stack Developer, Data Science Specialist, dan Next-Gen AI Engineer |
| Minggu 2 | Pemeriksaan data sebelum dipakai prototype, plus temuan untuk aturan isian formulir. Halaman layanan dan formulir pemesanan. Pemilihan jadwal servis dengan teknisi. Pencatatan otomatis pesanan dan jadwal serta konfirmasi ke customer. Model pada data dummy: mulai persiapan dan eksplorasi. Tiap fitur diuji begitu selesai. | Customer bisa membuat pesanan dan memilih jadwal, data tersimpan, aturan isian mengikuti temuan data. | AI Full-Stack Developer, Data Science Specialist, dan Next-Gen AI Engineer |
| Minggu 3 | Halaman admin: login dasar dan daftar pesanan. Konfirmasi pesanan dan jadwal. Status pesanan yang dapat dilihat customer. Model pada data dummy selesai, plus kalimat konfirmasi. Integrasi semua bagian dan uji alur utama. Laporan Kemajuan (4–6 Des). Mulai draf dokumentasi. | Alur utama berjalan penuh, model dan kalimat konfirmasi siap diintegrasikan. Checkpoint 2 terkumpul. | AI Full-Stack Developer, Data Science Specialist, dan Next-Gen AI Engineer |
| Minggu 4 | Chatbot: dikerjakan setelah alur utama stabil. Pengujian alur utama dan perbaikan bug. Uji coba dengan PIC dan pencatatan feedback, lalu perbaikan. Pencarian dan filter pesanan di admin (tambahan, hanya jika alur wajib sudah stabil). Lanjutkan dokumentasi dan panduan penggunaan. | Prototype stabil, chatbot berfungsi untuk pertanyaan dasar, feedback PIC tercatat dan diperbaiki. | AI Full-Stack Developer, Data Science Specialist, dan Next-Gen AI Engineer |

---

## 4. Sumber Daya Proyek

> *Tuliskan teknologi, alat, layanan, dan data yang akan digunakan beserta fungsinya. Jelaskan apakah sudah tersedia atau masih perlu disiapkan, termasuk izin jika diperlukan. Cantumkan batas pemakaian dan pilihan pengganti jika ada; jika tidak ada, tuliskan "Tidak ada" atau "Tidak diperlukan". Baris contoh dapat diganti sesuai kebutuhan tim. Jangan mencantumkan kata sandi atau data pribadi pelanggan.*

### Daftar Sumber Daya

| Sumber daya / fungsi | Ketersediaan / izin | Batas pemakaian | Pilihan pengganti |
| --- | --- | --- | --- |
| React, digunakan untuk membangun tampilan antarmuka (frontend) website INFORSA STORE | Telah dipilih oleh tim sebagai framework frontend dan perlu disiapkan dalam lingkungan pengembangan. | Digunakan untuk membangun halaman pemesanan informasi layanan, dan tampilan admin. | Vue.js |
| Express (Node.js), digunakan sebagai backend untuk mengelola permintaan dari website dan menghubungkan aplikasi dengan database. | Telah dipilih oleh tim dan perlu disiapkan dalam lingkungan pengembangan. | Digunakan untuk menangani proses pemesanan, penyimpanan data, dan komunikasi dengan layanan chatbot. | Laravel atau Django |
| PostgreSQL, digunakan sebagai database untuk menyimpan data pesanan dan jadwal servis. | Telah dipilih oleh tim dan perlu disiapkan untuk kebutuhan pengembangan aplikasi. | Hanya menggunakan data dummy dan tidak menyimpan data pelanggan asli. | MySQL |
| Git dan GitHub, digunakan untuk mengelola versi kode, menyimpan source code, dan mendukung kolaborasi antaranggota tim. | Tersedia sebagai tool pengembangan tim. Repository proyek menggunakan pengaturan private. | Tidak diperbolehkan menyimpan password, API key, token, maupun data sensitif di dalam repository | Tidak diperlukan. |
| FastAPI, digunakan untuk menyediakan layanan backend chatbot agar dapat diakses oleh server aplikasi. | Masih perlu disiapkan oleh anggota tim yang bertanggung jawab pada pengembangan AI. | Haya digunakan untuk melayani chatbot yang berkaitan dengan pemesanan dan informasi jadwal pada website. | Flask |
| Python, Pandas, dan Scikit-learn, digunakan untuk pengolahan, pemeriksaan, dan analisis data dummy yang mendukung pengembangan proyek. | Tersedia melalui tools dan kemampuan anggota tim Data Science. | Hanya digunakan untuk mengolah data dummy pesanan dan jadwal, bukan data keuangan atau data pelanggan asli. | Tidak diperlukan. |
| API Model AI, digunakan untuk menghasilkan jawaban chatbot berdasarkan pertanyaan pengguna terkait pemesanan dan jadwal servis. | Masih perlu disiapkan. Penyedia API dan kuota penggunaan belum ditentukan. | Hanya digunakan untuk fitur chatbot pada website dan tidak digunakan untuk kebutuhan di luar lingkup proyek. | Menggunakan jawaban chatbot yang telah disiapkan sebelumnya tanpa API. |
| Data dummy pesanan dan jadwal, digunakan sebagai contoh untuk pengembangan, pengujian, dan demonstrasi sistem. | Akan dibuat dan disiapkan oleh tim berdasarkan kebutuhan aplikasi. | Tidak menggunakan data pribadi pelanggan, data keuangan operasional, maupun jadwal teknisi asli milik UMKM. | Tidak diperlukan. |
| Google Drive, digunakan untuk menyimpan berkas model AI yang diperlukan dalam pengembangan proyek. | Perlu disiapkan oleh anggota tim dan diberikan akses kepada akun yang ditentukan dalam ketentuan program. | Digunakan khusus untuk penyimpanan dan berbagai berkas model proyek. | Tidak diperlukan. |
| Layanan hosting/ URL demo, digunakan agar prototype website dapat diakses, melalui browser termasuk perangkat mobile. | Masih perlu disiapkan. Layanan hosting yang akan digunakan belum ditentukan oleh tim. | Hanya digunakan untuk demonstrasi dan validasi proyek, bukan untuk operasional produksi INFORSA STORE. | Vercel, Netlify, Render, atau layanan hosting lain yang sesuai. |

### Alur Kerja Aplikasi

Customer membuka website INFORSA STORE dan memilih layanan konveksi atau servis, kemudian mengisi formulir pemesanan. Untuk layanan servis, customer dapat memilih jadwal yang tersedia. Selanjutnya, server Express memproses permintaan dan menyimpan data pesanan beserta jadwal ke dalam database PostgreSQL. Hasil pemesanan kemudian ditampilkan pada website sebagai konfirmasi kepada customer.

Pada halaman pemesanan, customer juga dapat menggunakan chatbot untuk memperoleh informasi mengenai cara pemesanan dan pemilihan jadwal. Pertanyaan tersebut diteruskan melalui server aplikasi ke layanan FastAPI, yang kemudian memanfaatkan API model AI untuk menghasilkan jawaban. Jika layanan AI mengalami kendala, sistem akan menggunakan jawaban alternatif yang telah disiapkan. Sementara itu, admin dapat melihat daftar pesanan dan melakukan konfirmasi melalui halaman admin.

---

## 5. Risiko dan Cara Mengatasinya

> *Tuliskan kendala yang sudah terjadi atau mungkin menghambat pengerjaan, beserta dampaknya. Contoh: data belum tersedia, layanan AI tidak dapat diakses, atau anggota berhalangan. Jelaskan cara mencegah atau mengatasinya, rencana cadangan jika cara pertama tidak berhasil, serta anggota yang bertanggung jawab.*

| No. | Kendala dan dampak | Cara menangani | Rencana cadangan | Penanggung jawab |
| --- | --- | --- | --- | --- |
| 1 | Contoh spreadsheet pesanan dan daftar layanan dari PIC terlambat atau tidak lengkap, sehingga struktur data dummy dan ERD tertunda. | Meminta contoh spreadsheet tanpa identitas pelanggan, lalu menyepakati format kolom dan jenis layanan bersama PIC. Tenggat pengiriman dari PIC dicatat dan diingatkan berkala. | Membuat data dummy dan daftar layanan berdasarkan deskripsi di dokumen use case, lalu dikonfirmasi ke PIC saat uji coba. | Rizqy / Data Science Specialist |
| 2 | Jadwal bentrok atau slot teknisi dipesan ganda ketika dua customer memilih slot yang sama, sehingga data jadwal tidak konsisten. | Memvalidasi ketersediaan slot di server sebelum menyimpan pesanan, dan menandai slot yang sudah dipesan agar tidak bisa dipilih ulang. | Menambahkan batasan unik pada tabel jadwal di database dan menampilkan pesan agar customer memilih slot lain bila terjadi bentrok. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| 3 | Integrasi antarbagian (React, Express, PostgreSQL, dan FastAPI) bermasalah, misalnya format data atau endpoint tidak cocok, sehingga alur utama belum berjalan penuh. | Menyepakati kontrak API (endpoint, format request dan response) berdasarkan ERD, serta mengintegrasikan bertahap dan menguji tiap fitur begitu selesai. | Menyederhanakan integrasi dengan mengutamakan alur wajib (pesan, jadwal, konfirmasi admin, status). Chatbot dan fitur tambahan. | Aris Candra Muzaffar / AI Full-Stack Developer |
| 4 | Anggota berhalangan (sakit, ujian, atau kesibukan lain), sehingga pekerjaan peran tersebut terlambat. | Membagi tugas secara jelas dan mencatat progres di repositori Git, serta mengadakan sinkronisasi rutin mingguan agar setiap pekerjaan dapat dilanjutkan anggota lain. | Mengalihkan sementara tugas ke anggota lain pada peran terdekat (misalnya Data Science dan Next-Gen AI saling membantu pada data dan model), lalu menunda fitur tambahan. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| 5 | Feedback PIC terlambat atau tidak sesuai jadwal uji coba (11–20 Desember 2026), sehingga perbaikan prioritas tidak sempat dikerjakan. | Menjadwalkan sesi demo bersama PIC, mengirim pengingat, dan menyiapkan formulir feedback singkat agar mudah diisi. | Mengirim panduan singkat kepada PIC untuk ditanggapi secara tertulis, lalu mengerjakan perbaikan sesuai prioritas yang tersisa. | Musthafa Ahmad Maulana / Data Science Specialist |
| 6 | Layanan atau API model AI tidak dapat diakses (kuota habis, koneksi gagal, atau penyedia belum ditentukan), sehingga kalimat konfirmasi dan chatbot tidak berfungsi. | Menentukan penyedia API dan kuota, menyimpan API key di environment variable (bukan di repository), dan membatasi pemanggilan hanya untuk kalimat konfirmasi dan chatbot. | Memakai kalimat konfirmasi berbasis templat dan jawaban chatbot yang sudah disiapkan tanpa API. Pesanan tetap tersimpan meskipun AI gagal. | Andika Otemusu / Next-Gen AI Engineer |

---

## 6. Rencana Pengujian

> *Tuliskan cara tim memastikan fitur utama berfungsi dengan baik. Isi fitur yang diuji, cara menguji, hasil yang diharapkan, dan penanggung jawab. Sertakan pengujian saat data yang dimasukkan salah atau tidak lengkap. Ganti baris contoh sesuai proyek tim.*

| No. | Fitur yang diuji | Cara menguji | Hasil yang diharapkan | Penanggung jawab |
| --- | --- | --- | --- | --- |
| 1 | Alur pesanan servis sampai konfirmasi | Customer membuka halaman, memilih servis, mengisi data dummy, memilih satu slot contoh, dan melihat konfirmasi. Admin membuka daftar lalu mengonfirmasi. Customer melihat status. | Alur dari awal sampai konfirmasi selesai. Admin melihat, mengelola, dan mengkonfirmasi pesanan serta jadwal lewat daftar itu, tanpa ubah atau hapus. Customer dapat membuat pesanan dan memilih jadwal sendiri. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| 2 | Pesanan konveksi | Customer memilih konveksi, mengisi data dummy, dan menyimpan, tanpa memilih jadwal teknisi. | Pesanan tersimpan dan muncul di daftar. Tidak ada slot teknisi yang dipaksakan. | Aris Candra Muzaffar / AI Full-Stack Developer |
| 3 | Isian kosong atau tidak lengkap | Kirim formulir dengan isian wajib kosong. Ulangi dengan pesanan servis tanpa slot. | Keduanya ditolak. Ada pesan untuk melengkapi. Data tidak tersimpan. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| 4 | Kesesuaian data yang tampil | Bandingkan isian, daftar admin, dan status dengan data yang tersimpan. | Nilai yang tampil sama dengan yang disimpan. Bukan data pelanggan asli. | Rizqy / Data Science Specialist |
| 5 | Chatbot pemesanan | Tanya cara memesan servis dan memilih jadwal. Kirim pesan kosong. Tanya hal di luar pesanan dan jadwal. Ulangi saat layanan model gagal. | Pertanyaan pesanan dijawab di chatbot. Pesan kosong ditolak. Pertanyaan di luar alur diarahkan kembali. Saat gagal, jawaban tetap tampil dan pesanan tetap tersimpan. | Andika Otemusu / Next-Gen AI Engineer |
| 6 | Umpan balik UMKM | Pada 11–20 Desember 2026, demo alur enam langkah ke Pihak UMKM, kemudian chatbot. Catat feedback. Bedakan kesalahan fungsi, kebutuhan yang belum terpenuhi, saran, dan permintaan di luar scope. Sampaikan temuan kelengkapan data. Beri tahu bahwa final survey hanya 24–31 Desember 2026. | Feedback tercatat, sesuai indikator validasi bagian K. Indikator bisnis bagian K tidak diklaim tercapai. Adopsi tidak diminta. Rangkuman dikirim ke PIC. | Musthafa Ahmad Maulana / Data Science Specialist |

### Pencatatan Hasil Uji

- Hasil uji dan daftar masalah yang diperbaiki dicatat dalam satu berkas di repositori Git yang sama dengan kode.
- **Pengelola catatan:** Muhammad Sadikin Samir.
- Masalah yang diperbaiki diuji lagi pada fitur yang sama sebelum dianggap selesai.
- Tidak memakai alat pencatat lain.