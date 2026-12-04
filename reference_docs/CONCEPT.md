# CONCEPT.md — Konsep, Stack, dan Arsitektur Slide Deck

> Dokumen ini adalah **sumber kebenaran konsep + arsitektur teknis**.
> Kontrak visual: `DESIGN.md`. Copy & mapping aset: `COPY.md`. Nada tulisan: `EDITORIAL_GUIDE.md`.
> Batas materi ajar: `ref_materi/IGNORE_LIST.md`.
> Panduan operasional agent (preflight, skills/MCP, loop slide, export gates, handoff): `IMPLEMENTATION_PLAYBOOK.md`.
> **Peta fase & lingkup sesi:** `IMPLEMENTATION_PHASES.md` (pakai ini saat minta initial prompt per fase).

---

## 1. Overview & target

Membangun slide deck **Dasar-Dasar Desain Grafis** secara programmatik (kode → preview → export gambar), agar deck itu sendiri jadi contoh hidup dari prinsip yang diajarkan.

| Aspek | Keputusan |
|---|---|
| **Audiens** | Murid SMP kelas 7–9 |
| **Bahasa** | Indonesia natural; istilah Inggris hanya jika sudah umum di desain (layout, contrast, hierarchy, typeface) |
| **Tempat implementasi** | Folder `slide_deck/` |
| **Output akhir** | Gambar statis per slide (PNG default), **bukan** UI interaktif |
| **Kanvas desain** | 1920×1080 (CSS px); export direkomendasikan **2× device pixel** → ~3840×2160 (lihat `DESIGN.md` §5.3) |
| **Volume** | ~28–30 slide (lihat `COPY.md` Lampiran A) |
| **Lingkungan kerja** | Windows (win32); tooling harus nyaman di mesin lokal Aris |

Prinsip operasional: **QUALITY > TIME**. Kerjakan satu slide/section sampai matang sebelum lanjut. Jangan rush seluruh deck dalam satu sesi.

---

## 2. Scope / non-scope

### Dalam lingkup

- Front cover, daftar isi, pengertian, pentingnya desain grafis
- Komposisi: prinsip, layout, hierarchy, contrast
- Teori warna (psikologi ringkas + harmoni; tanpa tool/blend mode Figma)
- Tipografi & typeface (tanpa panel Figma)
- Best practices, tips & trik, contoh baik & buruk
- Back cover
- Identitas penyelenggara via strip logo (aturan di `slide_deck/assets/logo/README.md` + `COPY.md`)

Jumlah slide per topik **fleksibel**: pecah jika padat; jangan mengecilkan type scale proyektor demi memaksa muat (`DESIGN.md` §3).

### Di luar lingkup

- Tutorial Figma / Canva / Photoshop sebagai materi ajar (`IGNORE_LIST.md`)
- Materi copywriting / AIDA dari `visual_design.md` §5–6
- Teori warna §3 ke bawah & tipografi §4 ke bawah di `ref_materi` (per IGNORE_LIST)
- Efek Liquid Glass *real-time* (motion, refraction live GPU) — hanya **bake statis** sesuai `DESIGN.md`
- Aplikasi presentasi interaktif sebagai deliverable (Reveal live, presenter mode, dsb.)
- Distribusi komersial font (cek lisensi Fontshare sendiri jika dipakai di luar kelas)

---

## 3. Final output & quality bar

| Item | Standar |
|---|---|
| Format | PNG per slide (default); JPEG opsional jika ukuran file jadi isu |
| Resolusi | Screenshot dengan `deviceScaleFactor: 2` pada viewport 1920×1080 |
| Visual | Selaras token & recipe `DESIGN.md` (dotted bg, glass panel, compare cards, type scale) |
| Konten | Headline/body dari `COPY.md`; tidak mengarang klaim; speaker notes opsional (bukan di gambar) |
| Aset | Path & fallback dari field **Asset mapping** di `COPY.md` |
| Glass | `backdrop-filter` harus terlihat di hasil export (bukan panel flat tanpa blur) |
| Validasi | Uji **1 slide contoh** (disarankan `front-cover`) sampai blur + font + logo OK, baru scale ke section lain |

Teks di PNG tidak searchable. Jika guru butuh salinan teks, sumbernya tetap `COPY.md` — bukan bagian export visual.

---

## 4. Recommended stack (keputusan default)

### Stack primer: **React + Vite + CSS tokens + Playwright (Chromium) screenshot**

