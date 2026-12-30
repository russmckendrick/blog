# Design System — "Workbench"

The site is styled as a clean workbench: a white page (light is the default), near-black ink, one grey for everything that is not content, a single tint surface, and a blue accent that marks as a fill and links as darkened text. One typeface, Geist, carries UI, headings and article body alike. Every page sits in the same 1320px frame; listings lay posts out as image-led tiles in a 1/2/3-column grid, hubs such as Books, Tags, Archives and the reading list use card grids, and the few text pages (search, glossary) cap their content at a 760px measure inside the frame. The canonical token reference is [DESIGN.md](../../DESIGN.md) at the repo root; this guide covers how the system is implemented in code.

## Where things live

- **Tokens:** `src/styles/global.css` — CSS custom properties in `:root` (light, the default) and `.dark` (near-black, opt-in from the theme toggle).
- **Theme selection** defaults to light. `BaseHead.astro` applies the stored preference before paint and preserves it across page swaps. It also handles clicks on the toggle in `Header.astro`, updating the SVG favicon, `.dark`, `data-theme` and `localStorage.theme` together.
- **Fonts:** registered in `astro.config.mjs` via Astro's Fonts API (`fontProviders.local()`), woff2 files in `src/assets/fonts/`, `<Font>` tags in `src/components/layout/BaseHead.astro`, Tailwind mapping in the `@theme inline` block of `global.css`.
- **Brand lockup:** `src/components/layout/Logo.astro` uses a 44px square for the iMac alongside the 28px wordmark. Both themes use the [avatar frame outline](../avatar-review/avatars/layers/frames.svg) with silver rivets and no cyan reflections. The screen is `#49647F` behind black frames in light mode and `#435B74` behind charcoal frames in dark mode. `pnpm run generate-logo` embeds both marks in `src/data/logo-lockup.json` and generates the light favicon at `public/favicon.svg`. Dark mode uses `/images/logo-dark.svg` directly.
- **Homepage** uses `HomeLead` and six `PostCard` tiles in `src/pages/index.astro`.
- **Scroll reveals:** `src/components/layout/RevealInit.astro` (inline IntersectionObserver + CSS transitions — no animation library, no React islands).
- **Expressive Code theming:** `styleOverrides` in `astro.config.mjs` only; late CSS cannot override its build-time styles.

## Tokens

Primitives (preferred in new code). The `--paper*` names are kept from earlier editions; in Workbench "paper" is simply the page.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#FFFFFF` | `#0B0B0C` | the page |
| `--paper-well` | `#F4F4F5` | `#151517` | author card, hover fills and image placeholders |
| `--ink` | `#0B0B0C` | `#EDEDEF` | titles and body |
| `--ink-muted` | `#5E5E66` | `#A1A1A6` | "mist" — everything that is not content: deks, dates, read times, captions, inactive tabs |
| `--rule` | `#E6E6E9` | `#26262A` | the hairline — always 1px |
| `--rule-strong` | `#D4D4D8` | `#333338` | controls, search fields and hover borders |
| `--accent-fill` | `#49647F` | `#35495E` | buttons and circular portrait backgrounds |
| `--on-accent-fill` | `#FFFFFF` | same | labels and icons on filled controls |
| `--accent` | `#49647F` | `#A1BEDB` | links, hovers, progress bar, dots, charts and underlines |
| `--pill` / `--pill-hover` | `#F4F4F5` / `#E6E6E9` | `#151517` / `#1F1F22` | tag pill fill |
| `--terminal-bg` / `--terminal-bar` | `#1B1D27` / `#14161E` | same | dark terminal frames in both themes |

The solid fill follows the iMac screen in each theme. Dark pages use a lighter blue for text, charts and fine details.

**Legacy aliases:** the Material-style names (`--color-surface`, `--color-surface-container-*`, `--color-on-surface`, `--color-on-surface-variant`, `--color-primary`, `--color-secondary`, `--color-outline-variant`) are aliases of the primitives so older components keep working — `--color-outline-variant` *is* the hairline, `--color-secondary` *is* `--accent`. `--shadow-ambient` is `none`, `--glass-bg` is the opaque page, and `--ghost-border` is a hairline — the utilities that consume them are inert by design. Never add raw hex values or Tailwind palette colours (`gray-*`, `blue-*`).

