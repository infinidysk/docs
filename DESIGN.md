---
version: alpha
name: infinidysk docs
description: >-
  The documentation site at www.infinidysk.com, built with Starlight. It takes
  its palette, fonts and radius scale from DESIGN.md in infinidysk/infinidysk
  (the app) and adapts them for reading. Values live in src/styles/custom.css;
  tokens ending in `-dark` hold the dark theme.
colors:
  # Light theme: `:root[data-theme='light']` in src/styles/custom.css
  accent: "oklch(0.5 0.19 248)"
  accent-low: "oklch(0.93 0.035 248)"
  accent-high: "oklch(0.38 0.14 248)"
  text: "oklch(0.2 0.02 260)"
  text-muted: "oklch(0.52 0.015 260)"
  page: "oklch(0.99 0.002 260)"
  shell: "oklch(0.975 0.003 260)"
  surface: "oklch(0.96 0.004 260)"
  hairline: "oklch(0.91 0.006 260)"
  success: "oklch(0.58 0.16 145)"
  warning: "oklch(0.68 0.15 70)"
  destructive: "oklch(0.58 0.22 27)"
  chart-playback: "oklch(0.62 0.12 190)"
  chart-imports: "oklch(0.6 0.17 300)"
  # Dark theme: `:root` in src/styles/custom.css
  accent-dark: "oklch(0.64 0.18 248)"
  accent-low-dark: "oklch(0.28 0.07 248)"
  accent-high-dark: "oklch(0.84 0.08 248)"
  text-dark: "oklch(0.97 0.003 260)"
  text-muted-dark: "oklch(0.68 0.015 260)"
  page-dark: "oklch(0.165 0.012 260)"
  shell-dark: "oklch(0.14 0.012 260)"
  surface-dark: "oklch(0.195 0.013 260)"
  hairline-dark: "oklch(1 0 0 / 9%)"
  success-dark: "oklch(0.7 0.16 145)"
  warning-dark: "oklch(0.75 0.15 70)"
  destructive-dark: "oklch(0.66 0.2 27)"
  chart-playback-dark: "oklch(0.72 0.12 190)"
  chart-imports-dark: "oklch(0.68 0.16 300)"
typography:
  body: { fontFamily: "Geist Variable", fontSize: 16px, fontWeight: 400, lineHeight: 1.75 }
  heading: { fontFamily: "Geist Variable", fontWeight: 600, letterSpacing: -0.025em }
  label: { fontFamily: "Geist Variable", fontWeight: 500 }
  caption: { fontFamily: "Geist Variable", fontSize: 14px, fontWeight: 400 }
  mono: { fontFamily: "Geist Mono Variable", fontWeight: 400 }
rounded:
  sm: 3.6px
  md: 4.8px
  lg: 6px
  xl: 8.4px
  full: 9999px
components:
  banner: { backgroundColor: "{colors.shell}", textColor: "{colors.text-muted}", typography: "{typography.caption}" }
  button-primary: { backgroundColor: "{colors.accent}", textColor: "{colors.page}", typography: "{typography.label}", rounded: "{rounded.md}" }
  button-primary-dark: { backgroundColor: "{colors.accent-dark}", textColor: "{colors.page-dark}" }
  panel: { backgroundColor: "{colors.surface}", textColor: "{colors.text}", rounded: "{rounded.lg}" }
  version-card: { backgroundColor: "{colors.surface}", textColor: "{colors.text}", rounded: "{rounded.xl}", padding: 24px }
  diagram-node-core: { backgroundColor: "{colors.accent-low}", textColor: "{colors.accent-high}", rounded: "{rounded.lg}" }
  path-role: { textColor: "{colors.text}", typography: "{typography.label}", rounded: "{rounded.full}" }
---

# infinidysk docs design system

The style rules for this site. Agents read it before they change `src/styles/custom.css`, `src/components/` or page markup. The app's [DESIGN.md](https://github.com/infinidysk/infinidysk/blob/main/DESIGN.md) is the source of the palette, fonts and radius scale. This file says how the docs map them onto Starlight and where the docs differ, because reading pages need different type than an operator console.

## Overview

