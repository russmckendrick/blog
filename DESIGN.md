---
version: "2.0"
name: "Russ.Cloud — Workbench"
description: "Clean, light-by-default design system for the Russ.Cloud Astro blog: one face (Geist), white page, near-black ink, a blue accent, and big cover art."
colors:
  page: "#FFFFFF"
  tint: "#F4F4F5"
  ink: "#0B0B0C"
  mist: "#5E5E66"
  rule: "#E6E6E9"
  rule-strong: "#D4D4D8"
  accent-fill: "#49647F"
  on-accent-fill: "#FFFFFF"
  accent-text: "#49647F"
  terminal: "#1B1D27"
  terminal-bar: "#14161E"
  dark-page: "#0B0B0C"
  dark-tint: "#151517"
  dark-ink: "#EDEDEF"
  dark-mist: "#A1A1A6"
  dark-rule: "#26262A"
  dark-rule-strong: "#333338"
  dark-accent-fill: "#35495E"
  dark-accent-text: "#A1BEDB"
  terminal-light-red: "#ED8796"
  terminal-light-amber: "#EED49F"
  terminal-light-green: "#A6DA95"
  terminal-comment: "#939AB7"
typography:
  home-intro:
    fontFamily: "Geist, -apple-system, Helvetica Neue, Arial, sans-serif"
    fontSize: 62px
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  article-title:
    fontFamily: "Geist, sans-serif"
    fontSize: 58px
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  lead-title:
    fontFamily: "Geist, sans-serif"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  section-title:
    fontFamily: "Geist, sans-serif"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  prose-h2:
    fontFamily: "Geist, sans-serif"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  tile-title:
    fontFamily: "Geist, sans-serif"
    fontSize: 23px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  standfirst:
    fontFamily: "Geist, sans-serif"
    fontSize: 21px
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: 19px
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "-0.005em"
  ui-small:
    fontFamily: "Geist, sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: "Geist, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: "Geist Mono, ui-monospace, Consolas, monospace"
    fontSize: 14px
    lineHeight: 1.75
mobile:
  home-intro: 36px
  article-title: 34px
  lead-title: 32px
  body: "17px / 1.7"
  tile: "single column, 16:10 image"
rounded:
  tile-image: 16px
  lead-image: 22px
  panel: 22px
  callout: 14px
  terminal: 14px
  code-block: 12px
  pill: 9999px
  portrait: 9999px
layout:
  frame: 1320px
  gutters: "16px / 24px (sm) / 40px (lg)"
  text-column: 700px
  masthead: "72px / 62px below 720px"
  article-columns: "220px | 700px | 220px from 1200px"
  logo-lockup: "44px iMac box with the original 28px wordmark, scales down to fit the row"
---

# Workbench — design system

## Overview

Russ.Cloud as **a builder's workbench**: a clean white page, near-black type,
one grey, one tint, and a blue accent, with the cover art finally given room
to work. It replaced "The Reading Room" (Medium-calm paper and serif) in
October 2026. The homepage opens with the newest post. Indexes keep titles
and dates close together. Articles use a wide hero over a 700px text column
flanked by contents and tools.

**Light is the default.** Dark applies only once a reader has chosen it with the
toggle (`localStorage.theme === 'dark'`); the system `prefers-color-scheme` is
deliberately not consulted. Dark is a near-black second material, not an
inversion.

## Tokens and naming

The primitives keep their historic names in `global.css` (`--paper`, `--ink`,
`--rule` …) and the Material-style `--color-*` aliases still resolve through
them, so older components restyle without edits.

- **Page** `#FFFFFF` (`--paper`). **Tint** `#F4F4F5` (`--paper-well`) is the one
  fill for the author card, pills,
  inline code, image placeholders. Dark: `#0B0B0C` page, `#151517` tint — the
  tint lifts rather than sinks.
