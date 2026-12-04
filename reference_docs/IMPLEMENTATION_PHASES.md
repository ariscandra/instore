# IMPLEMENTATION_PHASES.md — Peta Fase Pengerjaan

> Dokumen ini mengatur **lingkup per fase** supaya sesi agent tidak kewalahan.  
> Bukan pengganti SoT lain:
>
> | Dokumen | Peran |
> |---|---|
> | `CONCEPT.md` | Stack, arsitektur, DoD teknis, keputusan terkunci |
> | `DESIGN.md` | Kontrak visual |
> | `COPY.md` | Copy + asset mapping + urutan section |
> | `IMPLEMENTATION_PLAYBOOK.md` | Cara kerja agent (preflight, tools, gates, handoff) |
> | **Dokumen ini** | **Apa yang dikerjakan di fase X, dan apa yang dilarang** |

**Cara pakai (Aris):**  
Bilang saja misalnya: *“buat initial prompt untuk fase P0”* atau *“prompt untuk P5-layout”*. Agent menyusun prompt dari template §3 + detail fase di §2.

**Prinsip:** satu fase = satu lingkup ketat. Jangan gabung dua fase dalam satu sesi kecuali Aris eksplisit meminta.

---

## 1. Status board (update tiap fase selesai)

| Fase | Nama singkat | Status | Catatan |
|---|---|---|---|
| **P0** | Foundation green | `done` | Scaffold + kanvas preview (2026-07-24) |
| **P1** | Cover + export pipeline | `done` | Liquid glass FreeFrontend (clear fill 6%, blur 4px, multi-inset); NO bake. Lihat `slide_deck/handoff/HANDOFF_latest.md` + PLAYBOOK §5.1 (2026-07-24) |
| **P2** | Daftar isi | `done` | 1 slide `01-daftar-isi.png`; grid 2×4 glass mini + angka accent (2026-07-24) |
| **P3** | Pengertian | `done` | 2 frame `02a`/`02b`; shadow recipe C+D (2026-07-24) |
| **P4** | Pentingnya | `done` | 2 frame `03a`/`03b`; shadow recipe E+F; siluet CSS 03b (2026-07-24) |
| **P5a** | Komposisi — prinsip | `done` | 3 frame `04a`/`04b`/`04c`; shadow G+H+I; `prinsip_desain.png` + proximity CSS (2026-07-24) |
| **P5b** | Komposisi — layout (+ RoT, golden, balance) | `done` | 2 frame `04d`/`04d-bis`; shadow J+K; ketiga aset ajar tampil (2026-07-24) |
| **P5c** | Komposisi — hierarchy + contrast | `done` | 2 frame `04e`/`04f`; shadow L+M; specimen + compare CSS (2026-07-24) |
| **P6a** | Teori warna — dasar + 05c | `done` | 4 frame `05a`/`05b`/`05c`/`05c-bis`; shadow N+O+P+Q; 05c pecah 2×2 padat (2026-07-24) |
| **P6b** | Teori warna — 05d (wajib) | `done` | 1 frame `05d`; shadow R; split + double (2026-07-24) |
| **P7** | Tipografi | `done` | 4 frame `06a`–`06d`; shadow S+T+U+V; specimen live General Sans (2026-07-24) |
| **P8** | Best practices + tips | `done` | 3 frame `07a`+`08a`/`08b` (07a+07b digabung); shadow W+Y+Z; 08b compact (2026-07-24) |
| **P9** | Contoh baik & buruk | `done` | 2 frame `09a`/`09b` (09c digabung; vs→&); shadow AA+AB (2026-07-24) |
| **P10** | Back cover | `done` | 1 frame `10-back-cover.png`; shadow AD; logo tengah atas (2026-07-24) |
| **P11** | Batch export + QA akhir | `todo` | ← **kerjakan ini** |

Status yang diizinkan: `todo` · `in_progress` · `done` · `blocked`.

---

## 2. Detail fase

### P0 — Foundation green

