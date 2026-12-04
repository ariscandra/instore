# Customer home

## Job

Both lanes, equal weight. The logo returns to `/`. Tema is on the bar. The aurora is here only, at the bottom.

## Who and width

Customer. 390px first, then from 800px. Page padding 16px plus the safe area. Dark is the default: no `data-theme` until a choice. Light sets `data-theme="light"`.

## What is on it

The page is solid: `#101011` or `#FAFAF8`. It does not fill the viewport with a void.

1. Bar from `10-chrome-and-states.md`. Early phases: logo and `Tema`. Later: `Status`, `Obrolan`, `Tema`.
2. One panel, radius 16px, content height. Light: the glass recipe in `DESIGN.md`. Words sit on `#F4F2EF`. Dark: opaque `#19191b`, no blur. Two equal rows, split by the hairline, Servis then Konveksi. Each row is the full inner width, the same height, padding 16px, and the whole row is the hit area. Inside: a 20px icon, then the lane name in display type. Servis uses `Wrench`. Konveksi uses `Shirt`. The icon is `aria-hidden` because the word is visible.
3. Aurora, pinned to the bottom of the viewport, behind the panel so it does not wrap the glass. `bandHeight` 0.18, `bandSpread` 0.45, `spectrum` 0, `opacity` 0.35, `color1` `#F1CC01`, `color2` `#444BA3`, `speed` 0.35. `lightMode` is true only when `data-theme="light"`.

The logo is `MetallicPaint`, 32px, `mouseTilt` 0.2. Dark and default: `/assets/instore_dark.svg`, `lightMode` false. Light: `/assets/instore_light.svg`, `lightMode` true. It links to `/`. Accessible name `Beranda`. Image alt empty.

Neither lane nor Tema is specular. No prices. No service list.

## Focus

Beranda, then the icons on the bar, then Servis, then Konveksi. Enter activates the focused lane. Focus is the glass edge in light and the metal rim in dark.

## States

| State | What changes |
|---|---|
| Hover, fine pointer | The lane icon tilts a few degrees, 120ms |
| Press | That row scales to 0.97, 140ms |
| Catalog request | The pressed row sets `aria-busy`. The other stays |
| Aurora | A fine pointer drifts the band. A tap on the band sends one pulse |
| Reduced motion | No pour, no drift, no pulse, no scale. The band stays, still |

Servis opens `/servis`. Konveksi opens `/konveksi`. The panel is visible on first paint. No page-load stagger.

## Strings

`Servis`, `Konveksi`, `Beranda`, `Tema`. `Status` and `Obrolan` only after their phases.

## Thrown out

Full-bleed doors, colored plates, subtitles, per-lane drawings, the page grid, tape, the 72px lockup, a yellow or indigo fill, and a brand-colored focus ring.
