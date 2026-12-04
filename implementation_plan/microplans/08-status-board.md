# Status board

Admin moves orders across four columns. A card opens a sheet. Drag commits the status. Unsigned visitors see sign-in.

## Width

1280px: four equal columns share the width and scroll inside themselves. Headers stick. 390px: the same columns stack, and each card shows its status word because the header can scroll away. Targets are at least 44px.

## Material

The page and the columns are solid. Cards are solid, radius 12px, hairline. They are not four glass panes. The detail sheet is the one glass panel in light and the one metal panel in dark. The filter popover and the toast are solid hairline layers, not a second glass.

Status words share one ink. No colored header. A lane is an icon, not a swatch: `Smartphone`, `Laptop`, or `Shirt` on a card. The filter’s Servis choice may use `Wrench`.

## Bar

Logo links to the board, name `Beranda`. Icons: `Ringkasan`, `Tema`, `Filter`, `Cari`. No Status. No Obrolan. No specular control.

## Columns

`Menunggu`, `Dikonfirmasi`, `Selesai`, `Ditolak`. The count is computed. Never paint 15, 146, 0, 17, or 178 into the component. A fresh seed shows Selesai at 0 and that column says `Kosong`. While a lane, a status, or a query is narrowing the board, the count reads visible then total, as `3 · 15`, both computed.

## Card

Grip `Pindahkan`, the six-dot drag cue, not a tab stop. Mono code. Customer, one line, ellipsis. Service, two lines, ellipsis. Lane icon and `Servis` or `Konveksi`. Then the hour plus the stored technician name, or `×` plus jumlah. Konveksi has no hour and no technician. One stop per card. The name is the code, then the customer, and at 390 the status word too. Enter opens the sheet. A pointer up inside 6px opens the sheet. Movement past 6px is a drag and does not open it.

## Drag

The lift is `translateY`. The edge marks the grabbed card and the insert line. The line does not flood the column. Same column: settle in 140ms, no PATCH, no toast. Another column, including one dimmed to 40%: PATCH, both counts update, settle in 240ms, toast for 5 seconds with `Urungkan`.

| Drop | Toast |
|---|---|
| Menunggu | `Menunggu.` |
| Dikonfirmasi | `Dikonfirmasi.` |
| Selesai | `Selesai.` |
| Servis that had a slot, to Ditolak | `Ditolak. Slot Dibuka Lagi.` |
| Konveksi, or any order with no slot, to Ditolak | `Ditolak.` |

Selesai does not free a slot. Ditolak frees a slot only when the order had one. Undo restores the previous status and, if that slot is still free, takes it again. If someone else took it: `Slot Sudah Diambil.` The card stays Ditolak. That sentence is also the 409 body. Any other refusal returns the card. Reduced motion: no lift and no throw. The edge still marks the grab. The drop still commits.

## Sheet

Not a modal. 400px from the right, full height, on a parent with no transform, filter, opacity below 1, or overflow hidden. No scrim. At 390px, a bottom sheet, 85vh. A handle dismisses it. That gesture is not the card drag. `Tutup` and Escape return focus to the card.

Contents: full customer name, lane icon and word, mono code with `Salin Kode`, full service name, servis perangkat and stored slot, or `×` and jumlah, server total, status word, the stored sentence only when one exists. Do not invent one. Move rows are the four status words, at least 44px. The current row is `aria-current` and does not PATCH. Another row uses the same toast and slot rules.

Copy success: check for 1.2s. Failure: `Salin Manual.` and one shake. Reduced motion does not shake.

Focus trap: `Tutup`, `Salin Kode`, then the four move rows.

## Filter and search

Popover, solid, not a sidebar. Lane: `Servis`, `Konveksi`, `Keduanya`. A lane choice hides the other lane’s cards. The columns stay. A status choice dims the other columns to 40% and does not remove them. A dimmed column is still a drag target and stays in tab order. `Semua` clears lane and status and does not clear the query. The selected choice and the Filter button wear the edge while a lane or status is on.

Search matches code, name, and service, case-insensitive substring. Placeholder `Kode atau Nama`. It expands by transform and opacity, not by width. Non-matches unmount. Clear is `Hapus Pencarian`. An emptied column says `Kosong`. `Cari` wears the edge while the query is non-empty.

## States

| State | What is on screen |
|---|---|
| Loading | Four headers, no counts, card-shaped blocks. Not `Kosong`. No stagger |
| Empty column | `Kosong` |
| Failed load | `Papan Gagal Dimuat.` and `Muat Ulang`. Not four empty columns |

## Thrown out

Story points, avatars, an activity feed, a yellow insert line, a left stripe, and colored column headers.
