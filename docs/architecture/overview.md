# Architecture Overview

This document provides a high-level overview of the Russ.Cloud blog architecture, including the tech stack, data flow, and key design decisions.

## System Architecture

```mermaid
graph TB
    subgraph "Content Creation"
        A[Author] -->|Write MDX| B[src/content/blog/]
        A -->|Run tunes| C[Tunes Generator]
        C -->|Last.fm + AI| B
    end

    subgraph "Build Process"
        B --> D[Astro Build]
        E[src/assets/] --> D
        D --> F[Static HTML/CSS/JS]
        E -->|Copy| G[public/assets/]
    end

    subgraph "Deployment"
        F --> H[GitHub Actions]
        H --> I[Cloudflare Pages]
        G --> I
    end

    subgraph "Delivery"
        I --> J[Cloudflare CDN]
        J -->|Image Transform| K[/cdn-cgi/image/]
        J --> L[End User]
        K --> L
    end

    style D fill:#f9f,stroke:#333
    style I fill:#f96,stroke:#333
    style J fill:#9cf,stroke:#333
```

## Technology Stack

### Core Framework

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Framework** | Astro 5.x | Static site generation with islands architecture |
| **Language** | TypeScript | Type-safe development |
| **Styling** | Tailwind CSS 4.x | Utility-first CSS framework |
| **Content** | MDX | Markdown with JSX components |

### Infrastructure

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Hosting** | Cloudflare Workers (static) | Edge deployment |
| **CDN** | Cloudflare CDN | Global content delivery |
| **Images** | Cloudflare Image Transformations | On-demand image optimization |
| **DNS** | Cloudflare | Domain management |
| **CI/CD** | GitHub Actions | Automated builds and deployment |