- **Ink** `#0B0B0C` for titles and body; **mist** `#5E5E66` for everything that
  is not content (dates, read times, descriptions, captions, inactive UI). No
  third text grey. Both pass 4.5:1 on page and tint in both themes.
- **Rule** `#E6E6E9` for hairlines and outlined controls; **rule-strong**
  `#D4D4D8` for their hover state and the few outlines that must read on tint.
- **Monitor blue** matches the iMac screen. Use `--accent-fill` for solid
  fills (`#49647F` in light mode and `#35495E` in dark mode) with white
  `--on-accent-fill` labels and icons. Use `--accent` for links, thin marks
  and charts (`#49647F` in light mode and `#A1BEDB` in dark mode).
- **Terminal** `#1B1D27` / bar `#14161E` keeps Expressive Code terminal
  frames dark in both themes with Catppuccin Macchiato colours.
- **Radius:** 16px tiles, 22px lead/hero images and panels (16–18px below
  1024px), 14px callouts and terminals, 12px code blocks, full pills, round
  portraits.
- **Shadow** is reserved for terminal figures and book covers on the Books index.

## Typography

Two faces, self-hosted through Astro's Fonts API, both Vercel's **Geist**
(OFL, from the `geist` npm package), instanced and subset to Latin with
fonttools (~24 KB each):

- **Geist** (variable 400–800, plus italic 400–700) — everything: UI,
  headings and article body. There is no serif. Headings are heavy and tight:
  800 weight at display sizes with tracking from −0.035em to −0.04em, 700 for
  section and tile titles at −0.02em to −0.03em. Meta is 13px mist, never
  tracked.
- **Body** is 19px/1.75 in the 700px column (17px/1.7 on mobile) — roughly
  70 characters a line.
- **Geist Mono** (400–700) — code, terminals, and the project names
  on About.
- The masthead wordmark is **not a live face**: "russ" (Poppins ExtraBold)
  and ".cloud" (Poppins Light) are baked to SVG outline paths by
  `scripts/generate-logo.js`, so Poppins is never loaded.
- The OpenGraph cards render with the same Geist file, so there is no
  second family anywhere; the Reading Room faces have been removed.

## Layout

The **1320px frame** uses 16 / 24 / 40px gutters and holds the masthead,
post grids, Books index, article and footer. Text indexes use a centred **960px** measure
(`.index-frame`) with a short `.index-head` and hairlines between rows.
Articles have a 700px reading column. Search and glossary terms use the
left-aligned 760px `.page-frame--text` measure.

Every page shares the same sticky **masthead**. The logo on the left combines
the iMac mark, outlined wordmark and blinking cursor in one SVG. The iMac and
favicon use the avatar’s frame outline with silver rivets and plain lenses.
Light mode pairs black frames with a `#49647F` screen. Dark mode pairs
charcoal frames with a `#435B74` screen. The dot and cursor use `#35495E`
in light mode and `#BDC3C7` in dark mode.

The 72px row puts Writing, Tunes, Tags and More alongside the icon-only
About, GitHub, search and theme controls. Use Phosphor duotone icons and
the GitHub mark. More opens Reading list, Books and Archive. Active links
and the disclosure containing the current link use `--accent` over a
12% accent tint with a bold label where text is visible.

Below 720px, the 62px row groups the six sections in a single dropdown.
Use the current section’s icon and name on the trigger from 520px to
719px when available. Show Menu on smaller phones. Below 420px, the
monitor alone links home. Keep the sticky A–Z bar and
anchor offsets aligned with `--masthead-height`.

The search icon opens the **search sheet** — a native dialog as a
centred 720px panel (22px radius, hairline, no shadow; full screen on phones)
over an ink-veiled page: an autofocused input, type filter pills with live
counts, and result rows of 16:10 thumbnail, `Type · date · read time`, a
700 title and a blue-marked excerpt, closed by a tint band of key hints.
`/search/` renders the same panel. `⌘K`/`Ctrl+K` or `/` opens it, `Esc`, the
key cap or the veil closes it, and Pagefind lazy-loads on first focus.

