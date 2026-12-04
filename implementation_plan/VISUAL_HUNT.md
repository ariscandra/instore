# VISUAL_HUNT.md — Archived hunting brief

**Superseded.** Do not use this file as the visual direction.

The palette in here was sampled from a monochrome export of the logo (white mark on black). That reading was wrong. The colored mark is `active_docs/assets/logo_instore.jpg`: yellow word `INFORSA`, indigo word `STORE`, yellow cart handle, indigo cart body. The normative visual system is `DESIGN.md`. The project overview is `CONCEPT.md`.

This file remains only as the earlier checklist of what to look at. The amber “solder stamp” hypothesis is withdrawn.

---

# Original brief

Status at the time of writing: brief for collecting references. Not a design spec.

Source of product truth: `active_docs/` (project plan, interview and use case, ERD, dummy data, logo). `reference_docs/` is only a reminder of how a design write-up can be sectioned. Its Liquid Glass / Ramp content belongs to another project and is not a direction for INFORSA STORE.

---

## 1. What the screen is for

INFORSA STORE is a student-facing service counter at Fakultas Teknik, Universitas Mulawarman: electronics repair and custom apparel (konveksi), found today through Instagram, ordered through a contact person on WhatsApp, written into a spreadsheet.

The prototype is a small website where a student can place an order without waiting for that reply, and where staff can see the order and confirm it. It is a demonstration prototype on dummy data, separate from Instagram, WhatsApp, and the live spreadsheet.

Two lanes share one counter:

| Lane | What the customer does | What the screen must show |
|---|---|---|
| **Servis** | Picks a repair, names the device, picks a free technician slot | Price, device (Handphone or Laptop), calendar of free slots |
| **Konveksi** | Picks a garment and a quantity | Price and quantity. No technician, no calendar |

Servis catalog (dummy, prices from the UMKM sheet): Pasang LCD Handphone, Handphone Mati Total, Virus Cleaning dan Pasang Baut Laptop, Cleaning dan Repasta Laptop, Install Ulang dan Maintenance Laptop, Install Ulang + Cleaning + Repasta, Ganti Keyboard Laptop, Service Handphone kerusakan berat.

Konveksi catalog (dummy prices, still to be confirmed with the PIC): Kaos Sablon Custom, Hoodie Angkatan, Kemeja atau PDL Custom, Jaket Komunitas.

Slots in the dummy set are weekdays, four start times (09:00, 11:00, 13:00, 15:00), three technicians. A taken slot cannot be picked. A rejected order frees its slot.

Order status words are fixed: **Menunggu**, **Dikonfirmasi**, **Ditolak**. Slot words: **Tersedia**, **Dipesan**. Order codes look like `INF-261005-001`.

People on the screen:

- **Customer** — a Unmul student, usually on a phone, used to Instagram and a fast reply. This is the main flow.
- **Admin** — staff at a laptop, scanning a list, confirming or rejecting. Same brand, denser layout.
- **Teknisi** — appears as a name on a slot, not as a separate app.
- **Chat** — answers basic questions (what services exist, how to order, how scheduling works). Anything outside that points back to the contact person. The chat panel is part of the look; the model behind it is out of scope here.

Success for the visual language: a student can tell this is INFORSA STORE in one glance, can finish an order on a phone without a tutorial, and the admin list feels like the same counter rather than a second, unrelated template.

---

## 2. Reading the logo

File: `active_docs/assets/inforsa-store-logo.svg`.

The SVG is a large embedded PNG, not a drawn vector. Sampled pixels are grayscale only. There is **no hue in the file** — no blue, red, or gold to lift out as a hex.

What is there:

- A black field with a white mark.
- Wordmark in two lines, `INFORSA` over `STORE`.
- Block letters: heavy, squared, even stroke, tight, stencil-like. Closer to a jersey number or a crate stamp than to a rounded startup wordmark.
- A geometric shopping cart on the left: thick bars, two circular wheels. Flat. No gradient, no gloss.

Consequences for the UI:

- The mark is the brand color. Black and white stay the bones of the interface.
- Pure `#000` as the page background makes the white logo sink into the page. On the dark theme, sit the logo on a true-black plate, or lift the page to a near-black so the plate still separates.
- On the light theme, the file as shipped (white art on black) cannot sit on white paper. Use a black-on-light version of the same mark, or keep the original lockup inside a black plate.
- Corners, icons, and type should lean toward that hard geometry. Large squircles, soft clay shadows, and glass panels fight the mark.
- One chromatic color is allowed, as a stamp. It is a complement we choose, not a color extracted from the file. If a colored version exists on Instagram, print, or a shirt, put one screenshot in the reference folder. That screenshot overrides the accent below.

Uncertainty: public Instagram colors were not verified in this pass. The accent in §3 is a proposal until that check is done.

---

## 3. Working palette

Direction to hunt against: **a night service counter.** Near-black bench, white stencil type, one solder-amber stamp. Dark is the default. Light uses the same hues, inverted, not a second brand.

Amber is the heat of a repair bench and the single print color on a black campus jersey. It is used the way a rubber stamp is used: the main button, the selected slot, the focus ring, one rule on the order ticket. It is not a background wash and not body text.

Amber must not double as the “waiting” status. If pending orders and the main button are the same yellow, the list becomes a wall of buttons. Pending stays neutral. Confirm and reject get their own hues.

### Dark (default)

| Token | Hex | Use |
|---|---|---|
| `canvas` | `#12110E` | Page. Warm near-black, slightly lifted from the logo field |
| `logo-plate` | `#000000` | Plate behind the white logo file |
| `surface` | `#1C1B17` | Cards, sheets, input fill |
| `surface-2` | `#26251F` | Nested row, table header |
| `hairline` | `#3A3832` | Borders. Prefer a line over a drop shadow |
| `text` | `#F4F3EE` | Titles and body |
| `text-muted` | `#A7A69E` | Hints, meta, prices in a secondary line |
| `accent` | `#F0B429` | Stamp fill |
| `accent-ink` | `#1A1408` | Text and icons on the stamp |
| `pending` | `#A7A69E` | Menunggu. Word and a neutral dot, not a yellow pill |
| `ok` | `#8FCB9B` | Dikonfirmasi, text or dot on dark |
| `ok-ink` | `#102116` | Text on a solid ok fill |
| `danger` | `#E7A09A` | Ditolak, text or dot on dark |
| `danger-ink` | `#2A1210` | Text on a solid danger fill |

Checked as rough WCAG pairs (relative luminance): white text on `canvas` ~17:1, muted text on `canvas` ~7.7:1, `accent-ink` on `accent` ~9.8:1, ok text on `canvas` ~10:1, danger text on `canvas` ~8.9:1. Amber as text on `canvas` also clears, but keep amber as a fill so it stays a stamp.

### Light

| Token | Hex | Use |
|---|---|---|
| `canvas` | `#F6F5F1` | Page. Neutral warm paper |
| `logo-plate` | `#F6F5F1` | Only if the mark is redrawn in `#141412`. Otherwise keep a `#000` plate and the white file |
| `surface` | `#FFFFFF` | Cards and inputs |
| `hairline` | `#E4E1D8` | Borders |
| `text` | `#141412` | Titles and body |
| `text-muted` | `#5E5D56` | Hints |
| `accent` | `#E0A11A` | Slightly deeper than the dark stamp so it holds on paper |
| `accent-ink` | `#1A1408` | Text on the stamp (~8:1 on `#E0A11A`) |
| `pending` | `#5E5D56` | Menunggu |
| `ok` | `#1F7A45` | Dikonfirmasi text on paper |
| `danger` | `#A33B32` | Ditolak text on paper |

Ink on light canvas is about 17:1. Muted on light canvas is about 6:1.

### Rules while you compare screenshots

- One accent. Servis and Konveksi are told apart by the word and a simple icon, not by a second brand color.
- Status colors are functional and duller than the stamp.
- Shadows stay short and low, or absent. Separation comes from the hairline and one step of surface.
- Do not introduce blue “because it is electronics” unless a real INFORSA color sample says so.
- Do not introduce purple, neon green, or a cream-and-terracotta palette. Those read as a generic template, not this mark.

Two alternates to hold up next to the logo, then drop if they lose:

