# IMPLEMENTATION_PHASES.md — INFORSA STORE

One phase is one slice a later session can finish with care. A project-plan week is not a phase. “Build customer and admin” is not a phase.

Aris, kept in his words:

> lebih baik sempit lingkupnya per fase agar implementasi dapat terfokus dan full of care. Fase implementasi yang agak awal sudah menyentuh login, daftar pesanan, dan konfirmasi pesanan (jadwal minggu 2–3 di project plan).

Applied: login, the admin list, and both confirmations sit in the week 2–3 window. “Konfirmasi pesanan” is two slices. The customer ticket with the code is P4. The admin action that sets Dikonfirmasi or Ditolak is P7. Chat, the summary, and filter stay in week 4.

How to ask for the next session: name one phase id and nothing after it. Example: `implement P4`. The session prompt for that id is `implementation_plan/phase_prompts/P4.md` (same pattern for P0–P15). The agent stops at that phase’s check. It does not open the next id.

Status values: `todo`, `in_progress`, `done`, `blocked`. All of them start as `todo`.

Week 1 in the project plan is already documents: ERD, dummy data, visual spec. Do not reopen flowchart work as a coding phase. The 4–6 Dec progress report is a team submission, not a build phase. Do not upload anything to the Asah or Dicoding portal from a phase session.

The main path is demonstrable at the end of P8 (week 3): order, code, admin decision, lookup. P9 wires the model sentence the week 3 row also names. Week 4 does not move earlier.

Features 1–4 in the project plan (flowchart, ERD, the visual spec, and the dummy-data check) are already files. They are not coding phases. The short guide is P15, in the week 4 documentation window. Week 3’s “start the draft” is not its own phase.

## 1. Status board

| Phase | Name | Week | Status |
|---|---|---|---|
| P0 | Skeleton and tokens | 1 | `done` |
| P1 | Schema and seed | 2 | `done` |
| P2 | Home and catalog | 2 | `done` |
| P3 | Form and slot bench | 2 | `done` |
| P4 | Save and customer ticket | 2 | `done` |
| P5 | Admin login | 3 | `done` |
| P6 | Admin order list | 3 | `done` |
| P7 | Admin confirm and reject | 3 | `done` |
| P8 | Customer lookup | 3 | `todo` |
| P9 | Confirmation sentence | 3 | `todo` |
| P10 | Chat | 4 | `todo` |
| P11 | Main-path test | 4 | `todo` |
| P12 | PIC feedback | 4 | `todo` |
| P13 | Summary | 4 | `todo` |
| P14 | Search and filter | 4 | `todo` |
| P15 | Short guides | 4 | `todo` |

P13 is a plan decision about the calendar. Feature 9 in the project plan is wajib and “only after the wajib path is stable”. The week 4 row does not name the summary. It sits with the other after-stable work, not in week 3.

No phase builds payment, Instagram, WhatsApp, the live spreadsheet, a fifth status, RAG, a vector store, or Streamlit.

## 2. Phases

### P0 — Skeleton and tokens

| | |
|---|---|
| Week | 1 |
| Goal | `inforsa_store/web` and `inforsa_store/api` start. The skeleton tokens are not the current look. Mark colors stay off component fills. The dark page to build later is the graphite in `DESIGN.md`. |
| In scope | Vite + React, one Express process, `src/tokens.css` from `DESIGN.md` (`#F1CC01`, `#444BA3`, dark as the CSS default). README gains the two run commands. |
| Out of scope | Screens, PostgreSQL, FastAPI, seed, chat, any microplan 01–09 |
| Microplans | None. Read `DESIGN.md` for tokens only. Do not open 01–09. |
| Done when | `npm run build` in `web/` exits 0. `tokens.css` contains `#F1CC01` and `#444BA3`. Express answers `GET /api/pesanan` with `404` and `{ "error": "not found" }`, not a fake order. |
| Next | P1 |

### P1 — Schema and seed

| | |
|---|---|
| Week | 2 |
| Goal | The four CSVs sit in PostgreSQL in import order, plus one admin hash. |
| In scope | `seed/schema.sql`, `seed/load.mjs`, database `inforsa_store`. Rules in `ARCHITECTURE.md`. |
| Out of scope | Any screen. MySQL. Copying the CSVs into a second folder. |
| Microplans | None. |
| Done when | With `DATABASE_URL` and `ADMIN_PASSWORD` set in the shell, `node seed/load.mjs` exits 0 and a follow-up query prints `12 3 660 178`. If `psql` is still missing and PostgreSQL itself is missing, status is `blocked`. Do not swap databases. |
| Next | P2 |

