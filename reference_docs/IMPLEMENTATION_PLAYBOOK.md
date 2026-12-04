# IMPLEMENTATION_PLAYBOOK.md — Panduan Agent Implementasi Slide Deck

> **Satu dokumen operasional** untuk agent yang mengimplementasikan deck di `slide_deck/`.  
> Keputusan arsitektur: `docs/CONCEPT.md`. Kontrak visual: `docs/DESIGN.md`. Copy & aset: `docs/COPY.md`. Nada: `docs/EDITORIAL_GUIDE.md`.  
> **Lingkup per sesi / peta fase:** `docs/IMPLEMENTATION_PHASES.md` — jangan melebar antar fase.  
> Jangan buat guide paralel (README panjang, “full guide”, dsb.) — update file ini, CONCEPT, atau PHASES jika perlu.

**Host audit (24 Jul 2026):** Windows 11 · Node `v24.12.0` · npm `11.6.2` · workspace `d:\Kuliah\Pengmas` · `slide_deck/` belum di-scaffold (hanya `assets/` + README stub).

---

## 1. Inventaris lingkungan (spesifik mesin ini)

### 1.1 Built-in tools Cursor (relevan pipeline)

| Tool | Pakai untuk |
|---|---|
| **Shell** | `npm create`, `npm install`, `npm run dev`, `npm run export`, cek Node/Playwright, inspeksi file export |
| **Read / Write / StrReplace** | Modul slide, `tokens.css`, `registry.ts`, script export, handoff |
| **Grep / Glob** | Cari Section ID di `COPY.md`, aset, komponen |
| **ReadLints** | Error TypeScript/ESLint setelah edit |
| **GenerateImage** | **Jangan** untuk slide final — aset ajar sudah di `slide_deck/assets/` |

### 1.2 MCP yang tersedia di sesi Cursor (jangan install baru tanpa izin Aris)

| Server | Status / catatan | Kapan dipakai |
|---|---|---|
| **cursor-ide-browser** | Ready (built-in Cursor) | Visual QA preview Vite: navigate → snapshot/screenshot blur & layout |
| **plugin-browse-browser** | Ready (plugin Browse) | Alternatif browser automation; skill: `browser-automation` |
| **plugin-context7-plugin-context7** / **user-context7** | Docs library | React, Vite, Playwright API terkini (`resolve-library-id` → `query-docs`) |
| **user-serena** | Coding assistant MCP | Opsional untuk navigasi simbol; **wajib** `initial_instructions` dulu jika dipakai. Workspace belum wajib di-index |
| **user-codegraph** | **Inactive** di workspace ini (tidak ada `.codegraph/`) | Jangan andalkan; jangan jalankan `codegraph init` tanpa minta Aris |
| **user-duckduckgo-search** | Web search ringan | Hanya jika Context7 tidak cukup |
| **user-sequential-thinking** | Reasoning terstruktur | Opsional untuk bug blur/export yang rumit |
| **user-AfterEffectsMCP** | After Effects | **Tidak relevan** untuk deck ini |
| **user-ponytail** | Skill routing ponytail | Opsional; bukan path default |
| **plugin-vercel-vercel** / Supabase | Deploy/DB | **N/A** — deliverable = PNG lokal, bukan app deploy |

**Shadow MCP (awareness saja):** konfigurasi user di `C:\Users\LENOVO\.cursor\mcp.json` memakai command lokal/`npx`/`uvx` **bukan** Runlayer (`serena`, `context7`, `duckduckgo-search`, `sequential-thinking`, `AfterEffectsMCP`, `codegraph`, `ponytail`). Jangan menambah/mengubah MCP tanpa persetujuan eksplisit Aris. Tidak ada `.mcp.json` di root proyek.

### 1.3 Skills — matriks pakai / jangan pakai

