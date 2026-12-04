# DESIGN.md — Slide Deck Materi Desain Grafis (SMP Kelas 7–9)

> Dokumen ini adalah **design language guide**, bukan dokumen teknis/arsitektur.
> Tujuannya: memberi AI agent (Cursor, Claude Code, dll.) semua konteks visual yang dibutuhkan untuk membangun slide deck ini secara konsisten, tanpa menentukan stack atau struktur folder implementasi — itu keputusan implementer, diambil belakangan.
>
> Referensi proyek: `CONCEPT.md` (target, stack, arsitektur), `COPY.md` (copy + aset), `IMPLEMENTATION_PLAYBOOK.md` (operasi agent). Dokumen ini tetap kontrak visual saja.

---

## 1. Ringkasan Arah Desain

**Tema utama:** *Liquid Glass* (material translucent ala Apple, iOS 26 / macOS Tahoe) dipadukan dengan gaya editorial minimalis ala **ramp.com** — light theme, kanvas off-white, dotted background, hairline border, satu warna aksen yang dipakai sangat hemat.

**Kenapa kombinasi ini masuk akal:**

- Deck ini *mengajarkan* desain grafis ke anak SMP — jadi deck itu sendiri sebaiknya jadi contoh hidup dari prinsip yang diajarkan (hierarki, kontras, whitespace, konsistensi). Gaya editorial-minimalis Ramp secara natural menegakkan disiplin itu.
- Liquid Glass memberi elemen "wow" yang modern dan playful tanpa jatuh ke clipart-childish — cocok untuk audiens remaja yang sudah cukup dewasa secara visual tapi tetap butuh energi/warna.
- Dotted background dari Ramp-style memberi tekstur halus di kanvas kosong tanpa mengganggu keterbacaan teks.

**Catatan penting (baca dulu sebelum lanjut):**
Output akhir tiap slide tetap berupa **gambar statis** (PNG/JPEG per slide), bukan UI interaktif. Liquid Glass versi asli Apple itu *real-time* — specular highlight bergerak mengikuti device motion, refraction dihitung live oleh GPU. Itu semua **tetap tidak applicable** di sini karena hasil akhirnya tetap gambar diam, bukan komponen UI yang hidup. Yang kita ambil dari Liquid Glass hanya **tanda tangan visualnya yang bisa di-"bake" jadi statis**: panel translucent dengan blur, bentuk squircle, highlight lembut di sudut atas, shadow tipis berlapis. Jangan bikin agent overengineer efek gerak yang tidak akan pernah terlihat di file gambar akhir.

---



## 2. Color Palette (Design Tokens)

Nilai di bawah ini adalah **proposal konkret**, boleh disesuaikan implementer, tapi disarankan dipakai apa adanya dulu supaya konsisten dari slide pertama.


| Token            | Hex / Value              | Peran                                                                    |
| ---------------- | ------------------------ | ------------------------------------------------------------------------ |
| `bg-canvas`      | `#FAFAF8`                | Latar belakang utama tiap slide (warm off-white, bukan putih murni)      |
| `bg-canvas-alt`  | `#F2F1EC`                | Variasi latar untuk slide section-break                                  |
| `glass-fill`     | `rgba(255,255,255,0.55)` | Fill dasar panel/kartu "glass"                                           |
| `glass-border`   | `rgba(255,255,255,0.65)` | Border tipis 1px di sekeliling panel glass                               |
| `hairline`       | `#E4E3DC`                | Border tipis non-glass (dipakai gaya Ramp: border, bukan shadow)         |
| `text-primary`   | `#171614`                | Teks judul & body utama (near-black, bukan `#000` murni)                 |
| `text-secondary` | `#6E6C63`                | Teks pendukung, caption, label kecil                                     |
| `dot-pattern`    | `#D9D7CE`                | Warna titik pada dotted background                                       |
| `accent-primary` | `#DCEB2C`                | Satu-satunya warna aksen "highlighter" — dipakai untuk elemen kunci saja |
| `accent-ink`     | `#171614`                | Teks di atas `accent-primary` (kontrasnya dicek, lihat §8)               |
| `good-example`   | `#2E8B57`                | Border/aksen untuk slide "contoh baik"                                   |
| `bad-example`    | `#D65A4A`                | Border/aksen untuk slide "contoh buruk"                                  |