| | |
|---|---|
| **Tujuan** | Proyek Vite/React jalan; kanvas 1920×1080 terlihat |
| **Masuk lingkup** | Scaffold `slide_deck/` (CONCEPT §5); `tokens.css` inti; `SlideCanvas`; stub `GlassPanel` + `LogoStrip`; `registry.ts` minimal; `npm run dev`; README singkat cara dev |
| **Keluar lingkup** | Playwright/export PNG; General Sans final; copy penuh front-cover; section konten lain; commit (kecuali diminta) |
| **DoD** | Dev server OK; preview kanvas ada; struktur folder mendekati CONCEPT §5; handoff ditulis |
| **Handoff next** | P1 |

### P1 — Cover + export pipeline

| | |
|---|---|
| **Tujuan** | Satu slide nyata + jalur export PNG 2× tervalidasi (termasuk blur) |
| **Masuk lingkup** | Section ID `front-cover` dari COPY; General Sans lokal; Playwright + `npm run export -- --slide=front-cover`; gate blur (headed OK jika perlu); logo strip cover |
| **Keluar lingkup** | Section selain `front-cover`; batch `--all`; polish seluruh design system ulang |
| **DoD** | PNG `export/png/` ada; glass clear + blur terlihat (recipe FreeFrontend / PLAYBOOK §5.1); copy/visual selaras COPY+DESIGN; handoff → P2 |
| **Handoff next** | P2 |

### P2 — Daftar isi

| | |
|---|---|
| **Masuk lingkup** | Section ID `daftar-isi` saja |
| **Keluar lingkup** | Section lain; mengubah pipeline kecuali bug blocker |
| **DoD** | DoD satu slide (CONCEPT §9 / PLAYBOOK §8) untuk semua frame di section ini |
| **Handoff next** | P3 |

### P3 — Pengertian · P4 — Pentingnya

Sama pola P2: **hanya** Section ID `pengertian` / `pentingnya`. Ikuti suggested split di COPY. Jangan loncat maju.

### P5a — Komposisi · prinsip

| | |
|---|---|
| **Masuk lingkup** | `komposisi` opener + `komposisi-prinsip`; aset `prinsip_desain.png`; overlay label BI; proximity CSS mock bila perlu |
| **Keluar lingkup** | Layout RoT/golden/balance; hierarchy/contrast penuh (itu P5b/P5c) |

### P5b — Komposisi · layout

| | |
|---|---|
| **Masuk lingkup** | `komposisi-layout`; **wajib tampil** `ruleofthirds.png` + `golden_ratio.png` + `balance.png` (1–2 frame OK) |
| **Keluar lingkup** | Mengabaikan/golden “opsional buang”; tutorial Photoshop |

### P5c — Komposisi · hierarchy + contrast

| | |
|---|---|
| **Masuk lingkup** | `komposisi-hierarchy` + `komposisi-contrast`; specimen live; compare CSS |
| **Keluar lingkup** | Raster proximity/contrast dari PDF yang tidak ada di repo |

### P6a — Teori warna (dasar + 05c)

| | |
|---|---|
| **Masuk lingkup** | 05a–05c; aset monokrom / Analog / Komplementer / Triadik |
| **Keluar lingkup** | 05d (itu P6b); Figma/blend |

### P6b — Teori warna (05d wajib)

| | |
|---|---|
| **Masuk lingkup** | 05d; `split_complementary.png` + `Double_Komplementer.png` |
| **Keluar lingkup** | Drop 05d; mengarang film/plot |

### P7 — Tipografi

| | |
|---|---|
| **Masuk lingkup** | Section `tipografi` (specimen live; typeface vs font ringkas; tanpa PNG tipografi di assets) |
| **Keluar lingkup** | Panel Figma (IGNORE_LIST) |

### P8 — Best practices + tips

| | |
|---|---|
| **Masuk lingkup** | `best-practices` + `tips-trik` (boleh 1 sesi atau pecah jadi P8a/P8b di handoff jika padat) |
| **Keluar lingkup** | Section contoh 09 |

### P9 — Contoh baik & buruk

