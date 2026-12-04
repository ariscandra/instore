# ARCHITECTURE.md — INFORSA STORE

What the running prototype is made of. Visual rules stay in `DESIGN.md`. Screen behavior stays in `microplans/`. Words on screen stay in `COPY_GUIDE.md`. Phase order stays in `IMPLEMENTATION_PHASES.md`.

Three kinds of statement:

- **Fact** — written in the project plan, the interview and use case, the ERD, or the dummy-data notes.
- **Assumption** — already written by the team in `CONCEPT.md`, `DESIGN.md`, or a microplan.
- **Decision** — made in this file, for the MVP path only.

## Purpose

A student orders Servis or Konveksi on a phone. Servis includes one free technician slot. The order is stored. The student keeps a code. A staff member signs in, sees the orders, and sets Menunggu, Dikonfirmasi, Selesai, or Ditolak. The student looks the code up and sees that status.

The prototype runs on dummy data. It is for a demo, not for the shop’s real counter.

This architecture refuses:

- Online payment, including the DP note on the heavy handphone repair row. The screen shows `harga_rp` only.
- Instagram, WhatsApp, and the live spreadsheet. No deep link, no webhook, no channel bridge.
- Real customer data and real technician schedules.
- A status other than Menunggu, Dikonfirmasi, Selesai, and Ditolak. Raw “Pending” stays mapped to Menunggu. The cleaned CSV is not rewritten to invent Selesai rows.
- Production hardening: no Redis, no job queue, no ORM, no GraphQL, no second frontend, no component library, no monorepo tool, no vector database, no RAG stack, no Streamlit app. The worksheet’s wider Gen AI and dashboard checklist is not this prototype. The project plan already limits AI to one confirmation sentence and a basic chat.

Hosting is undecided (`CONCEPT.md` section 10). It does not change this shape.

## Stack

**Fact.** The project plan chooses React, Express, PostgreSQL, and FastAPI. Python, pandas, and scikit-learn are for the dummy-data work, which already produced the CSVs. Vue, Laravel or Django, MySQL, and Flask are named fallbacks only. Do not scaffold a fallback beside the primary.

**Fact.** The browser never calls the model. Express holds that hop. If the model is down, the order still saves and a prepared sentence is shown.

**Decision.** JavaScript, not TypeScript. Vite serves the React app. Express uses the `pg` driver, not an ORM. FastAPI is the only process that calls the model, so the key lives in one place. Express calls FastAPI. The project plan names FastAPI for the chatbot; the confirmation sentence uses a second route on that same process rather than a second model client.

**Decision.** No provider SDK and no LangChain. FastAPI uses the Python standard library (`urllib.request`) with a timeout against whatever base URL the team puts in the environment. The provider is still unnamed in the project plan.

**Decision.** No `react-router`, no Tailwind, no UI kit. Routes are a small path switch. Tokens are CSS variables taken from `DESIGN.md`. Icons are `lucide-react` (stroke 1.75). There is no custom SVG per catalog row. Type is self-hosted Schibsted Grotesk and JetBrains Mono, no font CDN. IBM Plex, Zilla Slab, and Archivo are out. Do not install a React Bits package. The metallic logo, the specular primary, and the home aurora are copied later from the local notes, only where `DESIGN.md` allows them. The hard offset shadow is the rejected bench and is not the elevation.

Pandas and scikit-learn are not runtime dependencies. Do not import them into Express or FastAPI.

## Processes

| Process | Where | Talks to |
|---|---|---|
| Browser | Vite, port 5173 | Express only |
| Express | `127.0.0.1:3001` | PostgreSQL, FastAPI |
| FastAPI | `127.0.0.1:8000` | Model HTTP API, when configured |
| PostgreSQL | Local database `inforsa_store` | Express only |

**Decision.** Ports above. CORS allows `http://localhost:5173` only.

FastAPI is created in the confirmation-sentence phase, then gains the chat route in the chat phase. It is not part of the skeleton.

