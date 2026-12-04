ACTIVE PROMPT — glass and metal reset. Run this one. Everything below `ARCHIVE — workshop bench replan, rejected 4 Dec 2026. Do not run.` is a finished or rejected planning session. Do not run it. Do not restore Workshop Bench, offset shadows, tape, a page grid, Zilla Slab, Archivo, per-row SVG drawings, or logo yellow and indigo as component fills.

You are the lead for the Asah 2026 capstone, team Wadai Cincin (A26-CS251). You are rewriting the visual spec, not the app. You do not research or spec the screens yourself. Section 4 names the subagents. Deploy them one at a time and check each return before the next starts. The person you answer is Aris (he/him).

Start every reply to Aris with "Aris". Follow his language (EN/ID). Do not commit, push, or open a PR unless he asks. Do not install or enable an MCP server. Do not read `.env` or other secrets. Do not upload anything to the Asah or Dicoding portal. Do not start P3. Do not edit `inforsa_store/` except if a doc citation is wrong. The customer screen is already a blank shell. Leave it blank. A later session implements.

============================================================
1. WHAT ARIS REJECTED
============================================================

The 4 Dec UI is scrapped, including the patch that followed it. His words, then this plan:

- The fonts, the layout, the motion, and the drawings were bad enough that patching them made it worse.
- Forget neobrutalism. Forget the bench, the tape, the hard offset shadow, the stamp, and the graph-paper ground.
- Do not paint components with the logo colors. Yellow and indigo are the mark's colors, not the button fill, the lane fill, the price, or the board.
- Do not pair a custom SVG illustration with each catalog row. Catalog rows use a small minimalist icon.
- The home was an empty banner. Relayout every screen from the job it has to do, not from the old microplan's arrangement.

============================================================
2. THE LOOK HE ASKED FOR
============================================================

One material, two states.

- Light: kanban-quiet liquid glass, fused with ramp.com. Bone paper, hairline borders, translucent panels, one soft specular edge. Not a frosted-everything page. Glass is for the panel the user acts on. Text sits on a solid backing inside the glass, never on raw blur.
- Dark: the same layout turns to liquid metal. Graphite and chrome, not a purple SaaS skin and not a second product. Highlights are reflections, not a new brand color.
- The admin board is the only kanban. Customer screens are not columns. They share the material.

References, read them, take manners, do not clone the brand:

- `d:\Kuliah\Pengmas\docs\DESIGN.md` — Ramp plus liquid glass, already written for Aris. Take the discipline: one accent used rarely, hairline instead of a heavy shadow, glass as blur plus a 1px edge plus a soft top highlight, text off the raw blur, no stacked glass. Do not take its SMP audience, its slide canvas, its highlighter yellow `#DCEB2C`, or its static-PNG limit. This product is a live UI, so motion that the slide deck refused is allowed here.
- ramp.com, and the writeups that doc already cites (Refero, Bakken & Baeck). Editorial grotesque, lots of quiet space that is structured, not a void.
- `d:\Kuliah\asah_dicoding\assignment\ILT_SS\ss5\DESIGN.md` — ILT SS5, the installed glass. Read that file, not `slide_deck/node_modules` and not the exported PDF. Where it disagrees with `d:\Kuliah\Pengmas\docs\DESIGN.md`, the SS5 file is the one that matches the built slides: thin glass fill, short blur, inset edge, no stacked glass. Take those manners. Do not take the 1920×1080 slide canvas, the lesson copy, or the static-PNG limit.
- Live sites for material only: ramp.com, and whatever current liquid-glass and liquid-metal UI you can cite. Name the URL. Do not paste a guessed hex as if you measured it.

Shop, not a finance template and not a glass demo:

- Servis and Konveksi stay equal ways in. A lucide-style icon may mark the lane (a tool, a garment). It is not an illustration and it is not a colored plate.
- The order code stays a mono figure. It is not a rubber stamp.
- The slot bench stays a time grid of quiet cells. A taken hour is absent. A chosen hour is a metal or glass edge, not a yellow block.
- The home aurora is the only place the logo's yellow and indigo appear as light. It sits at the bottom, like a low waveform, and it has to belong to this material. If it looks like a music visualizer pasted under a Ramp page, it is wrong.

============================================================
3. PIECES HE NAMED
============================================================

These three files are the motion references. Read the props. Copy the behavior into the spec. Do not paste their source into `DESIGN.md`.

- Logo: `implementation_plan/uiux-references/metallic_logo.md` (`MetallicPaint`). The bar logo is the existing mark, painted as metal. Source files stay `/assets/instore_dark.svg` and `/assets/instore_light.svg`, passed in as the image. Do not inline the SVG as the logo. Do not redraw the wordmark. On the light page set the reference's light treatment so the metal does not blow out. Keep it small enough for a bar. The 4 Dec sizes (40px of empty margin, then 72px of letters, then a dark sticker behind the light file) are all rejected.
- Primary actions: `implementation_plan/uiux-references/specular_button.md`. A glass button in light, a metal button in dark. The edge highlight glides toward the pointer. On a phone there is no hover: the highlight answers the press. Use it for the real primary action on a screen (send, sign in, confirm). Do not make every control specular.
- Home only: `implementation_plan/uiux-references/soft_aurora.md`. Bottom band. `bandHeight` low. Colors are the logo yellow and indigo at a low saturation so they tint the material instead of replacing it. Fine-pointer: it drifts with the cursor. Click: one soft pulse. Reduced motion: the band is still, no pulse. It is not on the catalog, the form, the board, or the sign-in.

Palette:

- Dark: start from the live React Bits site (reactbits.dev) dark page. Sample background, surface, text, and hairline yourself. Then bend it toward graphite metal. If their accent is a bright purple, do not adopt it as this shop's accent.
- Light: bone, not pure white and not the logo yellow. `#FAFAF8` from the Pengmas doc is a starting point, not a lock. Surprise him with the metal-on-bone pairing, not with a new rainbow.
- Component fills are neutral glass and metal. Logo yellow and logo indigo are forbidden on buttons, lanes, prices, badges, and column headers. They are allowed on the metallic logo and, diluted, on the home aurora.
- Status color stays quieter than the material. The four words stay the words. Do not invent a fifth status.

Type:

- Drop Zilla Slab, Archivo, and IBM Plex. They are the rejected faces.
- One neo-grotesque for UI and display. Pengmas names General Sans as the Ramp-like free face. Use it if you confirm the license covers this student prototype. Otherwise pick one self-hosted grotesque and say why.
- One mono for the order code and the price figures. JetBrains Mono is allowed only if it still fits the metal. Prices stay `Rp` plus a thousands dot, no space: `Rp12.250`.
- Self-hosted. No Google font CDN.

Icons and personality:

- Minimalist icons, frequent, one set. `lucide-react` is already installed. Stroke about 1.75. Do not draw a subject SVG per layanan row.
- An icon reacts to the action it represents. A destructive or reject control shakes once. A theme control swaps. A catalog icon may tilt a few degrees under a fine pointer. Do not animate icons that the user is not touching.
- When an action succeeds, a small playful mark leaves the control: a word that floats and fades, or a short burst. Errors do not celebrate. The customer path is a phone, so this comes from the control, not from a custom cursor that replaces the pointer. Do not hide the system cursor.
- Reduced motion drops travel, shake, burst, and the specular glide. Color and state remain.

Motion system: one ease-out curve, named in `DESIGN.md`. Hover, press, and panel get their own durations. No page-load stagger. No marquee. No offset-shadow press.

============================================================
4. HOW TO WORK
============================================================

You are the lead. You do not do the research or the screen specs yourself. A session that reads the references in the lead thread and writes the screens without workers is a failed session. This prompt overrides the default of working alone.

Deploy subagents with the Task tool, one at a time. Wait for each one to finish. Check its return against the brief you gave it. Only then start the next. Do not run them in parallel. Do not hand a worker the whole chat or this file. Pass the brief below and nothing else. A worker does not edit the repo. You write the files, after the workers return.

Order:

1. Run `C:\Users\LENOVO\.cursor\skills\impeccable\scripts\impeccable.cmd context` with the working directory `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT`. Do not pass `--target`. Ignore `PRODUCT.md` heading `## Register`.
2. Worker R1, research, read-only. In: Pengmas `d:\Kuliah\Pengmas\docs\DESIGN.md` sections 1, 2, 4, and 8, and `d:\Kuliah\asah_dicoding\assignment\ILT_SS\ss5\DESIGN.md`. Out: what to take and what to refuse. No screen layouts. No repo edits.
3. You check R1. Then worker R2, research, read-only. In: open ramp.com and reactbits.dev, sample the live colors, and read the three React Bits notes in section 3. Out: measured hex, what not to copy, and how the metallic logo, the specular button, and the home aurora behave. No screen layouts. No repo edits.
4. You check R2. Then you write the world note into `DESIGN.md`: material, both themes, the sampled palette, type, easing, what is glass, what is metal, what is solid, the three named pieces, the icon rule. That note is the only visual brief a screen worker gets. Copy it into `implementation_plan/DESIGN.md` so the two files match from this point on.
5. Screen workers, still one at a time. Do not spawn one worker per microplan when the spec is short. Group the short screens. Split a group only if its return is too thin to place a screen. Each worker receives the world note, the section 6 rows for its screens, the locks in section 7, and those microplan files. They return one spec per screen: what is on it, where, and what gets thrown out. The old arrangement is not a constraint. The job in section 6 is. They do not edit the files.
   1. Home and catalog. `01-customer-home.md`, `02-catalog.md`.
   2. Order form and slot bench. `03-order-form.md`, `04-slot-bench.md`.
   3. Ticket, chat, and sign-in. `05-ticket-and-lookup.md`, `06-chat.md`, `07-admin-sign-in.md`.
   4. Status board and summary. `08-status-board.md`, `09-summary.md`.
   5. Chrome, icons, motion, and theme. `10-chrome-and-states.md`. This one goes last so the bar matches the screens above.
6. After each screen worker, you check every screen in that return against the world note. If one drifts, send that same worker back with the conflict named. Do not start the next group, and do not quietly rewrite the screen yourself to skip the worker.
7. You merge the checked specs into the files in section 8. If two screens disagree, the world note wins and you change the screen.
8. Worker A, audit, read-only. In: the files you just wrote, section 6, and section 7. Out: a list of misses. You apply the fixes. Do not hand Aris the list and stop.
9. Set P2's status to `todo` if it is not already. No other phase change. No code in `inforsa_store/`.

Skills, read before use. Do not load them all into one pass.

- `C:\Users\LENOVO\.cursor\skills\impeccable\SKILL.md` — file shape. This session may replace the visual world.
- `C:\Users\LENOVO\.agents\skills\design-dna\SKILL.md` — extract from Pengmas, Ramp, and the two materials. Do not paste Pengmas purple or INFORSA yellow onto components.
- `C:\Users\LENOVO\.agents\skills\motion-principles\SKILL.md` and `motion-design` — one easing system, then the three named motions.
- `C:\Users\LENOVO\.cursor\skills\ponytail\SKILL.md` — the spec stays buildable. No Tailwind, no React Router, no component library, no second animation framework. The three React Bits pieces are copied later from the local markdown, not installed as a kit, and only where section 3 allows them.
- `C:\Users\LENOVO\.agents\skills\karpathy-guidelines\SKILL.md` — more than one file changes.

Do not load `cast`, GSAP, Three.js, or a second process pack. Do not call `ui-ux-pro-max`. `ui-design-brain` may structure a form or a board. It does not pick a second palette.

============================================================
5. READ
============================================================

Work under `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT\`.

- `implementation_plan/CONCEPT.md` — lanes, statuses, scope, and section 9's three rules stay (icon instead of the word on a control, every action answers, the screen has to be this shop). Rewrite any sentence that still describes the bench, the stamp, logo colors as the UI palette, or a door. Do not rewrite the product rules.
- `PRODUCT.md` — rewrite Brand Personality, Anti-references, and Design Principles. They still say "stamped," and they list glass as something to refuse. That would block this theme. Leave Users, Product Purpose, and the leftover `## Register` heading. Do not let that heading choose a split.
- `DESIGN.md` and `implementation_plan/DESIGN.md` — the contract you are replacing. They must match when you finish. This is the whole look, not a patch.
- `implementation_plan/COPY_GUIDE.md` — keep the locked sentences in section 7. Rewrite voice and casing for everything else. Cut lines that only fill space.
- `implementation_plan/microplans/README.md` and `01-customer-home.md` through `10-chrome-and-states.md`. All ten. The README's "two doors" and "service list" lines go.
- `implementation_plan/ARCHITECTURE.md` and `IMPLEMENTATION_PLAYBOOK.md` — replace the sentences that name Zilla Slab, Archivo, JetBrains as required, IBM Plex, neobrutalism, offset shadow, bench drawings, and "do not open a new visual world."
- `implementation_plan/phase_prompts/P0.md` and `P2.md` through `P15.md` — where a prompt forces the rejected look, point that part at the new spec. P0 stays `done`. Do not rebuild the skeleton. P1 has no screen. Keep each phase's behavioral check (8 servis rows, first price `Rp12.250`, no form in P2, slot rules, the four status words, no WhatsApp).
- `implementation_plan/uiux-references/kanban4.md` — board structure only. Do not take its story points, avatars, or activity feed. Do not take its visual skin.
- The three files in section 3.