| Skill | Path tipikal | Pakai ketika | Jangan pakai ketika |
|---|---|---|---|
| **design-taste-frontend** | `~/.cursor/skills/design-taste-frontend` | Audit anti-slop / polish layout slide **setelah** token DESIGN sudah dihormati | Mengganti palet/tipe dari `DESIGN.md`; “landing page” defaults |
| **impeccable** | `~/.cursor/skills/impeccable` | Polish hierarki, kontras, spacing glass panel | Bootstrap tema baru / `palette.mjs` — visual sudah dikunci DESIGN |
| **ui-design-brain** | `~/.cursor/skills/ui-design-brain` | Pola komponen generik (grid, list) jika buntu | Dashboard/SaaS patterns yang bentrok recipe slide |
| **ui-ux-pro-max** | `~/.cursor/skills/ui-ux-pro-max` | Opsional search style DB | **Jangan** regenerate design system — SoT = DESIGN |
| **hallmark** | `~/.cursor/skills/hallmark` | Audit anti-AI-slop eksplisit | Greenfield theme catalog — akan bentrok dengan Ramp + Liquid Glass bake |
| **browser-automation** | plugin Browse skill | QA visual di browser MCP | Mengganti Playwright export pipeline |
| **context7-mcp** | plugin Context7 skill | Docs React / Vite / Playwright | Konsep bisnis / copy slide |
| **verification-before-completion** | superpowers plugin | Sebelum klaim “slide done” / sesi selesai | — (hampir selalu relevan) |
| **systematic-debugging** | superpowers plugin | Blur flat, font hilang, aset 404, export gagal | “Coba-coba CSS” tanpa root cause |
| **remotion-best-practices** (+ sub-skills) | `~/.cursor/skills/remotion-best-practices` | **OUT OF SCOPE** path default | Stack dikunci React+Vite+Playwright — **skip** kecuali Aris mengubah CONCEPT |
| **Vercel / Next / AI SDK skills** | plugin Vercel | — | **N/A** untuk proyek ini |
| **canvas** (Cursor) | skills-cursor | Artefak analitik interaktif | Bukan untuk render slide PNG |
| **ponytail-*** | berbagai path | Review/debt opsional | Jangan menggantikan CONCEPT/DESIGN |

### 1.4 CLI / tooling host

| Item | Temuan audit |
|---|---|
| Node / npm | Ada (`v24.12.0` / `11.6.2`) |
| `npx` | Ada |
| Playwright (proyek) | Belum — akan datang lewat `npm i` + `playwright install chromium` saat scaffold |
| `parallel-cli` | **Tidak ditemukan** di PATH — jangan andalkan |
| `uvx` / `codegraph` | Ada di PATH; codegraph index **tidak** aktif di workspace |
| Font General Sans | **Wajib** host lokal di `slide_deck/` (keputusan Aris). Inter = fallback darurat saja. |
| Aset raster + logo | Sudah ada di `slide_deck/assets/` (termasuk 5 logo) |

---

## 2. Preflight checklist (wajib sebelum coding slide)

Jalankan berurutan di awal sesi implementasi:

1. **Baca dokumen SoT (urutan):**
   - `docs/CONCEPT.md` — stack, folder, pipeline, DoD, handoff
   - `docs/DESIGN.md` — token, type scale, glass recipe §5.3, treatment §7
   - `docs/COPY.md` — Section ID target + copy + **Asset mapping** + Lampiran A
   - `docs/EDITORIAL_GUIDE.md` — hanya jika merevisi wording
   - `ref_materi/IGNORE_LIST.md` — batas materi
   - `slide_deck/assets/logo/README.md` — aturan strip logo cover vs isi