| Alternate | When it would win | Risk |
|---|---|---|
| Oxide copper `#C46A3A` | The amber stamp feels like a warning triangle, and a shirt-print ink fits the konveksi half better | Can slide into a lifestyle look if the paper goes warm and the type goes serif |
| A single blue taken from a real INFORSA artifact | You find a colored logo or jersey in their posts | Invented “tech blue” with no artifact behind it |

Recommendation until a colored artifact shows up: stay with solder amber.

---

## 4. Type, shape, motion, cues

### Type

Two jobs. The display face echoes the stencil wordmark. The body face survives long Indonesian service names and form errors on a phone.

| Role | Character to look for | Faces worth screenshotting | Keep off |
|---|---|---|---|
| Display | Condensed, heavy, squared terminals, tight tracking | Big Shoulders Display, Anton, Bebas Neue, Oswald, Barlow Condensed, Teko | Script, soft rounded display, ultra-thin fashion serif |
| Body | Grotesk, open counters, clear at 16px | IBM Plex Sans, Geist, Schibsted Grotesk, Inter | The display face used for labels and errors |
| Code | Tabular, for `INF-261005-001` | IBM Plex Mono, Geist Mono | Decorative mono, faux terminal green |

Display is for the lane title and the ticket code’s label, not for every heading in the admin table. Body size on the phone stays at least 16px for inputs. Prices use the body face, tabular figures if the face has them.

The project-plan document asks for Inter on the PDF. That is a document rule, not a decision that the product must be Inter.

### Shape

- Controls and cards: about 6px radius. Tickets can go to 2px. Avoid 20px+ pills as the default shape.
- Icons: 1.5–2px stroke, geometric, same color as the text. One accent detail at most.
- The cart already lives in the logo. Do not repeat a cart icon on every button.
- Flat fills. A 1px hairline. No inner glow, no glass blur, no noise texture unless a reference proves a very fine grain helps the near-black field.

### Motion

Short and mechanical, like a stamp hitting paper.

- 140–200ms, ease-out. No overshoot, no bounce.
- Selected slot: fill changes to the stamp. Taken slots do not animate into being available.
- Status change: the word and the dot change. No confetti, no count-up.
- Screen change: opacity plus a few pixels of movement, or a plain cut.
- `prefers-reduced-motion`: state changes are instant.
- Skip particles, scroll-scrubbed hero scenes, WebGL, and liquid glass. Those belong to other briefs.

### Cues that should recur

- **Two doors, equal weight**, on the first customer screen. Servis and Konveksi are both the business.
- **Price visible** on the service row. Students decide quickly. Konveksi prices in the dummy file are still marked for PIC confirmation, so the layout should show a price without making the number a luxury centerpiece.
- **Slot bench**: a day, four times, technician name. Tersedia = outline. Dipesan = muted and not clickable. Selected = amber fill with `accent-ink`.
- **Ticket** after submit: order code in mono, service name, slot if any, status Menunggu, and the short confirmation sentence as a plain line on the ticket. The sentence is generated elsewhere; visually it is just a line of body text.
- **Status lookup**: one code field, then the same ticket.
- **Admin list**: same ink, same hairline, amber only on the confirm action. Reject is the danger color, not a second primary.
- **Summary counts** (by status, by lane, by day or month) use the same type and the same three status colors. A chart, if any, is a bar in those colors, not a new palette.
- **Chat**: a panel that asks like a person at the counter. No mascot, no round launcher that looks like a generic site plugin.

Phone first for the customer path: one column, primary action in the thumb zone at the bottom of the form. Admin can be a table from tablet width up, and a stacked list on a phone so the demo still works.

---

## 5. Screens to cover with references

Customer, phone width first:

1. Home with the two lanes and the logo.
2. Service list with price, and the split between a repair row and a garment row.
3. Order form. Servis asks for the device and then the slot. Konveksi asks for quantity and stops.
4. Slot grid, including a full day and a day with taken slots.
5. Field error (empty name, servis with no slot).
6. Confirmation ticket with a code like `INF-261005-001`.
7. Status lookup, including Ditolak.
8. Chat open, plus the reply that sends an off-topic question back to the contact person.

