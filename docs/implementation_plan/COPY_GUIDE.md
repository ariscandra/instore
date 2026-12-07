# COPY_GUIDE.md — INFORSA STORE

The words on the screens. UI language is Bahasa Indonesia. This file is English so an agent can see the rule around the string.

Write the string as given. Do not soften it, and do not add a slogan beside it. A string with no screen does not belong here.

**Fact** — the dummy-data notes, a microplan, or `CONCEPT.md`.
**Decision** — a string those sources required the screen to have, but did not write out.

Konveksi prices are the dummy figures already in `layanan.csv`. That disclaimer stays in the project docs. It is not a line on the menu, and the row does not get a “sample” badge. A servis price is the one `harga_rp` on that row. The perangkat label does not change it.

## Rules that stay as written

Status words, and only these: Menunggu, Dikonfirmasi, Selesai, Ditolak. Slot words: Tersedia and Dipesan. The customer never sees Dipesan as a cell, a chip, or a label. A taken cell is not drawn. The sentence `Slot sudah dipesan. Pilih slot lain.` is still shown verbatim under the slot grid when the server finds a conflict. Screen readers hear `tersedia` or `dipilih` on a free cell, not the word Dipesan.

Field errors from the dummy-data notes:

- `Nama wajib diisi.`
- `Nomor tidak valid. Contoh: 081234567890.`
- `Pilih jadwal teknisi terlebih dahulu.`
- `Slot sudah dipesan. Pilih slot lain.`
- `Jumlah minimal 1.`
- `Pesanan sudah terkirim.`

`Pilih salah satu layanan dari daftar.` stays on the server if a request has no `id_layanan`. The form has no layanan dropdown. The catalog row is the choice, so the catalog does not show that sentence.

Icon-only controls use the word as the accessible name and the tooltip. The same string for both. Lane names, field labels, column titles, and status names stay visible.

Names from microplan 10, plus the logo link: Beranda, Status, Obrolan, Tema, Filter, Cari, Ringkasan, Kembali, Tutup, Salin Kode, Kirim, Cek, Muat Ulang, Tampilkan Kata Sandi, Sembunyikan Kata Sandi, Pindahkan.

**Decision.** These controls are icon-only in the microplans and were not named in that list:

- `Hari Sebelumnya`
- `Hari Berikutnya`
- `Kurangi Jumlah`
- `Tambah Jumlah`

Do not put Pending, Bayar, DP, WhatsApp, Sample, or AI on a screen. Do not claim a person at the shop typed a sentence the system wrote. Selesai is a status word. It is not a promise that the prototype is in production.

Technician names are the stored `nama_teknisi` values: `Teknisi Raka (dummy)`, `Teknisi Dewi (dummy)`, `Teknisi Bagas (dummy)`. Do not shorten them on the cell. The full name is the tooltip if the header truncates.

Service names are the stored `nama_layanan` values. Do not rewrite them:

- Pasang LCD Handphone
- Handphone Mati Total
- Virus Cleaning dan Pasang Baut Laptop
- Cleaning dan Repasta Laptop
- Install Ulang dan Maintenance Laptop
- Install Ulang, Cleaning, dan Repasta Laptop
- Ganti Keyboard Laptop
- Service Handphone (Kerusakan Berat)
- Kaos Sablon Custom
- Hoodie Angkatan
- Kemeja atau PDL Custom
- Jaket Komunitas

Prices use `Rp` and a thousands dot, no decimals, no space: `Rp12.250`. The heavy handphone repair shows `Rp250.000`. Do not show the DP note from the CSV.

Bidang captions, as stored: `Laptop`, `Handphone`, `Laptop dan Handphone`.

Dates on the slot grid and the ticket follow the microplan example: `Senin, 5 Okt`. Weekday names: Senin, Selasa, Rabu, Kamis, Jumat. Month abbreviations: Jan, Feb, Mar, Apr, Mei, Jun, Jul, Agu, Sep, Okt, Nov, Des. The control skips Saturday and Sunday. There is no Saturday cell.

## Two different confirmations

These are not one sentence.

**Customer, after a successful send.** The ticket replaces the form. The code is on it. The status word is Menunggu. The confirmation sentence sits under that, as ordinary body text, measure 65ch. No badge, no sparkle, no checkmark illustration.

**Admin, when a card changes column.** A toast names the new status and offers undo. It is not the customer sentence.

| Drop | Toast |
|---|---|
| Same column | No toast |
| To Menunggu | `Menunggu.` |
| To Dikonfirmasi | `Dikonfirmasi.` |
| To Selesai | `Selesai.` |
| Servis to Ditolak | `Ditolak. Slot Dibuka Lagi.` |
| Konveksi to Ditolak | `Ditolak.` |