**Aturan pemakaian aksen (dari studi gaya Ramp):**
`accent-primary` dipakai **hemat** — hanya untuk 1–2 elemen per slide (istilah kunci yang di-highlight, angka/step penting, call-to-action visual). Jangan pernah menambah warna aksen kedua di luar `good-example`/`bad-example` yang memang fungsional (bukan dekoratif). Ini yang membuat aksen terasa "hidup" alih-alih berisik.

**Deviasi dari Ramp asli (disengaja):** Ramp murni B2B fintech, jadi sangat austere. Untuk audiens SMP, boleh sedikit lebih hangat: gunakan `accent-primary` sedikit lebih sering (misal untuk nomor urut section, bukan cuma CTA), dan izinkan font-weight medium/semibold untuk hierarki (Ramp aslinya cuma pakai 1 weight — terlalu kaku untuk materi edukasi yang butuh scan cepat oleh siswa).

---



## 3. Tipografi

Ramp menggunakan typeface custom bernama "lausanne" (proprietary, tidak tersedia untuk dipakai umum). Untuk mendapat *feel* neo-grotesque editorial yang sama tanpa masalah lisensi, gunakan salah satu alternatif free/open berikut (semua tersedia di Fontshare, cek lisensi terbaru di fontshare.com sebelum distribusi komersial):

- **General Sans** — paling dekat ke karakter "editorial grotesque"-nya Ramp/Linear/Stripe. Gunakan ini, sudah tersedia di sistem.
- **Switzer** — alternatif jika ingin sedikit lebih geometris.
- **Satoshi** — alternatif jika ingin sedikit lebih hangat/rounded di detail huruf.
- **Inter** (Google Fonts) — fallback paling aman & paling luas dukungan rendering-nya, kalau tooling render/screenshot agent nanti rewel dengan font custom.

**Type scale yang disarankan (disesuaikan untuk proyektor, dilihat dari jarak)**:


| Level                 | Size (px) | ~% tinggi kanvas (1080px) | Weight                   | Letter-spacing | Penggunaan                            |
| --------------------- | --------- | ------------------------- | ------------------------ | -------------- | ------------------------------------- |
| Display               | 110–140   | ~10–13%                   | Medium (500)             | -0.01em        | Judul slide besar / section opener    |
| H1                    | 70–80     | ~6.5–7.4%                 | Medium (500)             | 0              | Judul slide biasa                     |
| H2                    | 44–52     | ~4–4.8%                   | Medium (500)             | 0              | Sub-judul, nama komponen              |
| Body                  | 32–36     | ~3–3.3%                   | Regular (400)            | 0              | Isi konten, penjelasan                |
| Caption / micro-label | 22–24     | ~2–2.2%                   | Regular (400), UPPERCASE | +0.02em        | Label kategori, nomor section, footer |


**Kenapa segini, dan kenapa aku jujur soal ketidakpastiannya:** angka di atas mengikuti prinsip umum desain presentasi (versi longgar dari "aturan 30pt" yang biasa dipakai presenter — teks isi minimal harus tetap kebaca dari baris paling belakang ruangan), diskalakan ke satuan px kanvas 1920×1080. Tapi ukuran layar proyeksi & jarak duduk tiap ruangan beda-beda, jadi angka ini **titik awal yang aman, bukan angka final yang pasti benar**. Cara paling reliable untuk memastikan: export 1 slide contoh di resolusi asli, proyeksikan/tampilkan di layar sebesar aslinya, lalu cek keterbacaannya dari kursi paling belakang kelas — baru kunci angka final dari situ.

**Konsekuensi ke jumlah konten per slide:** teks 2x lebih besar otomatis makan ruang jauh lebih banyak. Ini bukan cuma soal ukuran font — implementer perlu mengurangi jumlah bullet/kalimat per slide (idealnya maks. 3–5 bullet pendek per slide) supaya tidak tergoda mengecilkan lagi ukuran teks demi muat. Kalau kontennya kepanjangan untuk 1 slide di ukuran ini, pecah jadi 2 slide — jangan kecilkan teks.

Hindari bold/heavy (700+) untuk teks panjang — cukup pakai medium untuk hierarki, sama seperti prinsip Ramp. Line-height tetap rapat untuk display/H1 (≈1.05–1.15), sedikit lebih longgar untuk body (≈1.4–1.5) — rasio ini tidak berubah walau ukuran absolutnya naik, karena yang penting proporsinya terhadap ukuran font, bukan angka px line-height itu sendiri.

---



## 4. Elemen Grafis Utama



### 4.1 Dotted Background

