# Russ.Cloud Style Guide

This guide documents the visual and interaction conventions used across Russ.Cloud so future UI changes stay consistent with the current site direction: "Workbench" — a clean white page, near-black ink, one face (Geist) for everything, and a blue accent, with an image-led homepage and a wide article layout.

## Design Principles

- Lead with cover art on the homepage and articles. Use small thumbnails for post indexes.
- Two text colours only: ink for content, mist for everything that is not content. A second grey is a bug.
- Separate content with 1px hairlines, the single `--paper-well` tint surface, or hairline-outlined tiles — never gradients, glass, coloured side bars or drop shadows. The exceptions are terminal figures and book covers, which carry a soft drop shadow.
- Blue marks the reading-progress bar, Latest dot, active navigation, contents and prose links. It frames the animated portraits on About, Books, Reading list and individual topic pages and the circular byline portrait. On desktop the byline sits above the right-hand tools and the centre column opens with the article body. Use the text-safe `--accent` for coloured text.
- Use the 1320px frame for wide content, the 960px measure for compact listings and 760px for search and glossary terms.
- Use a staggered entrance and colour or tint hovers. On Books and Reading list, allow the feature lines to ripple, the pressed filter to compress and its count to roll in. Respect reduced motion throughout.
- Light is the default theme. Dark is opt-in from the toggle (stored in `localStorage.theme`) — the system `prefers-color-scheme` is not consulted.
- Visible copy is British English.

## Layout Conventions