## The homepage

The seven most recent blog posts form page one. `HomeLead` places the newest
cover next to the date, read time, headline and description from 768px.
Below that the 16:10 image sits above the text. A small blue dot marks
Latest. `leadImageAttrs()` supplies matching preload and image attributes.

Six `PostCard` tiles follow in `.post-grid`, one column on phones, two from
640px and three from 1024px. Each tile shows the cover, date, read time,
title and description. The author introduction, books and projects live on About.

## Listings and pagination

Use `PostCard variant="tile"` in the same grid for Writing, Tunes, tag,
year and author listings. Keep the cover, date, title and description in one
link. Show up to three lines of description in 14px mist below each title.
Include reading time for Writing and the AI credit for generated Tunes.
Load the first two covers eagerly when the grid opens the page.

`Pagination.astro` places Newer on the left and Older on the right. Show
page numbers from 800px, a page count below, and just arrows beside the
count below 540px. Only show available links. Writing and Tunes start
with seven posts and continue with nine per page.

## The article

`src/layouts/BlogPost.astro`:

- **Header** aligns to the hero’s left edge. Show four outlined tag pills
  and a native `+N` disclosure for additional tags, then the title at up to
  64px/800. The desktop reading column starts with the article body directly
  below the hero. Use `description` for listings and metadata.
- **Hero** at frame width — 16:10 on phones, 16:9 from 640px, a 560px
  letterbox from 1024px, 22px radius. It is still the lightbox's first item
  and the LCP element (preloaded with the same `HERO_SIZES`).
- **Three columns from 1200px** (`.post-columns`: 220px | 700px | 220px): the
  left `ArticleRail part="contents"` is a sticky **On this page** list (13–14px
  mist, the current section in ink 600 with a blue dot, only when
  `showToc`); the right `ArticleRail part="tools"` is a sticky **Use this
  post** stack (Use with AI · Suggest edits · RSS · Follow on Google). Place
  the 128px circular portrait, author, date and reading time above that stack.
  Below 1200px, pair a 72px portrait with the same details above the
  `StoryBar`. Pick one portrait per load from all mapped tags
  unless a post specifies one or has Tunes attribution. Headings and the 2px
  blue **reading-progress bar** carry wayfinding on smaller screens.
- **Prose**: Geist 19px/1.75, 30px/700 section heads, ink links with a 2px
  blue underline (blue text on hover). Callouts are rounded tint panels —
  no side bar — with a bold sans heading in the variant colour. Code blocks
  are 12px-radius Expressive Code frames in Geist Mono; terminal frames keep
  the macOS window treatment. Mermaid diagrams (rendered by Pele) sit in a
  14px-radius hairline frame with a tint control bar and ghost buttons; nodes
  are tint with rule-strong strokes, 8px corners, mist connectors and Geist
  labels, and blue is kept for nodes marked `accent`.
- **Close**: three blue tombstone dots, then (human posts) an **author
  card** on tint — avatar, name, one-line bio, an ink "About me" button —
  then share buttons, related glossary terms, "More from the archive",
  comments and previous/next.

## Hub pages

- **Books** pair the animated reading portrait with a short introduction and
  counted topic filters. Feature the newest matching book on a blue tint
  with a tilted cover and fine wave lines. The other books follow in a
  two to five column grid with the year, topic and title below each cover.
  Individual pages reuse the banner with the topic, publication year,
  publisher and availability. Place the reading portrait beside “About the
  book”, with related books alongside on wide screens and post tiles below.
- **Tags and Glossary** share a filterable directory, two columns from
  640px. Tag rows pair a 44px illustration with the name, latest post date
  and count. Sort by post count, name or recent activity. Terms sort alphabetically.
- **Topic pages** use the wide frame. Pair the 96–144px animated portrait, heading and date
  range with a feed link. The introduction and counted tag pills sit beside
  the blue year chart from 960px. A ruled disclosure holds related resources
  above the post grid. Keep later pages compact.