### P2 — Home and catalog

The 4 Dec UI and the bench replan are scrapped. Rebuilt from `DESIGN.md`: home lanes, catalog rows, and Tema.

| | |
|---|---|
| Week | 2 |
| Goal | A student can open Servis or Konveksi and see that lane’s menu. |
| In scope | Home lanes and the catalog rows from `GET /api/layanan`. Tema works. Prices from `harga_rp`. |
| Out of scope | The order form, the bench, save, admin, chat, lookup. |
| Microplans | May touch `01-customer-home.md`, `02-catalog.md`, and the customer bar in `10-chrome-and-states.md`. Must not open 03, 04, 05, 06, 07, 08, 09. |
| Done when | In the browser, at 390px: Servis shows 8 rows, the first price is `Rp12.250`, the longest name wraps. Konveksi shows 4 rows. The page text has no “sample” and no “dummy” badge. A click on a row does not yet open a form. Dark is the default with no `data-theme`. Clicking Tema sets the light theme. Lanes are not filled with the mark colors. |
| Next | P3 |

Status and Obrolan are not drawn in P2. A control that does nothing is not shipped early. Status arrives in P8. Obrolan arrives in P10. Tema is the working icon.

### P3 — Form and slot bench

| | |
|---|---|
| Week | 2 |
| Goal | Both lanes can be filled. Servis can select one free slot. Nothing is saved yet. |
| In scope | Form fields, client validation, konveksi stepper, servis perangkat, the bench from `GET /api/slot`. Submit stays disabled and does not POST. |
| Out of scope | `POST /api/pesanan`, the ticket, admin. |
| Microplans | May touch `03-order-form.md` and `04-slot-bench.md`. Must not open 05–09. |
| Done when | `GET /api/slot?tanggal=2026-10-06` returns no `Dipesan` row and omits `S0015` and `S0021`. In the browser at 390px the bench opens on the later of today and 2026-10-05, moved to a weekday, not forced to 5 Oct. A taken intersection is a blank. Konveksi has Jumlah and no bench. Servis has no Jumlah. Servis `Kirim Pesanan` stays disabled until a free cell is selected, then enables, and a click does not POST. Konveksi `Kirim Pesanan` is enabled, and a click does not POST. The disabled description is `Pilih jadwal teknisi terlebih dahulu.` |
| Next | P4 |

### P4 — Save and customer ticket

| | |
|---|---|
| Week | 2 |
| Goal | The customer confirmation: a stored order and a code. This is not the admin confirmation. |
| In scope | `POST /api/pesanan`, server price, slot lock, the ticket in place of the form, the template sentence. |
| Out of scope | The model call (P9), lookup (P8), admin. |
| Microplans | May touch `03-order-form.md` (submit states) and the ticket half of `05-ticket-and-lookup.md`. Must not open the lookup panel, 06, 07, 08, 09. |
| Done when | A servis POST without a slot returns `400` and `Pilih jadwal teknisi terlebih dahulu.` and writes no row. A second order on the same slot returns `409` and `Slot sudah dipesan. Pilih slot lain.` A konveksi POST with jumlah 2 stores `total_harga_rp = harga_rp × 2` and `id_slot` NULL. The ticket shows `INF-YYMMDD-NNN` and the template. Killing nothing about a model still saves, because the model is not in this phase. A repeat send shows `Pesanan sudah terkirim.` |
| Next | P5 |

### P5 — Admin login

| | |
|---|---|
| Week | 3 |
| Goal | One staff login. Unsigned people do not see orders. |
| In scope | Sign-in screen, scrypt check, session cookie. After success the board shows the four status words and `Kosong` in each column, including Selesai. No cards. |
| Out of scope | Forgot password, registration, drag, filter, summary. |
| Microplans | May touch `07-admin-sign-in.md` and, only for the empty destination, the column headers in `08-status-board.md`. Must not open 01–06 or 09. |
| Done when | Empty fields show the two wajib sentences and do not call the server. A wrong pair shows `Nama pengguna atau kata sandi salah.` and sets no cookie. A right pair sets an httpOnly cookie. Opening `/admin` without a cookie shows Masuk. A signed-in visit skips the form. The order list route is P6, so this phase does not pretend to return 178 cards. |
| Next | P6 |

