# CONCEPT.md — INFORSA STORE capstone

Agent overview of the whole project. Visual rules live in `DESIGN.md`. Screen-by-screen look lives in `microplans/`. This file is the map: who it is for, what is in scope, and which rules the UI is not allowed to invent past.

Source of truth for scope and facts: `active_docs/` (project plan, interview and use case, ERD, dummy-data notes, logo). `reference_docs/` is a writing sample from another project. Do not import its content.

---

## 1. Identity

| | |
|---|---|
| Program | Asah 2026, Dicoding, supported by GoTo |
| Team | Wadai Cincin · A26-CS251 |
| UMKM | INFORSA STORE |
| Place | Sekretariat INFORSA, Lantai 2, Fakultas Teknik, Universitas Mulawarman, Samarinda |
| Field | Jasa: servis elektronik (handphone, laptop) and konveksi |
| Age of the shop | About 1–3 years, about 6–10 people |
| Customers now | Mahasiswa Unmul |
| Customers later | Masyarakat umum (not this prototype) |
| Title | Pengembangan Sistem Order dan Appointment Scheduling Berbasis Web untuk INFORSA STORE |
| Result | A demonstrable prototype on dummy data. Not a production system. |

The shop is found through Instagram. Orders go to a contact person on WhatsApp and are typed into a spreadsheet. Servis has no shared schedule between technician and customer. The priority they named is an order system and an appointment schedule, so a student can order without waiting for that reply.

UI language is Bahasa Indonesia. Documents for agents may be English. Status words, service names, and error sentences stay in the form the data notes already use.

---

## 2. People

| Person | Job on the prototype |
|---|---|
| Customer | Mahasiswa on a phone. Picks Servis or Konveksi, fills the order, picks a free slot when the service needs one, leaves with an order code, can look the status up later, can ask the chat basic questions. |
| Admin | Staff, usually on a laptop in the secretariat. Signs in, sees orders, moves a status, checks that the counts match the list. |
| Teknisi | Not a login. A name and a field (Laptop, Handphone, or both) on a slot. |
| Chat | Answers what the services are, how to order, and how scheduling works. Anything else points the student back to the contact person. It does not take the order by itself. |

The project plan’s main MVP user is the customer. Staff are the other necessary user. The interview’s “pengguna utama” line that says staff is the operational pain; the screen that has to feel like INFORSA is the one the student uses.

---

## 3. What “done” means for a demo

One path, shown with dummy data:

1. Customer opens the service home.
2. Customer chooses Servis or Konveksi and fills the order.
3. Servis only: customer picks a free technician slot.
4. The order is stored. The customer sees a confirmation and a code (`INF-YYMMDD-NNN`).
5. Admin sees that order and sets Dikonfirmasi, Selesai, or Ditolak.
6. Customer looks up the code and sees Menunggu, Dikonfirmasi, Selesai, or Ditolak.

Around that path, still in the plan once the path is stable: a short confirmation sentence produced from the order, a basic chat, an admin summary (counts by status, by lane, by period), and search/filter on the admin board.

---

## 4. Scope

### In

- Service catalog for both lanes, with price visible.
- Order form with the validation rules in the dummy-data notes.
- Slot picker. Taken slots cannot be taken again. A rejected order frees its slot. Selesai keeps the slot.
- Automatic save, confirmation screen, order code.
- Admin sign-in, order board, status change. The board has four columns: Menunggu, Dikonfirmasi, Selesai, Ditolak.
- Customer status lookup by code.
- Confirmation sentence on the confirmation screen (plain text, from the AI role).
- Chat for in-scope questions, with a prepared answer when the model is down.
- Admin summary whose numbers match the stored orders.
- Search and filter on the board (additional; same visual system when it is built). Search matches code, name, and service. A lane filter hides the other lane. A status filter dims the other columns instead of removing them, so a card can still be dragged.
- Phone and laptop. The customer path is designed at phone width first. The admin board is designed at laptop width first and must still be operable on a phone for the demo.
- Dark theme as the default, light theme as a full second theme. Same layout, different tokens.

### Out

- Online payment.
- Instagram, WhatsApp, or spreadsheet integration. The prototype is separate from all three.
- Push or automatic notifications.
- Quality control and compensation for a bad garment.
- Advanced analytics, sales forecasts, full financial reports.
- Real customer data, real technician schedules, production use.
- A complex model making business decisions. AI stays at the confirmation sentence and a simple chat.
- A fifth order status. Pending stays mapped to Menunggu. It is not a status in the prototype.

---

## 5. The two lanes

Both lanes are the business. The home screen gives them equal weight.

| | Servis | Konveksi |
|---|---|---|
| Needs a slot | Yes | No |
| Quantity | Always 1 | Integer ≥ 1 |
| Device | Handphone or Laptop, from the service | None |
| Price source | One `harga_rp` per row, from the INSERVICE sheet. Cleaning dan Repasta stays 42.000. Device subtype does not change the price | The four dummy prices in `layanan.csv`. Locked for the prototype. Not the shop’s real list |
| Examples | Eight rows. Pasang LCD, handphone mati total, virus cleaning, cleaning dan repasta, install ulang dan maintenance, install ulang + cleaning + repasta, ganti keyboard, kerusakan berat. Five are laptops | Kaos sablon, hoodie angkatan, kemeja/PDL, jaket komunitas. Four rows |

Total price is `harga × jumlah`, computed on the server. The customer never types the total. The screen may show a running total as a preview of that rule.

---

## 6. Rules the UI has to obey

From the ERD and the dummy-data notes. These are behavior, not visual style.