| | |
|---|---|
| **Masuk lingkup** | `contoh-baik-buruk`; `contoh_buruk.png` + **`contoh_baik.png`** (Enviro Fair Media Partner, **bukan** ESA-TOEFL) |
| **Keluar lingkup** | Mengarang poster PDF yang tidak ada di repo |

### P10 — Back cover

| | |
|---|---|
| **Masuk lingkup** | `back-cover` saja (Terima Kasih! + subtitle COPY) |
| **Keluar lingkup** | Batch QA (P11) |

### P11 — Batch export + QA akhir

| | |
|---|---|
| **Masuk lingkup** | `npm run export -- --all`; cek set PNG lengkap; fix bug blocker export/urutan nomor; update handoff final |
| **Keluar lingkup** | Redesign visual besar; menambah section baru di luar COPY |

---

## 3. Template: generate initial prompt dari fase

Saat Aris bilang *“buat initial prompt untuk fase \<ID\>”*, agent mengisi template ini (jangan melebar ke fase lain):

```text
Kamu adalah implementation agent untuk d:\Kuliah\Pengmas.
User: Aris (he/him). Ikuti bahasanya. Jangan melebar dari fase yang ditetapkan.

## Fase aktif
ID: {PHASE_ID}
Nama: {PHASE_NAME}
Baca dulu: docs/IMPLEMENTATION_PHASES.md (fase ini) + docs/IMPLEMENTATION_PLAYBOOK.md + docs/CONCEPT.md + docs/DESIGN.md + bagian terkait di docs/COPY.md
(+ docs/_ASSET_PDF_CONTEXT.md jika fase memakai raster ajar)
Cek handoff: slide_deck/handoff/HANDOFF_latest.md

## Masuk lingkup (salin dari fase)
{IN_SCOPE}

## Keluar lingkup (salin dari fase — WAJIB dihormati)
{OUT_OF_SCOPE}

## DoD fase
{DOD}
Ditambah DoD satu slide CONCEPT §9 untuk setiap frame yang diklaim done.

## Aturan tetap
- Stack: React + Vite + CSS tokens + Playwright (sesuai CONCEPT; jangan Remotion/Marp/Reveal)
- QUALITY > TIME; satu fase ini saja
- Jangan install MCP baru; jangan commit kecuali Aris minta
- Handoff di akhir: status fase → {NEXT_PHASE}

Mulai: preflight → kerjakan hanya fase {PHASE_ID} → verifikasi DoD → handoff → berhenti.
```

### Contoh permintaan Aris (biar gampang)

| Bilang | Artinya |
|---|---|
| `buat prompt P0` | Sesi foundation saja |
| `buat prompt P1` | Cover + export |
| `buat prompt P5b` | Layout + tiga aset RoT/golden/balance |
| `buat prompt P6b` | Harmoni 05d wajib saja |
| `status fase` | Baca/update §1 board |

---

## 4. Aturan digabung / dipecah

- **Default:** 1 fase = 1 sesi chat.
- **Boleh digabung** hanya jika Aris bilang eksplisit (contoh: “P3+P4 dalam satu sesi”).
- **Boleh dipecah** jika fase konten terlalu besar: buat sub-ID di handoff (`P8a`, `P8b`) dan update §1.
- Jangan mengerjakan fase berikutnya “karena sisa konteks” tanpa DoD fase aktif hijau.

---

## 5. Mapping cepat Section ID → fase

| Section ID (COPY) | Fase |
|---|---|
| (scaffold / belum ada slide) | P0 |
| `front-cover` | P1 |
| `daftar-isi` | P2 |
| `pengertian` | P3 |
| `pentingnya` | P4 |
| `komposisi`, `komposisi-prinsip` | P5a |
| `komposisi-layout` | P5b |
| `komposisi-hierarchy`, `komposisi-contrast` | P5c |
| `teori-warna` 05a–05c | P6a |
| `teori-warna` 05d | P6b |
| `tipografi` | P7 |
| `best-practices`, `tips-trik` | P8 |
| `contoh-baik-buruk` | P9 |
| `back-cover` | P10 |
| batch `--all` | P11 |

---

*Update status di §1 setiap kali fase selesai. Jangan menduplikasi dokumen fase kedua.*