Tekstur titik halus untuk kanvas kosong — dipakai di slide title/section-break, bukan di slide padat teks (supaya tidak mengganggu keterbacaan).

### 4.2 Panel "Liquid Glass" (versi statis)

Struktur berlapis:

1. **Base layer** — fill translucent (`glass-fill`) di atas kanvas/gambar di belakangnya, di-blur.
2. **Border layer** — 1px `glass-border`, bikin tepi panel terlihat "solid" walau isinya transparan.
3. **Specular highlight** — gradient putih lembut dari sudut kiri-atas, mensimulasikan pantulan cahaya di kaca.
4. **Shadow** — sangat tipis, bukan shadow tebal (Ramp bahkan menghindari box-shadow sama sekali dan pakai border tipis; untuk efek glass kita tetap butuh shadow super halus supaya panel terasa "melayang").
5. **Shape** — squircle (superellipse), bukan rounded-rectangle biasa — sudutnya lebih halus/kontinu, ciri khas material Apple.

Teks **tidak pernah** diletakkan langsung di atas area blur tanpa backing solid — taruh di atas panel konten solid kecil di dalam glass panel jika kontrasnya kurang.

### 4.3 Ikon & Ilustrasi

Gaya line-icon sederhana, stroke 3–4px (dinaikkan dari versi sebelumnya supaya proporsional dengan type scale baru di §3, dilihat dari layar proyektor), ujung membulat (rounded cap/join), monokrom `text-primary` dengan aksen `accent-primary` hanya di 1 detail kecil (misal 1 titik atau 1 garis). Ukuran bounding box ikon idealnya sekitar 48–64px supaya seimbang di sebelah teks Body/H2 yang sekarang lebih besar. Hindari clipart kartun — target SMP tetap butuh materi yang terasa kredibel, bukan kekanak-kanakan.

### 4.4 Grid & Layout ("Bento" ala Ramp)

Gunakan grid fleksibel yang bisa split jadi 1 kolom penuh (hero/section), 2 kolom (perbandingan baik/buruk), atau 3 kolom (list prinsip/tips). Semua kartu dalam satu grid berbagi radius & spacing token yang sama.

**Catatan setelah type scale dinaikkan (§3):** grid 3 kolom mungkin jadi terlalu sempit untuk menampung Body text 32–36px + ikon 48–64px dengan nyaman. Kalau saat implementasi terasa sesak, turunkan ke 2 kolom (atau split 3 poin jadi 2 slide terpisah) — jangan mengecilkan kembali ukuran teks/ikon untuk memaksa muat 3 kolom.

---



## 5. SVG & CSS Recipes (Reusable)



### 5.1 Dotted Background — SVG Pattern

```svg
<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="dot-grid" x="0" y="0" width="48" height="48" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.4" fill="#D9D7CE" />
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#dot-grid)" />
</svg>
```

Versi CSS-only (lebih portable kalau agent memilih render via HTML/CSS langsung):

```css
.dotted-bg {
  background-color: #FAFAF8;
  background-image: radial-gradient(circle, #D9D7CE 2.4px, transparent 2.6px);
  background-size: 48px 48px;
}
```

Spacing dinaikkan dari `24px`/`1.2px` ke `48px`/`2.4px` (2x) supaya titiknya tetap terasa proporsional sebagai tekstur halus, bukan malah ikut mengecil relatif terhadap teks yang sekarang jauh lebih besar. Perbesar lagi spacing (56–64px) kalau dotted masih terasa terlalu ramai di slide penuh teks. Ingat: nilai ini dalam CSS px pada ukuran render 1x — kalau export final di-scale up (lihat §5.3), pattern akan otomatis ikut scale karena tetap vector sampai screenshot terakhir.

### 5.2 Squircle (Superellipse Shape)

Squircle sejati (superellipse, bukan border-radius biasa) butuh path matematis `|x/a|ⁿ + |y/b|ⁿ = 1` (n≈4–5). Dua opsi:

- **Presisi tinggi:** pakai library kecil seperti `figma-squircle` (npm) untuk generate SVG path/`clip-path` secara akurat — cek dulu ketersediaannya di npm registry sebelum agent memakainya.
- **Aproksimasi cepat (cukup untuk kebutuhan slide statis):** `border-radius` besar relatif ke ukuran elemen, contoh:

```css
.glass-panel {
  border-radius: 52px; /* untuk kartu ~600-800px lebar (dinaikkan proporsional, lihat §3), sesuaikan proporsional */
}
```