**Radius** is 16px for post tiles and 18–22px for the lead image. Artist portraits are circular. Album covers use 8px corners in the directory and 5px on the latest week. Use 14px for callouts and 12px for code.

## Typography

| Face | Variable | Role |
|---|---|---|
| Geist (variable, wght 400–800, italic 400–700) | `--font-geist` → Tailwind `--font-sans`, `--font-display` and `--font-serif` | everything: UI, headings and article body. Headings heavy and tight (h1 800, −0.035em, lh 1.08; h2 700, −0.025em), meta small (13px) and never tracked |
| Geist Mono (variable, wght 400–700) | `--font-geist-mono` → `--font-mono` | code, terminal figures and project names on About |

The faces are Vercel's Geist from the `geist` npm package (OFL), instanced with fonttools `varLib.instancer` and subset to Latin with `pyftsubset`: `geist-variable-latin.woff2`, `geist-variable-italic-latin.woff2` and `geist-mono-variable-latin.woff2`, roughly 25 KB each. There is no serif in the design — `--font-serif` is kept as an alias of Geist so any stray `font-serif` call site falls through to the one face. The OpenGraph cards (`src/components/OpenGraph/`) render with the same `geist-variable-latin.woff2`; the Reading Room faces (Schibsted Grotesk, Literata, IBM Plex Mono) have been removed.

Article body (`.prose`) is Geist 19px / 1.75 from 640px up, 17px / 1.7 below; paragraphs are separated by `1.65em`, no indents; in-body h2s are 30px/700 (24px on mobile), h3s 20px/700. Pull quotes (`.prose blockquote`) are large italic Geist in mist, indented, no bar. Dates are day-first ("13 Jun 2026") via `FormattedDate.astro`.

The masthead wordmark is the one exception: "russ" (Poppins ExtraBold) and ".cloud" (Poppins Light) exist only as SVG outline paths baked by `scripts/generate-logo.js` — Poppins is never registered or loaded as a font.

The global `h1` rule sets the page-title role (`clamp(2rem, 5vw, 2.75rem)`, weight 800, −0.035em) — never add inline font-size or weight to an `<h1>`. The article title and homepage headings set their own larger sizes through named classes (`.post-title`, `.home-lead-title`, `.home-section-title`).

### Utility classes