2. **Konfirmasi mesin:** `node -v` dan `npm -v` OK (Windows).
3. **Scaffold status:** jika belum ada `slide_deck/package.json` → bootstrap dulu (lihat §5 langkah 0), **jangan** langsung menulis 10 slide.
4. **Deps:** dari `slide_deck/`, `npm install`; pastikan Playwright Chromium terpasang (`npx playwright install chromium` jika perlu).
5. **Aset untuk Section ID yang dikerjakan:** cek path di field Asset mapping `COPY.md` benar-benar ada di disk. Hormati fallback yang tertulis.
6. **Aset contoh baik:** pakai `slide_deck/assets/contoh_baik.png` (PNG valid). Jangan cari `.jpg`.
7. **Ambil Section ID** dari `COPY.md` (bukan menebak dari nama file saja) sebelum membuat modul `.tsx`.
8. **Baca handoff terbaru** jika ada: `slide_deck/handoff/HANDOFF_latest.md` atau `HANDOFF_YYYYMMDD.md`.

---

## 3. Inisiasi MCP & pola tool calling

### 3.1 Kapan memanggil MCP

| Kebutuhan | MCP / tool | Pola |
|---|---|---|
| API React / Vite / Playwright | Context7 | `GetMcpTools` (schema) → `resolve-library-id` → `query-docs`. Jangan mengarang opsi CLI dari memory. |
| Preview visual di localhost | **cursor-ide-browser** (prefer) atau plugin-browse | `browser_navigate` ke `http://localhost:…/?slide=<id>` → `browser_take_screenshot` / snapshot. Lock tab jika otomasi panjang. |
| Export PNG final | **Shell + Playwright script** | Bukan browser MCP — viewport + `deviceScaleFactor: 2` harus dari script proyek |
| Simbol / refactor besar | Serena (opsional) | Hanya setelah `initial_instructions`; jangan jika hanya edit 1–2 file slide |
| Search web generik | duckduckgo | Cadangan saja |
| After Effects / Vercel deploy | — | **Dilarang** untuk path default |

**Jangan:** menginstal server MCP baru, menjalankan `npx -y @modelcontextprotocol/server-*` ad-hoc, atau mengaktifkan codegraph indexing tanpa izin Aris.

### 3.2 Pola tool per tugas

| Tugas | Tools |
|---|---|
| Ambil copy & asset map | `Read`/`Grep` pada `COPY.md` |
| Token warna/blur/type | `Read` `DESIGN.md` → tulis ke `src/styles/tokens.css` (jangan hardcode hex di slide) |
| Implement slide | `Write`/`StrReplace` di `src/slides/…` + update `registry.ts` |
| Dev preview | Shell: `npm run dev` |
| Export smoke | Shell: `npm run export -- --slide=<section-id>` |
| Cek blur di PNG | `Read` file PNG hasil (Cursor bisa inspeksi gambar) atau buka di viewer |
| Klaim selesai | Ikuti skill **verification-before-completion**: jalankan export + cek file ada |

---

## 4. Loop implementasi (selaras CONCEPT)

Prinsip: **QUALITY > TIME**. Satu slide/section matang sebelum lanjut.

```text
0. Bootstrap (sekali) → tokens + SlideCanvas + GlassPanel + LogoStrip + registry + export script
1. Pilih Section ID dari COPY.md
2. Buat/update modul src/slides/NN-….tsx
3. Daftarkan di registry.ts
4. npm run dev → cek layout di kanvas 1920×1080
5. npm run export -- --slide=<id>  (smoke)
6. Visual gate: blur glass terlihat, font OK, logo OK, tidak overflow
7. DoD slide ✓ → baru Section ID berikutnya
```

**Urutan disarankan (CONCEPT §8):**

1. Scaffold proyek lengkap (minimal komponen bersama).
2. Validasi pipeline dengan **`front-cover`** (dotted + glass + logo strip + export 2×).
3. Lanjut section demi section menurut Lampiran A `COPY.md`.
4. Batch `--all` hanya setelah beberapa section matang / menjelang akhir.

**Jangan:** rush seluruh ~28–30 slide dalam satu sesi tanpa gate export; jangan rasterize dotted/SVG sebelum screenshot terakhir.

---

## 5. Bootstrap & struktur target

Struktur wajib mengikuti CONCEPT §5 (ringkas):