- The wide frame is `max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10` — masthead, footer, the homepage sections and the article's header, hero and three-column body.
- Writing and Tunes use `.page-frame` with 16/24/40px gutters. `HomeLead` stacks below 768px. Six `PostCard variant="tile"` entries follow in `.post-grid` with one, two or three columns.
- For compact indexes use `.index-frame`, a centred 960px measure with a short `.index-head` and a filter or tabs where needed. Keep headings left aligned. The Tags directory pairs its search with a sort menu.
- Individual topics use `.page-frame`. Page one pairs the introduction and related topics with a blue year chart, then a native disclosure for resources. Keep the RSS link on every page. `BackLink` returns to the referring article across year selections.
- Use the same grid for the following pages and other post listings. Set `priority` on the first two entries when the grid opens the page. Keep each tile a single link.
- Use `.index-row` for text directories. The [hub page guide](./design-system.md#hub-pages) covers each index. Pagination shows available Newer and Older links around page numbers or a mobile page count.
- Search and glossary terms use `.page-frame--text`. Article text stays at 700px with 220px rails from 1200px.

## Header And Footer

### Header (masthead)

- Keep the masthead on one 72px row in the 1320px frame with a 1px bottom hairline. Follow the logo with Writing, Tunes, Tags, More, About, GitHub, search and theme. The last four controls use icons at every width.
- Pair the first three labels with 21px Phosphor duotone icons. Use the GitHub mark for the source link. More opens Reading list, Books and Archive. Show the current link and its parent disclosure in accent on a 12% accent tint. Use weight 700 for the active label.
- The search trigger is an `<a href="/search/">` that JS upgrades to open the **search sheet** (`SearchOverlay.astro`) — a native `<dialog>` rendered as a centred 720px panel near the top of the viewport (full screen below 640px), with the rest of the page veiled in ink (`::backdrop`). Inside sits `SearchPanel.astro`: an autofocused input, type filter pills with live counts, and a results list that scrolls internally; the masthead itself contains no fake input. `/search/` renders the same panel and accepts `?q=` deep links (the homepage `SearchAction` points there).
- The sheet opens on click, `⌘K`/`Ctrl+K`, or `/` (ignored while typing in a field), and closes on `Escape`, the X button, backdrop click, or `⌘K` again. Pagefind's JS lazy-loads the first time the panel takes focus, so pages cost nothing until search is used. On `/search/` itself the shortcuts focus the page's own input instead of opening the sheet.
- Below 800px, tighten the spacing, use 19px icons and drop the More grid icon. Below 720px, reduce the row to 62px and collect all six sections in a three-column dropdown. Show the current section’s icon and name or use Menu if no section matches. Below 520px, use Menu and two columns. Below 420px, show just the monitor. Use `--masthead-height` for sticky offsets.

### Footer

- About, the homepage and indexes use a single hairline above the copyright and Glossary, About, Source and RSS links. Set `indexPage` on `BaseLayout` to select this compact footer.
- Other pages retain the tint footer with Brand, Explore, Elsewhere and Listened to this week, followed by copyright, Source, RSS and Back to top. Social links use the labels from `SOCIAL_LABELS`.

## Typography

- **Geist** is the one face for everything: UI, headings and article body. Headings are heavy and tight (h1 800 at −0.035em, h2 700 at −0.025em); meta is small (13px) and never tracked or uppercased. There is no serif.
- Article body (`.prose`) is Geist 19px/1.75 (17px/1.7 on mobile), with in-body h2s at 30px/700.
- **Geist Mono** is used for Expressive Code, inline code, terminal figures and project names on About.
- Match the header and SVG favicon to the selected theme. The avatar’s glasses have plain lenses and silver rivets on the logo. Use black frames in light mode and charcoal frames in dark mode.
- The masthead wordmark is baked Poppins outlines inside the logo SVG (`scripts/generate-logo.js`) — Poppins is never loaded as a font, so the Geist + Geist Mono pair holds for all live text.
- Use `.rubric` for datelines, read times, and meta lines; `getTagColorClasses()` (which returns `.tag-editorial`) for tag links, with labels from `getTagName()` (no emoji).
- Dates render day-first ("13 Jun 2026") via `FormattedDate.astro`.
- See [Design System](./design-system.md) for the full token and type-role reference.

## Colour And Rules

- Colours are CSS custom properties in `src/styles/global.css` with automatic light/dark adaptation. Never use raw hex values or Tailwind palette colours (`gray-*`, `blue-*`).
- Match solid fills to the monitor screen with `--accent-fill` and use white `--on-accent-fill` labels. Use `--accent` for text and fine details.
- Use 1px rules between entries and a 3px blue underline for the active index section.
- Post tiles use 16px corners. Lead images use 18px below 768px and 22px above. Directory sleeves have 8px corners and artist portraits are round.
- Keep hover states to colour, tint or border changes.

## Motion And Interaction

- Timing tokens: `--ease-settle` / `--dur-quick` / `--dur-hover` / `--dur-page`. No animation library ships.
- **Page-load stagger**: wrap listing tiles or head elements with `data-entrance` — pure CSS from first paint (8px rise, 450ms, 60ms sibling steps). Never gate it on a script chunk.
- **Scroll reveals**: mark below-the-fold list wrappers with `data-reveal` (fade up once, driven by the inline observer in `src/components/layout/RevealInit.astro`).
- `data-entrance` and `data-reveal` are the **only** motion attributes. The legacy `.reveal`, `.reveal-stagger`, `.animate-fade-in`, and `.animate-delay-*` classes are dead or neutered — remove them on sight, never add them.
- **Shared-element transitions**: listing images/titles and the article hero/title carry matching `transition:name` values derived from the post URL, so the cover morphs into the article hero on navigation.
- Respect `prefers-reduced-motion`: entrance animations and reveal transitions apply only under `no-preference` (reveals additionally require `scripting: enabled`, so no-JS users always see content), and smooth scrolling/view-transition animations are disabled.
- Focus states use `:focus-visible` with a 2px accent outline.

## Accessibility Baseline

- Every layout must expose a skip link to `#main-content`.
- Main content regions should remain focusable with `tabindex="-1"` when needed for skip-link targeting.
- Give icon-only controls accessible names. Use real link text in a label or an `sr-only` span. Buttons can use text or `aria-label`. See [naming icon-only links](./accessibility.md#naming-icon-only-links).
- Support keyboard navigation and allow `Escape` to dismiss hover and focus labels.
- Listing tiles set `headingLevel` so the page outline stays sensible.

## Images And Media

- Prefer stable image layout over purely decorative loading behaviour.
- For inline post images, use `Img` with intrinsic dimensions where possible; when they cannot be inferred, provide `height` and/or `aspectRatio` to prevent CLS.
- Post images sit on a flat `--paper-well` placeholder. Reading list cards reserve a 640 × 336 preview area with 16px corners and show a blue publisher tile if a preview is unavailable. The latest save pairs its preview with the headline and excerpt, stacking the preview above the text below 720px. Keep three static redaction bars in place of missing or duplicate excerpts, using theme ink and a shorter final line.
- The LCP image is preloaded with exactly the attributes the `<img>` uses: the article hero shares `HERO_SIZES` in `BlogPost.astro`, and the homepage lead cover reads `leadImageAttrs()` from `src/utils/home-lead.ts` in both `index.astro` and `HomeLead.astro`.
- Reserve space for deferred embeds such as comments or third-party widgets before they load.

## Implementation References

- Design tokens and utility classes: `src/styles/global.css`
- Scroll-reveal observer: `src/components/layout/RevealInit.astro`
- Design system documentation: [Design System](./design-system.md)
- Header: `src/components/layout/Header.astro`
- Footer: `src/components/layout/Footer.astro`
- Listing tiles use `src/components/blog/PostCard.astro`. Place up to three lines of description below the title in 14px mist.
- Writing and Tunes pair `src/components/home/HomeLead.astro` with `.post-grid`.
- Shared frames, headings and rows live in `src/styles/global.css`.
- Filterable lists use `src/components/layout/IndexDirectory.astro`.
- Use `TagLinks.astro` for outlined links with a `+N` disclosure. Topic charts and resource lists use `TagTimeline.astro` and `TagResources.astro` in `src/components/blog/`.
- Pagination: `src/components/layout/Pagination.astro`
- Weekly video playlist in the article column — `src/components/tunes/WatchTheWeek.astro` and `src/components/tunes/watch-the-week.ts`
- Article layout: `src/layouts/BlogPost.astro`
- Contents and tools rails: `src/components/blog/ArticleRail.astro` (`part="contents"` / `part="tools"`)
- Below-1200px tools bar: `src/components/blog/StoryBar.astro`
- Inline image embed: `src/components/embeds/Img.astro`
- Comments embed: `src/components/blog/Comments.astro`