The docs use the same look as the app: blue-gray neutrals, 1px lines instead of shadows, one blue accent, Geist and Geist Mono. The voice is the same too (the app's DESIGN.md › Copywriting): plain, direct, sentence case, decimal units, lowercase infinidysk, no media titles.

Most pages are for reading. The homepage is the one page that persuades, and it uses the same tokens, with no extra colors or effects.

## Colors

Starlight reads its own variables. `custom.css` sets them from the app tokens:

| App token (DESIGN.md) | Starlight variable | Use here |
|---|---|---|
| `primary` | `--sl-color-accent` | Links, the primary button, current page, diagram marks for 2.x and for reads |
| (derived) | `--sl-color-accent-low`, `--sl-color-accent-high` | The tint behind highlighted nodes; text on that tint |
| `foreground` | `--sl-color-white` | Text, headings |
| `muted-foreground` | `--sl-color-gray-3` | Secondary text, captions, outlines of empty diagram cells |
| `background` | `--sl-color-black` | Page |
| `sidebar` | `--sl-color-bg-nav`, `--sl-color-bg-sidebar` | Header, sidebar, banner (the shell, in both themes) |
| `card`, `muted` | `--sl-color-gray-6` | Panels, cards, tracks |
| `border` | `--sl-color-hairline`, `--sl-color-gray-5` | Every 1px line |
| `success`, `warning`, `destructive` | `--sl-color-purple`, `--sl-color-orange`, `--sl-color-red` | Tip, caution and danger asides; badges |
| `chart-playback`, `chart-imports` | `--chart-playback`, `--chart-imports` | Diagram categories, such as folder roles |

- Starlight names do not match their colors here: `purple` holds the success green and `orange` the warning amber, so that the tip and caution asides follow the app's status colors.
- Status colors only report state: a "Latest" badge, a danger aside, a "Do not use" role. Categories take the data colors (`chart-playback`, `chart-imports`, `accent`), never `success` or `warning`.
- No color literals outside the two theme blocks at the top of `custom.css`. Opacity and `color-mix()` on a variable are fine. The one exception is `@media (forced-colors: active)`, where the diagrams and the copy icon use system colors, because high contrast mode removes their fills.
- No gradients, no colored section backgrounds and no second accent. The banner sits on the shell color with a hairline, not on a colored band.

### Contrast

Text reaches 4.5:1; diagram marks, outlines and large text reach 3:1, in both themes.

- On the `accent-low` tint, accent text uses `accent-high` (`accent` falls to 4.3:1 there).
- The primary button follows the app: a white label on light, a near-black label on dark, and a `/90` hover.

## Typography

- Geist Variable for text and Geist Mono Variable for code, paths, image names and versions, self-hosted through `@fontsource-variable`.
- Body text is Starlight's 16px reading size, not the app's 14px.
- Weights: headings, the hero title, the site title and the version numbers on the homepage use 600, the weight Starlight's heading scale is drawn for. Bold text and table headers use 600 too. Everything else uses 400, or 500 for labels, badges, link calls to action and diagram node names. No 700.
- Headings and the hero title use `text-wrap: balance`.
- Paragraphs and lists stop at `40rem` and small text (captions, the benchmark method) at `32rem`, about 80 characters. Homepage paragraphs use `text-wrap: pretty`. Code, tables and diagrams use the full column.

## Layout

- Starlight's shell: the header and sidebar, a content column and the "On this page" column. The two versions are sidebar topics (`starlight-sidebar-topics`); the topic badge says which one is current.
- The h1 badge (1.x, 2.x) shows only below `50rem`, where the sidebar is hidden. It uses the same variant as the topic badge: `note` for 1.x, `success` for 2.x. It stays on the same line as the last word of the title.
- The page actions (copy and open as Markdown) are under "On this page" from `72rem`, and at the end of the page below that. They never sit between the title and the text.
- With a touch screen, the sidebar links, the search and menu buttons and the page actions are at least 44px high.
- Every 1.x page has one muted line under the h1 that says 1.x gets bug fixes only and links to 2.x. Do not repeat it in the page text.
- Every page works at 360px with no page-level horizontal scroll; tables scroll inside themselves.

## Elevation & Depth

Flat, as in the app. Surfaces step by tone (`gray-6` on the page) and are outlined with 1px hairlines. No shadows on in-page surfaces; Starlight's card and banner shadows are removed.

## Shapes

The app's scale: `--radius-sm` 3.6px, `--radius-md` 4.8px, `--radius-lg` 6px, `--radius-xl` 8.4px, and 999px for pills.

| Radius | Used for |
|---|---|
| `sm` | Diagram cells |
| `md` | Link buttons |
| `lg` | Code blocks, tables, images, asides, cards, diagram nodes, panels |
| `xl` | Version cards, the hero image |
| `full` | Badges, folder-role pills, `since` badges, the step numbers |

No one-sided borders or stripes on rounded boxes. Use a full border, a tint or a label.

## Components

- **Asides:** Starlight asides with a 1px border. Note, tip, caution and danger take the accent, success, warning and destructive colors.
- **Badges:** Starlight `Badge`, always a pill. "Latest" is `success` everywhere. `since` badges link a setting to its release and use mono, `gray-6` on `gray-2`.
- **Code blocks:** the copy button is always visible and opaque.
- **Search:** an empty search and a search without results show links to the common pages of the reader's version and to Discord. The version filter takes one version at a time.
- **Homepage:** the install and upgrade actions sit beside a playback demo. The three setup steps link to their guides. Show the full theme-matched dashboard below the steps, including its navigation sidebar. Pair the Rust libraries with the benchmarks. Each crate has a panel with a copyable Cargo command and links to GitHub and crates.io. Keep the full feature comparison in the 2.x guide.
- **Playback demo:** use the same cell patterns as the seek strip. Outline the current segment. Start paused, support keyboard seeking and show a static example without JavaScript.
- **Version cards (homepage):** the whole card is the link. The border turns `accent` on hover; focus is a 2px accent outline.
- **Flow diagrams (`Flow`, `HowItWorks`):** a numbered `h3` per step and a chain of nodes. The infinidysk node is the one highlighted node (`accent-low` fill, `accent` border).
- **Cell diagrams (the seek strip, `Pipelining`):** state is told by fill pattern as well as color: solid `accent` for read or arriving, hatched `accent` with an outline for fetched ahead or asked, and an empty `gray-3` outline for idle or waiting. Each diagram has a legend and a caption, and its marks are `aria-hidden`.
- **Performance (`Performance`):** one row per application, sorted best first within each metric (by the best pass, then by the worst). The homepage shows just the two infinidysk versions. The full chart lives in the 2.x guide. The infinidysk rows carry the product name ("infinidysk v2", "infinidysk v1") because other products are in the chart. Only the infinidysk v2 row uses the accent color; every other row is gray. The bar is solid to the best pass and hatched to the worst. The gain goes after the metric name ("infinidysk v2: 15× faster than v1"), not in big-number tiles.
- **Folder roles (`PathRole`, `PathRoles`, `PathMap`):** a pill per role, in a data color: media source `chart-playback`, completed downloads `chart-imports`, your library `accent`, do not use `red`.
- **Banner:** for a short announcement only. It sits on the shell color, uses muted text and an accent link, and removes the colored band.
- **Screenshots:** `img.screenshot` gets a 1px hairline border and `lg` radius. Theme-matched pairs wrap each image in a `.screenshot-dark` or `.screenshot-light` container so both the image and its `starlight-image-zoom` button follow Starlight's `data-theme` switcher.
- **404:** a splash page with a short reason and links to the 2.x and 1.x docs.

## Do's and Don'ts

**Do**

- Take colors from the theme blocks in `custom.css` and add a new one there, in both themes, and in this file.
- Pair every color with a label, a legend or a fill pattern.
- Check new pages in both themes at 360px and 1280px, and run `npm run build` (it fails on broken links and anchors).

**Don't**

- Use status colors for categories, or `accent` for decoration.
- Add shadows, gradients, colored bands, one-sided stripes or big-number stat tiles.
- Use weights other than 400, 500 and 600.
- Write media titles, binary units (except where the 1.x docs quote a 1.x UI label) or "InfiniDysk".