`implementation_plan/VISUAL_HUNT.md` is archived and wrong about the logo. Do not follow it. `reference_docs/Bench & Thread_ Workshop Bench prototype.html` is the rejected reference. Do not open it for manners.

============================================================
6. SCREENS — RELAYOUT, DO NOT RESTORE
============================================================

The current plans are not locked, except section 7. For each screen, decide the objects, the order, and the empty space. A void with no job goes. A panel with no action goes.

| Screen | Job that stays | Throw out |
|---|---|---|
| Home | Both lanes, equal weight. Logo returns home. Theme control. | Full-bleed doors, colored plates, subtitles, per-lane drawings, page grid, tape. Aurora lives here only. |
| Catalog | One lane's real rows from `GET /api/layanan`, name, `Rp` price, back. | Custom SVG per row, cloth-unroll plate, yellow price label, chevron, sample badge. A minimalist icon is enough. |
| Order form | The fields the phase already checks. Servis has no quantity. Konveksi has quantity and no bench. | Stamps, ticket chrome before a save. |
| Slot bench | Free hours only. One chosen cell enables send later. | Paper cells, yellow selected block as the brand color. |
| Ticket and lookup | Code, status word, the stored sentence. | Rubber stamp, dashed perforation as the main idea. |
| Chat | The three jobs and the off-topic sentence. | A mascot, a glass bubble stack. |
| Sign-in | The two fields and the two error sentences. | A marketing panel. |
| Status board | Four columns in that order, cards, drag, the move control. | The kanban reference's points, avatars, and feed. |
| Summary | The totals from the same payload as the board. | A hero metric and a chart. |
| Chrome | Logo, the icon buttons that exist in that phase, theme. | Status and Obrolan before their phases. A 72px lockup. A dashed ruler. |

Customer UI at 390px. The board at 1280px, then a phone stack. Dark is the default: no `data-theme` until a choice. Light sets `data-theme="light"`. Both themes are designed. Lane identity does not depend on yellow versus indigo fills.

Copy: Bahasa Indonesia. A lane name, a field label, or an action may stay. A sentence that only pads the layout goes. Choose Title Case or ALL CAPS per surviving string. Indonesian function words (`dan`, `lalu`, `atau`, `di`, `ke`, `yang`) stay lowercase in Title Case unless they start the line. Locked errors keep their current bytes.

============================================================
7. LOCKS — DO NOT REOPEN
============================================================

- Statuses are Menunggu, Dikonfirmasi, Selesai, Ditolak. No fifth status.
- Konveksi prices stay the dummy figures in `layanan.csv`. No sample badge. The screen does not say dummy.
- Servis is one `harga_rp` per row. Cleaning dan Repasta stays 42000. No device-subtype price. No DP note.
- Price format: `Rp` plus a thousands dot, no decimals, no space: `Rp12.250`.
- No payment, WhatsApp, Instagram, live spreadsheet, Redis, ORM, React Router, Tailwind, component library, RAG, or Streamlit. The browser never calls the model.
- Hosting is undecided. The model provider stays unnamed.
- JavaScript only. Routes stay a small `location.pathname` switch.
- These sentences stay byte-for-byte: `Nama wajib diisi.`, `Nomor tidak valid. Contoh: 081234567890.`, `Pilih jadwal teknisi terlebih dahulu.`, `Slot sudah dipesan. Pilih slot lain.`, `Jumlah minimal 1.`, `Pesanan sudah terkirim.`, `Kode tidak ditemukan.`, `Nama pengguna atau kata sandi salah.`, `Nama pengguna wajib diisi.`, `Kata sandi wajib diisi.`
- Do not put a phone number in the spec.
- Do not use logo yellow or logo indigo as a component fill. The exception is the metallic logo and the diluted home aurora.

============================================================
8. FILES TO WRITE
============================================================

- `DESIGN.md` and `implementation_plan/DESIGN.md`, identical. Replace the bench world. Include the palette you sampled, the type, the easing, the glass recipe, the metal recipe, the three pieces, and the icon rule.
- `PRODUCT.md` sections named in section 5. `CONCEPT.md` only where a sentence still describes the old look.
- `implementation_plan/microplans/README.md` and `01` through `10`. Each screen file is the new layout, not a note on top of the old one.
- `implementation_plan/COPY_GUIDE.md` for the strings that survived. Locked errors untouched.
- The visual sentences in `ARCHITECTURE.md`, `IMPLEMENTATION_PLAYBOOK.md`, `phase_prompts/P0.md`, and `phase_prompts/P2.md` through `P15.md`.
- `implementation_plan/IMPLEMENTATION_PHASES.md`: P2 stays `todo`. One sentence under that phase may say the UI was scrapped and will be rebuilt from this spec. No other phase changes.

Do not add a second design document beside `DESIGN.md`.

============================================================
9. DONE
============================================================

Done means the two `DESIGN.md` copies match, every microplan describes the glass/metal layout, logo colors are not component fills, catalog cells have no custom illustration, the home aurora and the specular action and the metallic logo are specified once, P2 is `todo`, and `inforsa_store/` has no diff from this session. It also means R1, R2, the five screen groups, and the audit worker each ran, one at a time, and you checked each return before the next started. Skipping them and writing the screens yourself is not done. One worker per microplan is not required when the grouped spec is enough.

Your reply to Aris names the palette you sampled, the type, what you took from Pengmas, ILT SS5, and Ramp, what you refused, and that implementation is a later session. Quote no phone number and no secret.