| Lapisan | Pilihan | Kenapa |
|---|---|---|
| UI slide | React (TypeScript) | Komponen reusable (GlassPanel, LogoStrip, CompareCard); cocok kerja agent iteratif per file slide |
| Dev server | Vite | Hot reload cepat di Windows; preview lokal tanpa tooling berat |
| Style | CSS (custom properties) + recipe dari `DESIGN.md` | Token warna/radius/blur satu sumber; `backdrop-filter` native Chromium |
| Export | Playwright `page.screenshot` | Kontrol viewport + DPR; tunggu font/blur; export satu slide atau batch |
| Runtime export | Chromium penuh (hindari `chrome-headless-shell` ringan jika blur tidak akurat) | Glass blur sensitif terhadap path headless/GPU |

**Alasan singkat vs kebutuhan proyek ini**

1. Deliverable = PNG statis dengan Liquid Glass *baked* → butuh engine browser yang mendukung `backdrop-filter`, lalu screenshot (bukan print-PDF).
2. Layout kompleks (bento, compare 2 kolom, specimen tipografi live, raster ajar) → butuh HTML/CSS bebas, bukan Markdown-slide yang sempit.
3. Agent-friendly: satu modul = satu slide; registry memetakan Section ID `COPY.md` → komponen.
4. Windows: Node + Playwright Chromium didukung baik; tidak bergantung pada stack video atau tool CLI eksotis.

**Catatan operasional blur:** beberapa setup headless merender `backdrop-filter` berbeda dari Chrome biasa. Pipeline export wajib memvalidasi blur di slide contoh; jika flat, pakai Chromium channel penuh / headed / flag GPU yang konsisten di mesin Aris, lalu kunci konfigurasi itu di script export.

### Alternatif yang ditolak (untuk proyek ini)

| Alternatif | Kenapa ditolak sebagai default |
|---|---|
| **Remotion** (`renderStill` / `Still`) | Mampu export PNG, tapi model composition/FPS/`durationInFrames` mengarah ke video. Overhead tooling & mental model berlebih untuk ~30 stills tanpa motion deliverable. |
| **Marp** | Export `--images png` praktis, tapi tema Marpit membatasi layout kompleks + komponen glass/bento/asset mapping per `COPY.md`. Agent akan melawan kerangka Markdown alih-alih membangun komponen visual. |
| **Reveal.js + Decktape/Puppeteer** | Bagus untuk deck *live*; export gambar bisa, tapi menambah API navigasi/fragment yang tidak dibutuhkan jika output hanya PNG. Arsitektur komponen per-slide lebih sederhana tanpa Reveal. |

Spectacle / Slidev: serupa Reveal/Markdown-first — tidak dipilih agar surface area tetap kecil.

---

## 5. Architecture & folder structure

Struktur target di bawah `slide_deck/` (belum diimplementasi penuh; ini kontrak arsitektur):

```text
slide_deck/
  README.md                 # cara dev + export (singkat)
  package.json
  vite.config.ts
  tsconfig.json
  index.html
  assets/                   # sudah ada: raster ajar + logo/
  src/
    main.tsx
    App.tsx                 # router slide via query/hash
    registry.ts             # urutan export + map Section ID → modul
    styles/
      tokens.css            # warna, radius, spacing, type scale (DESIGN.md)
      base.css              # canvas 1920×1080, reset aman
      glass.css             # recipe glass + squircle aproksimasi
      dotted.css
      compare.css
    components/
      SlideCanvas.tsx       # wrapper fixed 1920×1080 + safe margin
      GlassPanel.tsx
      LogoStrip.tsx
      CompareCard.tsx
      SectionLabel.tsx
      icons/                # SVG line-icon monokrom
    slides/
      00-front-cover.tsx
      01-daftar-isi.tsx
      02a-pengertian-definisi.tsx
      ...                   # satu file ≈ satu frame export
  scripts/
    export-slides.mjs       # Playwright: --slide=ID | --all
  export/
    png/                    # artefak PNG (gitignore-able jika besar)
  handoff/                  # dokumen handoff sesi agent (lihat §8)
```

### Strategi komponen & token