```text
slide_deck/
  package.json, vite.config.ts, tsconfig.json, index.html
  assets/          # sudah ada
  src/
    main.tsx, App.tsx, registry.ts
    styles/{tokens,base,glass,dotted,compare}.css
    components/{SlideCanvas,GlassPanel,LogoStrip,CompareCard,SectionLabel,icons/}
    slides/NN-….tsx
  scripts/export-slides.mjs
  export/png/
  handoff/
```

Konvensi:

| Jenis | Pola | Contoh |
|---|---|---|
| Modul | `NN[-letter]-section-id[-slug].tsx` | `02a-pengertian-definisi.tsx` |
| Export | `NN-section-id[-letter].png` | `00-front-cover.png` |
| Query preview | `?slide=<section-id>` atau `?id=02a` | |

`registry.ts` = kontrak tunggal urutan export + map Section ID → modul. Jangan andalkan urutan alfabet folder.

### 5.1 Liquid glass — pembelajaran terkunci (anti-macet)

Glass di deck ini = **real `backdrop-filter`** yang di-bake ke PNG lewat screenshot — **bukan** bake tiruan dotted.

**Root cause yang sering salah diagnosis:** panel putih biasanya karena **fill α tinggi** atau **blur terlalu besar** di kanvas dotted low-contrast — **bukan** karena Chromium/Playwright “tidak support” backdrop-filter (headed Chromium di mesin Aris OK).

**Recipe terkunci (2026-07-24, adaptasi FreeFrontend):**

| Aturan | Nilai / perilaku |
|---|---|
| Fill | `color-mix(--c-glass, ~6% transparent)` — lebih clear dari demo ref (12%) |
| Blur | `4px` (+ saturate 150%) — jangan naikkan “supaya lebih glass” |
| Tepi gelas | Multi-layer **inset** box-shadow (light/dark reflex) dari `slide_deck_design_reference/from_freefrontend/` |
| Dilarang | Bake dotted palsu; sync fase `--glass-bg-*`; naikkan fill >~0.12; blur >~6px; `overflow:hidden` di **ancestor** kanvas; klaim OK hanya dari computed style |
| Sumber implementasi | `src/styles/glass.css` + `tokens.css` |
| Detail + gate pixel | `slide_deck/handoff/HANDOFF_latest.md` |

Di fase konten (P2+): **pakai** `GlassPanel` / `LogoStrip` apa adanya. Jangan rewrite glass kecuali gate di handoff gagal — lalu flag Aris.

---

## 6. Gerbang export / render

Script Playwright **harus** memenuhi kontrak CONCEPT §6 + DESIGN §5.3:

| Gate | Standar |
|---|---|
| Viewport | `1920×1080` CSS px |
| DPR | `deviceScaleFactor: 2` → ~3840×2160 |
| Target screenshot | root `.slide-canvas` (atau selector setara yang dikunci di script) |
| Tunggu | `document.fonts.ready` + delay/frame ekstra agar `backdrop-filter` selesai |
| Engine | Chromium penuh; validasi blur — jika flat di headless, kunci konfigurasi headed/GPU di mesin Aris (tanya dulu jika belum diputuskan — CONCEPT §10) |
| Nama file | Konvensi `NN-section-id….png` di `export/png/` |
| Fail-fast | Error jika aset wajib hilang (kecuali fallback `COPY.md`) |

**Dua arti “2×” (jangan dikalikan):**

1. Token proyektor di DESIGN §3 (ukuran *di dalam* kanvas).  
2. DPR screenshot (ketajaman file PNG).

Perintah kontrak:

- `npm run dev`
- `npm run export -- --slide=front-cover`
- `npm run export -- --all`

---

## 7. Protokol handoff (konteks penuh)

Jika konteks chat hampir penuh → **flag ke Aris** dan tulis ke `slide_deck/handoff/`:

- Prefer overwrite `HANDOFF_latest.md`, atau `HANDOFF_YYYYMMDD.md`
- Isi minimal:
  - Status slide: done / in progress / blocked
  - Path file yang disentuh
  - Perintah export yang dipakai (+ catatan headed/headless)
  - Bug visual terbuka
  - Section ID berikutnya
  - DoD sesi (apa yang tercapai)
  - **Initial prompt** siap tempel untuk agent berikutnya (preflight docs, tools, gates, tasks)

Handoff = artefak operasional, **bukan** dokumen arsitektur kedua. Stack/arsitektur tetap di CONCEPT.

---

## 8. Definition of Done

### 8.1 Per slide

- [ ] Terdaftar di `registry.ts` dengan Section ID benar
- [ ] Copy selaras `COPY.md` (tanpa topik IGNORE_LIST)
- [ ] Visual selaras token/`DESIGN.md`
- [ ] Logo strip sesuai aturan cover vs isi
- [ ] Aset wajib tampil atau fallback aktif
- [ ] PNG 2× di `export/png/` dengan nama konvensi
- [ ] Glass blur terlihat di hasil export (bukan panel datar)
- [ ] Tidak overflow / teks terpotong di safe margin (~5%)

### 8.2 Per section

- Semua suggested split selesai, atau digabung/dipecah dengan alasan di handoff
- Urutan nomor export tidak putus

### 8.3 Per sesi agent

- [ ] Preflight dijalankan
- [ ] Minimal satu gate export + inspeksi visual untuk slide yang diklaim done
- [ ] Tidak ada commit secret (`.env`, kredensial) — commit hanya jika Aris minta
- [ ] Jika berhenti di tengah: handoff tertulis
- [ ] Tidak menginstal MCP / mengubah stack tanpa persetujuan

### 8.4 Deck akhir

- Seluruh Section ID Lampiran A ter-cover
- `npm run export -- --all` sukses
- Review proyektor/layar besar untuk type scale (jika memungkinkan)

---

## 9. Keselamatan & larangan

- **Jangan** bertentangan dengan DESIGN / COPY / CONCEPT; ubah SoT dulu jika keputusan berubah (lewat Aris).
- **Jangan** scaffold Remotion / Marp / Reveal sebagai default.
- **Jangan** commit kecuali Aris meminta; jangan commit secret.
- **Jangan** install/enable MCP baru tanpa approval; flag shadow MCP hanya sebagai awareness.
- **Jangan** menambah materi Figma/Canva/Photoshop atau copywriting/AIDA (IGNORE_LIST).
- **Jangan** mengecilkan type scale proyektor demi memaksa copy muat — pecah slide.
- **Jangan** klaim “blur OK” tanpa melihat hasil export/screenshot aktual.

---

## 10. Initial prompt per fase

Jangan menyimpan prompt panjang di sini. **Sumber lingkup sesi:** `docs/IMPLEMENTATION_PHASES.md`.

Saat Aris bilang *“buat prompt P0”* / *“buat initial prompt untuk fase P5b”*:
1. Baca fase itu di `IMPLEMENTATION_PHASES.md` §2.
2. Isi template di `IMPLEMENTATION_PHASES.md` §3.
3. Sertakan pointer preflight ke playbook ini + CONCEPT/DESIGN/COPY yang relevan.
4. Pastikan **OUT OF SCOPE** fase ikut tertulis di prompt.

Sesi pertama yang disarankan: **P0 — Foundation green**.

## 11. Gap yang sudah dikunci

Keputusan bisnis Aris (24 Jul 2026) ada di `docs/CONCEPT.md` §10. Ringkas: PNG saja · General Sans · tanpa PDF gabungan · `contoh_baik.png` · 05d wajib · golden_ratio dipakai · merek/film OK dengan caption netral · export pilih metode blur akurat.

Agent implementasi **ikuti §10**. Jangan memblokir scaffold menunggu keputusan baru.

---

*Dokumen ini adalah playbook operasional tunggal. Temuan lingkungan di §1 boleh di-refresh jika tooling host berubah; jangan menduplikasi file panduan.*