Untuk kebutuhan slide deck (bukan UI interaktif presisi tinggi), aproksimasi `border-radius` ini biasanya sudah cukup meyakinkan secara visual.

### 5.3 Glass Panel — Recipe Lengkap (HTML/CSS)

```css
.glass-panel {
  position: relative;
  border-radius: 52px;
  background: rgba(255, 255, 255, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(44px) saturate(160%);
  -webkit-backdrop-filter: blur(44px) saturate(160%);
  box-shadow:
    0 16px 48px rgba(23, 22, 20, 0.06),
    inset 0 2px 0 rgba(255, 255, 255, 0.8);
}

.glass-panel::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 45%);
  pointer-events: none;
}
```

**Catatan untuk export gambar per slide:** karena output gambar, cara paling reliable adalah render tiap slide sebagai halaman HTML lalu **screenshot** (bukan "print"), memakai browser engine yang mendukung `backdrop-filter` — semua browser Chromium & WebKit modern sudah mendukungnya penuh. Beberapa hal yang perlu diperhatikan implementer (tetap bukan keputusan stack dari dokumen ini, hanya constraint yang perlu masuk pertimbangan):

- **Jangan tertukar dua "2x" yang berbeda:** faktor 2x di §3 itu soal ukuran token *di dalam* kanvas desain (font, radius, blur, dsb — supaya kebaca dari jarak proyektor). Faktor 2x di bawah ini soal device-pixel-ratio saat screenshot (supaya hasil gambar tajam, bukan buram). Keduanya independen dan **tidak dikalikan bareng** — hitung DPR export dari ukuran kanvas yang sudah memakai token baru di §3, bukan dari versi lama.
- **Resolusi export minimal 2x** dari ukuran tampil target (contoh: kalau slide dirancang 1920×1080, screenshot idealnya diambil di ~3840×2160 lalu di-downscale kalau perlu) — supaya tepi squircle dan dotted pattern tetap tajam, tidak pecah saat dibuka full-screen atau di-zoom.
- **Tunggu render selesai sebelum screenshot** — efek blur (`backdrop-filter`) kadang butuh 1 frame render tambahan setelah halaman "loaded", jadi screenshot yang diambil terlalu cepat bisa menangkap panel glass yang belum ke-blur sempurna.
- **Trade-off yang perlu disadari:** begitu jadi gambar, teks di slide **tidak lagi bisa di-select/di-copy/di-search**. Kalau nanti ternyata masih dibutuhkan (misal guru mau copy-paste materi), itu alasan kuat untuk tetap menyediakan versi teks terpisah (bukan cakupan visual dokumen ini, tapi worth di-flag ke tahap perencanaan konten).



### 5.4 Kartu Perbandingan (Contoh Baik vs Buruk)

```css
.compare-card--good {
  border: 1.5px solid #2E8B57;
  background: rgba(46, 139, 87, 0.06);
}
.compare-card--bad {
  border: 1.5px solid #D65A4A;
  background: rgba(214, 90, 74, 0.06);
}
```

Dipakai berdampingan (2 kolom) dalam satu grid, dengan ikon centang/silang kecil di pojok kartu.

---



## 6. Implementation Tips (Umum, Tidak Terikat Stack)

- **Konsistensi token:** semua warna/radius/spacing di atas sebaiknya didefinisikan sekali sebagai variabel/token (CSS custom properties, JSON tokens, atau bentuk lain) dan direferensikan di semua slide — bukan di-hardcode ulang tiap slide. Bentuk mekanismenya terserah implementer.
- **Kontras & keterbacaan:** karena audiensnya murid SMP yang mungkin membaca dari proyektor kelas atau print fisik, pastikan rasio kontras teks-atas-glass tetap tinggi (idealnya cek WCAG AA sebagai baseline, meski ini bukan produk digital interaktif).
- **Vector sampai detik terakhir:** dotted background dan squircle tetap didefinisikan sebagai SVG/CSS vector selama proses render — baru jadi raster di langkah screenshot paling akhir. Jangan rasterize lebih awal dari itu, supaya kualitasnya maksimal saat di-scale up (lihat §5.3).
- **Margin aman:** sisakan margin aman minimal ~5% dari lebar/tinggi slide di setiap sisi supaya elemen glass tidak terpotong saat gambar dibuka di viewer/aplikasi yang beda aspect ratio.
- **Uji 1 slide dulu sebelum scale:** karena efek glass butuh testing render-engine & resolusi export (lihat §5.3), disarankan agent membangun 1 slide contoh dulu (title slide) untuk validasi visual sebelum diterapkan ke semua slide.
- **Penamaan file konsisten:** karena outputnya banyak file gambar (bukan satu PDF), sepakati pola penamaan (misal urutan angka berpadding: `01-pengertian.png`, `02-pentingnya.png`, dst.) supaya urutan slide tidak kacau — detail konvensinya tetap keputusan implementer, bukan cakupan dokumen ini.