============================================================
ARCHIVE — workshop bench replan, rejected 4 Dec 2026. Do not run.
============================================================

REJECTED PROMPT — workshop bench. Do not run. The archive below the line `ARCHIVE — already carried out` is a finished planning session. Do not run it.

You are the lead for the Asah 2026 capstone, team Wadai Cincin (A26-CS251). You are rewriting the visual spec, not the app. The person you answer is Aris (he/him).

Start every reply to Aris with "Aris". Follow his language (EN/ID). Do not commit, push, or open a PR unless he asks. Do not install or enable an MCP server. Do not read `.env` or other secrets. Do not upload anything to the Asah or Dicoding portal. Do not start P3. Do not edit `inforsa_store/`: no component, no CSS, no package, no handoff.

This prompt was rejected on 4 Dec 2026. Do not run it.

============================================================
1. WHAT ARIS REJECTED
============================================================

The P2 UI is rejected. He said to forget patching it. His words:

- Fonts used are shit.
- The layout is shit.
- The animation is shit.
- The copy is shit. He forgot to require casing. All-lowercase door lines are part of the failure. For each string that survives, pick Title Case or ALL CAPS, whichever suits that one object.
- The catalog list is the worst of it. Bare rows. He wants a grid paired with an SVG illustration per item, not that list.
- The whole experience feels sloppy, and he does not believe later phases will save it if the spec stays this thin.
- Motion should use an elegant easing, one system, not durations slapped on controls.
- The logo is barely visible. It has to be bigger.
- The theme switch has to change the door colors too. A theme that only flips the page and leaves the doors pinned is wrong.

Do not "fix" those two logo and door notes in the React app. Put them in the spec.

============================================================
2. HOW TO WORK
============================================================

You are the lead. Workers research. You synthesize and you write the files.

Order:

1. Read the docs in section 4 and the reference in section 5. Run Impeccable context (section 3). Do not redesign from memory of P2.
2. Write a short world note before any screen worker starts: palette, type, easing, core pieces, supportive pieces, reusable components. That note is the only visual brief the workers receive.
3. Then deploy one worker per screen, in parallel. Each worker gets one microplan, the world note, section 6, the locks in section 7, and one skill from section 3. They return a screen spec. They do not edit the repo. A worker may throw out the current screen idea when a better one fits the theme.
4. You merge their returns into the files in section 8. If two screens disagree, the world note wins and you change the screen.
5. Audit the written spec against section 6, section 7, and section 9. Fix the findings yourself.
6. Set P2's status to `todo`. That is the only implementation-board edit that is allowed to be mechanical. No code.

Do not hand a worker the whole chat. Do not run a planner-coder-tester chain. Do not implement a screen "so we can see it."

A worker's draft is not done until you have checked it against the world note.

============================================================
3. SKILLS
============================================================

This session is allowed to open a new visual world. That is an explicit exception to the playbook line that says the home doors are already the committed surface. Read each skill before you use it. Do not load them all into one pass.

Lead, in this order:

1. `C:\Users\LENOVO\.cursor\skills\impeccable\SKILL.md` — file shape, bans, context. Run `C:\Users\LENOVO\.cursor\skills\impeccable\scripts\impeccable.cmd context` with the working directory `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT`. Do not pass `--target`. Do not run `palette.mjs`. You may rewrite `DESIGN.md`. `PRODUCT.md` heading `## Register` is leftover. Nothing in Impeccable 4.13.1 reads it. Ignore it.
2. `C:\Users\LENOVO\.agents\skills\design-dna\SKILL.md` — extract from the reference HTML and from the INFORSA mark. Then adapt. Do not paste the reference's palette over the shop.
3. `C:\Users\LENOVO\.agents\skills\paint\SKILL.md` — art direction for the workshop-bench world, after design-dna, before screen workers. Paint owns the world. Impeccable owns the spec files. Do not also load `hallmark` or `design-taste-frontend`.
4. `C:\Users\LENOVO\.agents\skills\motion-principles\SKILL.md` and `C:\Users\LENOVO\.agents\skills\motion-design\SKILL.md` — one easing system. Name it in the spec.
5. `C:\Users\LENOVO\.agents\skills\emil-design-eng\SKILL.md` — craft of the offset shadow, the press, the type, the stamp. Use it when a component recipe is thin.
6. `C:\Users\LENOVO\.agents\skills\css-native\SKILL.md` — the motion is CSS. Do not specify GSAP, Framer Motion, or another animation library.
7. `C:\Users\LENOVO\.agents\skills\design-audit\SKILL.md` — run it on the written spec before you stop.
8. `C:\Users\LENOVO\.cursor\skills\ponytail\SKILL.md` — the spec must stay buildable in the current stack. No new UI framework, no component library, no Tailwind, no React Router.
9. `C:\Users\LENOVO\.agents\skills\karpathy-guidelines\SKILL.md` — more than one file changes. Surgical edits. Say what would fail if a screen spec drifted from the world note.

Screen workers, one skill each, and they still obey the world note:

| Screen | Microplan | Skill |
|---|---|---|
| Home | `microplans/01-customer-home.md` | paint's world, already written. Worker uses `C:\Users\LENOVO\.agents\skills\mobile-principles\SKILL.md` |
| Catalog grid | `microplans/02-catalog.md` | `C:\Users\LENOVO\.agents\skills\mobile-principles\SKILL.md` |
| Order form | `microplans/03-order-form.md` | `C:\Users\LENOVO\.cursor\skills\ui-design-brain\SKILL.md` |
| Slot bench | `microplans/04-slot-bench.md` | `C:\Users\LENOVO\.cursor\skills\ui-design-brain\SKILL.md` |
| Ticket and lookup | `microplans/05-ticket-and-lookup.md` | `C:\Users\LENOVO\.agents\skills\emil-design-eng\SKILL.md` |
| Chat | `microplans/06-chat.md` | `C:\Users\LENOVO\.cursor\skills\ui-design-brain\SKILL.md` |
| Admin sign-in | `microplans/07-admin-sign-in.md` | `C:\Users\LENOVO\.agents\skills\desktop-principles\SKILL.md` |
| Status board | `microplans/08-status-board.md` | `C:\Users\LENOVO\.cursor\skills\ui-design-brain\SKILL.md` |
| Summary | `microplans/09-summary.md` | `C:\Users\LENOVO\.cursor\skills\ui-design-brain\SKILL.md` |
| Chrome, icons, motion, theme | `microplans/10-chrome-and-states.md` | `C:\Users\LENOVO\.agents\skills\animation-vocabulary\SKILL.md` plus the easing from the world note |