- **Archive** lists years and counts for posts and tunes.
- **Tunes** keeps Weeks, Artists, Albums and By year links alongside the
  heading. The latest week pairs its feature image with linked album sleeves.
  Artists and albums use portrait and cover grids with sticky A–Z shortcuts.
  Years show artwork, week counts and review availability.
- **Reading list** pairs the *Daily Cloud* newspaper portrait and counted
  topic links with a magazine layout. The redacted headlines echo the bars on
  articles without excerpts. Feature the latest save on the first page and
  each topic page. Keep older pages in the wide post grid. Each link shows
  a preview, domain, date, title and up to three lines of publisher text.
  Use a blue bookmark tile for missing artwork and three solid redaction
  bars of different lengths for missing or title-only descriptions.
- **About** pairs a short bio and contact links with a portrait on blue.
  Pick one at random on each load and let readers shuffle to another.
  On About, Books, Reading list, topic pages and bylines, let the head rise
  above the circle and clip arms and shoulders to its outline. Project tiles use
  cover art from the corresponding posts.
  Two shelves show recent books and records, followed by the remaining
  social profiles under “Find me elsewhere”.

## The colophon footer

About and the indexes end with a single rule above the copyright, Glossary, About,
Source and RSS links. Other pages use the tint footer with four columns from
1024px (two below 1024px, one on phones): the **logo** with a one-line description and
a "Subscribe via RSS" pill; **Explore** (the site's sections); **Elsewhere**
(every `SOCIAL_LINKS` entry as icon + name, two columns); and **Listened to
this week** (four covers, the entry title and a link to Tunes).
A hairline separates the closing bar with
`© 2026 Russ McKendrick` left, `Source on GitHub · RSS · Back to top ↑`
right.

## OpenGraph cards

`src/components/OpenGraph/` renders every card in the same system: white
page, Geist 800 headlines, mist rubric, blue marks.

- **Cover card** (posts and hubs) — the cover
  inset 32px with a 28px radius, the lockup on a white pill in its top-left,
  and the headline plus `date · read time · tag` on a white panel cut into the
  cover's bottom-left corner. No scrim; the words sit on the page.
- **Plate** (coverless fallback): white page, lockup, headline, standfirst,
  and a tint footer band with a blue dot and the rubric.
- **Tunes record** (albums and artists): sleeve and disc on white, a blue
  pill for `Album`/`Artist`, the name at 800.

Bump the `og-design:` salt in the `*-og.png.ts` routes after any card
change, or CI's cache keeps serving the old renders.

## Motion

- Homepage tiles and article header lines stagger in on load (8px rise,
  450ms, `cubic-bezier(.22,.61,.36,1)`, 60ms steps), gated behind
  `prefers-reduced-motion: no-preference`.
- Masthead links change ink and background colour over 150ms. Labels stay in place.
- The logo cursor blinks every 1.1s and stays steady under reduced motion.
- On Books and Reading list, the lines ripple from the bottom left of the
  banner to the top right. A filter press compresses the pill and the
  active count rolls in. On Books, matching books stagger into place.
  Skip these effects when the reader prefers reduced motion.
- Hovers are colour, border or tint shifts — no zooms, no lifts, no springs.

## Do's and don'ts

- Do keep everything that is not content in mist — a second grey is a bug.
- Use `--accent-fill` for solid backgrounds and `--accent` for text and thin marks.
- Use a split lead on desktop, 16:10 home tiles and full-width article heroes.
- Do keep the LCP image eager, `fetchpriority="high"`, preloaded with the
  exact `src`/`srcset`/`sizes` it renders with, and everything below it lazy.
- Don't add a third font family or reintroduce a serif.
- Don't add shadows (the terminal figure excepted), gradients or glass.
- Don't hide the AI-generated attribution on tunes, and don't add engagement
  chrome (claps, subscriber counts).
- Don't follow the system colour scheme by default — light is the default.