- Status is `Menunggu`, `Dikonfirmasi`, `Selesai`, `Ditolak`. New orders start at Menunggu. Selesai was locked on 4 Dec 2026. The cleaned seed is not remapped, so a fresh load has zero Selesai rows.
- Slot status is `Tersedia` or `Dipesan`.
- One active order per slot. Ditolak is the only status that gives the hour back. Selesai keeps it, so the bench does not offer that technician and hour to another student.
- Servis must have a slot. Konveksi must not.
- Slots in the dummy set: weekdays, 09:00, 11:00, 13:00, 15:00, three technicians, 5 Oct–18 Dec 2026.
- Name: required, 2–60 characters.
- Phone: required, stored as `08` plus 8–11 digits. `+62` / `62` are normalized to `0`.
- Service is chosen from the list, stored as `id_layanan`.
- Double submit is blocked after the first successful send.
- A slot conflict found at save time shows an error and asks for another slot. The first screen already hides taken slots; the server check still exists.
- Admin status change is allowed. The data note says “lewat tombol”. The visual spec adds drag between columns, and keeps an explicit move control in the detail panel so the button path still exists.
- Dummy reference counts, once that dataset is loaded: 178 orders; Menunggu 15, Dikonfirmasi 146, Selesai 0, Ditolak 17; Servis 139, Konveksi 39; October 2026: 97, November 2026: 81; 660 slots, 125 taken, 535 free. The summary must match the list. Do not hardcode these as copy.

Konveksi prices, technician names, and the slot grid are dummy. The catalog shows the konveksi prices that are already in `layanan.csv`. Servis names and prices come from the PIC’s sheet, one number per service (Cleaning dan Repasta at 42.000). A handphone and a laptop do not get a second price for the same row. Do not present dummy figures as the shop’s real books.

---

## 7. Stack, only as already chosen

The project plan already names the tools. Folder, endpoints, and the seed are in `implementation_plan/ARCHITECTURE.md`.

- React for the interface. Vue was the named fallback.
- Express for orders, storage, and the hop to the chat service.
- PostgreSQL for orders and slots. Dummy data only.
- FastAPI for the chat service. Flask was the named fallback.
- An AI API for chat answers and the confirmation sentence, with a template fallback when the API is down. The order still saves if the model fails.
- Python, pandas, and scikit-learn for the data-science work on the dummy set.
- GitHub, private. No secrets and no real customer data in the repo.

The chat model is called by the backend, not by the browser.

---

## 8. Where the other docs are

| Doc | Role |
|---|---|
| `CAPSTONE_PROJECT/PRODUCT.md` | Strategy for Impeccable: register, users, personality, anti-references, principles. |
| `CAPSTONE_PROJECT/DESIGN.md` | Visual system Impeccable loads. Same text as below. |
| `implementation_plan/DESIGN.md` | Same visual system, next to the plan. |
| `implementation_plan/microplans/` | One screen or shared component file each. |
| `implementation_plan/VISUAL_HUNT.md` | Archived. Wrong logo colors. Do not follow. |
| `implementation_plan/uiux-references/kanban4.md` | The one gathered reference: a board plus a detail side panel, drag to change status. Structure only. Do not copy its story points, avatars, or activity feed. |
| `active_docs/assets/logo_instore.jpg` | Color source of the mark only. Yellow and indigo are not component fills. Not copied into the app. |
| `active_docs/assets/instore_dark.svg` | Original of the dark mark. The app does not load this path. |
| `active_docs/assets/instore_light.svg` | Original of the light mark. The app does not load this path. |
| `inforsa_store/web/public/assets/instore_dark.svg` | Copy served as `/assets/instore_dark.svg`. Passed to the metallic logo on the dark theme, and before a choice. |
| `inforsa_store/web/public/assets/instore_light.svg` | Copy served as `/assets/instore_light.svg`. Passed to the metallic logo on the light theme, with the light treatment. No plate keeps the dark file in both themes. |
| `implementation_plan/ARCHITECTURE.md` | Running shape: processes, folders, tables, MVP endpoints, seed. |
| `implementation_plan/COPY_GUIDE.md` | On-screen Bahasa Indonesia. Error sentences stay as written in the dummy-data notes. |
| `implementation_plan/IMPLEMENTATION_PHASES.md` | One slice per phase. Status starts at `todo`. |
| `implementation_plan/IMPLEMENTATION_PLAYBOOK.md` | How an agent builds the one phase Aris names, on this machine. |
| `implementation_plan/phase_prompts/` | One session prompt per phase, `P0.md` through `P15.md`. |

Impeccable’s loader looks at the working directory. `PRODUCT.md` and `DESIGN.md` sit in `CAPSTONE_PROJECT/`. The Cursor workspace root is the parent folder `asah_dicoding`, which is not a monorepo, so `--target` from that parent does not select this folder. Run the context script with its working directory set to `CAPSTONE_PROJECT`. The same `DESIGN.md` text is also at `implementation_plan/DESIGN.md`. If the two diverge, fix them before building. The root copy is the one the loader reads.

---

## 9. Non-negotiable interface rules

From the product owner, binding on every screen:

1. **Icons replace the word on controls.** Filter, search, close, theme, chat, copy, summary, and the drag handle show an icon and no visible word. The word is the accessible name and the tooltip. Column titles, field labels, status names, and the two lane names stay words.
2. **Every action answers.** Hover, focus, press, selected, disabled, loading, error, and drag each have a visible change. Motion describes the state. It is skipped or reduced to a crossfade when the user asks for reduced motion.
3. **The screen has to be this shop.** A generic admin template, a generic booking template, or a generic card grid is a failed screen even if the data is correct.

---

## 10. Open points (do not design around a guess)

- Hosting is undecided. It does not change the visual system or the processes in `ARCHITECTURE.md`.
- The model provider is unnamed. A phase must not pick a vendor or add a provider SDK.