---



## 7. Pemetaan Konten ke Treatment Visual

Mengacu ke lingkup pembahasan di `CONCEPT.md`:


| Konten (dari CONCEPT.md)                       | Saran Treatment Visual                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Pengertian desain grafis                       | Hero/title slide — display type besar, dotted bg penuh, 1 glass panel kecil berisi definisi singkat         |
| Pentingnya desain grafis                       | Grid 3 kolom, tiap kolom = 1 glass panel kecil dengan ikon + 1 kalimat alasan                               |
| Komposisi (prinsip, layout, hierarki, kontras) | 4 sub-topik = 4 glass panel dalam grid 2×2, tiap panel 1 ikon representatif                                 |
| Teori warna                                    | Slide dengan swatch warna besar (bisa dari color wheel sederhana) menggunakan palet §2 sebagai contoh nyata |
| Tipografi & typeface                           | Type specimen slide — tunjukkan langsung scale dari §3 sebagai contoh hidup hierarki tipografi              |
| Best practices                                 | List checklist dalam glass panel, aksen `accent-primary` di bullet number                                   |
| Tips & trik                                    | Grid kartu bernomor, styling sama seperti best practices tapi lebih ringkas/actionable                      |
| Contoh baik & buruk                            | 2 kolom berdampingan pakai `.compare-card--good` / `.compare-card--bad` (§5.4)                              |


---



## 8. Do's & Don'ts

**Do:**

- Satu warna aksen saja per fungsi (highlight, good, bad) — jangan tambah warna dekoratif baru.
- Gunakan border tipis (`hairline`) untuk elemen non-glass, hindari shadow tebal.
- Jaga whitespace luas — dotted background berfungsi sebagai tekstur, bukan pengganti whitespace.
- Selalu taruh teks di atas backing solid, bukan langsung di atas area blur murni.

**Don't:**

- Jangan pakai lebih dari 1 efek glass panel bertumpuk (glass di atas glass) — hierarki jadi membingungkan, sesuai panduan resmi Apple soal Liquid Glass.
- Jangan pakai font-weight bold/black untuk body text panjang.
- Jangan taruh `accent-primary` di lebih dari ~2 elemen per slide.
- Jangan screenshot slide sebelum efek blur/backdrop-filter benar-benar selesai render (lihat §5.3).
- Jangan export di resolusi 1x kalau slide kemungkinan akan di-zoom atau ditampilkan di layar besar (lihat §5.3 & §6).

---



## 9. Di Luar Cakupan Dokumen Ini (Out of Scope)

Dokumen ini **sengaja tidak** menentukan:

- Tech stack / library / tools implementasi (Remotion, Python, pipeline screenshot Puppeteer/Playwright, dsb.) — keputusan ini diserahkan ke implementer/agent.
- Arsitektur folder, struktur file, atau pipeline build — akan ditentukan terpisah nanti.

Anggap dokumen ini sebagai kontrak visual saja: warna, tipografi, elemen grafis, dan aturan pemakaiannya. Bagaimana itu semua dieksekusi secara teknis adalah keputusan berikutnya.

---



## 10. Referensi

- Apple Newsroom — pengumuman resmi Liquid Glass: [https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/)
- WWDC25 — "Meet Liquid Glass": [https://developer.apple.com/videos/play/wwdc2025/219/](https://developer.apple.com/videos/play/wwdc2025/219/)
- Analisis breakdown gaya desain Ramp.com: [https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825)
- Case study sistem desain Ramp (Bakken & Baeck): [https://bakkenbaeck.com/case/ramp](https://bakkenbaeck.com/case/ramp)
- Rekreasi teknis Liquid Glass (refraction, squircle, specular): [https://charlesgrassi.dev/blog/apple-liquid-glass/](https://charlesgrassi.dev/blog/apple-liquid-glass/)
- Implementasi Liquid Glass di browser (CSS + SVG): [https://kube.io/blog/liquid-glass-css-svg/](https://kube.io/blog/liquid-glass-css-svg/)