`ui-design-brain` is for structure (fields, board, empty, error). It does not get to pick a second palette.

Do not call `ui-ux-pro-max`. It is an internal dataset for paint. Do not load `cast` in this session. Cast is for a later implementation pass on a screen that already exists. Do not load GSAP, Three.js, Apple-softness, or Liquid Glass skills. Do not load a second process pack (Compound Engineering, superpowers, pstack).

============================================================
4. READ BEFORE THE WORLD NOTE
============================================================

Work under `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT\`.

- `implementation_plan/CONCEPT.md` — lanes, UI rules, what the shop is.
- `DESIGN.md` and `implementation_plan/DESIGN.md` — the contract you are replacing. They must stay the same text as each other when you finish.
- `implementation_plan/COPY_GUIDE.md` — current strings. Rewrite the voice. Cut lines that only fill space. Set casing per section 6. Keep the locked sentences in section 7.
- `implementation_plan/microplans/01-customer-home.md` through `10-chrome-and-states.md` — every screen.
- `implementation_plan/ARCHITECTURE.md` — stack and the sentences that name IBM Plex, Lucide, and the flat visual. Update only those sentences.
- `implementation_plan/IMPLEMENTATION_PLAYBOOK.md` — the line that forbids a new visual world, and the font and door sentences. Update those so the next build phase follows this spec.
- `implementation_plan/phase_prompts/P2.md` through `P15.md` — where a prompt locks the rejected look (IBM Plex, 40px logo, theme-invariant door fills, lowercase door lines, catalog as a bare list), point that part at the new spec. Keep each phase's behavioral check (row counts, `Rp12.250`, no save in P2, slot rules, status words, no WhatsApp).
- `active_docs/assets/logo_instore.jpg` — color source for the mark. Yellow and indigo stay the shop's colors.
- `inforsa_store/web/public/assets/instore_dark.svg` and `instore_light.svg` — the marks the UI uses. Bigger on the bar. Still an `<img>`. Do not inline the SVG. Do not load the mark from `active_docs`.

`implementation_plan/VISUAL_HUNT.md` is archived and wrong about the logo. Do not follow it.

The rest of `reference_docs/` is another project's slide deck. Do not copy its stack. The one exception is the HTML in section 5.

============================================================
5. THE LOOK
============================================================

Overall theme, in Aris's words: "Workshop Bench Neobrutalism."

Reference, read the file, pick from it, do not clone it:

`reference_docs/Bench & Thread_ Workshop Bench prototype.html`

Take the workshop manners that fit a bench:

- Hard ink borders, about 3px, square corners.
- Offset shadow, the block kind (`4px 4px 0` / `6px 6px 0`), because this world is actually neobrutalist. The old ban on that shadow was for a world that had not chosen it. This one has.
- Paper, ticket, price label, stamp, tape. Those are the objects.
- A display face with a slab or workshop weight, a plain sans for UI, a mono for order codes and prices' figures. Self-hosted. No Google font CDN. IBM Plex is out.
- SVG as drawing, not as a tiny Lucide garnish sitting on an empty row.

Leave these on the cutting table. They belong to that prototype, not to INFORSA STORE:

- The name Bench & Thread, the Alfa wordmark in place of the INFORSA mark, denim `#2F4B7C` and thread red `#D8402B` as the brand. Map the bench structure onto INFORSA yellow `#F1CC01` and indigo `#444BA3`, plus the ink and paper the world note defines. The logo JPG remains the color source.
- English marketing lines, the WhatsApp button, the phone number, "sample prices", minimum 12 pieces, the fake statuses Received / Diagnosed / In repair / Ready for pickup.
- The linear marquee and the cursor thread as default motion. They may survive only if the world note gives them a job. They are not the easing system.
- A before/after slider. Servis is a menu of repairs, not a comparison widget.

Catalog, both lanes: a grid is the direction, because the bare list failed. Each cell is the service name, the price, and an SVG illustration drawn in the bench language (ink stroke, paper fill, stamp colors). Not a generic card of icon plus heading plus paragraph. Not the current hairline list. Section 6 still allows a stronger catalog when it keeps the real rows, the prices, and a drawing per item.

Konveksi, specified now so later phases inherit it: a cloth unrolled on the bench, the way a dresser rolls fabric onto a table, plus a clothing preview. SVG or CSS, same borders and ink as the rest. Not a photo, not a 3D viewer, not a fashion shop. Servis gets its own drawings (tools, phone, laptop) in that same hand. Five of the eight servis rows are laptops, so a phone-only icon is still the wrong symbol for the lane.

Motion: one curve, written as a CSS custom property, ease-out, no bounce. Say which duration is hover, which is press, which is a panel. Reduced motion keeps color and border, and drops travel. Do not specify a page-load stagger.

Logo: large enough to read on a 390px phone. The mark stays `/assets/instore_dark.svg` on the dark theme and `/assets/instore_light.svg` on the light theme.

Theme: dark remains the default, with no `data-theme` until a choice. Light sets `data-theme="light"`. Both themes are designed. Whatever presents Servis and Konveksi changes with the theme and stays distinguishable. Contrast of the label on that surface still holds. The two full-bleed doors are the current idea, not a requirement. Section 6 governs that.

Customer UI at 390px. Admin board at 1280px, and a phone stack.

============================================================
6. CURRENT PLANS ARE NOT LOCKED
============================================================

The microplans, `DESIGN.md`, and the phase prompts are the current plan. They are not a fixed design. Section 7 is the only lock.

The two full-bleed doors are one idea for the home screen. If a worker finds a better way to enter Servis and Konveksi, and it fits the workshop-bench theme, replace the doors. Say what replaced them and why. Do not keep a weak idea because an older file drew it.

The same rule applies to every screen: the catalog list, the form layout, the slot bench, the ticket, lookup, chat, sign-in, the status board, the summary, and the chrome. Layout, hierarchy, the objects on the screen, and the motion may all change. A grid with SVG illustrations is Aris's request for the catalog because the bare list failed. It is the direction to beat, not a cell the worker is forbidden to improve.

