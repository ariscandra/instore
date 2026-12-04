# Summary

Counts from the same payload as the board. Not a landing screen. No hero number. No chart.

## Where

Opened from `Ringkasan`. `Tutup` returns to the board and focuses `Ringkasan`. One column at 1280px and at 390px. Page padding 16px. The page is solid. This screen has no glass panel. The metallic logo is the only chrome.

Bar icons: `Tema` and `Tutup` only.

## What is on it

Title `Ringkasan`, once, display type. When a lane filter, a status filter, or a non-empty search is narrowing the board, one quiet line: `Filter Papan Tidak Mengubah Ringkasan.` Absent otherwise, and it leaves no gap. Counts are always the full stored list.

Three stacks, 32px apart, no group titles. Each row is a hairline along the bottom, label at the start, count at the end, tabular. A row is not a button and not a stop.

1. `Menunggu`, `Dikonfirmasi`, `Selesai`, `Ditolak`. One ink. A count of 0 keeps the row.
2. `Servis` with `Wrench`, then `Konveksi` with `Shirt`. No plate.
3. One row per month that has orders, earliest first. The label comes from the data, for example `Oktober 2026`. A month with zero orders is absent. Do not invent a Desember row.

No fifth total row.

## States

| State | What is on screen |
|---|---|
| Ready | The three stacks |
| Filter or search on | The same full-list counts, plus the quiet line |
| Loading | The four status labels and both lane labels. Each count is a quiet block. No month row yet |
| No orders | Those six rows show 0. The month stack is absent |
| Error | The title stays. The stacks are not shown as zeros. `Ringkasan Gagal Dimuat.` Then `Muat Ulang` |

The screen paints in one step. Rows do not move.

## Check, not a literal

When `pesanan.csv` is loaded unchanged: status rows sum to 178 and read 15, 146, 0, 17. The 0 is Selesai. Servis 139. Konveksi 39. Oktober 2026 is 97. November 2026 is 81. If an order moves, the rows follow the live list. Do not write those figures into the component.

## Thrown out

A hero metric, a chart, lane swatches, and an always-on caption.