Admin, laptop width first:

9. Sign-in.
10. Order list with Menunggu / Dikonfirmasi / Ditolak visible at once.
11. Confirm and reject.
12. Filter by status or lane (later feature; still the same visual system).
13. Small summary: counts by status, by lane, by period.

For at least the home, the form, the slot grid, and the admin list, collect the **same screen in dark and in light**, or note that the reference is single-theme and we will extend it.

---

## 6. Search keywords

Use these as search phrases, Dribbble/Mobbin/Godly/Land-book tags, or font-specimen queries. Collect the screen, not the brand story around it.

**Mood (hold the logo next to these):** stencil wordmark, athletic block lettering, jersey typography, rubber stamp graphic, work order ticket, repair bench, night kiosk, black and white logo with one print color, campus merch catalog.

**Customer flow:** mobile service menu two categories, repair booking mobile dark, appointment time slot grid, disabled booked slot, order confirmation ticket number, order tracking code lookup, bottom-fixed primary button form.

**Admin:** dense order table dark sidebar-less, status filter chips, small operations summary, confirm reject row actions. Look for tools that feel like a counter ledger. Skip dashboards that are mostly charts and a purple sidebar.

**Type specimens:** “Big Shoulders Display specimen”, “IBM Plex Sans Indonesian”, “tabular figures order number”. Check that `Install Ulang, Cleaning, dan Repasta Laptop` does not overflow a card at phone width.

**Motion (short clips):** toggle chip select, segment control state change, list row status change. Note the duration if the clip shows it.

**Indonesian context, for familiarity only:** bengkel booking, servis HP price list, konveksi kampus catalog, kaos sablon order form. Take the information density and the trust cues (price, what device, how long the slot is). Leave the marketplace chrome.

Places that are useful as *patterns*, then restyled to this palette: a slot grid from a scheduling product, a receipt from a point-of-sale, a catalog row from a merch shop. The pattern is the reference. The skin of that product is not.

---

## 7. Skip list

Leave these out of the folder, or mark them `ignore` if they sneak in:

- Purple-on-white SaaS, glassmorphism, gradient orbs, 3D abstract shapes.
- Cream paper, high-contrast serif, terracotta. That is a different fashion.
- A full hacker terminal (green on black) as the whole UI. Repair is only half the shop; konveksi dies in that skin.
- Clinic-white scheduling pages used as the entire look. The slot grid pattern is welcome; the white hospital skin is not.
- Marketplace headers, Instagram UI clones, floating chat mascots.
- Stock photos of a technician with a wrench as the hero. The hero is the wordmark and the two lanes.
- Liquid glass, dotted editorial backgrounds, and highlighter-yellow from `reference_docs/DESIGN.md`.
- Any reference whose only lesson is “it looks expensive.” The user is a student placing a 12–175 ribu order between classes.

---

## 8. How to assemble the folder

Put files here:

```text
CAPSTONE_PROJECT/implementation_plan/visual_references/
  README.md
  01-mood/
  02-logo-in-situ/
  03-catalog/
  04-order-form/
  05-slots/
  06-ticket-status/
  07-admin/
  08-chat/
  09-type/
  10-motion/
  prompts/
  snippets/
```

`02-logo-in-situ/` is the important extra: the logo on a black plate, on a light plate, and any real-world colored use (Instagram avatar, story, jersey, stamp). Two to four images per other folder is enough. A pile of unlabeled shots is harder to synthesize than a short labeled set.

`README.md` in that folder, one line per file:

```text
05-slots/cal-dark-grid.png | https://… | keep: four-up time chips, taken state is filled not hidden | ignore: their blue
```

`prompts/` — prompts that produced a useful still. `snippets/` — small CSS or SVG you want considered, labeled hypothesis.

When you are done, say the folder is ready. The next pass reads that folder and writes `DESIGN.md` only: tokens, type, component recipes, motion, and light/dark rules. Still no architecture and no editorial copy.

---

## 9. Open point

One check changes the accent and nothing else in this brief: if INFORSA already prints or posts the mark in a color, that color replaces solder amber. The black-and-white structure, the two lanes, the ticket, the slot bench, and the separation of status colors from the stamp stay.