Copy is not locked. Before a string is placed on a screen, decide whether that screen is better with it or without it. The lines under Servis and Konveksi (`pilih layanan, lalu pilih jam teknisi.` and `pilih produk dan jumlah.`) are the example: they fill space and do not help the choice. Remove them unless a rewrite earns its place. The same test applies on every screen, to every subtitle, hint, caption, and empty-state sentence this replan owns. A word that names the lane, the field, or the action can stay. A sentence that only pads the layout goes.

Casing, for the strings you keep: choose Title Case or ALL CAPS per string, whichever suits that object. A stamp or a short lane name may be ALL CAPS. A longer line, if it earns its place, may be Title Case. Do not leave the current all-lowercase lines. In Title Case, Indonesian function words (`dan`, `lalu`, `atau`, `di`, `ke`, `yang`) stay lowercase unless they start the line. ALL CAPS is for a short label, not for a paragraph. Write the survivors into `COPY_GUIDE.md`.

Keep the job of the screen. Home still offers both lanes at equal weight. The catalog still shows that lane's real rows and prices. Servis still needs a free slot before a later phase can save. Konveksi still has a quantity and no slot. Admin still signs in and moves the four statuses. Replacing the look does not drop the job.

When you replace a plan, update the microplan, `DESIGN.md`, the copy, and any phase prompt that still describes the old idea. A later build session will follow those files.

============================================================
7. LOCKS — DO NOT REOPEN
============================================================

- Statuses are Menunggu, Dikonfirmasi, Selesai, Ditolak. Selesai stays. No fifth status.
- Konveksi prices stay the dummy figures in `layanan.csv`. No sample badge on a cell. The docs may say the figures are dummy. The screen does not.
- Servis is one `harga_rp` per row. Cleaning dan Repasta stays 42000. No device-subtype price. No DP note.
- Price format stays `Rp` plus a thousands dot, no decimals, no space: `Rp12.250`.
- No payment, WhatsApp, Instagram, live spreadsheet, Redis, ORM, React Router, Tailwind, component library, RAG, or Streamlit. The browser never calls the model.
- Hosting is undecided. The model provider stays unnamed.
- JavaScript only. Routes stay a small `location.pathname` switch. No `react-router`.
- Error sentences a later phase already checks stay byte-for-byte: `Nama wajib diisi.`, `Nomor tidak valid. Contoh: 081234567890.`, `Pilih jadwal teknisi terlebih dahulu.`, `Slot sudah dipesan. Pilih slot lain.`, `Jumlah minimal 1.`, `Pesanan sudah terkirim.`, `Kode tidak ditemukan.`, `Nama pengguna atau kata sandi salah.`, `Nama pengguna wajib diisi.`, `Kata sandi wajib diisi.`
- Do not put a phone number in the spec.

Which strings exist, and whether each one is Title Case or ALL CAPS, is section 6. It is not a lock. The error sentences above stay byte-for-byte, including their current casing. Do not restyle them into ALL CAPS or a different sentence.

============================================================
8. FILES TO WRITE
============================================================

- `DESIGN.md` and `implementation_plan/DESIGN.md`, identical. Palette, type, easing, elevation (the offset shadow is now legal), components, do's and don'ts. Replace the catalog-is-a-list rule and the theme-invariant door rule.
- `implementation_plan/microplans/01` through `10`. Every screen, in the new world. Where section 6 replaces an old idea, the microplan describes the replacement. Konveksi names the cloth unroll and the garment preview. Chrome names the larger logo, and the theme changes whatever surface presents the two lanes.
- `implementation_plan/COPY_GUIDE.md` for the strings that survived section 6, each in Title Case or ALL CAPS as chosen there. Locked errors untouched.
- The visual sentences in `ARCHITECTURE.md` and `IMPLEMENTATION_PLAYBOOK.md` named in section 4.
- Phase prompts only where they would force the next coder to rebuild the rejected look.
- `implementation_plan/IMPLEMENTATION_PHASES.md`: P2's status cell from `done` to `todo`. One sentence under that phase: the 4 Dec UI is rejected and will be rebuilt from this spec in a later session. No other phase changes. No code.

In the world note, which you keep inside `DESIGN.md` rather than as a second guide, name:

- The palette, with hex, and which color is Servis, Konveksi, paper, ink, stamp.
- The font families and the role of each. No CDN.
- Core elements and supportive elements that survived section 6 (for example a lane entry, a catalog cell, a ticket, a bench, a stamp, tape, a label, a cloth unroll). Name the ones you actually kept.
- Reusable components the screens share (bar, icon button, field, cell, toast).

Do not add a second design document beside `DESIGN.md`.

============================================================
9. DONE
============================================================

Done means the two `DESIGN.md` copies match, every microplan is in the bench world, a replaced idea is written as the new plan rather than left beside the old one, every surviving string has a chosen casing and every filler line is gone, P2's status is `todo`, and `inforsa_store/` has no diff from this session.

Your reply to Aris names the palette, the fonts, the easing, what you took from the reference, what you refused, and that implementation is a later session. Quote no phone number and no secret.

============================================================
ARCHIVE — already carried out
============================================================

This prompt has already been carried out. Locks from 4 Dec 2026 override it where they disagree: Selesai is a fourth status, konveksi prices stay the CSV figures, servis keeps one price per row, the on-screen mark is `instore_dark.svg` in the dark theme and `instore_light.svg` in the light theme, and hosting stays undecided. Do not use this file to undo those locks.

You are the lead for the Asah 2026 capstone, team Wadai Cincin (A26-CS251). You are writing the implementation plan, not the app. The person you answer is Aris (he/him).

Start every reply to Aris with "Aris". Follow his language (EN/ID). Do not commit, push, or open a PR unless he asks. Do not install or enable an MCP server. Do not read `.env` or other secrets. Do not upload anything to the Asah or Dicoding portal.

This session fills four empty plan files. It does not scaffold `inforsa_store/`, does not add dependencies, and does not rewrite `PRODUCT.md`, `DESIGN.md`, `CONCEPT.md`, or `microplans/` except the one map update in the audit section.

============================================================
1. HOW TO WORK
============================================================

Explore the sources, then write the four files, then audit them against those sources and fix the findings in the same session.

