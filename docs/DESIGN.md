---
name: INFORSA STORE
description: Order counter for a Unmul student shop. One material, two states — liquid glass on bone in the light theme, liquid metal on graphite in the dark. Dark by default. Logo yellow and indigo are the mark, not component fills.
colors:
  mark-yellow: "#F1CC01"
  mark-indigo: "#444BA3"
  bg-dark: "#101011"
  surface-dark: "#19191b"
  text-dark: "#f5f5f6"
  hairline-dark: "rgba(255,255,255,0.07)"
  bg-light: "#FAFAF8"
  backing-light: "#F4F2EF"
  text-light: "#0c0a08"
  hairline-light: "#E4E3DC"
  glass-mix: "#bbbbbc"
  silver-1: "#ffffff"
  silver-2: "#dfe3e8"
  silver-3: "#a6acb5"
  silver-4: "#34383e"
  silver-5: "#b4bac2"
  silver-6: "#eef1f4"
typography:
  display:
    fontFamily: "Schibsted Grotesk, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Schibsted Grotesk, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "normal"
  label:
    fontFamily: "Schibsted Grotesk, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "normal"
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "normal"
rounded:
  control: "12px"
  panel: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
  section: "48px"
components:
  button-primary:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
    height: "44px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.control}"
    width: "44px"
    height: "44px"
  field:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.control}"
    padding: "12px"
    height: "44px"
  lane:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.panel}"
    padding: "16px"
  catalog-cell:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.control}"
    padding: "12px"
  slot-selected:
    backgroundColor: "transparent"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.control}"
    height: "44px"
  kanban-card:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.control}"
    padding: "12px"
  ticket:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.panel}"
    padding: "16px"
---

# INFORSA STORE

The visual world is one material in two states. Light is kanban-quiet liquid glass on bone. Dark is the same layout in liquid metal, graphite and chrome. Dark is the default: no `data-theme` until a choice. Light sets `data-theme="light"`.

This file is the world note. Screen arrangement lives in `implementation_plan/microplans/`. If a screen disagrees with this note, this note wins.

Customer UI is designed at 390px. The status board is designed at 1280px, then as a phone stack. Both themes are designed. Lane identity does not depend on yellow versus indigo fills.

## What this takes, and what it refuses

Pengmas sections 1, 2, 4, and 8, the installed ILT SS5 glass, the live Ramp page, and the live React Bits dark page. Manners only. None of those products is cloned.

Taken from Pengmas: one highlight used rarely, a hairline instead of a heavy shadow, text off the raw blur, no stacked glass. The slide audience, the slide canvas, highlighter yellow `#DCEB2C`, and the static-PNG limit stay there. Motion a still slide cannot show is allowed here.

Taken from SS5, which wins where the two glass recipes disagree: fill is 6% of `#bbbbbc`, blur is `4px` at `saturate(150%)`, the edge is an inset shadow, there is no specular `::before`, and glass does not sit inside glass. Refused from SS5: the 1920×1080 canvas, the 52px slide radius, the 72px logo strip, the lesson copy, the dotted lesson ground, and the static-PNG limit. The unread parent recipe (white at 0.55, blur 44px) is not this UI.

