# Chrome, icons, and motion

Shared by every screen. Tokens and the three pieces live in `../DESIGN.md`. Motion is CSS, except those three pieces, which are copied later from the local notes and not installed as a package.

## Bar

Sticky, solid, the page color, layer 30. Not glass. Padding 16px plus the top safe area. From 720px, one row. Below 720px the logo is its own row and the icons wrap. No tape, no sidebar, no footer, no breadcrumb, no command palette.

`MetallicPaint`, 32px tall, `color` `#ffffff`, transparent ground, `scale` above 0.6 until the mark fills that height, `mouseTilt` 0.2, `intro` once. Dark and no `data-theme`: `/assets/instore_dark.svg`, `lightMode` false. Light: `/assets/instore_light.svg`, `lightMode` true. Do not inline the SVG. Do not load it from `active_docs`.

Customer logo links to `/`, name `Beranda`, alt empty. Admin logo links to the board, same name. Sign-in has no shop bar: the mark and `Tema` are the first row inside the panel, and the mark is not a link, alt `INFORSA STORE`.

| Screen | Bar icons | Elsewhere |
|---|---|---|
| Home, catalog, order, ticket | `Tema`, then `Status` and `Obrolan` after their phases, in the order Status, Obrolan, Tema | Catalog `Kembali` is under the bar and goes to `/`. Form `Kembali` is inside the panel and goes to that lane’s catalog |
| Sign-in | none | `Tema` inside the panel |
| Board | `Ringkasan`, `Tema`, `Filter`, `Cari` | No Status. No Obrolan |
| Summary | `Tema`, `Tutup` | `Tutup` returns to the board and focuses `Ringkasan` |

`Status` and `Obrolan` toggle panels. They are not routes. Pressing the open icon again closes it. An open Status, Obrolan, or Filter, and a non-empty search, wear the glass edge or the metal rim. Not a yellow stamp. `Tema` is `Sun` on dark and `Moon` on light. The choice is stored on the device. It does not recolor lanes.

## Icons

44×44, radius 12px, transparent ground, stroke about 1.75, glyph about 20px. The word is the accessible name and the tooltip. Hover recolours in 120ms and adds no fill. Press scales to 0.97 in 140ms. Focus is the glass edge or the metal rim. Disabled is the ink at 60%. Busy is a 16px arc, 0.8s linear, static under reduced motion. Tooltip waits 400ms on hover and shows at once on keyboard focus. The tooltip is solid, not a second glass panel.

| Control | Lucide |
|---|---|
| Tema | `Sun` / `Moon` |
| Status | `ClipboardList` |
| Obrolan | `MessageSquare` |
| Kembali, Hari Sebelumnya | `ArrowLeft` |
| Hari Berikutnya | `ArrowRight` |
| Tutup, Hapus Pencarian | `X` |
| Salin Kode | `Copy`, then `Check` for 1.2s |
| Filter | `ListFilter` |
| Cari | `Search` |
| Ringkasan | `Rows3` |
| Pindahkan | `GripVertical` |
| Muat Ulang | `RotateCw` |
| Kurangi Jumlah / Tambah Jumlah | `Minus` / `Plus` |
| Password | `Eye` / `EyeOff` |

Visible-word primaries, specular, one per screen: `Kirim Pesanan`, `Masuk`, lookup `Cek`, chat `Kirim`. They do not wear the busy arc. `Mengirim` and `Memeriksa` are the labels.

A catalog or home-lane icon may tilt a few degrees under a fine pointer. A destructive or reject control shakes once. Copy failure shakes once and shows `Salin Manual.` No floating word: the check, or the next screen, is the answer. Errors do not celebrate. The system cursor stays.

## Motion

```css
--ease-out: cubic-bezier(0.2, 0, 0, 1);
--dur-hover: 120ms;
--dur-press: 140ms;
--dur-panel: 240ms;
```

Do not use `transition: all`. Do not animate width or height. A panel, sheet, toast, or search reveal uses transform and opacity. One toast. A newer one replaces it. Layers: dropdown 20, bar 30, side panel 40, toast 50, tooltip 60. Escape closes the topmost panel or popover.

Reduced motion drops travel, shake, the specular glide, the aurora drift, and the logo pour. Color, focus, and the selected edge remain.

## Thrown out

The 72px lockup, the dashed tape, the yellow stamp, the yellow square, offset-shadow press, and `--ease-bench`.
