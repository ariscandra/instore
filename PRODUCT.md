# Product

## Users

A Unmul student orders from a phone at night, between classes, the way they already find INFORSA STORE on Instagram. They want a repair slot or a batch of class merch without waiting for a WhatsApp reply.

A staff member in the Fakultas Teknik secretariat uses a laptop in a lit room to see those orders and move them among Menunggu, Dikonfirmasi, Selesai, and Ditolak. The same person may open the prototype on a phone during the demo.

Technicians do not sign in. They appear as the name on a slot.

## Product Purpose

INFORSA STORE is a student service counter: electronics repair and custom apparel, run from the engineering faculty at Universitas Mulawarman. Orders and servis appointments are stuck behind one contact person and a spreadsheet.

This prototype lets a student place the order and, for repair, take a free technician slot, then lets staff confirm or reject it. The student can look the order up by its code. A short confirmation sentence and a basic chat sit on that path once the path itself works.

Success is a demo on dummy data: the six-step path finishes, the status the admin sets is the status the student sees, and the summary counts match the list. It is not a production shop, and it is not connected to Instagram, WhatsApp, or the live spreadsheet.

The project overview for agents is `implementation_plan/CONCEPT.md`.

## Brand Personality

Quiet, local, precise.

The mark is yellow and indigo, painted as metal on the bar. Those colors are the mark, not the fill of a button or a lane. The interface is one material: liquid glass on bone in the light, liquid metal on graphite in the dark. It should feel like a small counter that knows its hours, not like a startup dashboard and not like a hospital booking page. Speed matters more than charm. The order code is the handshake.

## Anti-references

- A white scheduling product (empty calendar, soft blue dots, centered card).
- A marketplace header, or an Instagram clone.
- A purple SaaS shell: sidebar, metric tiles, identical icon cards. React Bits’ bright purple is not this shop’s accent.
- A workshop bench: tape, graph paper, a hard offset shadow, a rubber stamp, and logo yellow or indigo painted on plates.
- Frosted everything. Glass is the one panel the user acts on, not the page.
- A green-on-black terminal used as the whole interface. Repair is only half the shop.
- The React Bits kanban example copied whole: story points, avatars, priority chips, an activity feed the data model does not have. Take the board, the drag, and the side panel only.
- A round chat bubble with a mascot.
- Hero numbers (one giant count, three supporting stats, a gradient).
- A custom illustration on every catalog row.

## Design Principles

1. Two lanes, one counter. Servis and Konveksi get the same weight on the way in, then the form only asks for what that lane needs.
2. The code is the proof. After submit, the order code is the thing the student remembers. Status lookup uses that code and the same ticket.
3. Status is moved by hand. The admin board is the record. Drag is the gesture. A move control in the detail panel is the explicit button, for keyboard and for a missed drag.
4. Icons carry controls. Filter, search, close, theme, chat, copy, summary, and drag are icons with no visible word. The word remains the accessible name and the tooltip. Labels, lane names, and status names stay words.
5. Every action answers. Hover, focus, press, selected, disabled, loading, error, and drag each change the picture. Motion reports state. Reduced motion shortens it to a crossfade or a cut.
6. Show the metallic mark, then get out of the way. Yellow and indigo do not fill a lane, a button, a price, or a column. The form, the slot grid, and the board stay on the bone or the graphite so the work is readable.
7. Dummy data stays labeled as dummy in the project, and the screen never implies a live payment, a live chat with WhatsApp, or a real financial report.

## Accessibility & Inclusion

WCAG 2.2 AA is the target for the prototype.

- Body text and field text at least 4.5:1. Icons that are the only visible label at least 3:1, and they have an accessible name in Bahasa Indonesia.
- Status is never color alone. On the board, the column is the status. On a phone stack and on the ticket, the status word is present.
- Hit targets at least 44×44px on the customer path.
- `prefers-reduced-motion: reduce` removes travel, lift, and shake. State still changes.
- Focus is always visible. It is the glass edge in light and the metal rim in dark, not the mark’s yellow or indigo.
- The UI is Bahasa Indonesia, including errors already written in the dummy-data notes.
- Do not rely on drag alone. The detail panel can move an order without a pointer.

Theme: dark is the default, because the primary user is ordering on a phone at night. Light is a complete second theme for the secretariat and for anyone who switches. The switch is an icon in the top bar.