### Content & Features

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Content Collections** | Astro Content Collections | Type-safe content management |
| **Search** | Pagefind | Static search index, custom UI over its JS API ([Search Index](#search-index)) |
| **Analytics** | Plausible | Privacy-focused analytics |
| **Syntax Highlighting** | Expressive Code | Code block styling. Empty code blocks are dropped first by `src/utils/remark-drop-empty-code.ts` (registered in `astro.config.mjs`) - Expressive Code fails the build on a `<code>` with no text |
| **Image Gallery** | LightGallery | Lightbox image viewer |
| **OpenGraph Images** | Takumi (`@takumi-rs/core`) + sharp | Auto-generated OG images |

## Data Flow

### Blog Post Rendering

```mermaid
sequenceDiagram
    participant Author
    participant MDX as MDX File
    participant Astro as Astro Build
    participant CF as Cloudflare
    participant User

    Author->>MDX: Write/Edit Post
    MDX->>Astro: Collection Entry
    Astro->>Astro: Render to HTML
    Astro->>Astro: Generate OG Image
    Astro->>CF: Deploy Static Files
    User->>CF: Request Page
    CF->>User: Deliver HTML
    User->>CF: Request Images
    CF->>CF: Transform Image
    CF->>User: Optimized Image
```

### Tunes Generation Flow

```mermaid
sequenceDiagram
    participant CLI as pnpm run tunes
    participant LastFM as Last.fm API
    participant Collection as russ.fm
    participant AI as OpenAI/Anthropic
    participant Files as File System

    CLI->>LastFM: Get Weekly Stats
    LastFM->>CLI: Top Artists/Albums
    CLI->>Collection: Fetch Metadata
    Collection->>CLI: Images + Links
    CLI->>AI: Generate Content
    AI->>CLI: Blog Sections
    CLI->>Files: Download Images
    CLI->>Files: Generate Cover Collage
    CLI->>Files: Write MDX Post
```

## URL Structure

### Blog Posts

```
https://www.russ.cloud/YYYY/MM/DD/slug/
```

Example: `https://www.russ.cloud/2024/04/14/installing-invokeai-on-macos/`

**Routing**: Dynamic route at `src/pages/[year]/[month]/[day]/[slug].astro`

### Content Collections

```mermaid
graph LR
    A[src/content/] --> B[blog/]
    A --> C[tunes/]
    A --> G[glossary/]
    A --> K[books/]
    B --> D[YYYY-MM-DD-slug.mdx]
    C --> E[YYYY-MM-DD-listened-to-this-week/]
    E --> F[index.mdx]
    G --> H[term-slug.mdx]
    K --> L[book-slug.mdx]
```

### Programmatic SEO Routes

The site builds several taxonomy and browse hubs from the content collections and a build-time data file:

| Route | Purpose | Source |
|-------|---------|--------|
| `/tags/` | Searchable directory with avatars, counts, latest dates and sorting | Blog tags, tag metadata and matching glossary aliases |
| `/tags/{tag}/[page]/` | Animated portrait and introduction on page one, related tags, year filter, resources and paginated tiles | `blog`, `books`, `glossary`, `TAG_METADATA`, `PROJECTS` and the filtered reading list |
| `/tags/{tag}-og.png` | Per-tag OpenGraph image | Generated from tag title + description |
| `/tags/{tag}/rss.xml` | Per-tag RSS feed | `blog` collection |
| `/tunes/artist/` and `/tunes/artist/{slug}/[page]/` | Browse weekly posts by featured artist, with local artist images on the index page | `src/data/tunes-index.json` |
| `/tunes/album/` and `/tunes/album/{slug}/` | Browse by featured album, with local album images and `MusicRecording` schema | `src/data/tunes-index.json` |
| `/tunes/artist/{slug}-og.png` and `/tunes/album/{slug}-og.png` | Per-entity OpenGraph card — sleeve and record, built from the index's album art and artist portraits | `src/data/tunes-index.json` + `TunesRecord.tsx` |
| `/tunes/rss.xml` | Tunes-only RSS feed, with `blog:` namespace cover, OG image and album covers per week | `tunes` collection + `getTuneCovers()` |
| `/glossary/` and `/glossary/{term}/` | Technical terminology across cloud, AI, automation, code, security, and tools with `DefinedTerm` schema | `glossary` collection |
| `/books/` and `/books/{slug}/` | Topic filters and a featured book on the index. Detail pages include `Book` schema, related posts via tag overlap and individual OG images | `books` collection |
| `/author/russ-mckendrick/` | Person hub with recent posts and top tags | `blog` collection + `consts.ts` |

The [Watch the week](../guides/tunes-generator.md#watch-the-week) player uses Top Albums and the russ.fm video catalogue. `BlogPost.astro` passes the weekly entry ID to `WatchTheWeek.astro` for lookup in `src/data/tunes-playlists.json`. Only that post’s queue reaches the browser. The player loads YouTube on demand.

`src/data/tunes-index.json` is regenerated by `scripts/build-tunes-index.js` (wired into `pnpm run prebuild` and the end of `pnpm run tunes`). It parses the "Top Albums" section out of every weekly tunes post into a sorted artist/album lookup, merges duplicate album variants, and records matching `public/assets/` image paths for the browse cards.

### Static Assets

| Type | Location | Delivery |
|------|----------|----------|
| **Source Images** | `src/assets/YYYY-MM-DD-slug/` | Via Cloudflare Image Transformations |
| **Public Assets** | `public/assets/` | Direct CDN delivery |
| **Avatars** | `public/images/avatars/` | Animated SVGs on About, Books, first topic pages and gallery playback. Resized PNGs for previews, directory rows and [randomised bylines](../guides/using-tags.md#1-avatar-selection) |
| **Cover Images** | `src/assets/YYYY-MM-DD-slug/cover.jpg` | Via Cloudflare Image Transformations |
| **LinkPreview Images** | `public/assets/link-previews/` | Via Cloudflare Image Transformations |

## Content Types

### Blog Posts

**Location**: `src/content/blog/`

**Schema**: Defined in `src/content.config.ts`

**Key Features**:
- MDX support with global components
- Frontmatter validation via Zod
- Auto-generated OpenGraph images
- SEO meta tags and structured data
- Dark mode support
- Table of contents (optional)

### Tunes Posts

**Location**: `src/content/tunes/`

**Schema**: Extended blog schema with music metadata. Uses flat `heroImage` only - `cover` is no longer accepted on tunes (blog posts still use `cover` for richer caption/alt support).

**Key Features**:
- AI-generated content
- Album/artist galleries
- Last.fm integration
- Auto-generated cover collages
- Listening statistics

### Books

**Location**: `src/content/books/`

**Schema**: Defined in `src/content.config.ts` (`books` collection)

**Key Features**:
- One MDX file per book; the file's id (filename without extension) becomes the URL slug at `/books/{slug}/`
- `/books/` renders one linked entry per published book in descending `pubDate` order. The first entry gets the feature treatment. Client-side filters use the exact `topic` value and feature the first matching book. Without JavaScript the full list remains available. The schema still requires `order`.
- The index and detail routes share `BookCard.astro` and `BookWaves.astro`. Each detail page emits `Book` and `BreadcrumbList` JSON-LD and shows the topic, year, publisher and availability in the banner.
- Detail pages link to adjacent entries in publication order. “More books” shows up to three other titles on the same topic, falling back to recent books when the topic has no other titles.
- Up to six related posts match by tag overlap through `normalizeTagSlug`. Posts matching the main topic come first, then other matches. Both groups show newest first.
- Per-book OG image at `/books/{slug}-og.png` reusing the same generator pattern as glossary/blog OG images
- A `buyLink` gives the publisher button its destination. The `ebook` tag changes the label to “View ebook”. Out-of-print titles omit `buyLink` and display “No longer in print.”

## Component Architecture

### Layout Hierarchy

```mermaid
graph TD
    A[BaseLayout.astro] --> B[BlogPost.astro]
    A --> C[About.astro]
    A --> D[Tags Pages]

    B --> E[MDX Content]
    E --> F[Global Components]

    F --> G[Embed Components]
    F --> H[Callout Components]

    G --> I[YouTube]
    G --> J[Img]
    G --> K[LightGallery]
    G --> L[LinkPreview]

    H --> M[Note]
    H --> N[Warning]
    H --> O[Tip]

    style A fill:#f9f,stroke:#333
    style B fill:#9cf,stroke:#333
    style F fill:#fcf,stroke:#333
```

### Component Types

**Layout Components** (`src/components/layout/`):
- `BaseHead.astro` - SEO, meta tags, schema
- `Header.astro` shows the first three `MASTHEAD_ITEMS` inline and the rest in More. Below 720px the same disclosure contains all six links and shows the current section or Menu on its trigger. About, GitHub, search and theme stay in the same row. The URL identifies the current section. `BlogPost.astro` supplies the section for dated posts because Writing and Tunes share a route.
- `Footer.astro` renders a single line of links on indexes and About. Other pages retain the full brand, Explore, Elsewhere and Tunes footer.
- `IndexDirectory.astro` renders Tags and Glossary links at build time and adds a local filter in the browser. Tags also support sorting by count, name and latest post. The directory and topic routes share `getTagPosts()` in `src/utils/tag-posts.ts`, which groups posts by normalised slug and counts each post once per topic.
- `Pagination.astro` combines Newer and Older links with numbered pages or a compact page count.

**Home Components** (`src/components/home/`):
- `HomeLead.astro` pairs the latest cover and title with a description on Writing or album links on Tunes. Both pages preload the image via `leadImageAttrs()`, then render six post tiles and pagination.
- `HomeProjects.astro` renders the projects on About from `PROJECTS`, using each linked post’s cover and falling back to the repository link when the post is unavailable.

**Navigation Components** (`src/components/navigation/`):
- `Breadcrumbs.astro` - Breadcrumb navigation
- `BackLink.astro` renders a static section fallback. If the referrer is on the same site outside that section, it uses `history.go()` to return there, skipping any year selections tracked in `history.state.filterDepth`.

**Blog Components** (`src/components/blog/`):
- `PostCard.astro` renders cover tiles for post grids, with optional descriptions and a compact variant for article recommendations.
- `TagLinks.astro` shows four outlined links and a disclosure for the remaining tags. Article headers use frontmatter order. Topic pages rank neighbouring tags by shared post count.
- `TagTimeline.astro` counts all posts in the topic by publication year. Page one holds later tiles in an inert `template` so their images stay unloaded. Selecting a year swaps matching tiles into the grid, hides pagination and updates `?year=`. Clearing it restores the original tiles and pager.
- `TagResources.astro` matches published books, glossary terms and saved articles by normalised tag. Projects match through their introductory post IDs. See [Using Tags](../guides/using-tags.md) for the content rules.
- `RelatedPosts.astro` - Tag-based "Keep reading" grid of compact tiles
- `ArticleRail.astro` - Sticky rails flanking the 700px text column on viewports ≥1200px: `part="contents"` (left, "On this page") and `part="tools"` (right, "Use this post" actions)
- `StoryBar.astro` - Hairline actions bar at the top of the text column, below 1200px only
- `ReadingTime.astro` - Reading time estimate

**Reading Components** (`src/components/reading/`):
- `ReadingHeader.astro` provides a topic disclosure with links to the filtered pages.
- `ReadingList.astro` renders the same responsive grid on the index, subsequent pages and topic pages. Each external link includes a cached preview or publisher tile, date, title and domain.

**Embed Components** (`src/components/embeds/`):
- Media: YouTube, Instagram, Giphy, Audio, AppleMusic
- Content: LinkPreview, ChatMessage, Img, LightGallery
- Callouts: Note, Tip, Warning, Important, Caution, Info

## Build Process

### Local Development

```mermaid
graph LR
    A[pnpm run dev] --> B[Astro Dev Server]
    B --> C[Hot Module Reload]
    C --> D[localhost:4321]

    E[Edit MDX] --> C
    F[Edit Components] --> C
    G[Edit Styles] --> C
```

**Key Points**:
- No image processing in dev (Cloudflare transforms don't work locally)
- Fast hot reloading
- TypeScript type checking
- Real-time content updates

### Production Build

```mermaid
graph TD
    A[pnpm run build] --> B[Prebuild]
    B --> B1[Extract Hero Colors]
    B --> B2[Cache LinkPreview Images]
    B1 --> C[Content Collection Processing]
    B2 --> C
    C --> D[Component Rendering]
    D --> E[Route Generation]
    E --> F[OG Image Generation]
    F --> G[Static HTML/CSS/JS]
    G --> H[Asset Compression]
    H --> I[dist/ Output]

    style I fill:#f96,stroke:#333
```

**Build Time**: ~2-3 minutes

**Output**: Fully static site in `dist/`

### Search Index

`astro-pagefind` runs Pagefind over `dist/` at the end of `astro build`. Indexing is opt-in per page: once any page carries `data-pagefind-body`, pages without it are skipped, so tag hubs, year and paginated listings, the homepage and About never appear in results. Four templates opt in:

| Template | Indexed region | `type` filter |
|----------|----------------|---------------|
| `BlogPost.astro` (posts and tunes) | the `<article>`; tag pills, hero, rails, StoryBar, byline, Watch the week and everything after the prose carry `data-pagefind-ignore` | `Post` / `Tunes` |
| `books/[slug].astro` | the title, description and MDX body (navigation, metadata, availability and recommendations excluded) | `Book` |
| `glossary/[term].astro` | the `<article>` (breadcrumb and related lists ignored) | `Glossary` |

Each also renders `SearchMeta.astro` into `<head>`: `<meta>` tags carrying the `type` filter, `date` (metadata and the sort key behind "Newest"; books use 1 January of their year), `minutes` (read time) and `image` — a 240×150 Cloudflare-transformed cover thumbnail built at render time, so the client never constructs image URLs. The client is `SearchPanel.astro`, which imports `/pagefind/pagefind.js` directly (see [design-system.md](../guides/design-system.md) for the UI). Excerpts arrive as HTML with `<mark>` around matches; the panel parses them with `DOMParser` and rebuilds only text and `<mark>` nodes rather than injecting the HTML. Search has no index under `pnpm run dev` — test it with `pnpm run build && pnpm run preview`.

### Deployment Pipeline

```mermaid
graph TD
    A[git push main] --> B[GitHub Actions]
    B --> C[Install Dependencies]
    C --> D[Run Astro Build]
    D --> E[Wrangler Deploy]
    E --> F[Cloudflare Pages]
    F --> G[Global CDN Distribution]

    style B fill:#6cc,stroke:#333
    style F fill:#f96,stroke:#333
```

**Workflows**:
- `.github/workflows/deploy.yml` - Main deployment
- `.github/workflows/refresh-link-previews.yml` - Weekly OG image refresh

**Triggers**:
- Push to `main` branch
- Pull request builds (preview)
- Daily schedule (05:17 UTC) and manual runs, so new Instapaper articles reach the reading list without a push
- Weekly schedule (Sundays) for link preview refresh

**Deployment Time**: ~3-5 minutes total

## Image Processing Architecture

### Traditional Approach (Not Used)

```mermaid
graph LR
    A[Source Image] --> B[Sharp Processing]
    B --> C[Multiple Formats]
    C --> D[Multiple Sizes]
    D --> E[9,320+ Variations]
    E --> F[dist/ folder]
    F --> G[CDN]

    style B fill:#f99,stroke:#333
    style E fill:#f99,stroke:#333
```

**Issues**: 20+ minute builds, large dist folder, cache dependency

### Current Approach (Cloudflare Image Transformations)

```mermaid
graph TD
    A[Source Image] --> B[Copy to dist/]
    B --> C[Deploy to Cloudflare]
    C --> D[User Request]
    D --> E{/cdn-cgi/image/?}
    E -->|Yes| F[Transform on Edge]
    E -->|No| G[Original Image]
    F --> H[Cache Globally]
    H --> I[Deliver to User]
    G --> I

    style F fill:#9f9,stroke:#333
    style H fill:#9cf,stroke:#333
```

**Benefits**:
- 2-3 minute builds (no processing)
- On-demand optimization
- Global CDN caching
- Automatic format selection (AVIF/WebP)

See [image-delivery.md](./image-delivery.md) for details.

## SEO Architecture

### Meta Tags & Social Sharing

```mermaid
graph TD
    A[Blog Post] --> B[BaseHead.astro]
    B --> C[astro-seo-plugin]
    C --> D[Title & Description]
    C --> E[OpenGraph Tags]
    C --> F[Twitter Cards]
    C --> G[Canonical URL]

    A --> H[OG Image Generation]
    H --> I[Takumi + sharp]
    I --> J[2400x1260 PNG]
    J --> E

    style C fill:#9cf,stroke:#333
```

### Structured Data

```mermaid
graph TD
    A[Page Type] --> B{Content Type?}
    B -->|Blog Post| C[BlogPosting Schema]
    B -->|About Page| D[ProfilePage + Person Schema]
    B -->|Homepage| E[WebSite + Person Schema]

    C --> F[JSON-LD Output]
    D --> F
    E --> F

    F --> G[Search Engines]
    G --> H[Rich Snippets]

    style F fill:#9f9,stroke:#333
    style H fill:#fcf,stroke:#333
```

**Schema Types Implemented**:
- BlogPosting (all blog posts; author and publisher both reference the `#person` entity)
- Person (author, `@id` `/about/#person`), inside a ProfilePage on `/about/`
- WebSite (homepage, name "Russ.Cloud", with SearchAction)
- CollectionPage (hubs and listings)
- BreadcrumbList (navigation)

See [seo-implementation.md](./seo-implementation.md) for details.

## Agent Discovery

The site exposes machine-readable discovery signals for AI agents and crawlers, per emerging RFCs from `isitagentready.com` / `contentsignals.org`.

### Static files

| Path | Purpose |
|------|---------|
| `public/robots.txt` | Classic crawl policy plus `Content-Signal: search=yes, ai-input=yes, ai-train=yes` (contentsignals.org). Static - edit by hand; the `astro-robots-txt` integration was removed. |
| `public/.well-known/agent-skills/index.json` | Agent Skills Discovery RFC v0.2.0 index listing available SKILL.md artefacts with `sha256` digests. |
| `public/.well-known/agent-skills/read-blog-content/SKILL.md` | Skill describing feeds, sitemap, and URL patterns for consuming the blog. |
| `dist/llms.txt` (generated) | llmstxt.org index - lists every post with its markdown URL. Written by `scripts/generate-llms-markdown.js` after `astro build`. |
| `dist/YYYY/MM/DD/<slug>/index.md` (generated) | Plain-markdown twin of each HTML post, same path with `.md` basename. Same script. |

### Response headers

`public/_headers` attaches `Link:` headers (RFC 8288) to `/` and `/*.html` pointing to the sitemap index, RSS feed, and agent-skills index so agents can discover resources without parsing HTML.

### Updating SKILL.md

After editing any `SKILL.md` file, regenerate its digest and update `index.json`:

```bash
shasum -a 256 public/.well-known/agent-skills/read-blog-content/SKILL.md
```

Paste the hex output into the `digest` field as `sha256:<hex>`.

### Markdown delivery (Free-plan approach)

Cloudflare's zone-level "Markdown for Agents" (Dashboard → AI Crawl Control) requires Pro+. This site is on Free, so equivalent behaviour is built in two layers:

1. **Build-time twin.** `scripts/generate-llms-markdown.js` runs after `astro build` (wired into the `build` npm script). It walks `src/content/blog/` and `src/content/tunes/`, parses frontmatter with `gray-matter`, and writes an `index.md` alongside each post at the same URL path. It also writes `/llms.txt` at the site root.
2. **Runtime content negotiation.** `worker/index.js` is a minimal Cloudflare Worker wired into `wrangler.jsonc` as `main`. On each request it:
   - Falls through to `env.ASSETS.fetch(request)` by default (static assets behave as before), adding `charset=utf-8` to HTML responses, which the assets binding omits.
   - If `Accept: text/markdown` is present, it rewrites the request to the co-located `.md` twin (or `/llms.txt` for `/`) and returns it with `Content-Type: text/markdown; charset=utf-8` and `Vary: Accept`.

   Note the markdown and Plausible paths only trigger on `GET` - probing them with `curl -I` (a `HEAD`) falls through to the asset lookup and looks broken when it isn't.

The markdown body is the raw MDX source with frontmatter stripped; inline JSX embed components remain inline - agents generally cope.

Per-post `.md` files and `/llms.txt` also stay directly reachable (useful for `llmstxt.org` consumers that don't do content negotiation).

### Reader-facing hand-off

The twins are also surfaced to readers. `src/components/blog/UseWithAI.astro` renders a **Use with AI** menu in both the storybar and the article rail of every post, offering Copy as Markdown (fetches the twin to the clipboard), View as Markdown, and one-click hand-offs to ChatGPT, Claude, Perplexity and Google AI Mode via a prefilled `?q=Read <canonical-url> and answer questions` prompt.

Two provider quirks are baked in, both verified against the live site:

- **The prompt points at the canonical URL, not the `.md` twin.** ChatGPT's web reader rejects `Content-Type: text/markdown` outright ("a format my web reader can't fetch") — and so would any reader that whitelists content types. This is not a crawl-policy problem: `robots.txt` allows all, and `ChatGPT-User`, `OAI-SearchBot`, `ClaudeBot` and `PerplexityBot` all get a clean `200` on the twin. Pointing at the canonical URL costs nothing, because the runtime negotiation above already serves markdown there to anything sending `Accept: text/markdown` — capable agents still get markdown, the rest get HTML. (Cloudmore's KB, the pattern's origin, serves `text/markdown` too and has the same limitation.)
- **The Google row points at AI Mode, not Gemini.** The Gemini web app has no prompt URL parameter and silently ignores `?q=`, so linking there just opens an empty box — a [long-standing gap](https://news.ycombinator.com/item?id=46761567) that third-party extensions exist to patch. Google AI Mode is the same model reached through Search, which takes a query like any search: `https://www.google.com/search?udm=50&q=…`, where `udm=50` selects the AI Mode tab. Swap it back if Gemini ever ships a parameter. The absolute URL comes from `canonicalUrl` in `BlogPost.astro`, derived once from `Astro.site` — it has to be off-site-fetchable, since a third-party assistant is the one retrieving it. **The two markdown actions 404 under `pnpm run dev`**: the twins are written postbuild, so they only exist once `astro build` has run. That is expected, not a bug — test them against `pnpm run build && pnpm run preview`. The four provider links are unaffected, since they carry absolute `Astro.site` URLs and so resolve to the live post even from a dev server. See [design-system.md](../guides/design-system.md#the-article) for the visual spec. If the zone is ever upgraded to Cloudflare Pro, the markdown half of the worker and the build-time twin can be removed and the dashboard toggle enabled instead - note the worker also proxies Plausible (below), so it cannot be dropped entirely.

### Canonical host redirect

`worker/index.js` 301s any request for the apex `russ.cloud` to the same path on `www.russ.cloud` - the host every canonical link, sitemap entry and `Link:` header already names - before any other routing. Without it the apex serves a full duplicate of the site. See [seo-implementation.md](seo-implementation.md#canonical-host).

### First-Party Analytics Proxy

`worker/index.js` also serves Plausible from this origin: `/js/pa.js` proxies the tracking script and `/api/event` proxies the Events API, so no page references `plausible.io`. The event proxy must forward the visitor IP as `X-Forwarded-For` (from `CF-Connecting-IP`) or Plausible's bot filter drops events while still returning 202. Full detail in [seo-implementation.md](seo-implementation.md#plausible-analytics).

## Performance Characteristics

### Build Performance

| Metric | Value |
|--------|-------|
| **Build Time** | 2-3 minutes |
| **Source Images** | 173 images |
| **Output Size** | Small (no processed images) |
| **Node Modules** | ~500MB (cached) |

### Runtime Performance

| Metric | Target | Actual |
|--------|--------|--------|
| **Lighthouse Score** | 90+ | 95+ |
| **First Contentful Paint** | <1.8s | <1.5s |
| **Largest Contentful Paint** | <2.5s | <2.0s |
| **Time to Interactive** | <3.8s | <3.0s |

Critical request chains are kept flat on post pages: there is no animation library at all (scroll reveals are CSS transitions driven by an inline IntersectionObserver in `RevealInit.astro`), and the lightgallery chunks are fetched only on first user interaction with a gallery item (hover/focus/touch warm-up or click) — never during page load, so no JS request chains appear in the network dependency tree (see `docs/reference/embed-components.md`).

### CDN Performance

| Metric | Value |
|--------|-------|
| **Edge Locations** | 280+ worldwide |
| **Cache Hit Ratio** | >90% |
| **Image Transform Free Tier** | 5,000/month |
| **Current Usage** | ~700/month |

## Security & Privacy

### Content Security

- Static HTML (no server-side code)
- No database or user authentication
- Read-only deployment (no write access)

### Privacy

- Plausible Analytics (no cookies, GDPR compliant)
- No third-party tracking
- External links: `nofollow noopener noreferrer`

### Image Security

- Images served from trusted origin (own domain)
- Cloudflare Image Transformations (validated)
- No external image hotlinking

## Monitoring & Analytics

### Build Monitoring

- GitHub Actions logs
- Build time tracking
- Deployment status

### Site Analytics

- Plausible Analytics dashboard
- Page views and traffic sources
- No personal data collection

### Performance Monitoring

- Cloudflare Analytics
- Image transformation usage
- Cache hit rates
- Bandwidth usage

## Key Design Decisions

### Why Astro?

- **Islands Architecture**: Minimal JavaScript, maximum performance
- **Content Collections**: Type-safe content management
- **MDX Support**: Rich component-based content
- **Static Output**: Perfect for Cloudflare Pages

### Why Cloudflare?

- **Global CDN**: 280+ edge locations
- **Image Transformations**: On-demand optimization
- **Free Tier**: Generous limits for personal blogs
- **Worker Compatibility**: Future SSR option if needed

### Why Static?

- **Performance**: Sub-second page loads
- **Security**: No attack surface
- **Cost**: Free hosting
- **Reliability**: No server crashes

### Why MDX?

- **Component Reuse**: Embed components in markdown
- **Type Safety**: Props validated at build time
- **Flexibility**: Mix markdown and JSX
- **Migration**: Easy migration from Hugo

## Future Considerations

### Potential Enhancements

1. **Incremental Builds**: Astro experimental feature
2. **Edge SSR**: For dynamic content (comments, etc.)
3. **Service Worker**: Offline support
4. **Image Preloading**: Predictive image loading

### Scalability

**Current Capacity**:
- Unlimited static pages
- 5,000 image transformations/month (free)
- 100K Cloudflare Workers requests/day (free)

**Growth Path**:
- Paid Cloudflare plan if needed
- CDN already global scale
- No database scaling concerns

## Related Documentation

- [Image Delivery Architecture](./image-delivery.md)
- [SEO Implementation](./seo-implementation.md)
- [Build & Deployment](./build-deployment.md)
- [Component Reference](../reference/embed-components.md)

---

**Last Updated**: December 2025
