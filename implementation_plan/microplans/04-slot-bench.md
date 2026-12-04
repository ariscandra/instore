# Slot grid

Free hours only, inside the servis form, on the same plate. Not its own glass panel. Not on konveksi. The customer never sees or hears `Dipesan`.

## Open day

Weekdays only, 2026-10-05 through 2026-12-18. Open the later of today and 2026-10-05, using the calendar date in Asia/Makassar. Saturday or Sunday moves forward to Monday. If that result is after 2026-12-18, open 2026-12-18. The student can still move through every weekday in the range, including days before today.

`Hari Sebelumnya` is disabled on 2026-10-05. `Hari Berikutnya` is disabled on 2026-12-18. The name stays while disabled. Friday moves to Monday, and Monday moves back to Friday. A step that would leave the range does not happen. No Saturday cell. No date picker.

The date is words, with no year: `Senin, 5 Okt`. Weekdays: Senin, Selasa, Rabu, Kamis, Jumat. Months: Jan, Feb, Mar, Apr, Mei, Jun, Jul, Agu, Sep, Okt, Nov, Des.

## What is on it

Day row: `ArrowLeft`, the date words, `ArrowRight`. The date is not a control. Both arrows are 44px.

A CSS grid, gap 8px, no horizontal scroll at 390px. Corner cell empty. Columns `09:00` `11:00` `13:00` `15:00`, in Schibsted Grotesk, tabular. Rows are always these three, `id_teknisi` order, even when the payload omits one. The name truncates. The tooltip and the accessible name keep the full string, including `(dummy)`. Bidang is the ink at 60% and may wrap.

- `Teknisi Raka (dummy)`, `Laptop`
- `Teknisi Dewi (dummy)`, `Handphone`
- `Teknisi Bagas (dummy)`, `Laptop dan Handphone`

A cell is a control only when that person and hour came back free. Every other intersection is empty: no control, no strikethrough, no gray fill. The columns still line up. The cell does not repeat the hour.

A free cell is solid, hairline, radius 12px, at least 44px. One chosen cell shows the glass edge in light and the silver rim in dark, transparent fill, the plate showing through. Not a yellow block.

Spoken name of a free cell: the hour, the full technician name, then `tersedia`. Chosen: the same, then `dipilih`.

## Keys

One tab stop for the grid. Tab from `Hari Berikutnya` lands on the chosen cell, or the first free cell. Reading order is Raka, Dewi, Bagas, and `09:00` through `15:00` inside each row, skipping blanks. Left and Right move along that order and stop at the ends. Up and Down move to the same hour on the next person who has that hour free. Enter selects and does not toggle off. Tab leaves to `Kirim Pesanan`. A day with no free cell has no grid stop.

## States

| State | What changes |
|---|---|
| Hover | The hairline recolours, 120ms, fine pointer only |
| Press | The cell scales to 0.97 and does not clear the choice |
| Day change | The grid’s opacity runs once, 240ms, on the grid, not on an ancestor of the glass. Selection and the conflict sentence clear. Send disables again |
| Conflict | That cell is removed. Under the grid only: `Slot sudah dipesan. Pilih slot lain.` The muted jadwal sentence returns. Focus moves to the next free cell, or to `Hari Berikutnya` if none remain |
| No free slot | Headers and the three names stay. `Tidak Ada Jam Kosong Hari Ini.` |
| Failed request | Keep the day. `Muat Ulang`. Do not use the empty-day line |

Choosing a cell enables `Kirim Pesanan`. Reduced motion keeps the chosen edge and drops the scale. The day change cuts or crossfades in no more than 140ms.

## Thrown out

Paper cells, a yellow selected block, a sunk shadow, a check icon, and a grayed booked card.