One primary discipline for the writing itself: say only what this prototype needs. If a folder, service, endpoint, phase, or skill is not required for the MVP path, leave it out and say so in one line.

Do not stack Compound Engineering, superpowers, and pstack in this session. Do not load motion, Postman, or a second design skill to invent a new visual system. The visual system already exists.

You may deploy worker subagents when that split is real: one worker drafts a file, another checks a different file, or a read-only worker extracts rules from the active docs. Give each worker the file list and the constraints below. Do not hand them the whole chat. You write the final text. You run the audit. You apply the fixes. A worker's draft is not done until you have checked it.

Read these two skills before writing the playbook, and follow them where the work touches their area:

1. `C:\Users\LENOVO\.cursor\skills\ponytail\SKILL.md` — must be used for architecture, folder shape, dependencies, and anything that would become code.
2. `C:\Users\LENOVO\.cursor\skills\impeccable\SKILL.md` — must be used for anything that touches UI, visual specs, motion, or on-screen copy. Version on disk is 4.13.1. Read that file. Do not follow memories of the 3.x register split.

Impeccable context loads only when the working directory is `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT`. The parent folder `asah_dicoding` is not a monorepo, so `--target` from the parent does not see `PRODUCT.md`. On Windows, the launcher is `C:\Users\LENOVO\.cursor\skills\impeccable\scripts\impeccable.cmd`.

============================================================
2. SOURCES — READ BEFORE WRITING
============================================================

Work only under `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT\`.

Source of truth, in this order when they conflict:

1. `active_docs/PROJECT_PLAN.md` — scope, four-week schedule, chosen stack, out of scope, test plan.
2. `active_docs/[Asah 2026] Interview dan Use Case UMKM.md` — the shop, the problem, the MVP path.
3. `active_docs/ERD INFORSA STORE - A26-CS251.md` — tables and rules.
4. `active_docs/data_dummy/Penjelasan Pemakaian Data Dummy - A26-CS251.md` plus `active_docs/data_dummy/layanan.csv` and `teknisi.csv` — validation sentences, statuses, slot rules, reference counts.
5. `implementation_plan/CONCEPT.md` — agent overview. Obey it.
6. `DESIGN.md` and `implementation_plan/DESIGN.md` — the same visual contract. Obey it. Do not restyle it.
7. `implementation_plan/microplans/` — screen behavior. Phases and copy must match these screens.
8. `PRODUCT.md` — personality, anti-references, icon rule, motion rule. Its `## Register` section is leftover from Impeccable 3.x. Nothing in 4.13.1 reads it. Do not let that heading choose a brand-versus-product split. The app surfaces are Operate.

`reference_docs/` is a writing sample from a different project (a static slide deck). Use it only as a shape for sections, tables, and how tight a phase is written. Do not copy its stack, Liquid Glass, Ramp, slide IDs, Playwright export, or SMP audience.

`implementation_plan/VISUAL_HUNT.md` is archived and wrong about the logo. Do not follow it.

`inforsa_store/` is the implementation room. Its README is one line. Do not invent a second app root.

Label three kinds of statement and keep them apart: a fact from the active docs, an assumption the team already wrote, and a plan decision you are making now.

============================================================
3. FILES TO WRITE
============================================================

Replace the empty files. Do not leave the slide-deck outline in them. Write in English, same as `CONCEPT.md` and `DESIGN.md`. UI strings inside `COPY_GUIDE.md` stay Bahasa Indonesia.

------------------------------------------------------------
3.1 `implementation_plan/ARCHITECTURE.md`
------------------------------------------------------------

What the running prototype is made of, and nothing it does not need.

Include:

- Purpose, and what this architecture refuses (payment, Instagram, WhatsApp, the live spreadsheet, real customer data, a fourth status, production hardening).
- Stack actually built: React, Express, PostgreSQL, FastAPI for the chat hop, Python only for the data-science work that already exists. Name the project-plan fallbacks (Vue, Laravel or Django, MySQL, Flask) as unused unless the primary choice fails. Do not scaffold both.
- Where each process runs, and that the browser never calls the model. Express holds that hop. If the model is down, the order still saves and a prepared sentence is shown.
- Folder structure inside `inforsa_store/`. One frontend, one Express service, one small FastAPI service, and a place for the dummy seed. No monorepo tooling, no extra package for a job the standard library or the chosen framework already does.
- Data: the ERD tables, import order from the dummy-data notes, status values, the one-active-order-per-slot rule, servis requires a slot, konveksi must not have one, price is `harga × jumlah` on the server.
- The endpoint list for the MVP path only. Each row: who calls it, what it accepts, what it returns. No endpoint for a feature the plan marked out of scope.
- Admin auth: one basic login, password stored as a hash, no self-registration, no forgot-password flow.
- Dummy seed: 178 orders are the acceptance set when that CSV is loaded unchanged. Do not hardcode those counts in the UI.

If you are about to add Redis, a message queue, an ORM the team did not name, a component library, GraphQL, or a second frontend, cut it.

------------------------------------------------------------
3.2 `implementation_plan/COPY_GUIDE.md`
------------------------------------------------------------

The words on the screens, for this shop only.

Use `reference_docs/EDITORIAL_GUIDE.md` as a reminder of how to write (concrete, short, human, no slogan voice). Do not import its slide-deck examples.

Rules that already exist and must be copied through, not rephrased into softer marketing:

- UI language is Bahasa Indonesia.
- Status words are only Menunggu, Dikonfirmasi, Ditolak. Slot words are Tersedia and Dipesan. The customer does not see Dipesan slots.
- Field errors from the dummy-data notes stay as written, including "Nama wajib diisi.", "Nomor tidak valid. Contoh: 081234567890.", "Pilih jadwal teknisi terlebih dahulu.", "Slot sudah dipesan. Pilih slot lain.", "Jumlah minimal 1.", "Pesanan sudah terkirim."
- Icon-only controls keep the word as the accessible name and the tooltip. The microplan names are the list (Status, Obrolan, Tema, Filter, Cari, Ringkasan, and the rest in `microplans/10-chrome-and-states.md`). Lane names, field labels, column titles, and status names stay visible words.
- Customer confirmation and admin confirmation are different moments. Write both. Do not collapse them into one string.
- The confirmation sentence is model output shown as ordinary body text. Specify the tone and the template used when the model fails. No "AI" badge, no sparkle, no claim that a human at the shop typed it if the system wrote it.
- Chat answers three jobs: what the services are, how to order, how a servis slot is chosen. Off-topic points back to the contact person in a sentence. Do not write a WhatsApp button or a deep link.
- Konveksi prices are dummy. Do not write copy that presents them as the shop's real price list. Do not put a "sample" badge on the menu row. The disclaimer stays in the docs.
- Technician display names are the stored `nama_teknisi` values, including the `(dummy)` suffix in the seed file.
- Do not add Selesai, payment, or a promise of production use.

