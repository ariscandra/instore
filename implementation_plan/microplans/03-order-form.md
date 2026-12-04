# Order form

One column at 390px. The lane decides what sits under the phone field. No aurora. No ticket chrome before a save.

## Route

`/pesan?layanan=<id>`. No query goes to `/`. `Kembali` goes to `/servis` or `/konveksi`, not `history.back()`.

## What is on it

Bar: logo and `Tema`, as on the home. The page is solid.

One panel, max 40rem, 16px from the edge, padding 16px, radius 16px. Light glass with a solid plate `#F4F2EF` inside. Dark opaque metal `#19191b`. No ancestor of this panel gets `overflow: hidden`, opacity below 1, a filter, or a transform.

Inside, top to bottom:

1. `Kembali`, icon `ArrowLeft`.
2. The kept service, not a control: the catalog icon (`Smartphone`, `Laptop`, or `Shirt`), the stored name, and `harga_rp` as `Rp` plus a thousands dot.
3. `Nama`. Label above a solid field, 44px, radius 12px.
4. `Nomor Telepon`. Same field. The hint is the example inside the locked error.
5. Servis: read-only `Perangkat` (`Handphone` or `Laptop`), then the slot grid from `04-slot-bench.md`, then the muted jadwal sentence while no hour is chosen, then `Kirim Pesanan`.
6. Konveksi: `Jumlah`, minus, the number, plus. Then `Perkiraan Total` and `harga × jumlah`. Then `Kirim Pesanan`. No perangkat and no slot grid.

`Kirim Pesanan` is the only specular primary. It sits in the flow, full width, 44px. Steppers are not specular.

A failed service load keeps the bar and shows `Muat Ulang`. No hardcoded service.

## Rules

| Field | Rule | Error |
|---|---|---|
| `Nama` | Required, trimmed, 2–60. Do not capitalize while typing or with CSS. On a successful save, the first letter of each word is capitalized | `Nama wajib diisi.` |
| `Nomor Telepon` | On blur, a leading `+62` or `62` becomes `0`. Then `08` plus 8–11 digits | `Nomor tidak valid. Contoh: 081234567890.` |

Check on blur and on submit. An invalid send focuses the first bad field and does not send.

Servis has no `Jumlah`. The saved quantity is 1. No total preview. Konveksi minus is disabled at 1 and does not show `Jumlah minimal 1.` That sentence is only the server error, under `Jumlah`. Plus never disables. There is no maximum.

Servis with no chosen hour: `Kirim Pesanan` stays disabled. Its name stays. `aria-describedby` is `Pilih jadwal teknisi terlebih dahulu.`, shown at 60% ink, not as a danger error. Choosing an hour removes it and enables the button. Konveksi does not use that sentence. Its button starts enabled.

Sending: label `Mengirim`, disabled. A successful save capitalizes the name, then the panel leaves on opacity over 240ms. Height does not animate. The ticket screen replaces the form. A later send shows `Pesanan sudah terkirim.` and does not create another order.

A bad field shakes once, 140ms. Reduced motion drops the shake. The sentence stays.

## Focus

Beranda, Tema, Kembali, Nama, Nomor Telepon, then the lane controls, then Kirim Pesanan. The summary, Perangkat, Perkiraan Total, and the quantity readout are not stops.

## Thrown out

Yellow send button, yellow price, stamps, offset shadow, a fixed bottom button, ticket chrome before a save, and a wrench on a phone repair.