On this machine (checked 4 Dec 2026): Node `v24.12.0`, npm `11.6.2`, Python `3.13.11`. `psql` is not on `PATH`. Do not switch to MySQL or SQLite because of that. The seed check uses `node` and `pg`. Installing PostgreSQL is Aris’s call.

## Folder

End state inside `inforsa_store/`. No root workspace file. Each process has its own manifest. Create a folder in the phase that first needs it.

```text
inforsa_store/
  README.md              # how to run. Already exists. Extend it, do not add a second run guide.
  handoff/HANDOFF.md     # one phase handoff, overwritten
  web/                   # React + Vite
    package.json
    index.html
    src/main.jsx
    src/tokens.css
    src/screens/
    public/assets/instore_dark.svg
    public/assets/instore_light.svg
  api/                   # Express
    package.json
    src/server.js
  chat/                  # FastAPI, one file
    main.py
    requirements.txt
  seed/
    schema.sql
    load.mjs             # reads the CSVs already in active_docs
```

Dependencies, and nothing else:

| Place | Packages |
|---|---|
| `web` | `react`, `react-dom`, `vite`, `lucide-react`. Schibsted Grotesk and JetBrains Mono are self-hosted files, not npm packages |
| `api` | `express`, `pg` |
| `chat` | `fastapi`, `uvicorn` |

`@vitejs/plugin-react` counts as part of Vite, not a second UI stack.

The two files under `web/public/assets/` are the marks the browser loads: `/assets/instore_dark.svg` on the dark theme (and before any choice), `/assets/instore_light.svg` on the light theme. No plate keeps the dark file in both themes. They are copies so a zip of `inforsa_store` still shows the logo. Do not inline the SVG markup. The originals in `active_docs/assets/` and `logo_instore.jpg` stay the design source. The JPG is not served. The bar lockup is 32px tall, as `DESIGN.md` specifies. The 72px letter lockup is the rejected one.

## Data

**Fact.** Tables: `layanan`, `pesanan`, `slot_jadwal`, `teknisi`, `admin`. Import order: layanan, then teknisi, then slot_jadwal, then pesanan.

**Fact.** Order status is Menunggu, Dikonfirmasi, Selesai, or Ditolak. New orders start at Menunggu. Slot status is Tersedia or Dipesan. One active order per slot: partial unique index on `pesanan (id_slot)` where `status <> 'Ditolak'`. That index treats Selesai as still holding the slot. A rejected order does not hold the slot. Servis requires `id_slot`. Konveksi must have `id_slot` NULL. `total_harga_rp` is `harga_rp × jumlah`, computed on the server. The customer never submits the total. One `harga_rp` per layanan. Konveksi uses the dummy prices already in `layanan.csv`. Servis does not grow a second price for device subtype.

**Fact.** The ERD’s `dikonfirmasi_oleh` line is optional, and the note says that without it admin is login only.

**Decision.** Do not create `dikonfirmasi_oleh`. One admin account is enough, and no screen shows who clicked.

**Decision.** Add one nullable column the ERD does not have: `pesanan.kalimat TEXT`. The confirmation sentence is stored once at create so lookup shows the same sentence. Status changes do not rewrite it. The status word next to it is the live part. The seed leaves `kalimat` null on the 178 rows. Lookup omits that line when it is null. It does not invent a sentence for them.

**Decision.** The dummy-data SQL is the starting script, with these mappings because the ERD and the CSV disagree:

- `butuh_jadwal` is boolean. CSV `Ya` / `Tidak` maps to true / false.
- `sumber_harga` is not a column. It stays in the CSV as documentation.
- `pesanan.csv` columns `jenis_layanan` and `nama_layanan` are not inserted. They are derived from `layanan`.
- Empty `id_slot` becomes NULL.
- `no_telepon` and `id_slot` are read as text.