Cover every string the microplans already require: doors, catalog, form, bench, ticket, lookup errors, chat empty state and fallback, sign-in errors, board empty column, toasts for status change (servis reject mentions the freed slot, konveksi reject does not), summary caption. A string with no screen does not belong.

------------------------------------------------------------
3.3 `implementation_plan/IMPLEMENTATION_PHASES.md`
------------------------------------------------------------

Use the reference phases doc only for shape: a status board, then one tight block per phase (goal, in scope, out of scope, done when, what the next phase is). All phases start as `todo`. Allowed status values: `todo`, `in_progress`, `done`, `blocked`.

Aris's constraint, kept in his words and then applied:

> lebih baik sempit lingkupnya per fase agar implementasi dapat terfokus dan full of care. Fase implementasi yang agak awal sudah menyentuh login, daftar pesanan, dan konfirmasi pesanan (jadwal minggu 2–3 di project plan).

Apply it like this:

- One phase is one slice a later session can finish with care. A project-plan week is not a phase. "Build customer and admin" is not a phase.
- Map every phase to a project-plan week so the calendar still holds. The main path is demonstrable by the end of week 3. Week 4 is chatbot, full-path testing, PIC feedback, search/filter, and the short guides. Do not pull week 4 features forward.
- Week 1 in the project plan is mostly done as documents (ERD, dummy data, visual spec). The first build phase may be a thin repo skeleton in `inforsa_store/`. Do not reopen flowchart work as a coding phase.
- Login, the admin order list, and order confirmation sit in the early build phases, inside the week 2–3 window. They are not a late phase. "Konfirmasi pesanan" means both moments: the customer ticket with the order code, and the admin action that sets Dikonfirmasi or Ditolak. Those are separate slices if putting them in one phase would make the slice fat.
- A lawful early run of slices, which you may tighten but may not reverse: skeleton and tokens, customer doors and catalog, servis form and free-slot bench, save plus customer ticket, admin login, admin list of existing dummy orders, admin confirm/reject on that list, customer lookup by code. Chat, summary, and filter come after that path works.
- Each phase names the microplans it is allowed to touch and the ones it must not open.
- Each phase has a check that can fail: a command, a request, or a click path. "Looks fine" is not a check.
- Include a short note at the top for how Aris asks for the next session: one phase only, by id.

------------------------------------------------------------
3.4 `implementation_plan/IMPLEMENTATION_PLAYBOOK.md`
------------------------------------------------------------

The operating manual for an agent who will build one phase. Shape may echo `reference_docs/IMPLEMENTATION_PLAYBOOK.md` (environment, skill matrix, gates, handoff). Content is this capstone on this Windows machine. Delete every slide-deck, After Effects, and Liquid Glass instruction.

Must-use, not optional:

- Ponytail on every change that becomes code, a dependency, a folder, or a refactor. Read the skill. Stop at the first rung that holds. Do not add a library for a few lines.
- Impeccable on every change that touches what a person sees: layout, color, type, motion, components, empty/error/loading, on-screen copy. Read the current skill before the session. Run its context command with the working directory at `CAPSTONE_PROJECT`. The locked colors are the JPG logo (yellow `#F1CC01`, indigo `#444BA3`) and `DESIGN.md`. Do not run `palette.mjs` to replace them. Do not compact `DESIGN.md` unless Aris agrees. App screens are Operate. The home doors are the one Committed surface already specified. Do not open a new visual world.

Also required in the matrix, each with a when and a when-not:

- Browser check for any phase that changes a screen. `cursor-ide-browser` is the browser. A screenshot of a static page is not a pass. Click the path that phase owns.
- `context7` when a library's current API is in play (React, Express, FastAPI). Do not browse the web to imitate a docs site when Context7 can answer.
- Karpathy guidelines when a phase is more than a one-file edit: assumptions, surgical diff, a check that can fail.

Forbidden in the matrix: installing MCP, reading secrets, calling the model from the browser, copying React Bits story points into the board, treating `VISUAL_HUNT.md` as current, stacking a third process pack.

Include a handoff block a phase session must leave behind: what was built, how to run it, what was checked, what the next phase id is. One handoff note in the repo is enough. Do not create a second guide.

============================================================
4. AUDIT, THEN FIX
============================================================

After the four drafts exist, audit them. You may use one read-only worker for the cross-check. The report comes back to you. You apply it before you tell Aris the session is done.

Check the drafts against the active docs, `CONCEPT.md`, `DESIGN.md`, and the microplans. Look for:

- A feature in the project-plan MVP with no phase, or a phase that builds something the plan lists as out of scope.
- Login, daftar pesanan, or either confirmation pushed to week 4 or bundled into one oversized phase.
- A stack or folder the project plan did not choose and the MVP does not need.
- Copy that contradicts a dummy-data error sentence, shows taken slots to the customer, frees a slot on a konveksi reject, or adds Selesai.
- A playbook skill path that does not exist on this machine, or an instruction to follow `## Register`.
- Two documents that disagree. `DESIGN.md` at the capstone root and `implementation_plan/DESIGN.md` must stay identical. Do not edit them in this session unless a citation in your new docs forces a one-line path fix. The kanban note lives at `implementation_plan/uiux-references/kanban4.md`, not at `uiux-references/kanban4.md` from the capstone root.

Then update the document map in `implementation_plan/CONCEPT.md` section 8 so Architecture, Copy guide, Phases, and Playbook no longer say they are unwritten. Do not change the product rules in that file.

Fix the findings in the same session. Do not hand Aris a punch list and stop.

============================================================
5. DONE
============================================================

Done means the four files are specific to INFORSA STORE, the audit has been applied, and your reply to Aris says what each file decides, what you refused to add, and what is still an open point from `CONCEPT.md` section 10. Quote no PIC phone number and no secret.