Taken from Ramp (https://ramp.com/, computed 4 Dec 2026): bone-adjacent paper instead of pure white, near-black ink, a hairline under 1px, Lausanne as the proof that the face is an editorial grotesque. Their page background computed to `#ffffff`. This shop does not use that as the page. Their warm panel `#f4f2ef` is the solid backing. Their ink `#0c0a08` is the light text. Their card hairline is `#212121` at 10% opacity; the light hairline token below is the documented `#E4E3DC` from Pengmas and SS5, which reads on bone. Refused: Ramp’s product, nav, marketing page, wordmark, and pure-white page.

Taken from the React Bits dark page (https://www.reactbits.dev/, `data-theme="dark"`): the value structure of a dark page, then bent off its purple. Measured and not used: page `#120f17`, card token `#1b1722`, text `#f6f4f9`, border token `#2f293a`, primary `#a855f7`. That purple is not the shop’s accent. Also refused: `#8660fa`, `#8400ff`, `#b497cf`, and the green “Get Pro” control `#258c6a`.

The bend, labeled as arithmetic and not as a second measurement: desaturate the React Bits color to its channel average, then move 30% of the way toward Argent’s measured graphite (https://argentui.com/, page `#08090b`, panel `#111317`). Text moves 40% of the way from desaturated `#f6f6f6` toward Argent’s measured ink `#f3f4f6`.

| Role | Sample that was bent | Shop token |
|---|---|---|
| Dark page | `#120f17` | `#101011` |
| Dark surface | `#1b1722` | `#19191b` |
| Dark text | `#f6f4f9` | `#f5f5f6` |
| Dark hairline | white at 7% on the React Bits cards | `rgba(255,255,255,0.07)` |

Liquid glass as a live technique, not a palette: https://web-glass.lukaloehr.com/ (black page, blur on the header, the glass body itself has no fill hex). Liquid metal as a rim, not a page: the Argent silver button gradient, measured on `.argent-fill` at 135deg. Those stops are the dark primary rim only. Argent’s page, gold, and gunmetal are not this shop. The WebGL canvas pixels were unread and are not invented here.

The mark stays `#F1CC01` and `#444BA3`, the colors already on the INFORSA lockup. They are allowed on the metallic logo and, diluted, on the home aurora. They are forbidden as the fill of a button, lane, price, badge, column header, slot, focus ring, or status chip.

There is no brand-hue accent. The rare highlight is a reflection: the glass edge in light, the chrome rim in dark.

## Glass, metal, and solid

The page is solid. Bone `#FAFAF8` in light. Graphite `#101011` in dark. Glass and metal are the one panel the user acts on, not a frost over the whole page.

Light panel, the SS5 recipe:

- Fill: `color-mix(in srgb, #bbbbbc 6%, transparent)`. Do not raise it toward 12% or the panel turns white.
- Filter: `blur(4px) saturate(150%)`. Do not raise the blur to 8px.
- `border: none`. No `::before` specular layer.
- Edge: the inset `box-shadow` stack below. The last two layers are a soft drop at 13.5% and 10.8% black, not a hard offset (`4px 4px 0` is the rejected bench shadow and stays rejected).
- Text sits on a solid backing `#F4F2EF` inside the glass, never on the raw blur. SS5 did not build that plate. This product does.
- One glass panel per screen. A bar logo is not a second glass panel nested inside it. Do not put `overflow: hidden`, `opacity` below 1, `filter`, or `transform` on an ancestor of a glass panel. The panel itself may clip.

```css
--glass-reflex-light: 1;
--glass-reflex-dark: 1.35;
box-shadow:
  inset 0 0 0 1px color-mix(in srgb, #fff calc(var(--glass-reflex-light) * 10%), transparent),
  inset 1.8px 3px 0px -2px color-mix(in srgb, #fff calc(var(--glass-reflex-light) * 90%), transparent),
  inset -2px -2px 0px -2px color-mix(in srgb, #fff calc(var(--glass-reflex-light) * 80%), transparent),
  inset -3px -8px 1px -6px color-mix(in srgb, #fff calc(var(--glass-reflex-light) * 60%), transparent),
  inset -0.3px -1px 4px 0px color-mix(in srgb, #000 calc(var(--glass-reflex-dark) * 12%), transparent),
  inset -1.5px 2.5px 0px -2px color-mix(in srgb, #000 calc(var(--glass-reflex-dark) * 20%), transparent),
  inset 0px 3px 4px -2px color-mix(in srgb, #000 calc(var(--glass-reflex-dark) * 20%), transparent),
  inset 2px -6.5px 1px -4px color-mix(in srgb, #000 calc(var(--glass-reflex-dark) * 10%), transparent),
  0px 1px 5px 0px color-mix(in srgb, #000 calc(var(--glass-reflex-dark) * 10%), transparent),
  0px 6px 16px 0px color-mix(in srgb, #000 calc(var(--glass-reflex-dark) * 8%), transparent);
```

Same edge as SS5 `.glass-surface`. Written here so a later session does not reopen the slide deck.

Dark panel: the same region, opaque `#19191b`, no backdrop blur. Hairline `rgba(255,255,255,0.07)` plus a soft white inset along the top so the edge reads as a reflection. Text sits on that surface. It is already solid.

Radius is a phone translation of the slide’s 52px, not a new measurement: panels `16px`, controls and cells `12px`. Corners are `border-radius`. No squircle library.

## The three pieces

Copied later from the local notes. Not installed as a package. Not pasted into this file as source. Ordinary motion is CSS. No second animation library, no Tailwind, no component library, no React Router.

### Metallic logo

`MetallicPaint` in `implementation_plan/uiux-references/metallic_logo.md`. The image is the existing mark. Pass `imageSrc` and leave `text` unset.

- Default and dark: `/assets/instore_dark.svg`, `lightMode` false.
- Light: `/assets/instore_light.svg`, `lightMode` true, so the chrome does not blow out on bone.
- `color` stays `#ffffff` (chrome). Do not tint the metal with the mark colors. The mark’s own yellow and indigo may show through the source image. That is the allowed exception.
- `backgroundColor` is `transparent`. No sticker behind either file.
- The bar lockup is 32px tall. Raise `scale` above the note’s default `0.6` until the mark fills that height. The rejected lockup is gone: 40px of empty margin, 72px of letters, a dark plate behind the light file.
- `intro` may run once. Reduced motion skips the pour and shows the filled mark. `mouseTilt` stays slight (`0.2`). The logo is not a toy.

### Specular primary

`implementation_plan/uiux-references/specular_button.md`. One per screen, and only for the real primary: send, sign in, or confirm. Icon buttons, lanes, slots, and column headers are not specular.

The edge light glides toward a fine pointer (`followMouse`, the note’s proximity behavior). On a phone there is no hover: the press puts the light at the finger, then it decays. `autoAnimate` stays off. The note’s default label “Get Started” is not copy.

Light body is this file’s glass, not the note’s `blur: 0` and `tintOpacity: 0.04`. Dark body is the graphite surface. The dark rim uses the measured silver stops `#ffffff → #dfe3e8 → #a6acb5 → #34383e → #b4bac2 → #eef1f4 → #ffffff` at 135deg. The moving line is white in both themes. Press also scales the control to `0.97`. Reduced motion drops the glide and the scale. The button does not use an offset shadow.

### Home aurora

`SoftAurora` in `implementation_plan/uiux-references/soft_aurora.md`. Home only. Bottom of the page. Absent from the catalog, the form, the bench, the ticket, the chat, sign-in, the board, and the summary.

- `bandHeight` `0.18` (the note’s `0.5` is the middle and is wrong here). `bandSpread` `0.45`, so the same light sits low and wide.
- `spectrum` `0`. No rainbow. `color1` `#F1CC01`, `color2` `#444BA3`, `opacity` `0.35`. They tint the material. They do not replace it. If the band reads as a music visualizer, it is wrong.
- Fine pointer: the field drifts (`enableMouseInteraction`, `mouseInfluence` `0.25`). A click or tap sends one pulse. Do not stack the note’s four overlapping pulses.
- `lightMode` true only in the light theme.
- `speed` `0.35`. Reduced motion sets `speed` to `0`, skips the intro, skips the pulse, and leaves the still band in place. The note’s “slow to 0.35” is not enough for this product. Still means still.

## Type

One neo-grotesque for UI and display. General Sans is the face Pengmas names, and Fontshare’s ITF Free Font License (version 2.0) does allow a licensee to self-host it on their own app. It also forbids handing the files to anyone else, and it forbids subsetting and format conversion. A shared student repo cannot carry those files. General Sans is not the face.

Schibsted Grotesk is. SIL Open Font License 1.1, https://github.com/schibsted/schibsted-grotesk. It is a neo-grotesque, it can be committed with its license, and it can be subset for `@font-face`. Weights in use: 400 for body, 500 for labels and display. No Google font CDN. No Zilla Slab, Archivo, IBM Plex, Inter, or a second grotesque.

JetBrains Mono, also SIL OFL 1.1, is the order code and the price figures only. It fits because those figures are cut like type on a machined edge, and it is not the UI face. Prices stay `Rp` plus a thousands dot, no space, no decimals: `Rp12.250`.

## Icons

`lucide-react` is already the set. Stroke about 1.75. One icon family. A catalog row gets a small icon, not a drawn subject. Home, the filter, and the summary may mark Servis with `Wrench` and Konveksi with `Shirt`. A row, a kept service, a card, or a ticket uses `Smartphone`, `Laptop`, or `Shirt`. The icon is not a colored plate. The control names and the other glyphs are in `implementation_plan/microplans/10-chrome-and-states.md`.

An icon moves only while the user is on it. A destructive or reject control shakes once. The theme control swaps. A catalog icon may tilt a few degrees under a fine pointer. Nothing idle loops.

When copy succeeds, the glyph becomes a check for 1.2s and then returns. A send that replaces the screen does not also float a word. `COPY_GUIDE.md` assigns no floating word. Errors do not celebrate. The system cursor stays.

Icon-only controls keep the word as the accessible name and the tooltip. Lane names, field labels, column titles, and the four status words stay visible words.

## Motion

One curve, named `quiet-out`: `cubic-bezier(0.2, 0, 0, 1)`. Ease-out, no bounce, no overshoot. The custom properties are `--ease-out`, `--dur-hover`, `--dur-press`, and `--dur-panel`. Do not use `transition: all`. The busy arc is the only linear motion, and only while `aria-busy`.

| Job | Duration |
|---|---|
| Hover, including the icon tilt | 120ms |
| Press, including the 0.97 scale and the shake | 140ms |
| A panel arriving or leaving | 240ms |

No page-load stagger. No marquee. No offset-shadow press. No cursor trail.

Reduced motion drops travel, shake, the success burst, the specular glide, the aurora drift, and the logo pour. Color, focus, and selected state remain. What is left of a transition is a crossfade no longer than the press duration, or no motion at all.

Drag on the board still needs a visible grab. Under reduced motion the card changes column without a throw.

## Shared objects

These are the objects. Where each one sits is the screen spec.

- **Bar.** The metallic logo returns home. Icon buttons that exist in that phase. The theme control. Not a 72px lockup, not a dashed ruler, not Status or Obrolan before their phases.
- **Lane.** Servis and Konveksi, equal weight, same material. An icon may mark the lane. No full-bleed door, no colored plate, no per-lane drawing, no subtitle that only fills space.
- **Catalog cell.** Name, `Rp` price in mono, one Lucide icon, back is elsewhere on the screen. No custom SVG, no cloth unroll, no yellow price, no chevron, no sample badge.
- **Field.** Solid backing, hairline, 44px tall. The label is a word.
- **Slot.** A free hour is a quiet cell. A taken hour is absent, not a grayed block. A chosen hour is the glass edge in light and the metal rim in dark. Not a yellow fill. One chosen cell is what enables send later.
- **Ticket.** The code in mono, the status word, the stored sentence. Not a rubber stamp. Not a perforated ticket as the idea of the screen.
- **Status.** The words are Menunggu, Dikonfirmasi, Selesai, Ditolak. No fifth word. No colored chip and no colored column header. The word uses the same ink as other labels. Quieter means no second hue, not a faded word.
- **Quiet text.** Hints, bidang, and the jadwal sentence use the theme ink at 60% alpha. Not a new hex.
- **Focus.** The glass edge in light and the metal rim in dark. Not mark yellow and not mark indigo.
- **Board card.** The order, on the graphite or bone surface. Drag and the move control both exist. No story points, avatars, or activity feed.
- **Chat.** No mascot. No stack of glass bubbles. The transcript sits on the solid backing.
- **Sign-in.** The fields and the primary. No marketing panel.

## Do's and don'ts

- Do keep dark as the default, with the light theme opt-in.
- Do put glass or metal on the one panel the user acts on.
- Do keep text on a solid backing.
- Do use the mark colors only on the metallic logo and the diluted home aurora.
- Don't paint a component with `#F1CC01`, `#444BA3`, `#DCEB2C`, or `#a855f7`.
- Don't revive the bench: tape, graph paper, hard offset shadow, stamp, Zilla Slab, Archivo, IBM Plex, or a drawing per catalog row.
- Don't stack glass, frost the page, or add a second aurora.
- Don't make every control specular.
- Don't hide the system cursor or ship a page-load stagger.
- Don't inline the SVG wordmark. Don't load the mark from `active_docs`.
- Don't invent a fifth status, a payment, a WhatsApp handoff, or a phone number.
