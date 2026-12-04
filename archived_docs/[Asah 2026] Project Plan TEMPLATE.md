# Asah 2026 — Project Plan INFORSA STORE

Dokumen ini adalah hasil `markitdown` atas `[Asah 2026] Project Plan TEMPLATE.pdf`, disusun ulang supaya isinya bisa dipindai. Tanda baca yang rusak di keluaran MarkItDown dipulihkan dari lapisan teks PDF.

**Yang sudah diisi:** identitas tim, bagian A (ringkasan eksekutif), dan bagian B sampai F.

**Yang belum ada di dokumen:** nama ketua tim, nama penghubung tim ke PIC, peran advisor, penyedia API model proprietary, dan nama layanan host untuk URL demo.

**Belum dihapus:** lampiran instruksi pengisian. PDF pengumpulan tidak dibuat dari berkas ini.

Nama file saat kumpul: `[Asah 2026] Project Plan - A26-CS251.pdf`

---

## Isi

1. [Identitas](#identitas)
2. [A. Ringkasan eksekutif](#a-ringkasan-eksekutif)
3. [B. Cakupan proyek dan hasil kerja](#b-cakupan-proyek-dan-hasil-kerja)
4. [C. Jadwal pengerjaan](#c-jadwal-pengerjaan)
5. [D. Sumber daya proyek](#d-sumber-daya-proyek)
6. [E. Risiko dan cara mengatasinya](#e-risiko-dan-cara-mengatasinya)
7. [F. Rencana pengujian](#f-rencana-pengujian)
8. [Lampiran — Instruksi pengisian](#lampiran--instruksi-pengisian)

---

## Identitas

| Field | Isi |
|---|---|
| ID tim | A26-CS251 |
| UMKM | INFORSA STORE |
| Bidang | Jasa |
| Judul use case | Pengembangan Sistem Order dan Appointment Scheduling Berbasis Web untuk INFORSA STORE |
| Dokumen use case | https://docs.google.com/document/d/18pZ6g_B6IweRYd2NT-HYIaz7XGCnnTkHAuRoWO0U2Uk/edit?usp=sharing |

| No | ID peserta | Nama | Peran | Status |
|---|---|---|---|---|
| 1 | fs269b6y1263 | Muhammad Sadikin Samir | AI Full-Stack Developer | Aktif |
| 2 | fs269b6y0243 | Aris Candra Muzaffar | AI Full-Stack Developer | Aktif |
| 3 | fs269b6x1305 | Nabila Imtiyaz Agustin | AI Full-Stack Developer | Aktif |
| 4 | ds269b6y1600 | Rizqy | Data Science Specialist | Aktif |
| 5 | ds269b6y1940 | Musthafa Ahmad Maulana | Data Science Specialist | Aktif |
| 6 | ae012b6y0186 | Andika Otemusu | Next-Gen AI Engineer | Aktif |

Jumlah baris anggota disesuaikan dengan komposisi tim saat pengumpulan.

---

## A. Ringkasan eksekutif

Panduan: maksimal 2.000 karakter. Jelaskan masalah utama UMKM, siapa yang memakai aplikasi, solusi yang dibuat, fitur utama, dan manfaat yang diharapkan.

INFORSA STORE adalah UMKM jasa konveksi dan servis barang elektronik di lingkungan Fakultas Teknik Universitas Mulawarman, Samarinda. Target utamanya mahasiswa. Pelanggan mengetahui layanan lewat Instagram, lalu memesan lewat contact person (CP)/admin di WhatsApp. Pesanan dicatat manual ke spreadsheet. Jadwal servis diatur satu per satu lewat chat atau telepon.

Akibatnya, respons CP terkadang lambat, pelanggan berpotensi menunggu lama atau membatalkan pesanan, pencatatan memakan waktu dan rawan salah, serta jadwal teknisi dan pelanggan sulit diatur. Dalam wawancara, UMKM menyatakan sistem pemesanan dan penjadwalan servis sebagai prioritas utama.

Solusi yang dibuat adalah prototype web sederhana untuk pemesanan layanan dan pengajuan janji temu servis secara mandiri, tanpa menunggu balasan CP. Pengguna utamanya customer (mahasiswa) yang memesan. Staf/admin INFORSA STORE dan teknisi memakainya untuk memeriksa serta mengonfirmasi pesanan dan jadwal.

**Fitur utama MVP**

- Formulir pemesanan layanan konveksi dan servis.
- Pemilihan jadwal servis dengan teknisi.
- Pencatatan otomatis pesanan dan jadwal, beserta daftar pesanan untuk admin.
- Status pesanan yang dapat dilihat customer.
- Chatbot di halaman pesanan, untuk pertanyaan cara memesan dan memilih jadwal. Ini tambahan keputusan tim. Use case terdaftar tidak menyebut chatbot.

**Manfaat yang diharapkan.** Respons dan proses pemesanan lebih cepat, ketergantungan pada CP dan input manual berkurang, serta jadwal servis tercatat jelas dan terorganisasi.

Proyek dikerjakan selama empat minggu dengan data dummy, terpisah dari Instagram, WhatsApp, maupun spreadsheet operasional. Hasilnya prototype untuk demonstrasi dan validasi bersama UMKM, bukan sistem untuk operasional produksi.

---

## B. Cakupan proyek dan hasil kerja

Panduan: tulis fitur dan hasil kerja dari use case, termasuk pengolahan data, model AI, integrasi, pengujian, dan dokumentasi. Dahulukan pekerjaan wajib. Untuk setiap pekerjaan, tulis tanda selesai dan penanggung jawab. Setiap anggota harus punya tugas yang jelas. Baris contoh diganti sesuai proyek.

**Alur penggunaan utama.** Pengguna utama alur ini customer (mahasiswa), sesuai use case bagian I. Di bagian G, pengguna utama yang disebut adalah staf. Keduanya tetap dipakai. Customer menjalankan langkah 1, 2, 3, dan 6. Sistem mencatat pada langkah 4. Staf/admin dan teknisi menjalankan langkah 5 pada daftar yang sama, sesuai arah solusi bagian I. Tidak ada layar terpisah untuk teknisi. Masalah yang diselesaikan hanya satu, yaitu proses pemesanan yang terhambat karena bergantung pada respons CP/admin.

1. Customer membuka halaman layanan INFORSA STORE.
2. Customer memilih layanan (konveksi atau servis) dan mengisi data pesanan.
3. Untuk servis, customer memilih jadwal yang tersedia.
4. Sistem mencatat pesanan dan menampilkan konfirmasi kepada customer.
5. Admin melihat pesanan dan jadwal di daftar, lalu mengonfirmasinya.
6. Customer dapat melihat status pesanannya.

Slot pada langkah 3 adalah contoh tim. Jadwal teknisi belum tercatat terstruktur. Itu asumsi tim di bagian M, bukan keterangan bahwa INFORSA STORE sudah punya daftar slot.

Di halaman pesanan, customer dapat bertanya lewat chatbot tentang cara mengisi pesanan dan memilih jadwal. Keputusan Aris. Use case bagian I tidak menyebut chatbot.

Empat butir cakupan bagian I tetap dikerjakan. Chatbot pemesanan ditambahkan di halaman yang sama. Baris data, pemeriksaan data, URL demo, panduan, dan uji adalah hasil kerja checklist atau bagian J.

| Fitur / hasil kerja | Wajib / tambahan | Indikator keberhasilan | Penanggung jawab |
|---|---|---|---|
| Formulir pemesanan layanan konveksi dan servis | Wajib | Customer dapat memilih konveksi atau servis dan mengisi pesanan. Isian kosong atau tidak lengkap ditolak dan ada pesan. Isian lengkap memberi tanda berhasil atau sedang diproses. Yang tampil sama dengan yang diisi. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| Pengajuan dan pemilihan jadwal servis dengan teknisi, plus pencatatan otomatis pesanan dan jadwal | Wajib | Pada servis, customer memilih satu slot contoh tim dan slot itu tersimpan. Pada konveksi, pesanan tersimpan tanpa slot teknisi. Data tersimpan sama dengan input, lalu customer melihat konfirmasi. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Daftar pesanan untuk admin dan status pesanan yang dapat dilihat customer | Wajib | Admin melihat pesanan serta jadwal sesuai data tersimpan, lalu mengonfirmasinya. Pengelolaan pada indikator bagian K adalah tindakan di daftar itu, bukan ubah atau hapus. Customer melihat status yang sama dengan data tersimpan. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| Data dummy pesanan dan jadwal, plus penjelasan pemakaiannya | Wajib | Ada pertanyaan bisnis tentang isian yang membuat satu pesanan dummy bisa tercatat dan, untuk servis, dikonfirmasi. Bukan pertanyaan penjualan. Peran data dijelaskan. Seluruh tahapan pengolahan data, proses, analisis, dan hasilnya tertulis. Ada berkas tanpa data pribadi beserta cara anggota lain memakainya pada formulir dan daftar. | Rizqy / Data Science Specialist |
| Pemeriksaan data sebelum dipakai prototype, plus temuan untuk aturan isian | Wajib | Sebelum berkas dipakai, ada catatan lolos atau tidak lolos. Yang tidak lolos tidak dipakai. Temuan dan rekomendasi menyebut isian wajib, jenis layanan, dan status, dalam bahasa yang dipahami tim. Bukan klaim indikator bisnis. | Musthafa Ahmad Maulana / Data Science Specialist |
| Chatbot pemesanan di halaman pesanan | Wajib | Customer bertanya tentang cara memesan konveksi atau servis dan tentang pilihan jadwal. Server memanggil layanan FastAPI, termasuk pada URL demo. Jawaban tampil di chatbot. Pesan kosong ditolak. Pertanyaan di luar pesanan dan jadwal diarahkan kembali ke alur itu. Jika panggilan gagal, pesanan tetap tersimpan, konfirmasi memakai kalimat tetap, dan chatbot memberi jawaban tetap. README memuat masalah model, sumber data dan library, preprocessing, serta tabel minimal dua konfigurasi pada metrik yang sama beserta alasan pilihan. | Andika Otemusu / Next-Gen AI Engineer |
| Prototype dibuka lewat browser, termasuk ponsel | Wajib | Ada satu URL demo. Alur pesanan dapat dibuka di browser ponsel. Ini demo, bukan operasional produksi. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Panduan penggunaan singkat untuk customer dan admin | Wajib | Panduan menjelaskan cara memesan, bertanya di chatbot, memilih jadwal servis, melihat konfirmasi, serta melihat dan mengonfirmasi daftar. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| Uji alur dan uji ulang setelah perbaikan | Wajib | Catatan uji memuat jalur utuh dan jalur isian buruk. Tiap masalah yang diperbaiki diuji lagi pada fitur yang sama. | Muhammad Sadikin Samir / AI Full-Stack Developer |

- **Yang tidak dikerjakan:** Dari bagian I dan M: pembayaran online; integrasi Instagram atau WhatsApp; pengendalian mutu konveksi dan ganti rugi; laporan penjualan atau analitik; penggunaan data pelanggan asli; operasional produksi; notifikasi otomatis; pengembangan setelah capstone; keamanan dan deployment setara produksi; adopsi wajib. Dari bagian L: data keuangan operasional dan jadwal teknisi asli tidak dipakai. Keputusan rencana: tidak ada akun atau kata sandi; tidak ada dasbor, RAG, atau kanal Telegram/WhatsApp untuk model. Chatbot ada di website, pada halaman pesanan saja. Pekerjaan data tetap di data dummy untuk alur pesanan.
- **Hasil akhir yang dikumpulkan:** prototype web sistem order dan penjadwalan servis untuk INFORSA STORE, dengan chatbot di halaman pesanan; alur utama yang bisa didemonstrasikan, dari customer membuat pesanan sampai admin mengonfirmasi; dokumentasi proyek dan panduan penggunaan singkat untuk admin dan customer; evaluasi bersama UMKM lewat demonstrasi, uji coba, dan feedback. README di repositori private memuat cara memasang dan menjalankan, tanpa credential. Hasilnya untuk demonstrasi dan validasi, bukan operasional produksi. Kesediaan menilai tidak mewajibkan adopsi.
- **Perubahan dari use case:** fitur MVP tidak ditambah dan tidak dipotong dari bagian I. Ada penyesuaian pekerjaan karena Main Quest checklist, bukan karena permintaan baru UMKM.
  1. Quest Full-Stack agar aplikasi dapat diakses lewat browser, termasuk ponsel, dipenuhi dengan satu URL demo. Bagian M menyatakan deployment belum setara produksi. Tafsiran yang dipakai: URL untuk demo, bukan operasional. Keputusan rencana.
  2. Quest Data Science (masalah dan peran data, pertanyaan bisnis, pengolahan data, analisis, temuan, berkas untuk tim lain, pemeriksaan ketepatan) dikerjakan pada data dummy pesanan dan jadwal. Bagian I menaruh laporan penjualan atau analitik di luar scope. Tafsiran yang dipakai: tidak ada layar analitik di prototype. Keputusan rencana.
  3. Quest Gen AI (masalah model di README, model pada data tim Data Science, preprocessing, sumber di README, fitur generatif lewat API proprietary, perbandingan minimal dua konfigurasi, serving FastAPI atau Flask yang dipanggil back-end) dipasang sebagai chatbot di halaman pesanan. Chatbot menjawab pertanyaan pemesanan dan jadwal. Jika panggilan gagal, pesanan tetap tersimpan dan jawaban memakai kalimat tetap. Keputusan Aris pada pengisian plan ini. Use case terdaftar tidak menyebut chatbot. Penyedia API belum ada di dokumen.
  4. Quest opsional yang tidak dikerjakan: dasbor, RAG, klasifikasi intent empat kelas, prompt few-shot, uji 10 pertanyaan di luar konteks pada README, integrasi Telegram atau WhatsApp, dan deploy sebagai nilai tambah terpisah. Chatbot tetap dikerjakan, dengan satu uji pertanyaan di luar alur. Akses publik tetap dikerjakan karena itu Main Quest, bukan karena quest opsional deploy.

---

## C. Jadwal pengerjaan

Panduan: pilih tabel di bawah, Gantt chart, atau format lain yang mudah dibaca. Jadwal memuat waktu, pekerjaan, hasil yang ditargetkan, dan penanggung jawab. Jika format lain, ganti tabel dengan gambar yang terbaca atau tautan yang bisa diakses asesor.

Masukkan waktu untuk membuat fitur, menghubungkan bagian aplikasi, menguji, memperbaiki, dan menulis dokumentasi. Pengujian mulai sejak fitur dikembangkan. Alur utama berjalan pada akhir minggu ketiga. Minggu keempat untuk pengujian menyeluruh, perbaikan, dan dokumentasi.

Periode implementasi pada playbook (diperbarui 21 Oktober 2026): 20 November–20 Desember 2026. Project brief dan deliverable lain dikumpulkan paling lambat 20 Desember 2026 pukul 23.59 WIB. Playbook tidak memotong periode itu menjadi Minggu 1–4. Tautan timeline lengkap di playbook (`dicoding.id/Asah26-TimelineCapstone`) tidak terbuka saat plan ini disusun. Pembagian tanggal di tabel adalah keputusan rencana di dalam periode tersebut.

Sebelum implementasi, ketua mengumpulkan project plan, pakta integritas yang ditandatangani semua anggota, dan request satu advisor paling lambat 15 November 2026 pukul 23.59 WIB. Peran advisor yang tersedia: Full-Stack, Data Science, atau Gen-AI. Nama ketua dan peran yang dipilih belum tercantum di dokumen.

Uji dimulai di minggu pertama. Akhir minggu ketiga: enam langkah berjalan ujung ke ujung. Minggu keempat: uji menyeluruh, perbaikan, uji ulang, demo ke PIC, feedback, dan dokumentasi. Demo ke PIC dilakukan sebelum 20 Desember 2026. Final survey UMKM terpisah, hanya 24–31 Desember 2026. Pada demo, alur enam langkah ditunjukkan lebih dulu. Chatbot menyusul setelah alur itu dipahami.

| Waktu | Pekerjaan | Hasil yang ditargetkan | Penanggung jawab |
|---|---|---|---|
| Minggu 1. 20–26 November 2026. | Kerangka halaman, server, dan database, plus repositori Git. | Halaman, server, dan database terhubung di mesin tim. Riwayat kode ada di Git. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Minggu 1. 20–26 November 2026. | Formulir konveksi dan servis. Uji isian kosong dan isian tidak lengkap. | Isian lengkap tampil sesuai input dan ada tanda berhasil atau sedang diproses. Isian buruk ditolak. Hasil uji tercatat. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| Minggu 1. 20–26 November 2026. | Pertanyaan bisnis, peran data, dan draf data dummy pesanan serta jadwal. | Pertanyaan tertulis tentang kelengkapan isian, bukan tentang penjualan. Draf dummy tanpa data pribadi. | Rizqy / Data Science Specialist |
| Minggu 1. 20–26 November 2026. | Daftar isian wajib untuk formulir, dari contoh kolom di bagian L. | Catatan isian wajib tersedia untuk pembuat formulir. Bukan laporan penjualan. | Musthafa Ahmad Maulana / Data Science Specialist |
| Minggu 1. 20–26 November 2026. | Rumusan masalah model untuk chatbot pemesanan, preprocessing pada data dummy, dan kesepakatan bentuk panggilan dengan server sebelum fitur dibangun. | README memuat masalah chatbot dan langkah preprocessing. Endpoint, bentuk permintaan, bentuk jawaban, dan kode gagal tertulis sebelum pengembangan chatbot. | Andika Otemusu / Next-Gen AI Engineer |
| Minggu 1. 20–26 November 2026. | Draf panduan customer dan admin dari enam langkah alur, plus cara bertanya di chatbot. | Draf mencakup cara memesan, bertanya di chatbot, memilih jadwal servis, dan mengonfirmasi daftar. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| Minggu 2. 27 November–3 Desember 2026. | Penyimpanan pesanan dan pilihan slot servis. Uji servis dengan slot dan konveksi tanpa slot. | Keduanya tersimpan sesuai input. Hasil uji tercatat. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Minggu 2. 27 November–3 Desember 2026. | Perbaikan formulir dari temuan minggu 1, lalu uji lagi fitur yang diperbaiki. | Temuan yang sudah diperbaiki lulus uji ulang. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| Minggu 2. 27 November–3 Desember 2026. | Pengolahan data dummy selesai, plus penjelasan pemakaian untuk tim. | Berkas dan penjelasannya menjadi acuan isian formulir dan daftar. | Rizqy / Data Science Specialist |
| Minggu 2. 27 November–3 Desember 2026. | Pemeriksaan ketepatan berkas dummy, plus temuan untuk tim. | Berkas yang tidak lolos tidak diteruskan ke aplikasi. Temuan tertulis. | Musthafa Ahmad Maulana / Data Science Specialist |
| Minggu 2. 27 November–3 Desember 2026. | Dua konfigurasi model pada data yang lolos pemeriksaan. | Tabel metrik yang sama dan alasan pilihan ada di README. Sumber data dan library tertulis. | Andika Otemusu / Next-Gen AI Engineer |
| Minggu 2. 27 November–3 Desember 2026. | Daftar pesanan admin dari data yang tersimpan. | Admin melihat pesanan dan jadwal sesuai data tersimpan. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| Minggu 3. 4–10 Desember 2026. | Konfirmasi admin dan tampilan status customer. Uji jalur itu. | Setelah konfirmasi, status customer sama dengan data tersimpan. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| Minggu 3. 4–10 Desember 2026. | Chatbot di halaman pesanan. Server memanggil layanan FastAPI. Uji saat panggilan gagal. | Pertanyaan tentang pesanan atau jadwal dijawab di chatbot. Saat gagal, jawaban tetap tampil dan pesanan tetap tersimpan. | Andika Otemusu / Next-Gen AI Engineer |
| Minggu 3. 4–10 Desember 2026. | Menghubungkan enam langkah dan membuka satu URL demo, termasuk di browser ponsel. | Akhir minggu ketiga: customer dapat memesan sampai admin mengonfirmasi lewat URL itu. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Minggu 3. 4–10 Desember 2026. | Laporan kemajuan, diisi tiap anggota pada 4–6 Desember 2026. Batas 6 Desember 2026 pukul 23.59 WIB. | Pertemuan internal selesai lebih dulu. Setiap anggota mengirim formulir sendiri. Persentase kemajuan tim disepakati bersama. | Setiap anggota tim |
| Minggu 1–3. 23 November–13 Desember 2026. | Satu sesi mentoring wajib. Booking hanya oleh ketua, hanya lewat Dicoding Mentoring Platform. | Seluruh anggota hadir. Sesi di luar platform tidak dihitung. | Ketua tim. Nama ketua belum tercantum di dokumen. |
| Minggu 3. 4–10 Desember 2026. | Uji alur utuh dari halaman layanan sampai status. | Catatan uji jalur utuh ada sebelum minggu keempat. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| Minggu 3. 4–10 Desember 2026. | Mencocokkan data yang tampil dengan berkas dummy yang lolos pemeriksaan. | Nilai di layar sama dengan berkas. Bukan data pelanggan asli. | Rizqy / Data Science Specialist |
| Minggu 3. 4–10 Desember 2026. | Pemeriksaan ulang sebelum alur dipakai demo. | Hanya berkas yang lolos yang dipakai pada demo ujung ke ujung. | Musthafa Ahmad Maulana / Data Science Specialist |
| Minggu 4. 11–20 Desember 2026. | Uji menyeluruh, perbaikan, dan uji ulang fitur yang diperbaiki. | Temuan minggu keempat ditutup dengan uji ulang pada fitur yang sama. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| Minggu 4. 11–20 Desember 2026. | Jika URL demo belum hidup di akhir minggu ketiga, selesaikan URL tanpa menambah fitur. | URL dapat dibuka di browser, termasuk ponsel, sebelum demo ke PIC. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Minggu 4. 11–20 Desember 2026. | Demo ke PIC, catat feedback, dan selesaikan panduan singkat. Tiga sampai lima hari terakhir dipakai untuk dokumen final. | Alur enam langkah didemo lebih dulu, chatbot sesudahnya. Dinathan Fahrezi melihat alur sebelum 20 Desember 2026 pukul 23.59 WIB. Rangkuman dikirim ke PIC. PIC diberi tahu final survey hanya dibuka 24–31 Desember 2026. Bukti demo disimpan untuk project brief. Panduan customer dan admin selesai. Adopsi dan dampak bisnis tidak dijanjikan. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| Minggu 4. 11–20 Desember 2026. | Sampaikan temuan data pada demo. | Temuan kelengkapan data dijelaskan. Indikator bisnis di bagian K tidak diklaim tercapai. | Musthafa Ahmad Maulana / Data Science Specialist |
| Minggu 4. 11–20 Desember 2026. | Lengkapi README di repositori: sumber, perbandingan model, cara memasang, cara menjalankan, dan cara server memanggil chatbot. | README tanpa credential. Tautan berkas model mengarah ke Google Drive pribadi. Akun capstone@student.devacademy.id dapat melihat dan mengunduh berkas itu. | Andika Otemusu / Next-Gen AI Engineer |

---

## D. Sumber daya proyek

Panduan: tulis teknologi, alat, layanan, dan data beserta fungsinya. Jelaskan apakah sudah tersedia atau masih perlu disiapkan, termasuk izin. Cantumkan batas pemakaian dan pilihan pengganti. Jika tidak ada, tulis “Tidak ada” atau “Tidak diperlukan”. Jangan cantumkan kata sandi atau data pribadi pelanggan.

Satu set berikut adalah keputusan rencana tim, bukan permintaan UMKM. Nama teknologi diambil dari skill use case bagian B atau dari Main Quest yang mewajibkannya. Tidak ada kata sandi, token, atau data pribadi di plan ini.

| Sumber daya / fungsi | Ketersediaan / izin | Batas pemakaian | Pilihan pengganti |
|---|---|---|---|
| React, untuk halaman web | Keputusan rencana. Skill bagian B menyebut satu framework frontend, termasuk React. Bukan permintaan UMKM. | Tidak ada batas kuota di dokumen. | Vue, disebut di skill yang sama. |
| Express (Node.js), untuk server aplikasi | Keputusan rencana. Skill bagian B menyebut Node.js/Express. Bukan permintaan UMKM. | Tidak ada. | Laravel atau Django, disebut di skill yang sama. |
| PostgreSQL, untuk menyimpan pesanan dan jadwal | Keputusan rencana. Skill bagian B menyebut database relasional, termasuk PostgreSQL. Bukan permintaan UMKM. | Hanya data dummy. | MySQL, disebut di skill yang sama. |
| Git dan GitHub, untuk riwayat kode | Skill yang dimiliki tim, bagian B. Playbook mewajibkan repositori private untuk pengumpulan. | Tidak ada credential, API key, atau data sensitif di repositori. Berkas lingkungan yang dibagikan hanya template kosong. | Tidak diperlukan. |
| FastAPI, untuk melayani model agar server aplikasi dapat memanggilnya | Keputusan rencana agar memenuhi Main Quest Gen AI. Bukan backend kedua untuk fitur baru. Skill melayani model belum dimiliki (bagian B); quest tetap dikerjakan sempit. | Hanya dipanggil server untuk jawaban chatbot, dengan data dummy. Halaman tidak memanggil model. | Flask, disebut di quest yang sama dan di skill bagian B. |
| Python, pandas, dan scikit-learn, untuk pengolahan data dummy dan dua konfigurasi model klasik | Disebut di skill bagian B. Keputusan rencana memakai ini untuk quest Data Science dan perbandingan model. | Data dummy. Bukan data keuangan operasional. | Tidak diperlukan. |
| Satu API model proprietary, untuk jawaban chatbot pemesanan | Main Quest Gen AI mewajibkan fitur generatif. Penyedia dan kuota belum ada di dokumen. Kunci tidak ditulis. | Hanya pertanyaan pemesanan dan jadwal di website. Tidak untuk kanal lain. | Jawaban chatbot tetap, tanpa API. |
| Data dummy pesanan dan jadwal | Dibuat tim. Fakta dari bagian L: data pribadi pelanggan, data keuangan, dan jadwal teknisi asli tidak dipakai. Contoh kolom di bagian L (pesanan, jenis layanan, status) hanya acuan bentuk. Berkas “Data laporan keuangan INFORSA STORE 2027” tidak ada di dokumen lokal, jadi isinya tidak disalin. Data lain perlu izin PIC. | Hanya untuk capstone. Tidak disebarluaskan. Sumber dan keterbatasan ditulis: data buatan tim, bukan operasional INFORSA STORE. | Tidak diperlukan. |
| Berkas model di Google Drive pribadi | Playbook mewajibkan ini untuk proyek yang punya fitur AI. Tautan ditaruh di README. | Akun capstone@student.devacademy.id diberi akses lihat dan unduh. Credential tidak ditulis di plan atau repositori. | Tidak diperlukan. |
| Satu URL publik untuk demo di browser, termasuk ponsel | Keputusan rencana agar memenuhi Main Quest Full-Stack. Bukan operasional produksi (bagian M). Nama layanan host belum ada di dokumen. | Demo sampai 20 Desember 2026. Bukan produksi. | Jika URL belum hidup, demo sementara di komputer tim, lalu URL diselesaikan. Contoh layanan pada quest opsional deploy di playbook: GitHub Pages, Netlify, Vercel, Firebase, AWS Free Tier, Render, Neon, atau Cloudflare Pages. Itu pengganti, bukan pilihan yang sudah dikunci. |

**Alur kerja aplikasi.** Customer mengisi pesanan lewat website. Server Express menerima input, menyimpan pesanan dan jadwal ke PostgreSQL, lalu menampilkan hasil di website. Di halaman yang sama, pertanyaan chatbot dikirim ke server. Server memanggil layanan FastAPI. Layanan itu memakai data dummy yang sudah diperiksa tim Data Science, lalu API generatif menyusun jawaban tentang pemesanan dan jadwal. Jika panggilan gagal, server menampilkan jawaban tetap, konfirmasi pesanan memakai kalimat tetap, dan pesanan tetap tersimpan. Model tidak dipanggil dari browser. Chatbot tidak dipasang di kanal lain. Tidak ada akun dan tidak ada kata sandi: halaman customer dan halaman admin dibuka terpisah untuk demo, karena hak akses produksi ada di skill yang belum dimiliki dan di batas bagian M.

---

## E. Risiko dan cara mengatasinya

Panduan: tulis kendala yang sudah terjadi atau mungkin menghambat, beserta dampaknya. Contoh di template: data belum tersedia, layanan AI tidak dapat diakses, atau anggota berhalangan. Jelaskan cara mencegah atau mengatasi, rencana cadangan jika cara pertama gagal, dan penanggung jawab.

| Kendala dan dampak | Cara menangani | Rencana cadangan | Penanggung jawab |
|---|---|---|---|
| Jadwal teknisi belum tercatat terstruktur (bagian L). Slot di prototype adalah contoh tim (asumsi bagian M). Demo jadi tidak memakai jadwal kerja INFORSA STORE yang sebenarnya. | Setiap slot diberi keterangan bahwa itu contoh tim. | Tetap sediakan beberapa slot tetap supaya langkah pilih jadwal bisa didemo. Jumlah slot tidak dikunci di plan ini. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Data pelanggan asli tidak boleh dipakai (bagian L dan batas bagian I). Jika data nyata masuk prototype, batasan UMKM terlanggar. | Berkas demo hanya data dummy. Tim tidak meminta nama, nomor telepon, atau alamat pelanggan. | Jika data nyata tercampur, berkas itu tidak dipakai dan diganti dummy yang diperiksa ulang. | Rizqy / Data Science Specialist |
| Tim belum memiliki skill deployment, keamanan aplikasi, dan testing (bagian B). Bagian M membatasi prototype di bawah kebutuhan produksi. URL demo atau uji bisa gagal. Fitur MVP tidak ditambah untuk menutup kekurangan itu. | Uji tiap fitur sejak fitur itu dibuat. URL demo hanya untuk akses browser, tanpa klaim aman untuk produksi. Tidak ada akun dan kata sandi. | Jika URL publik gagal, alur didemo di komputer tim, lalu URL menyusul paling lambat minggu keempat. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Scope pesanan, jadwal, dan chatbot harus hidup dalam empat minggu (bagian I dan M, plus chatbot sebagai keputusan Aris). Periode bangun di playbook berakhir 20 Desember 2026. Alur enam langkah bisa belum selesai di akhir minggu ketiga. | Empat fitur bagian I dikerjakan dulu, lalu chatbot di halaman yang sama. Pembayaran, notifikasi, analitik produk, dan kanal lain tidak masuk. Jika chatbot mengganggu alur utama, chatbot ditunda, sesuai ketentuan playbook untuk fitur tambahan. | Jika minggu ketiga sempit, enam langkah memakai konfirmasi tetap. Chatbot memakai jawaban tetap sampai panggilan model hidup. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| Klarifikasi tambahan lewat satu PIC, Dinathan Fahrezi, melalui WhatsApp (bagian N). Beliau bersedia diklarifikasi. Dokumen tidak menyatakan kecepatan balasan kepada tim. Playbook meminta satu penghubung dari tim. Nama penghubung belum tercantum. Dampaknya: daftar layanan dan contoh format pesanan bisa belum ada saat formulir dibuat, atau PIC menerima pesan yang saling bertentangan. | Sambil menunggu, formulir memakai jenis layanan yang sudah disebut UMKM (konveksi dan servis) dan contoh kolom bagian L. Pesan ke PIC lewat satu penghubung, lalu ringkasannya diketahui seluruh tim. | Daftar layanan dan jam kerja tetap asumsi tim sampai demo minggu keempat. | Musthafa Ahmad Maulana / Data Science Specialist |
| Main Quest Data Science dan Gen AI mewajibkan kerja data serta model, sementara laporan penjualan atau analitik berada di luar MVP (bagian I). Chatbot yang sudah masuk lingkup bisa meluber menjadi dasbor, RAG, atau kanal lain. | Data dummy hanya untuk aturan isian dan alur pesanan. Chatbot hanya menjawab pemesanan dan jadwal di website. Tidak ada layar analitik. | Jika API generatif tidak bisa dipakai, chatbot memakai jawaban tetap. Catatan model dan pemeriksaan data tetap diselesaikan. | Andika Otemusu / Next-Gen AI Engineer |

---

## F. Rencana pengujian

Panduan: tulis fitur yang diuji, cara menguji, hasil yang diharapkan, dan penanggung jawab. Sertakan pengujian saat data yang dimasukkan salah atau tidak lengkap. Masalah yang ditemukan diperbaiki, lalu fitur itu diuji kembali.

Uji berikut memetakan indikator validasi di bagian K. Indikator bisnis di bagian K (respons lebih cepat, input manual berkurang, jadwal lebih jelas, pesanan batal berkurang) tidak dinilai dan tidak diklaim tercapai.

| Fitur yang diuji | Cara menguji | Hasil yang diharapkan | Penanggung jawab |
|---|---|---|---|
| Alur pesanan servis sampai konfirmasi | Customer membuka halaman, memilih servis, mengisi data dummy, memilih satu slot contoh, dan melihat konfirmasi. Admin membuka daftar lalu mengonfirmasi. Customer melihat status. | Alur dari awal sampai konfirmasi selesai. Admin melihat, mengelola, dan mengonfirmasi pesanan serta jadwal lewat daftar itu, tanpa ubah atau hapus. Customer dapat membuat pesanan dan memilih jadwal sendiri. | Nabila Imtiyaz Agustin / AI Full-Stack Developer |
| Pesanan konveksi | Customer memilih konveksi, mengisi data dummy, dan menyimpan, tanpa memilih jadwal teknisi. | Pesanan tersimpan dan muncul di daftar. Tidak ada slot teknisi yang dipaksakan. | Aris Candra Muzaffar / AI Full-Stack Developer |
| Isian kosong atau tidak lengkap | Kirim formulir dengan isian wajib kosong. Ulangi dengan pesanan servis tanpa slot. | Keduanya ditolak. Ada pesan untuk melengkapi. Data tidak tersimpan. | Muhammad Sadikin Samir / AI Full-Stack Developer |
| Kesesuaian data yang tampil | Bandingkan isian, daftar admin, dan status dengan data yang tersimpan. | Nilai yang tampil sama dengan yang disimpan. Bukan data pelanggan asli. | Rizqy / Data Science Specialist |
| Chatbot pemesanan | Tanya cara memesan servis dan memilih jadwal. Kirim pesan kosong. Tanya hal di luar pesanan dan jadwal. Ulangi saat layanan model gagal. | Pertanyaan pesanan dijawab di chatbot. Pesan kosong ditolak. Pertanyaan di luar alur diarahkan kembali. Saat gagal, jawaban tetap tampil dan pesanan tetap tersimpan. | Andika Otemusu / Next-Gen AI Engineer |
| Umpan balik UMKM | Pada 11–20 Desember 2026, demo alur enam langkah ke Dinathan Fahrezi, baru kemudian chatbot. Catat feedback. Bedakan kesalahan fungsi, kebutuhan yang belum terpenuhi, saran, dan permintaan di luar scope. Sampaikan temuan kelengkapan data. Beri tahu bahwa final survey hanya 24–31 Desember 2026. | Feedback tercatat, sesuai indikator validasi bagian K. Indikator bisnis bagian K tidak diklaim tercapai. Adopsi tidak diminta. Rangkuman dikirim ke PIC. | Musthafa Ahmad Maulana / Data Science Specialist |

**Pencatatan hasil uji:** Hasil uji dan daftar masalah yang diperbaiki dicatat dalam satu berkas di repositori Git yang sama dengan kode. Pengelola catatan: Muhammad Sadikin Samir. Masalah yang diperbaiki diuji lagi pada fitur yang sama sebelum dianggap selesai. Tidak memakai alat pencatat lain.

---

## Lampiran — Instruksi pengisian

Hapus petunjuk dan halaman instruksi sebelum mengumpulkan. Pertahankan judul bagian dan tabel. Tambah atau kurangi baris sesuai kebutuhan.

1. Bagian berwarna kuning muda diisi tim. Ganti teks isian dengan jawaban, lalu hilangkan highlight.
2. Setiap tim mengumpulkan satu project plan lewat satu anggota perwakilan.
3. Susun project plan setelah wawancara UMKM, use case terdaftar, dan use case disetujui Tim Asah. Pakai dokumen use case itu sebagai dasar pekerjaan.
4. Rencanakan MVP selama empat minggu. Fitur utama terhubung dan berjalan pada akhir minggu ketiga. Minggu keempat untuk uji, perbaikan, dan dokumentasi. Jika rencana berbeda dari use case yang didaftarkan, jelaskan perubahan dan alasannya.
5. Masukkan pekerjaan untuk seluruh checklist teknis wajib (Main Quest) pada setiap learning path. Acuannya dokumen Checklist Tech Stack.
6. Tata tulis saat dikumpulkan sebagai PDF: font Inter, ukuran 12, spasi 1,5, format file `.pdf`.
7. Nama file: `[Asah 2026] Project Plan - ID Tim Capstone.pdf`