Undo’s label is the visible word `Urungkan`, for 5 seconds. If the slot was taken in that window: `Slot Sudah Diambil.` The card stays Ditolak. The `409` body uses that same sentence.

Lookup is a third moment. Title `Cek Status`. It shows the ticket, including whatever sentence was stored. It does not say the order was just confirmed.

## Confirmation sentence

**Fact.** The model writes this line from the order. The project plan says it states that the order is being processed. It is shown as body text. If the model fails, the template still occupies the line. The order is already saved.

**Decision.** Tone for both the model and the template: short, factual, Bahasa Indonesia, no exclamation, no “AI”, no “kami dari toko”. Name, service, and quantity must match the order. A servis sentence also names the chosen slot and the stored technician name. Do not mention payment, WhatsApp, Instagram, or say the job is already Selesai. The status word carries that later.

**Decision.** Template, used when the model fails or is not configured. A slow model keeps the skeleton. It does not swap in the template early:

`{nama_customer}, Pesanan {nama_layanan} Sebanyak {jumlah} Sudah Tercatat dan Sedang Diproses.`

Servis appends a space and:

`Jadwal: {Senin, 5 Okt} · {09:00} · {nama_teknisi}.`

The sentence is stored once. A later Ditolak does not rewrite it. The status word is what changes. While the model is still thinking, the line is a skeleton. The code above it is already final. There is no “AI” badge and no caption on this line. (`Jawaban Otomatis.` belongs to chat only.)

A looked-up order with no stored sentence, including every row from the seed, does not show an empty sentence line and does not get a new one.

## Home

| Visible | String |
|---|---|
| Servis lane | `Servis` |
| Konveksi lane | `Konveksi` |

No subtitle under either word. No headline, no price, no “how it works”.

## Catalog

Lane title: `Servis` or `Konveksi`. Back icon: `Kembali`.

Empty list: `Layanan Belum Tersedia.`

The cell is a small Lucide icon, the stored service name, and the price. No chevron. No per-cell category sentence. No sample badge. No custom drawing.

## Order form

| Label or control | String |
|---|---|
| Name | `Nama` |
| Phone | `Nomor Telepon` |
| Phone hint, not a placeholder that replaces the label | `081234567890` |
| Device, servis only, read-only | `Perangkat` |
| Quantity, konveksi only | `Jumlah` |
| Preview label | `Perkiraan Total` |
| Submit | `Kirim Pesanan` |
| While the request is in flight | `Mengirim` |

Servis does not show Jumlah. It is 1. Konveksi does not show Perangkat and does not show the slot grid.

Servis: submit stays disabled until a free cell is selected. The accessible description is `Pilih jadwal teknisi terlebih dahulu.` Konveksi’s `Kirim Pesanan` starts enabled and does not use that sentence.

Minus at 1 does not fire `Jumlah minimal 1.` That sentence is the server error if a jumlah below 1 is submitted anyway. Show it under Jumlah.

`Pesanan sudah terkirim.` is the message if something tries to send the same success again. The button stays disabled.

`Slot sudah dipesan. Pilih slot lain.` sits under the slot grid. The cell is removed. The other fields stay.

## Slot grid

Column headers: `09:00`, `11:00`, `13:00`, `15:00`.

No free cell that day: `Tidak Ada Jam Kosong Hari Ini.`

Spoken name of a free cell: the hour, the technician name, then `tersedia`. Selected: the same, then `dipilih`.

## Ticket

Copy icon: `Salin Kode`. After a successful copy, the icon becomes a check for 1.2s and returns. If the clipboard is blocked, the row shakes and the tooltip says `Salin Manual.` Reduced motion does not shake.

New orders show `Menunggu`. The total is the server total. Slot line, when there is one: `Senin, 5 Okt · 09:00 · Teknisi Raka (dummy)` using the real stored values.

## Lookup

Opened from Status. Not a new page.

| Piece | String |
|---|---|
| Title | `Cek Status` |
| Field | `Kode Pesanan` |
| Example in the field | `INF-261005-001` |
| Submit | `Cek` |
| Unknown code | `Kode tidak ditemukan.` |

`Cek` is disabled while the field is empty. That does not show an error.

The result region clears on an unknown code. The field stays.

## Chat

Title `Obrolan`. Close icon `Tutup`. Admin does not need this panel.

Empty thread, three buttons, the sentence only. No icon beside the sentence.

- `Apa Saja Layanan Servis dan Konveksi?`
- `Bagaimana Cara Memesan?`
- `Bagaimana Memilih Jam Teknisi?`