- `.rubric` — the quiet meta line: 13px sans in mist, no uppercase, no tracking. Used for datelines, read times, tile meta and the storybar. It is metadata treatment only — never an eyebrow heading above a title.
- `.tag-editorial` — the tag pill: 13px sans on the tinted `--pill` fill, fully rounded, ink text, `--pill-hover` on hover. `getTagColorClasses()` in `src/utils/tags.ts` returns this for every tag (the per-tag pastel palette is retired visually); labels come from `getTagName()`, which strips emoji. Do not build new chip styles.
- `.post-header-tag` is the outlined variant used by `TagLinks.astro` for article tags and related topics. It uses 13px/500 text, a 32px minimum height, a hairline border and a `--paper-well` fill on hover. Show four links, then a native `+N` disclosure for any remaining links.
- `.action-pill` — the bordered article-tool button: 13px/600 sans, 8px radius, hairline border on `--color-surface`, filling to `--paper-well` on hover. Shared by the Use with AI trigger, Suggest edits, RSS and Follow on Google so the four read as one control family; a leading `.action-pill-icon` glyph sits at 1rem on every pill in full colour - the multi-colour sparkle, the orange RSS tile and the four-colour Google G are local SVGs in `src/icons/` (astro-icon keeps their fills because they are not monochrome), and the GitHub mark is `simple-icons:github` in brand black via `.action-pill-icon--github`, flipping to GitHub's light foreground on dark. Width is the container's call — the rail and narrow storybar stretch them, the inline storybar lets them size to content.
- `.tag-editorial--sm` — the 12px variant for meta contexts. Nothing renders it at the moment (listing tiles, the rail and the storybar no longer carry tags), but it is kept with its `min-width`/`min-height: 24px` floor so any chip that returns clears the WCAG 2.5.8 target minimum — its type and padding alone come to 21.6px.
- `.page-frame` / `.page-frame--text` / `.page-head` / `.page-lede` — the page shell; see [Layout](#layout-one-frame).
- `.home-section-head`, `.home-section-title` and `.home-section-link` style sections on About and the weekly list heading on individual Tunes years.
- `.nav-underline` — legacy underline draw-in on hover/focus, kept for editorial links.
- Use `.index-head` for short index headings and adjacent filters.

## Layout: one frame

The wide `.page-frame` is 1320px including 16/24/40px gutters. Search and glossary detail pages use the 760px `.page-frame--text` measure. Compact listings use `.index-frame`, centred at up to 960px. The `.index-head` pairs an 800-weight title (36–54px) with the relevant filter or tabs.

## The homepage

`src/pages/index.astro` renders the first seven posts. The latest post opens with a split cover and headline from 768px. On phones the image stacks above its date, reading time, title and description. A small blue dot marks Latest. Both the image and the preload use `leadImageAttrs()` from `src/utils/home-lead.ts`.

The remaining six posts use `PostCard variant="tile"` inside `.post-grid`. Tiles have a 16:10 cover, date, reading time, title and short description. The grid runs one, two and three columns at the base, 640px and 1024px breakpoints.

## The listing tile

Use the same tiles for the paginated feed, tag and year archives, author posts and Tunes. A single link wraps the cover, metadata, title and description. Show the description below the title in 14px mist with a 21px line height, capped at three lines. AI-authored Tunes keep their visible credit. Give the first two tiles `priority` when the grid opens the page. Article recommendations use `compact` grid tiles without descriptions.

`Pagination.astro` places Newer and Older at opposite ends of the frame. From 800px, the centre shows page numbers including the first and last pages. Smaller screens show the current page and total. Below 540px the two links show arrows only. The homepage and Tunes both show seven entries on page one and nine on subsequent pages.

## Masthead and footer

**Masthead** uses the first three `MASTHEAD_ITEMS` inline. Writing, Tunes and Tags lead into a native More disclosure for Reading list, Books and Archive. About, GitHub, search and theme are icon-only in the same row. Use Phosphor duotone icons from `@iconify-json/ph` and the Simple Icons GitHub mark. The current link and its disclosure use accent text, a 12% accent tint and bold labels.

The homepage, paginated feed, author listing and blog posts belong to Writing. Tunes posts and subpages belong to Tunes. `BlogPost.astro` passes the section explicitly because both collections use dated URLs. Year listings belong to Archive. Glossary leaves the sections unselected.

The sticky header stays on one 72px row. Below 720px, the 62px row keeps the four utilities beside a single dropdown for all six sections. Its trigger displays the current section’s icon and label where available. Below 520px the trigger reads Menu and the dropdown switches from three columns to two. Below 420px, the monitor alone links home. `--masthead-height` sets the header height, page scroll padding and sticky offset for the Tunes alphabet bar. Anchor margins add only the extra space needed below them.

**Search sheet** (`SearchOverlay.astro`, rendered by `Header.astro`): the search trigger is an `<a href="/search/">` that JS upgrades to a native `<dialog>` — a centred 720px panel 8vh from the top (22px radius, hairline border, no shadow) over a page veiled in 32% ink (66% black in dark); below 640px it fills the screen. It hosts `SearchPanel.astro` (`variant="sheet"`), which `/search/` also renders (`variant="page"`, with the input in a bordered 16px-radius field). The panel is built on Pagefind's JS API, not PagefindUI:

- **Field** — a search glyph, a borderless 20px/500 input, a mist "Clear", and an `esc` key cap that closes the sheet (a plain X on touch), over a hairline.
- **Type filters** — outlined pills (All · Posts · Tunes · Books · Glossary) with live counts for the current query; the active one is ink-filled, like the homepage topic pills.
- **Idle state** — "Try" suggestion chips (tint pills that run a query) and "Or browse" outlined links to the hubs.
- **Results** — a count with a Best match / Newest segmented toggle on tint, then rows split by hairlines: a 120px 16:10 cover thumbnail (book jackets shown whole on tint, a mist glyph when there is no image), `Type · date · read time` in 13px mist (the type in ink, blue text on tunes), a 17px/700 title that turns blue on hover, and a two-line 14px mist excerpt with matches marked in 32% `--accent-fill`. Up to two matching sections follow as `#`-prefixed deep links. Rows take a tint fill on hover and focus. Ten load at a time behind a "Show N more" pill.
- **Footer** (sheet, pointer devices) — a tint band of key hints: `↑ ↓` to move, `↵` to open, `esc` to close.

Opens on click, `⌘K`/`Ctrl+K`, or `/`; closes on `Escape`, the key cap, backdrop, or `⌘K`. Arrow keys walk from the input through the result links and back, typing on a result returns to the input, and `Enter` in the input opens the top hit (pointer devices only, so a phone's search key never navigates). Pagefind lazy-loads the first time the panel takes focus.

**Footer** uses `compact` on indexes and About. A single rule separates the copyright and links to Glossary, About, Source and RSS from the list. On other pages the tint footer includes the brand, Explore, Elsewhere and the latest Tunes entry. `getTuneCovers()` supplies record titles as alt text for the four album covers.

## The article

`BlogPost.astro`, top to bottom:

- **Header** (`.post-header`, in the 1320px frame) places `TagLinks` in frontmatter order above the title (`.post-title`, `clamp(34px, 5.5vw, 64px)`, 800, −0.04em, lh 1.02, capped at 1100px wide). Both align with the left edge of the hero at every width. The header is the only tag list on an article.
- **Hero**: directly under the title, wide, in the same frame — 16:10 at 16px radius on mobile, 16:9 from 640px, and from 1024px a 560px-tall letterbox at 22px radius. It is still the lightbox's first item (zoom opens the original asset). `HERO_SIZES` is one string shared by the preload `<link>` and the `<img>`, so both pick the same file.
- **Body** (`.post-columns`): from 1200px a three-column grid — `220px | minmax(0, 700px) | 220px` — with `ArticleRail part="contents"` on the left, the text column (`.post-main`) in the middle and `ArticleRail part="tools"` on the right, both rails sticky. Below 1200px both rails are hidden and the text column is a centred 700px.
- **Article opening and byline**. From 1200px the article body opens the centre column directly below the hero. The right column starts with a 128px circular [tag-based portrait](./using-tags.md#1-avatar-selection), author, publication date, reading time and optional update above **Use this post**. The byline scrolls away as the tools stick. Below 1200px the same byline pairs a 72px circle with the details above the StoryBar.
- **StoryBar** (below 1200px only, after the byline): `StoryBar.astro`, the hairline bar of four `.action-pill` buttons — `[✦ Use with AI ▾]`, `[ GitHub Suggest edits]`, `[ RSS]`, `[ G Follow on Google]`, each with its full-colour glyph. Follow on Google is a plain deeplink to Google's source-preferences tool with `russ.cloud` prefilled (`PREFERRED_SOURCE` in `src/consts.ts`) — no `publisher.js`, and the G is the four-colour Google mark from `src/icons/google-color.svg`. Below 640px the actions take a block of their own: the trigger spans the full width, the links split the rows beneath 50/50, and the one left over at the bottom spans rather than sitting at half width (with no `editUrl`, RSS and Follow on Google fill a single row). The storybar and the tools rail are viewport-exclusive, so the two never appear together.
- **Watch the week** sits after the StoryBar and before the prose on weekly Tunes posts. A local TV room opens onto a full-width player with native YouTube controls. Show six songs initially in two columns, stacking below 640px. Once playback starts, the same iframe floats at bottom left when the player scrolls out of view.
- **Year in Music** stays inside the ordinary Tunes article. The year picker links to other annual posts. The contents rail gives way to section links below 1200px. Totals, award history, ranked sleeves, month comparisons, genre bars and featured album stories use the reading column. Motion respects reduced-motion preferences. The monthly table remains available without scripting.
- A 2px blue (`--accent`) **reading-progress rule** fixed to the top viewport edge runs on article pages only — no gradient, no glow.

**Article rail** (`ArticleRail.astro`): one component, rendered twice with a required `part` prop. `part="contents"` is the left column's sticky **On this page** list — 14px mist entries (ink on hover), nested h3s indented, the section currently in view in ink 600 with a 6px blue (`--accent`) dot hung in the left gutter, tracked via IntersectionObserver; it renders entries only when `showToc` is set (tunes cap at h2s), otherwise the column stays empty so the grid holds its shape. `part="tools"` is the right column's sticky **Use this post** block — the four `.action-pill` buttons stacked at the rail's full width: the Use with AI menu, then Suggest edits, RSS and Follow on Google. Neither part shows tags. Below 1200px neither renders; the storybar carries the tools, and headings plus the reading-progress rule carry wayfinding. Contents stays rail-only at every width — there is no inline table of contents.

Tunes contents labels group emojis at the start. Weekly chart labels without emojis use 🎤 for Top Artists and 📀 for Top Albums. Weekly Tunes H2s use the same formatting through `WeeklyHeading.astro`, keeping their original anchor IDs and inline markup.

**Use with AI** (`UseWithAI.astro`): a deliberate card — a bordered pill trigger (the multi-colour sparkle from `src/icons/sparkles-color.svg`, 13px/600 label, rotating chevron in mist) opening a 320px menu with a 2px ink border, 14px radius and six rows, each a 36px hairline icon tile beside a 14px/600 title and a 13px mist subtitle: Copy as Markdown, View as Markdown, then a hairline and Open in ChatGPT / Claude / Perplexity / Gemini. The provider links carry a prefilled prompt pointing at the post's canonical URL — not the `.md` twin, which ChatGPT's reader refuses on content type; the worker negotiates markdown at the canonical URL anyway. Copy fetches the twin to the clipboard and swaps its own subtitle to confirm; both markdown rows need a built site, so they 404 under `pnpm run dev`. The fourth row is Google AI Mode rather than Gemini: the Gemini web app ignores `?q=` and would open an empty box, while AI Mode is the same model reached through Search, which does take a query (`udm=50`). It renders in both the storybar and the tools rail — the two are viewport-exclusive, so only one is ever on screen. The card is a `popover`, placed in viewport coordinates by JS so the rail's `overflow-y: auto` cannot clip it and a 320px card beside the 220px rail stays inside the viewport.

Body links are ink with a 2px blue (`--accent`) underline, blue text on hover. Articles close with the **tombstone** — three blue dots (`.tombstone`, `--accent`); `.prose hr` uses the same three-dot mark in the text-safe `--accent` for section breaks. On non-tunes posts an **author card** (`.post-author`) follows: a `--paper-well` panel at 18px radius with the 72px avatar (56px on mobile), name, a one-line bio, and an ink "About me" button. Then share buttons, the related-terms rubric, **Keep reading** (`RelatedPosts.astro`: a 22px bold head over a two-column grid of `compact` `PostCard` tiles, chosen by shared tags), comments, and post navigation.

Long URLs and inline paths can wrap inside paragraphs and table cells to keep the article within the phone viewport.

## Hub pages

- **Books** place the animated reading portrait, introduction and counted topic filters in a compact header. The newest matching book by `pubDate` fills the first row, with its description and a tilted cover over rippling lines. The remaining covers form a two to five column grid with the year, topic and title beneath each image. Each book is a single link. A filter change rolls in the count and staggers the results. Reduced motion keeps the lines and controls still and updates results immediately.
- **Individual books** reuse the featured banner through `BookCard.astro` and `BookWaves.astro`. The topic replaces “Latest book” and the publisher link or availability message replaces “Explore the book”. All books and the adjacent titles are accessible above the banner. The reading avatar sits next to “About the book”. At 960px “More books” moves beside the prose. Related posts use the full-width `.post-grid`.
- **Tags and Glossary** use `IndexDirectory.astro` for a list with two columns from 640px. A search input filters the links locally when JavaScript is available. Tag rows show a 44px illustrated avatar, latest post date and post count. Tags sort by post count with alphabetical ties, with options for A–Z and recent activity. Glossary terms sort alphabetically and include abbreviations.
- **Topic pages** use `.page-frame`. The 96–144px animated avatar, heading and date range share a row with back and RSS links on wide screens. At 960px the introduction and related tags sit beside `TagTimeline`. Blue bars show annual counts, with a bold year and underline marking a selection. `TagResources` puts the available counts between hairlines and opens a grid of books, glossary terms, projects and saved articles. Later pages keep the heading, pagination context and RSS link above the tiles.
- **Archive** shows one row per year with post and Tunes counts.
- **Tunes** opens with the latest week, up to seven linked album sleeves and six earlier posts. Artists and Albums use sticky alphabet links and grids of two to six columns with circular portraits or square sleeves. By year shows cover art, week counts and review availability. Individual years retain the Year in Music feature.
- **Reading list** pairs the animated *Daily Cloud* newspaper portrait with counted topic links. Russ scans the redacted headlines and peers over the paper. With reduced motion, the paper stays raised. The three most popular topics sit alongside All, with the rest under More. Counts come from the entire filtered list in `src/data/reading-filtered.ts`. On the first page and each topic page the latest save spans `.post-grid` with the Books ripple, preview and Read article link. Older pages keep the regular grid. The unfiltered list paginates every 30 entries.
  Each article has an `article-{bookmark_id}` anchor, domain, saved date, headline and up to three lines of plain text from the cached publisher description. Three static bars replace missing descriptions and exact headline repeats. They are decorative and hidden from assistive technology. A blue publisher tile with a bookmark replaces unavailable images independently.

## The About page

`src/pages/about.astro` uses the shared masthead and compact footer. The opening pairs a short bio with the illustrated portrait on a blue circle. From 768px the portrait sits on the right. On smaller screens it sits above the greeting. The archive start date and published book count come from the collections.

Each page load picks a random animated portrait from the same set as the shuffle button. With JavaScript disabled, the page shows `arms-folded.svg`. About, Books, Reading list, topic pages and bylines share `AvatarPortrait.astro`. The circular mask clips arms and shoulders on both sides and along the bottom. A smaller overlapping circle lets the head rise above the blue background. The shuffle button loads a different illustration before switching, skipping the fade under reduced motion. The bio includes email, GitHub, Mastodon and LinkedIn. “Find me elsewhere” exposes the other profiles from `SOCIAL_LINKS`.

“Things I’ve built” uses `HomeProjects` and the shared post grid. Each project links to its introductory post and uses its cover, with the repository as the fallback destination. Two shelves show the four newest books and up to four album sleeves from the latest Tunes entry. They sit side by side from 900px and link to the corresponding detail pages and full indexes.

## Motion

One authored moment: listing tiles, page heads and article heads stagger in on page load — `data-entrance` on each wrapper gives an 8px rise over 450ms on `--ease-settle` (`cubic-bezier(.22,.61,.36,1)`) with 60ms sibling steps, pure CSS from first paint (never gated on JS: an opacity pre-hide waiting for a script chunk delays LCP). Article heroes may carry `data-settle` (scale 1.03 → 1). Below-the-fold list wrappers use `data-reveal`, a CSS transition triggered by the tiny inline IntersectionObserver in `RevealInit.astro` (`.is-revealed` on viewport entry, claimed with `data-reveal-bound`; the pre-hide is gated on `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`).

`data-entrance` and `data-reveal` are the only motion attributes. The legacy `.reveal*` classes are neutered no-ops and must not appear in new markup. All animation sits behind `prefers-reduced-motion: no-preference`. Hovers are colour, border and tint shifts only — no zooms, no lifts, no springs.

Shared-element view transitions: `PostCard`, `HomeLead` and `BlogPost.astro` derive matching `transition:name` values (`post-img-<slug>`, `post-title-<slug>`) from the post URL, so a listing cover morphs into the article hero on navigation.

## Callouts

One definition in `global.css` (`.callout`, `.callout-heading`, variant classes `.callout-note/tip/important/caution/warning`). Each variant sets `--callout-accent` from a per-variant ink (defined light + dark): no side rule, a 14px radius, a 9% `color-mix` tint of the variant colour over the page as the background, and a 15px/700 sans heading in normal case. `Callout.astro` maps `general`/`info` to the note treatment.

The accent ink is also the heading colour, so each variant must clear **4.5:1 against its own 9%-tinted background** — not against the bare page. The heading is 15px bold, below the large-text threshold, so 3:1 does not apply. `warning` uses the text-safe amber (`#8A5A00` light, `#F2B544` dark), about 5:1 on its tint. Re-check the ratio against the tinted blend when changing any accent.

## Third-party surfaces

- **Expressive Code:** editor/code-file frames stay quiet with hairline borders, 12px radius and Geist Mono for both code and UI, via `styleOverrides` in `astro.config.mjs`. **Terminal frames** (`.frame.is-terminal`) are restyled in `global.css` as macOS windows: 10px radius, soft shadow, real red/amber/green traffic lights drawn as pure CSS circles. Terminals always render as a **dark slate-navy profile (Catppuccin Macchiato — matching the author's real terminal)** in *both* site themes: `catppuccin-macchiato` is registered as a third EC theme whose selector never matches page-wide, and terminal frames force its token layer (`var(--2)`) over a `#24273a` body and `#2c3047` titlebar.
- **Giscus:** custom light/dark themes in `public/giscus/light.css` / `dark.css`, loaded with a `?v=` cache-busting query from `Comments.astro`.
- **Pagefind:** no stylesheet of Pagefind's is loaded — `SearchPanel.astro` renders results itself from the JS API (`/pagefind/pagefind.js`) and styles them with the design tokens.