### P6 — Admin order list

| | |
|---|---|
| Week | 3 |
| Goal | The signed-in staff member sees the dummy orders in four columns. |
| In scope | `GET /api/admin/pesanan`, cards, counts in the headers, loading skeletons, `Kosong`. |
| Out of scope | Drag, the detail move rows, filter, search, summary. |
| Microplans | May touch `08-status-board.md` for layout, cards, loading, and empty. Must not implement the Drag, Filter, or Panel move sections. Must not open 09. |
| Done when | Reload the seed, then the header counts are Menunggu 15, Dikonfirmasi 146, Selesai 0, Ditolak 17. Those numbers come from the response. They are not string literals in the component. A card shows code, name, service, lane, and either a time plus technician or `× jumlah`. At 390px the columns stack in that same order. A failed list request shows `Papan Gagal Dimuat.` and `Muat Ulang`, not four `Kosong` columns. |
| Next | P7 |

### P7 — Admin confirm and reject

| | |
|---|---|
| Week | 3 |
| Goal | The admin sets Dikonfirmasi, Selesai, or Ditolak, by drag or by a move row. |
| In scope | `PATCH /api/admin/pesanan/:kode`, slot freed only for an order that had one, toasts, Urungkan. The grip is the six-dot drag cue, name `Pindahkan`. Keep the compact card. |
| Out of scope | Filter, search, summary, a fifth status, delete. |
| Microplans | May touch the Drag and Panel sections of `08-status-board.md`. Must not open the Filter section or 09. |
| Done when | Dragging a servis card to Ditolak sets the slot back to Tersedia and the toast is `Ditolak. Slot Dibuka Lagi.` Dragging a konveksi card to Ditolak leaves `slot_jadwal` unchanged and the toast is `Ditolak.` Dragging to Selesai leaves the slot Dipesan and the toast is `Selesai.` A same-column drop does not toast. Undo after someone else took the slot returns `Slot Sudah Diambil.` and the card stays Ditolak. Keyboard: Enter opens the panel; a move row changes status without a pointer. |
| Next | P8 |

### P8 — Customer lookup

| | |
|---|---|
| Week | 3 |
| Goal | The student checks the code and sees the status the admin set. |
| In scope | Status icon, the lookup panel, `GET /api/pesanan/:kode`. |
| Out of scope | Chat, a list of past orders, QR. |
| Microplans | May touch the lookup half of `05-ticket-and-lookup.md` and the Status icon in `10-chrome-and-states.md`. Must not open 06 or 09. |
| Done when | In the browser: submit a new order, confirm it as admin, look the code up, see Dikonfirmasi. An unknown code shows `Kode tidak ditemukan.` and clears the result. The six-step path runs with the template sentence, model still absent. |
| Next | P9 |

### P9 — Confirmation sentence

| | |
|---|---|
| Week | 3 |
| Goal | The model can write the sentence. The order still exists when it cannot. |
| In scope | `chat/main.py` with `POST /kalimat` only. Express calls it after commit. |
| Out of scope | The chat panel, a provider SDK, calling the model from the browser. |
| Microplans | May touch the sentence line in `05-ticket-and-lookup.md`. Must not open `06-chat.md`. |
| Done when | With model env vars missing, a POST still returns `201`, the row exists, and `kalimat` equals the template. With FastAPI stubbed to return a different sentence that keeps the order’s name and service, the ticket shows that sentence and no AI badge. A timeout still leaves the order saved. The handoff states the limit: the sentence is not a business decision, and a missing model leaves the template. |
| Next | P10 |

### P10 — Chat

| | |
|---|---|
| Week | 4 |
| Goal | The three basic questions get an answer. Anything else points at the contact person. |
| In scope | `POST /obrolan` on FastAPI and Express, the panel, the prepared sentences, the caption `Jawaban Otomatis.` |
| Out of scope | WhatsApp, a launcher bubble, summary, filter. |
| Microplans | May touch `06-chat.md` and the Obrolan icon. Must not open 08’s filter or 09. |
| Done when | Each of the three empty-state rows returns its prepared answer when the model is stopped, with the caption. A question about the weather returns the off-topic sentence and the page has no `wa.me` link. An empty composer does not request. Stopping FastAPI does not stop `POST /api/pesanan`. |
| Next | P11 |

