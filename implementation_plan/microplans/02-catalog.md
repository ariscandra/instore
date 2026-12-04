# Catalog

## Job

One lane’s real rows from `GET /api/layanan`, the stored name, the `Rp` price, and a way back. A small Lucide icon is enough.

## Who and width

Customer, 390px first. One lane per visit: `/servis` calls `GET /api/layanan?jenis=Servis`. `/konveksi` calls `GET /api/layanan?jenis=Konveksi`. Page padding 16px. `Kembali` is at least 44px and links to `/`, not `history.back()`.

## What is on it

No aurora. The page is the same solid as home.

1. The customer bar: logo and `Tema`, then `Status` and `Obrolan` after their phases.
2. `Kembali` on the solid page, under the bar.
3. One panel. Lane name first, title type, on the solid backing. Then that lane’s rows, one column, `id_layanan` order, 8px apart. Each row is a cell, radius 12px, padding 12px, at least 44px tall: a 20px icon, the stored name (wraps, no ellipsis), the price in JetBrains Mono.

The screen prints `nama_layanan` and `harga_rp`. It does not keep a private copy of the list. Cells are not each their own glass.

Icons from `kategori_perangkat`: `Handphone` uses `Smartphone`. `Laptop` uses `Laptop`, including the keyboard row, so those five share one icon. Konveksi uses `Shirt`. A laptop row is not a phone icon.

## States

| State | What changes |
|---|---|
| Hover, fine pointer | The row icon tilts a few degrees, 120ms |
| Press | That row scales to 0.97, 140ms |
| In flight | The lane title stays. Rows blank. `aria-busy`. No sentence |
| Empty JSON | `Layanan Belum Tersedia.` No row icon |
| Failed request | The lane title stays. No empty sentence and no stand-in rows. `Muat Ulang` retries the same `jenis` |
| Inert cell | Same paint. Not a link, not a tab stop. A catalog-first phase may ship this |

Reduced motion drops the tilt and the scale.

## Testable

Servis shows 8 rows, L01 through L08. Konveksi shows 4, L09 through L12. First servis price is `Rp12.250`. Cleaning dan Repasta Laptop stays 42000, shown `Rp42.000`. L08 shows `Rp250.000` and no down-payment note. A live row’s name is the stored name plus the price, and it opens `/pesan?layanan=<id_layanan>`. The long laptop name wraps. The page does not say sample or dummy.

Focus: Beranda, Tema, Kembali, then each live row. On failure, `Muat Ulang` replaces the rows as the stop.

## Strings

`Servis` or `Konveksi`. `Beranda`, `Tema`, `Kembali`, `Muat Ulang`, `Layanan Belum Tersedia.` Stored names stay stored.

## Thrown out

A custom SVG per row, a cloth unroll, a yellow price label, a chevron, a sample badge, a sticky colored plate, and a two-column drawing grid.