**Fact.** Name: required, 2–60 characters, trimmed, then each word capitalized on save, not while typing. Phone: required, digits, `+62` / `62` normalized to `0`, then `08` plus 8–11 digits. Jumlah ≥ 1. Servis jumlah is 1 and is not an input. Kode is `INF-YYMMDD-NNN`, issued by the server. `tanggal_pesan` is the server’s date.

**Decision.** The server clock for the code and `tanggal_pesan` is `Asia/Makassar`. The next `NNN` is the max suffix for that date plus one, inside the insert transaction, retried if the primary key collides. No sequence table.

**Decision.** Any failed name uses the one sentence already written: `Nama wajib diisi.` Same for phone: one sentence. Do not invent a second message for “too long” or “too short”.

Create and reject run in one transaction. Servis create locks the slot row (`SELECT … FOR UPDATE`). If it is not Tersedia, respond with the slot-taken sentence and keep the form. On commit, set the slot to Dipesan. Reject sets the order to Ditolak and, only when that order had a slot, sets the slot back to Tersedia. A konveksi reject does not touch `slot_jadwal`. Setting Selesai does not touch `slot_jadwal`, so that technician and hour stay off the bench. Moving a rejected servis order back to Menunggu, Dikonfirmasi, or Selesai takes the slot again only if it is still Tersedia; otherwise the status stays Ditolak and the response is `Slot Sudah Diambil.`

The partial unique index is the race backstop. Do not add a trigger.

**Fact.** The project plan’s test says the admin confirms through the list, without edit or delete. **Decision.** Status is the only write on an existing order. No endpoint changes the customer’s name, phone, service, or quantity, and no endpoint deletes an order.

The executive summary names teknisi as a person who checks and confirms. The feature table, the six-step flow, the ERD, and `CONCEPT.md` give teknisi no account. **Decision.** Follow those: a technician is a name and a bidang on a slot, not a login.

## Screens

**Decision.** Paths, and no others:

| Path | Screen |
|---|---|
| `/` | Home, two equal lanes |
| `/servis`, `/konveksi` | That lane’s catalog |
| `/pesan` | Form; the ticket replaces it after a save |
| `/admin/masuk` | Sign-in |
| `/admin` | Board |
| `/admin/ringkasan` | Summary |

Lookup and chat are panels on the customer screens, not routes.

## Endpoints

Browser to Express. Express to FastAPI on localhost only. No route for payment, notification, Instagram, WhatsApp, or a status outside the four.

Search, filter, and the summary do not get routes. **Decision.** The admin list is 178 rows. The board filters in the browser. The summary sums that same full payload, so a board filter cannot change the totals.

| Method and path | Caller | Accepts | Returns |
|---|---|---|---|
| `GET /api/layanan?jenis=Servis\|Konveksi` | Catalog | `jenis` | `id_layanan`, `kode_layanan`, `nama_layanan`, `jenis_layanan`, `kategori_perangkat`, `harga_rp`, `butuh_jadwal` |
| `GET /api/slot?tanggal=YYYY-MM-DD` | Slot bench | A date | Tersedia rows only: `id_slot`, `jam_mulai`, `id_teknisi`, `nama_teknisi`, `bidang`. Dipesan is omitted |
| `POST /api/pesanan` | Order form | `nama_customer`, `no_telepon`, `id_layanan`, `id_slot` (null for konveksi), `jumlah` (forced to 1 for servis) | `201` and the ticket: kode, tanggal, nama, layanan, perangkat or jumlah, slot line or null, server total, status Menunggu, `kalimat`. `400` with a field sentence. `409` with `Slot sudah dipesan. Pilih slot lain.` |
| `GET /api/pesanan/:kode` | Status lookup | Kode in the path | The same ticket, or `404` with `Kode tidak ditemukan.` Does not list other orders |
| `POST /api/admin/masuk` | Sign-in | `username`, `password` | `200` and an httpOnly cookie, or `401` with `Nama pengguna atau kata sandi salah.` |
| `GET /api/admin/pesanan` | Board, and the summary which sums it | Cookie | Every order the card, the panel, and the summary need. `401` if no session |
| `PATCH /api/admin/pesanan/:kode` | Drag, or a move row | Cookie, `{ "status": "Menunggu" \| "Dikonfirmasi" \| "Selesai" \| "Ditolak" }` | The updated order. `409` and `Slot Sudah Diambil.` when the slot was freed and someone else took it |
| `POST /api/obrolan` | Chat panel | `{ "pesan": string }` | `{ "teks", "otomatis" }`. Express calls FastAPI. FastAPI may answer the three jobs. Anything else returns the off-topic sentence and does not get a free-ranging reply. Whitespace is not sent by the UI |

