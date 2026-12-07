# Admin sign-in

Staff only. The two fields and `Masuk`. No marketing panel.

## Who and width

Designed at 1280px, then a phone stack at 390px. Dark is the default. Unsigned `/admin` shows this screen. A session on `/admin/masuk` skips the form and shows the board.

## What is on it

The page is solid. No grid and no aurora. No shop bar.

One panel, the form. From 800px it is centered, max 24rem. Below 800px it is the same panel, 16px from the edges. Light glass, dark metal. Fields sit on the solid backing inside. No second blur.

Top row: `MetallicPaint` at 32px, and `Tema` at the end. One row at both widths. Dark default: `/assets/instore_dark.svg`, `lightMode` false. Light: `/assets/instore_light.svg`, `lightMode` true. Alt `INFORSA STORE`. Not a link. Not a sticker. Do not crop it square.

Then the title `Masuk`. Then `Nama Pengguna` (`autocomplete="username"`) and `Kata Sandi` (`autocomplete="current-password"`, hidden until the toggle). The toggle is a 44px icon, `Eye` then `EyeOff`. Names: `Tampilkan Kata Sandi`, then `Sembunyikan Kata Sandi`. It does not submit.

`Masuk` is the specular sign-in, column width, 44px. On the phone it clears the bottom safe area.

## Keys

Tab: Tema, Nama Pengguna, Kata Sandi, the toggle, Masuk. From 800px, focus starts on `Nama Pengguna`. Below 800px, focus stays put until a tap. Enter in the username moves to the password. Enter in the password, or on `Masuk`, submits.

## States

| State | What changes |
|---|---|
| Empty submit | Each trimmed-empty field shows its sentence. No request. `Nama pengguna wajib diisi.` `Kata sandi wajib diisi.` |
| Wrong pair | Both fields mark. One sentence under the button: `Nama pengguna atau kata sandi salah.` It does not say which field. No session |
| Sending | `Memeriksa`, `aria-busy`, width stays |
| Success | `/admin`. No welcome tour |

Errors do not shake and do not celebrate. Invalid fields use the theme ink, not a second danger hue.

## Thrown out

The indigo plate, the 72px and 96px lockups, a side-by-side brand band, a yellow `Masuk`, forgot-password, and registration.
