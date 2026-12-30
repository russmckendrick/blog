# Frontmatter Fields Reference

Complete reference for blog post frontmatter fields.

## Schema Definition

**File**: `src/content.config.ts`

The blog uses Zod schema validation for type-safe frontmatter.

## Required Fields

### title

**Type**: `string`

**Required**: Yes

**Description**: Post title displayed in headers, meta tags, and cards.

**Example**:
```yaml
title: "Installing Docker on Ubuntu 24.04"
```

**Best Practices**:
- Keep under 60 characters for SEO
- Be descriptive and specific
- Use title case
- The URL slug is generated from the title, so changing it on a published post moves the post to a new address. To change the search-result title only, use [`seoTitle`](#seotitle)

---

### description

**Type**: `string`

**Required**: Yes

**Description**: Post description for meta tags, OpenGraph and listing cards. Listing tiles show up to three lines beneath the title. The article body opens without repeating this text.

**Example**:
```yaml
description: "Step-by-step guide to installing Docker on Ubuntu 24.04, including repository setup, package installation, and post-install configuration."
```

**Best Practices**:
- 50-160 characters optimal for SEO
- Unique for each post
- Accurately describe content
- Include relevant keywords

---

### pubDate

**Type**: `Date`

**Required**: Yes

**Description**: Publication date. Used for sorting, URLs, and sitemaps.

**Example**:
```yaml
pubDate: 2025-11-02
```

**Formats Accepted**:
- ISO date: `2025-11-02`
- Full datetime: `2025-11-02T10:00:00Z`

---

### tags

**Type**: `string[]`

**Required**: Yes (can be empty array)

Post tags determine membership in [topic pages](../guides/using-tags.md) and contribute to related posts. The first four appear above the title. A `+N` disclosure reveals any remaining tags in order.

**Example**:
```yaml
tags: ["docker", "ubuntu", "devops", "containers"]
```

**Available Tags**: See `TAG_METADATA` in `src/consts.ts`

**Best Practices**:
- Use 2-5 tags per post
- Use existing tags when possible
- All mapped tags contribute to the random byline portrait, including tags behind `+N`.
- Tags affect related posts algorithm

---

## Optional Fields

### seoTitle

**Type**: `string`

**Default**: `undefined` (falls back to `title`)

**Description**: Blog posts only. Replaces the post title in the `<title>` tag, `og:title`, `twitter:title` and the `BlogPosting` JSON-LD headline. The visible heading, cards, breadcrumbs and the URL keep using `title`.

The post URL slug is generated from `title` (`createUrlFriendlySlug()` in `src/utils/url.ts`), so editing `title` on a published post moves it to a new address. Use `seoTitle` to change what search results show for a post that already ranks.

**Example**:
```yaml
title: "My Starship Prompt Setup"
seoTitle: "My Starship Prompt Setup: Gruvbox Config, Themes and Presets"
```

---

### draft

**Type**: `boolean`

**Default**: `false`

**Description**: Hide post from production builds.

**Example**:
```yaml
draft: true  # Post won't appear on live site
```

**Usage**:
- Set `true` while writing
- Set `false` to publish
- Draft posts appear in dev mode

---

### cover

**Type**: `object`

**Default**: `undefined`

**Description**: Cover/hero image configuration. **Blog collection only** - the tunes collection no longer accepts `cover`; tunes posts must use the flat `heroImage` field instead.

**Structure**:
```yaml
cover:
  image: string  # Path to image
  alt: string    # Alt text (optional)
```

**Example**:
```yaml
cover:
  image: "./docker-setup.jpg"
  alt: "Docker logo with Ubuntu background"
```

**Image Paths**:
- Relative: `"./image.jpg"` (in same assets folder)
- Absolute: `"/assets/2025-11-02-post/image.jpg"`

**Note on `alt`**: `cover.alt` applies to grid thumbnails in `PostCard.astro`. Missing alt text defaults to an empty string beside the linked title. The
hero on the post page uses the post `title` for its alt text, lightbox caption and link
label, so `cover.alt` does not change it.

---

### lastModified

**Type**: `Date`

**Default**: `undefined`

**Description**: Last modification date. Used for SEO freshness signals.

**Example**:
```yaml
pubDate: 2025-11-02
lastModified: 2025-11-03
```

**When to Use**:
- Significant content updates
- Factual corrections
- Major rewrites

---

### showToc

**Type**: `boolean`

**Default**: `false`

**Description**: Show the contents rail ("On this page") beside the post.

**Example**:
```yaml
showToc: true
```

**Behavior**:
- Automatically generates from h2 and h3 headings (h2 only on tunes pages)
- Sticky left-hand rail with active-section highlighting on viewports ≥1200px (`ArticleRail.astro`, `part="contents"`)
- Nothing renders below 1200px - there is no inline table of contents
- Smooth scrolling navigation

---

### faqs

Optional array of question/answer pairs. When present, the page emits a `FAQPage` JSON-LD schema in addition to the normal `BlogPosting` schema. The questions are not rendered visually - they live in the body markdown - so this is purely a structured-data signal for search engines.

```yaml
faqs:
  - question: "Do I need root to install Docker on Ubuntu?"
    answer: "Yes - installing the Docker engine itself requires sudo, but day-to-day commands can run rootless after you add your user to the docker group."
  - question: "Which Ubuntu LTS versions are supported?"
    answer: "Docker supports the two most recent LTS releases. As of 2026 that is 22.04 and 24.04."
```

### howto

Optional structured how-to definition. When present, the page emits a `HowTo` JSON-LD schema. Use for tutorial posts that have a clear ordered set of steps.

```yaml
howto:
  totalTime: "PT30M"
  steps:
    - name: "Install the Docker engine"
      text: "Add Docker's apt repository and install the docker-ce package."
    - name: "Configure user permissions"
      text: "Add your user to the docker group so you can run commands without sudo."
```

`totalTime` uses ISO 8601 duration format. Both fields are optional in the rest of the post - the schema is purely additive.

### avatar

**Type**: `string`

**Default**: [Random choice from the mapped tags and their title variants](../guides/using-tags.md#1-avatar-selection)

**Description**: Override default avatar selection.

**Example**:
```yaml
avatar: "docker"
```

**Available Avatars**: Use a name from the [portrait gallery](https://www.russ.cloud/avatars/). Classic is named `avatar`.

**Common Avatars**:
- `docker`, `terminal`, `keyboard`, `cloud`, `python`
- `coffee`, `headphones`, `speaker`, `hacker`
- `devops`, `data`, `network`, `ai`

**Extensions**: Specify with or without `.svg`/`.png`

---

## Legacy Fields (Hugo Compatibility)

### date

**Type**: `Date`

**Alias for**: `pubDate`

**Description**: Hugo-style publication date.

**Example**:
```yaml
date: 2025-11-02  # Same as pubDate
```

**Note**: `date` takes precedence over `pubDate` if both present.

---

### updatedDate

**Type**: `Date`

**Alias for**: `lastModified`

**Description**: Hugo-style update date.

**Example**:
```yaml
updatedDate: 2025-11-03  # Same as lastModified
```

**Note**: `lastModified` takes precedence over `updatedDate` if both present.

---

### ShowToc

**Type**: `boolean`

**Alias for**: `showToc`

**Description**: Hugo-style ToC flag (capitalized).

**Example**:
```yaml
ShowToc: true  # Same as showToc
```

---

### heroImage

**Type**: `ImageMetadata` or `string`

**Description**: Flat hero image path. Used by all tunes posts and accepted as an alternative to `cover` on blog posts.

**Example (tunes - canonical form)**:
```yaml
heroImage: "../../assets/2026-02-23-listened-to-this-week/cover.png"
```

**Example (blog with import)**:
```astro
---
import heroImg from '../assets/hero.jpg';

export const frontmatter = {
  heroImage: heroImg
};
---
```

**Note**: All tunes posts use `heroImage`. Blog posts can use either `heroImage` or the richer `cover` object (which adds `alt` and `caption`).

---

## Complete Example

```yaml
---
# Required fields
title: "Complete Guide to Docker on Ubuntu 24.04"
description: "Learn how to install, configure, and manage Docker containers on Ubuntu 24.04 with this comprehensive guide covering installation, networking, and best practices."
pubDate: 2025-11-02
tags: ["docker", "ubuntu", "devops", "containers", "linux"]

# Optional fields
draft: false
lastModified: 2025-11-03

# Cover image
cover:
  image: "./docker-ubuntu-hero.jpg"
  alt: "Docker and Ubuntu logos with command line interface"

# Features
showToc: true
avatar: "docker"
---
```

## Validation

### Type Checking

Frontmatter is validated at build time via Zod schema:

```bash
pnpm run astro -- sync  # Regenerate types
npx astro check         # Validate all posts
```

### Common Errors

**Missing required field**:
```
Error: "title" is required
```

**Invalid date format**:
```
Error: Expected date, received string
```

**Invalid tag**:
```
Warning: Tag "xyz" not found in TAG_METADATA
```

## Books collection

Books live at `src/content/books/{slug}.mdx`, where `{slug}` becomes the URL at `/books/{slug}/`. Each entry powers a linked cover on `/books/` and a book detail page. The newest book in the current selection features its description alongside the cover. The four newest published entries also appear on About.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `title` | string | yes | Display title used in the page header, OG image, and Book JSON-LD. |
| `description` | string | yes | One-sentence summary used for meta description, cards, and the OG image subtitle. |
| `cover` | string | yes | Path to the cover image, e.g. `"/assets/about/images/12.jpg"` (served from `public/`). |
| `alt` | string | yes | Alt text for the cover. |
| `publisher` | string | yes | E.g. `"Packt Publishing"` or `"The New Stack"`. Appears in the banner and the default purchase link. |
| `buyLink` | URL | no | External purchase link. Omit for out-of-print titles - the page renders "No longer in print." instead of a button. |
| `year` | number | no | Year shown in the grid and banner. Defaults to the year of `pubDate`. |
| `topic` | string | no | Use a consistent label such as `"Docker"` or `"Kubernetes"`. The Books index groups and counts exact matches for the filter buttons. The grid and detail banner show this value. It also selects related books and prioritises posts on this topic. Books without a topic appear under All. |
| `tags` | string[] | no | Lowercase tags link the book to related posts and topic pages. Use the same slug as the blog, e.g. `infrastructure-as-code`. The `ebook` tag changes the publisher link to “View ebook”. |
| `pubDate` | date | yes | Determines which book leads each topic and the full index. Also sets `datePublished` on the detail page. |
| `order` | number | yes | Still required by the schema, but no longer read: `/books/` and About sort books newest first by `pubDate`. |
| `draft` | boolean | no | Defaults to `false`. Drafts are excluded from the index and detail routes in production. |

The detail page renders the MDX body under “About the book”, with related books beside it on wide screens. Each entry emits `Book` and `BreadcrumbList` JSON-LD, plus a per-book OG image at `/books/{slug}-og.png`.

## Glossary collection

Glossary entries live at `src/content/glossary/{term-slug}.mdx` and use a separate, simpler schema:

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `term` | string | yes | Display name of the term (e.g. `"Infrastructure as Code"`). |
| `description` | string | yes | One-sentence definition used for meta description and the entry's intro. |
| `abbreviation` | string | no | Acronym, rendered alongside the term. |
| `aliases` | string[] | no | Alternate spellings that auto-link to the entry. If the entry ID matches a blog tag, the Tags directory also searches its term, abbreviation and aliases. |
| `category` | string | no | Free-form classification - `"Pattern"`, `"Methodology"`, etc. |
| `relatedTerms` | string[] | no | Slugs of other glossary entries (matched against the file id). Renders a related-terms list at the bottom of the page. |
| `tags` | string[] | no | Tags shared with the blog/tunes taxonomy. Matching blog topics list this term in their resources. |
| `pubDate`, `updatedDate`, `heroImage`, `draft` | various | no | Behave the same as on the blog collection. |

Each entry emits `DefinedTerm` JSON-LD schema. The body of the file is the long-form definition, rendered as MDX.

## Schema Source

See the full schema definition in:
- **File**: `src/content.config.ts`
- **Type**: `blogSchema`

Example:
```typescript
const blogSchema = z.object({
  title: z.string(),
  seoTitle: z.string().optional(),
  description: z.string(),
  pubDate: z.coerce.date(),
  tags: z.array(z.string()),
  draft: z.boolean().optional(),
  cover: z.object({
    image: z.string(),
    alt: z.string().optional()
  }).optional(),
  // ... more fields
});
```

## Related Documentation

- **[Creating Posts](../guides/creating-posts.md)** - How to create posts
- **[SEO Implementation](../architecture/seo-implementation.md)** - How frontmatter affects SEO
- **[AGENTS.md](../../AGENTS.md)** - Content conventions and required checks

---

**Last Updated**: November 2025