### P11 — Main-path test

| | |
|---|---|
| Week | 4 |
| Goal | The six steps, the sentence fallback, and the chat fallback fail loudly if they break. |
| In scope | One script, `inforsa_store/api/check-path.mjs`, no test framework. Fixes for defects that script finds, inside the current behavior. Append the result to `inforsa_store/CATATAN_UJI.md`. That is the single test-and-feedback record the project plan asks for. |
| Out of scope | New screens, summary, filter, a fifth status. |
| Microplans | May touch a file only to fix a failure the script shows. Must not open a microplan to add a feature. |
| Done when | `node api/check-path.mjs` exits 0 against a freshly loaded seed plus one new servis order and one new konveksi order. It exits non-zero if a slot can be double-booked, if a konveksi row gains a slot, if lookup disagrees with the admin status, if a model outage rolls back the insert, if setting Selesai frees a servis slot, if a prepared chat answer is wrong, if `Jawaban Otomatis.` is missing on that fallback, or if the page or the payload contains `wa.me`. |
| Next | P12 |

### P12 — PIC feedback

| | |
|---|---|
| Week | 4 |
| Goal | The PIC can walk the six steps and then the chat. Feedback is written down. In-scope fixes are rechecked. |
| In scope | Append to `inforsa_store/CATATAN_UJI.md`. Four labels: function error, unmet need, suggestion, out of scope. Fixes only for function errors that stay inside the project plan. |
| Out of scope | Adopting the prototype, promising production, building a request the plan lists as out of scope. The business indicators in the use-case section K are not claimed. |
| Microplans | Whatever the in-scope fix touches. Nothing else. |
| Done when | `CATATAN_UJI.md` has the four labels filled from the session, and each function error marked fixed has been run again on that feature. If the PIC session has not happened, the phase stays `todo`. Do not invent feedback. |
| Next | P13 |

The demo order is the project plan’s test 6: the six steps, then the chatbot. Do not put a phone number in the note.

### P13 — Summary

| | |
|---|---|
| Week | 4 |
| Goal | Counts by status, by lane, and by month, matching the stored orders. |
| In scope | The summary screen, summed in the browser from `GET /api/admin/pesanan`. No new endpoint. |
| Out of scope | Charts, export, prediction, making a row into a filter. |
| Microplans | May touch `09-summary.md` and the Ringkasan icon. Must not open the filter section of 08. |
| Done when | Reload the seed first. The rows show Menunggu 15, Dikonfirmasi 146, Selesai 0, Ditolak 17, Servis 139, Konveksi 39, Oktober 2026 = 97, November 2026 = 81, and those figures are not literals in the component. After one confirm during the session, the summary follows the list. |
| Next | P14 |

### P14 — Search and filter

| | |
|---|---|
| Week | 4 |
| Goal | The additional admin filter, only because the wajib path already works. |
| In scope | Lane filter, status filter that dims other columns to 40% opacity, search on code, name, and service. |
| Out of scope | A search endpoint. Removing a dimmed column. Story points, avatars, an activity feed. |
| Microplans | May touch the Filter and search section of `08-status-board.md`. Must not open 09 except to keep the “filter does not change the summary” line true. |
| Done when | Choosing Ditolak leaves the other three columns in the DOM at 40% opacity, and a card can still be dragged onto one. Search `INF-261005-001` leaves that card and unmounts non-matches. `Keduanya` cleared by `Semua` restores the full board. The yellow square is on while a filter or a query is active. With that filter on, the summary still shows the full-set counts and the line `Filter Papan Tidak Mengubah Ringkasan.` |
| Next | P15 |

### P15 — Short guides

| | |
|---|---|
| Week | 4 |
| Goal | A person who has not used the prototype can follow it, and an operator can start it. |
| In scope | One file, `inforsa_store/PANDUAN.md`, Bahasa Indonesia, customer path and admin path. Run commands stay in `README.md`. |
| Out of scope | A second agent guide. The playbook and this phase file already exist. A phone number. |
| Microplans | None. Read them so the guide does not invent a step. |
| Done when | `PANDUAN.md` walks the six steps and the chat in order, names Selesai as a status the admin can set, says the data is dummy, and does not contain a payment step or a WhatsApp link. README’s run commands match the three processes that exist. |
| Next | None. The prototype’s planned build ends here. |