FastAPI, called by Express, not by the browser:

| Method and path | Accepts | Returns |
|---|---|---|
| `POST /kalimat` | The order facts (nama, layanan, jumlah, slot or null) | `{ "teks" }` or an error the Express side turns into the template |
| `POST /obrolan` | The student’s message | `{ "teks" }` or an error the Express side turns into the prepared sentence (`otomatis: true`) |

`POST /api/pesanan` saves and commits before it calls `/kalimat`. A model failure does not roll back the order. The stored `kalimat` is then the template from `COPY_GUIDE.md`.

There is no logout route. No screen has one.

There is no health route. A missing path returns `404` and `{ "error": "not found" }`.

## Admin auth

**Fact.** One basic login. Password stored as a hash. No self-registration. No forgot-password. The admin table has no dummy rows; the account is created at setup.

**Decision.** Username `admin`. The password is the environment variable `ADMIN_PASSWORD`, read at seed time, never written into the repo. Hash with `node:crypto` `scryptSync`: 16-byte salt, 64-byte key, stored as `scrypt:<salt hex>:<hash hex>`. Sign-in verifies that string. Do not add bcrypt. Session is a random id in a `Map` in the Express process, cookie `sid`, `httpOnly`, `SameSite=Lax`, about 12 hours. A restart logs the admin out. That ceiling is acceptable for one demo account. Do not add Redis to survive a restart.

Empty fields are stopped in the form with the two sign-in sentences. The server still rejects an empty or wrong pair with the single wrong-pair sentence. Do not say which field was wrong.

## Seed

**Fact.** Files on disk, next to the explanation (the notes say `csv/…`; this repo has no `csv/` folder):

- `active_docs/data_dummy/layanan.csv` — 12 services
- `active_docs/data_dummy/teknisi.csv` — 3 technicians
- `active_docs/data_dummy/slot_jadwal.csv` — 660 slots
- `active_docs/data_dummy/pesanan.csv` — 178 orders

`pesanan_raw.csv` and the xlsx are not imported.

**Fact.** When `pesanan.csv` is loaded unchanged, the acceptance counts are 178 orders; Menunggu 15, Dikonfirmasi 146, Selesai 0, Ditolak 17; Servis 139, Konveksi 39; October 2026: 97, November 2026: 81; 660 slots, 125 Dipesan, 535 Tersedia. These are a check against the database and the summary. Do not hardcode them in the UI. Do not edit the CSV so that old “Selesai” rows reappear. That mapping already happened, and the raw file is not re-imported.

**Decision.** `seed/load.mjs` reads those four CSVs in import order, replaces the prototype tables, and inserts the admin hash. It refuses to run if `ADMIN_PASSWORD` or `DATABASE_URL` is missing. It does not copy the CSVs into `inforsa_store/`.

## Environment names

`DATABASE_URL`, `ADMIN_PASSWORD`, `MODEL_BASE_URL`, `MODEL_NAME`, `MODEL_API_KEY`. Values stay out of git. A later phase may add `inforsa_store/.env.example` with empty values. Do not read a filled `.env` into a chat or a commit.

If the model variables are missing, Express does not call FastAPI. Orders still save. Chat still returns the prepared sentence.