- Semua warna/radius/blur/type scale dari `DESIGN.md` → `tokens.css` (CSS variables). Slide **tidak** hardcode hex kecuali kasus one-off yang dicatat.
- Komponen glass/compare/logo dipakai ulang; slide hanya menyusun layout + menyuntik copy dari `COPY.md`.
- Font: **General Sans** (keputusan Aris). Host lokal di bawah `slide_deck/`. **Inter** hanya fallback darurat jika render Playwright gagal.
- Aset raster: impor dari `slide_deck/assets/` via path relatif yang sudah tertulis di `COPY.md`. Hormati fallback jika file gagal load.
- Contoh baik: **`slide_deck/assets/contoh_baik.png`** (sudah di-convert dari WEBP bermasker `.jpg`).

### Konvensi penamaan

| Jenis | Pola | Contoh |
|---|---|---|
| Modul slide | `NN[-letter]-section-id[-slug].tsx` | `02a-pengertian-definisi.tsx` |
| Section ID (stabil) | slug di `COPY.md` | `pengertian`, `komposisi-prinsip` |
| File export | `NN-section-id[-letter].png` | `00-front-cover.png`, `02a-pengertian.png` |
| Urutan `NN` | mengikuti Lampiran A `COPY.md` (00–10) | padding 2 digit |

`registry.ts` adalah kontrak tunggal: urutan export, Section ID, path modul, dan nama file PNG. Jangan mengandalkan urutan alfabet folder saja.

---

## 6. Render / export pipeline

```text
COPY.md + DESIGN.md
        │
        ▼
  React slide modules (Vite preview @ 1920×1080)
        │
        ▼
  Playwright Chromium
    • viewport 1920×1080
    • deviceScaleFactor: 2
    • tunggu fonts.ready + 1–2 frame (blur)
    • screenshot root .slide-canvas
        │
        ▼
  slide_deck/export/png/NN-….png
```

### Perilaku script export (kontrak)

- `npm run dev` — preview; pilih slide via `?slide=<section-id>` atau `?id=02a`.
- `npm run export -- --slide=front-cover` — satu slide (jalur iteratif default).
- `npm run export -- --all` — batch setelah section matang.
- Gagal cepat jika aset wajib hilang (kecuali fallback eksplisit di `COPY.md`).
- Jangan export sebelum glass terlihat benar di preview/export uji.

### Dev vs export

| Mode | Tujuan |
|---|---|
| Vite HMR | Iterasi visual cepat, satu slide |
| Playwright | Artefak final tajam + blur baked |

Jangan rasterize SVG/dotted lebih awal dari screenshot terakhir (`DESIGN.md` §6).

---

## 7. Mapping konten (CONCEPT ↔ COPY ↔ assets ↔ DESIGN)

| Sumber | Peran |
|---|---|
| **CONCEPT.md** (dokumen ini) | Tujuan, scope, stack, folder, pipeline, DoD, open questions |
| **COPY.md** | Copy siap tempel, Section ID, suggested split, asset mapping, speaker notes |
| **DESIGN.md** | Token visual, tipografi, recipe CSS, treatment per jenis konten |
| **EDITORIAL_GUIDE.md** | Nada & anti-pola tulisan AI (untuk revisi copy, bukan layout) |
| **IGNORE_LIST.md** | Batas materi dari `ref_materi` |
| **`slide_deck/assets/`** | Raster ajar + logo; inventaris di `COPY.md` |

Alur kerja agent:

1. Ambil Section ID + copy + asset mapping dari `COPY.md`.
2. Terapkan treatment dari `DESIGN.md` §7 (+ recipe §5).
3. Implement di `src/slides/…` + daftarkan di `registry.ts`.
4. Preview → export PNG → cek kualitas → baru section berikutnya.

Jangan menduplikasi isi `COPY.md` ke CONCEPT. Jika copy berubah, ubah `COPY.md`; jika visual berubah, ubah `DESIGN.md`.

---

## 8. Workflow iteratif + handoff

### Urutan pengerjaan yang disarankan

1. Bootstrap proyek (Vite/React/Playwright + tokens + SlideCanvas + LogoStrip + GlassPanel).
2. Validasi pipeline dengan **`front-cover`** (dotted + glass + logo strip + export 2×).
3. Lanjut section demi section mengikuti urutan `COPY.md` / Lampiran A.
4. Di tiap section: layout → copy → aset → export → review visual → baru lanjut.

### Prinsip konteks penuh / handoff

Jika konteks chat hampir penuh, **flag ke Aris** dan tulis handoff di `slide_deck/handoff/`:

- `HANDOFF_YYYYMMDD.md` (atau `HANDOFF_latest.md` yang di-overwrite tiap sesi selesai)
- Isi minimal: status slide (done / in progress / blocked), path file yang disentuh, perintah export yang dipakai, bug visual yang masih terbuka, Section ID berikutnya, Definition of Done sesi itu, dan **initial prompt** siap copy-paste untuk agent berikutnya (preflight, docs yang wajib dibaca, tools, gates, tasks).

Handoff adalah artefak operasional proyek — bukan dokumen arsitektur kedua. Keputusan stack/arsitektur tetap di CONCEPT.md ini.

---

## 9. Definition of Done

### DoD satu slide

- [ ] Modul terdaftar di `registry.ts` dengan Section ID yang benar
- [ ] Copy selaras `COPY.md` (tanpa menambah topik IGNORE_LIST)
- [ ] Visual selaras token/`DESIGN.md` (hierarki, whitespace, aksen hemat)
- [ ] Logo strip sesuai aturan cover vs isi
- [ ] Aset wajib tampil atau fallback aktif
- [ ] Export PNG 2× ada di `export/png/` dengan nama konvensi
- [ ] Glass blur terlihat (bukan panel datar) pada hasil export
- [ ] Tidak ada overflow jelek / teks terpotong di safe margin

### DoD section

- Semua slide suggested split di section itu selesai atau diputuskan digabung/dipecah dengan alasan singkat di handoff
- Urutan export tidak putus nomor

### DoD deck (akhir)

- Seluruh Section ID Lampiran A ter-cover
- Batch `--all` menghasilkan set PNG lengkap tanpa error
- Satu kali review proyektor/layar besar untuk type scale (jika memungkinkan)

---

## 10. Keputusan terkunci (Aris — 24 Jul 2026)

| # | Topik | Keputusan |
|---|---|---|
| 1 | Format distribusi artefak | **PNG saja**. Konversi aset sumber boleh jika perlu agar pipeline stabil. |
| 2 | Font | **General Sans** (host lokal di `slide_deck/`). Inter hanya fallback darurat render. |
| 3 | PDF gabungan | **Tidak perlu** — PNG per slide cukup. |
| 4 | `contoh_baik` | **Selesai:** `contoh_baik.png` ada di `assets/`. Path `.jpg` (WEBP) sudah dihapus. |
| 5 | Slide 05d (harmoni lanjutan) | **Wajib** masuk deck. |
| 6 | Export blur headless | Agent pilih metode yang menghasilkan glass blur akurat di mesin Aris (headed OK jika perlu). Validasi dini di `front-cover`. |
| 7 | Typeface vs font | **Tetap** diajarkan ringkas. |
| 8 | `golden_ratio.png` | **Dipakai** — materi layout yang dibahas, bukan opsional buang. |
| 9 | Aset bermerek/film | **Dipakai** + caption netral (fokus pola, bukan endorsement). |
| 10 | Volume ~28–30 slide | **OK**. |
| 11 | Contoh baik | **Tetap aset repo** (`contoh_baik.png`); sesuaikan copy agar nyambung dengan gambar aktual (bukan mengarang poster ESA-TOEFL jika asetnya Enviro Fair / Media Partner). |

Sumber aset raster ajar: screenshot (+ upscale) dari PDF di `ref_materi/` (`visual_desain.pdf`, `warna.pdf`, `tipografi.pdf`). Saat menulis/memetakan copy, **lihat konteks pemakaian di PDF/MD**, jangan menebak peran aset.

---

## 11. Referensi keputusan teknis (ringkas)

- Screenshot high-DPI Playwright: viewport + `deviceScaleFactor` (dokumentasi/praktik Playwright; contoh panduan screenshot retina).
- Remotion mendukung still (`renderStill` / `npx remotion still`) tetapi diarahkan sebagai solusi video/frame — tidak dipilih sebagai default stills-only.
- Marp CLI mendukung `--images png` / `--image-scale`, namun fleksibilitas layout di bawah React+CSS penuh.
- Reveal.js biasanya diekspor lewat alat seperti DeckTape; berguna untuk deck live, berlebih untuk pipeline komponen → PNG murni.
- Perbedaan render `backdrop-filter` headless vs headed adalah risiko nyata — validasi dini wajib.

---

*Dokumen ini menggantikan CONCEPT singkat sebelumnya. Perubahan stack/arsitektur selanjutnya cukup diedit di sini, bukan membuat file arsitektur paralel.*