The field label is `Pesan`. Sending a row posts that sentence as the student’s message and removes the three rows.

**Decision.** Prepared answers, also used when the model is down. Caption under a prepared answer, muted: `Jawaban Otomatis.` No caption when the model wrote the reply.

| Job | Prepared answer |
|---|---|
| What the services are | `Servis Memperbaiki Handphone dan Laptop. Konveksi Membuat Pakaian, Misalnya Kaos, Hoodie, Kemeja, dan Jaket. Harga Ada di Daftar Layanan.` |
| How to order | `Pilih Servis atau Konveksi, Pilih Satu Layanan, lalu Isi Nama dan Nomor Telepon. Servis: Pilih Satu Jam Kosong. Konveksi: Isi Jumlah. Kirim, lalu Simpan Kode Pesanan.` |
| How a slot is chosen | `Jam Servis Hanya Hari Kerja, Pukul 09:00, 11:00, 13:00, atau 15:00. Yang Tampil Hanya Jam Kosong. Pilih Satu Teknisi dan Satu Jam.` |
| Anything else, including a model failure on a free-typed question | `Pertanyaan Itu di Luar Pesanan. Hubungi Contact Person INFORSA STORE.` |

The off-topic reply is text. No WhatsApp button, no `wa.me` link, no phone number.

Do not list konveksi prices in the reply. Do not call them the shop’s real price list.

Empty or whitespace composer: `Kirim` stays disabled. It does not call the model and it does not show an error.

Panel failed to open: toast `Obrolan Belum Bisa Dibuka.`

Send name: `Kirim`. It is a visible word, the specular primary on that panel.

## Sign-in

| Piece | String |
|---|---|
| Title and button | `Masuk` |
| Username | `Nama Pengguna` |
| Password | `Kata Sandi` |
| Empty username | `Nama pengguna wajib diisi.` |
| Empty password | `Kata sandi wajib diisi.` |
| Wrong pair, under the button | `Nama pengguna atau kata sandi salah.` |
| While checking | `Memeriksa` |

Password icon: `Tampilkan Kata Sandi` / `Sembunyikan Kata Sandi`.

No forgot-password, no registration, no welcome tour.

## Board

Column titles, visible words, in this order: `Menunggu`, `Dikonfirmasi`, `Selesai`, `Ditolak`. The count next to the title is a number from the data, not a fixed 15 / 146 / 0 / 17. On a fresh seed, Selesai is 0 and the column still says `Kosong`.

A column with no cards: the word `Kosong`. A failed load of the board is not four empty columns. It is the sentence `Papan Gagal Dimuat.` and the retry icon `Muat Ulang`.

Drag handle: `Pindahkan`.

Move rows in the panel show the status word. The current row keeps the word in the same ink. There is no comment, assignee, points, or priority label.

Search placeholder: `Kode atau Nama`. Matching still includes the service name. Clear icon: `Tutup` is wrong here; the microplan says an x inside the field. **Decision.** That x uses `Hapus Pencarian` so it is not the same name as closing a panel.

**Decision.** Lane choices in the filter popover: `Servis`, `Konveksi`, `Keduanya`. The microplan’s “both” is the behavior. The visible word is `Keduanya`. Status choices are the four status words. `Semua` clears lane and status together.

Reset row, icon plus word: `Semua`. It clears lane and status.

While a filter or a query is narrowing the board, the column count shows visible, then total, as in `3 · 15`. That pair is computed. Do not paint 178 into the header.

A filter that hides every card still leaves `Kosong` in the columns.

No “add order”. No delete.

## Summary

Title `Ringkasan`.

No caption under the title. While a lane filter, a status filter, or a non-empty search is narrowing the board, one line: `Filter Papan Tidak Mengubah Ringkasan.` It is absent otherwise. Counts stay the full stored list either way.

Group labels are the four status words, including Selesai when its count is 0, then `Servis` and `Konveksi` with their icons, then one row per month that actually has orders. Month text comes from the data, for example `Oktober 2026`. Do not invent `Desember 2026` to fill a gap, and do not write the acceptance numbers into the layout. A status row is not a month row: Selesai stays visible at 0.

Error: `Ringkasan Gagal Dimuat.` Retry icon: `Muat Ulang`.

The rows are not buttons and do not say “tap to filter”.

## Chrome

Theme icon: `Tema`. It has no other label.

Customer bar, once those phases exist: Status, Obrolan, Tema. Admin board: Ringkasan, Tema, Filter, Cari. Summary: Tema, and Tutup back to the board. Sign-in: Tema only.

Do not add a footer, a breadcrumb, or a command palette.
