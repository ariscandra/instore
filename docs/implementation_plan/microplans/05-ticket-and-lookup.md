# Ticket and lookup

The same ticket after a successful send, and again inside status lookup. Lookup is a panel on the current page, not a route.

## After send

The ticket replaces the form in that column: max 40rem, 16px from the edge, 390px. It is the acting panel. Light glass, dark metal, text on the solid backing. The ticket is not a press target. Padding 16px.

Top to bottom:

1. Lane name, `Servis` or `Konveksi`, with `Smartphone`, `Laptop`, or `Shirt`. No plate.
2. Order code, the largest line, JetBrains Mono, `INF-YYMMDD-NNN`. `Salin Kode` at the end of the row. Not specular.
3. Stored `nama_layanan`.
4. Servis: `Handphone` or `Laptop`. No jumlah. Konveksi: `Jumlah` and the stored digits. No perangkat and no slot.
5. A stored slot, servis only, once: `Senin, 5 Okt · 09:00 · Teknisi Raka (dummy)`, using the stored technician name as stored. Omit the line when nothing is stored.
6. Server total, mono, `Rp` plus a thousands dot.
7. The status word alone, same ink as the lane name. `Menunggu`, `Dikonfirmasi`, `Selesai`, or `Ditolak`. No chip.
8. The stored sentence, body, max 65ch. A null sentence omits the line. Seed rows are null. Do not invent one. The screen does not say AI and does not say a person typed it.

While the model thinks, only line 8 is a still bar. The code is already final. New orders already show `Menunggu`. Do not paint the template during the wait.

When the model fails, line 8 is this, with stored values in place of the braces:

`{nama_customer}, Pesanan {nama_layanan} Sebanyak {jumlah} Sudah Tercatat dan Sedang Diproses.`

Servis appends a space and `Jadwal: {Senin, 5 Okt} · {09:00} · {nama_teknisi}.` A later status change updates the status word only.

Copy success: the glyph is a check for 1.2s, then returns. Clipboard blocked: tooltip `Salin Manual.` The name stays `Salin Kode`. The control shakes once. Reduced motion does not shake.

Focus moves to the ticket. Tab lands on `Salin Kode`.

## Lookup

`Status` opens the panel. Below 800px it is a bottom sheet. From 800px it is a 400px sheet from the right. The sheet is the acting panel. The ticket inside it is the same stack, with no second shell.

Header `Cek Status` and `Tutup`. Label `Kode Pesanan`. Example `INF-261005-001` at 60% ink until the student types. `Cek` is the specular submit, a visible word, full width, 44px. An empty field disables it and shows no error.

Unknown code: `Kode tidak ditemukan.` The result clears. The field stays. Focus stays on the field.

The panel traps focus: `Kode Pesanan`, `Cek`, `Salin Kode` when a ticket is showing, `Tutup`. Escape, `Tutup`, or Status again closes it and returns focus to Status.

The sheet travels 240ms on its own transform. Reduced motion drops the slide.

## Thrown out

The rubber stamp, the rotated lane word, dashed perforation, a lane swatch, and a yellow `Cek`.
