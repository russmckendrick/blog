# Using Tags

Complete guide to the tag system in Russ.Cloud blog.

## Overview

The blog builds the [tag directory](https://www.russ.cloud/tags/) from the tags on blog posts. Each topic has a plain display name, an illustrated avatar, a short introduction and a feed. The metadata lives in `src/consts.ts`.

Article headers show the first four tags in frontmatter order. If there are more, the `+N` button reveals the remaining links. Every tag counts towards topic pages and related posts, even when the reader leaves that list closed.

## Available Tags

### Technology & Cloud

| Tag | Display | Description |
|-----|---------|-------------|
| `ai` | AI 🤖 | All my posts about AI |
| `aws` | AWS ☁️ | All my posts about Amazon Web Services |
| `azure` | Azure ☁️ | All my posts about Microsoft Azure |
| `cloud` | Cloud ⛅️ | All my posts about various Cloud technologies |

### DevOps & Automation

| Tag | Display | Description |
|-----|---------|-------------|
| `ansible` | Ansible 👨‍💻 | All my posts about Ansible |
| `automation` | Automation 🤖 | All my posts about Automation |
| `devops` | DevOps 🦾 | All my posts about DevOps |
| `github` | GitHub 👨‍💻 | All my posts about GitHub related services |
| `infrastructure-as-code` | Infrastructure as Code 🤖 | All my posts about Infrastructure as Code |
| `packer` | Packer 📦 | All my posts about Packer |
| `terraform` | Terraform 👨‍💻 | All my posts about Terraform |

### Containers & Orchestration

| Tag | Display | Description |
|-----|---------|-------------|
| `containers` | Containers 🐳 | All my posts about Containers |
| `docker` | Docker 🐳 | All my posts about Docker |
| `kubernetes` | Kubernetes 🐳 | All my posts about Kubernetes |
| `podman` | Podman 🦭 | All my posts about Podman |

### Programming & Development

| Tag | Display | Description |
|-----|---------|-------------|
| `code` | Code 🐛 | All my posts about various bits of code and projects |
| `python` | Python 🐍 | All my posts about Python |
| `web` | Web 🌍 | All my posts about this and other web sites |

### Operating Systems

| Tag | Display | Description |
|-----|---------|-------------|
| `linux` | Linux 🐧 | All my posts about various Linux technologies |
| `macos` | macOS 🍏 | All my posts about various macOS technologies |

### Content & Media

| Tag | Display | Description |
|-----|---------|-------------|
| `author` | Author 📚 | All the posts about the books I have written |
| `book` | Book 📚 | All the posts about the books I have written and am reading |
| `listened` | Listened 🎧 | What did I listen to in a week? |
| `vinyl` | Vinyl 🎧 | All my posts about Vinyl records I am listening to |

### Other Topics

| Tag | Display | Description |
|-----|---------|-------------|
| `blog` | Blog 🤷‍♂️ | Some general Posts |
| `conference` | Conference 📢 | All my posts about attending conferences |
| `life` | Life 👨‍🏫 | Some general Posts |
| `security` | Security 🔐 | All my posts about security |
| `tools` | Tools 🧰 | All my posts about various tools |

## Using Tags in Posts

### Basic Usage

Tags are specified in the frontmatter as an array of strings:

```yaml
---
title: "My Docker Tutorial"
description: "Learn Docker basics"
pubDate: 2025-11-02
tags: ["docker", "containers", "devops"]
---
```

### Best Practices

**1. Use 2-5 tags per post**

```yaml
# Good: Focused and relevant
tags: ["docker", "kubernetes", "devops"]

# Avoid: Too many tags
tags: ["docker", "containers", "kubernetes", "devops", "cloud", "aws", "linux", "automation", "tools"]

# Avoid: Too few (unless truly general)
tags: ["blog"]
```

**2. Order tags by relevance**

Put the main subject first. The first mapped tag supplies the byline portrait when JavaScript is off.

```yaml
# Docker is the fallback topic
tags: ["docker", "linux", "devops"]

# Linux is the fallback topic
tags: ["linux", "docker", "devops"]
```

**3. Use existing tags when possible**

```yaml
# Good: Use predefined tags
tags: ["docker", "kubernetes"]

# Avoid: Creating new tags unnecessarily
tags: ["container-tech", "k8s-stuff"]
```

**4. Be consistent**

```yaml
# Good: Consistent tag usage
tags: ["docker"]  # Use the defined tag

# Avoid: Variations
tags: ["Docker"]  # Wrong case
tags: ["docker-containers"]  # Wrong format
```

## How Tags Affect Your Posts

### 1. Avatar Selection

An explicit `avatar` in frontmatter wins. Tunes default to the AI author. For other posts, `postAvatars()` in `src/utils/avatars.ts` collects one portrait from each mapped tag, including tags behind `+N`. It lowercases the tag and replaces spaces with hyphens before looking it up in `TAG_AVATAR_MAP`. Each entry uses the first variant matching the visible post title, or its primary portrait if none match.

The browser picks once per page load, giving each distinct portrait an equal chance. Docker and Containers can both contribute `docker`, which counts once. A reload can repeat the same portrait. The first available portrait supplies the structured data and the image without JavaScript. If there are no matches, the byline uses `anon`.

For example, the Tools tag contributes `jobs` to “Going Native” because the title matches `apple|native`. The Tools directory row and topic page always use its primary portrait, `cables`.

```yaml
---
tags: ["docker", "linux"]  # Both tags contribute a choice
---
```

**Example primary portraits**

| Tag | Avatar |
|-----|--------|
| `docker`, `containers`, `kubernetes`, `podman` | docker.svg 🐳 |
| `ai` | ai.svg |
| `ansible` | ansible.svg |
| `aws`, `cloud` | cloud.svg ☁️ |
| `azure` | azure.svg |
| `python` | python.svg 🐍 |
| `linux` | linux.svg |
| `code`, `terraform` | terminal.svg 💻 |
| `devops`, `automation` | devops.svg 🦾 |
| `security` | hacker.svg 👾 |
| `listened`, `vinyl` | headphones.svg / record-01.svg 🎧 |
| `macos` | laptop-02.svg 🍏 |
| `author`, `book` | book.svg 📚 |

**Override avatar manually:**

```yaml
---
tags: ["docker", "linux"]
avatar: "terminal"  # Use terminal avatar instead of docker
---
```

### 2. Related Posts

Tags power the related posts algorithm:

- Posts with shared tags appear in the "Keep reading" section at the end of each post
- More shared tags = higher similarity score
- Helps readers discover similar content

**Example:**

```yaml
# Post A
tags: ["docker", "kubernetes", "devops"]

# Post B
tags: ["kubernetes", "cloud", "aws"]
# Shared tag: kubernetes → Post B appears as related to Post A
```

### 3. Tag Pages

The `/tags/` directory shows each topic’s avatar, post count and latest publication date. It starts with the most posts first. Readers can switch to alphabetical order or recent activity. Ties break alphabetically.

Search matches the start of a word in the name, slug or aliases. For a glossary entry with the same slug, it also checks the term, abbreviation and aliases. Try `K8s`, `IaC` or `Amazon`. Searching for `AI` skips the letters inside “Containers”. Add extra search terms to `TAG_METADATA[slug].aliases`. These are search hints only and do not create another URL.

On `/tags/docker/` and other first pages, the header shows the topic’s 96–144px animated portrait, post count, first and latest publication months and a link to the topic RSS feed. The introduction comes from `TAG_METADATA[slug].intro`, with the plain-text description as a fallback.

- **Also tagged** ranks other topics by the number of distinct posts they share with this one. The four strongest matches appear first. Open `+N` for the rest.
- **Filter by year** shows publication counts across the whole topic. Select a bar to see all posts from that year, including posts normally on later pages. Copy the URL to share the selection, for example `/tags/docker/?year=2014`. Select the year again or use **Show all years** to restore page one.
- **Related resources** open beneath the introduction. Books and glossary terms match by normalised tag. Use the same slug as the blog, such as `infrastructure-as-code`. A project appears when its `PROJECTS` entry points to a post with that tag. The reading list shows the latest four matches from `src/data/reading-filtered.ts` and links to the full topic using the reading list’s original case.

The default grid shows nine posts per page, newest first. Subsequent pages use a compact heading with the page number, a link to the first page and the same feed. Without JavaScript, readers can browse all pages, see the year counts and open the extra tags and resources.

Tag pages are built from the **blog** collection only (`src/pages/tags/[tag]/[...page].astro`). A tag carried only by tunes posts therefore has no `/tags/` page. The two that exist, `listened` and `yearend` (used by the year-in-music posts), are mapped in `TAG_URL_OVERRIDES` in `src/utils/tags.ts`, so `getTagUrl()` sends them to `/tunes/` and `/tunes/year/`, and `public/_redirects` 301s the old `/tags/listened/` and `/tags/yearend/` paths to the same hubs. If you give tunes posts a new tag, add it to that map or the tag chip will link to a 404.

### 4. Visual Styling

Use `getTagName()` for index labels and `getTagUrl()` for links. Tag directories use `.index-row`. Other tag links can use `getTagColorClasses()`, which returns `tag-editorial`. The legacy colour fields remain in the metadata interface.

## Adding New Tags (Advanced)

If you need to add a new tag, edit `src/consts.ts`:

### 1. Add to TAG_METADATA

```typescript
export const TAG_METADATA: Record<string, TagMetadata> = {
  // ... existing tags ...

  "your-new-tag": {
    title: "Your Tag Name 🏷️",
    description: "Description for tag page",
    intro: "A short guide to the posts readers will find here.",
    aliases: ["alternative name"],
    colorLight: "bg-indigo-50 text-indigo-700 inset-ring inset-ring-indigo-700/10",
    colorDark: "dark:bg-indigo-400/10 dark:text-indigo-400 dark:inset-ring-indigo-400/30"
  }
};
```

The `colorLight` / `colorDark` fields are still required by the `TagMetadata` interface but are no longer rendered - every tag gets the same editorial styling.

### 2. Add to TAG_AVATAR_MAP (optional)

```typescript
export const TAG_AVATAR_MAP: Record<string, TagAvatars> = {
  // Keep the other entries.
  'your-new-tag': {
    primary: 'cables',
    variants: [[/network/i, 'network']]
  }
}
```

Use the bare name from the [gallery](https://www.russ.cloud/avatars/). Omit `variants` when a single portrait covers the topic.

### 3. Check the mapping

Run `npx astro check` and preview the topic and a post locally.

### 4. Use in Posts

```yaml
tags: ["your-new-tag", "other-tag"]
```

## Tag Statistics

Current tag usage across the blog:

```bash
# View all tags and post counts
Visit: /tags/

# View specific tag archive
Visit: /tags/docker/
```

## Common Patterns

### Docker & Kubernetes Posts

```yaml
tags: ["docker", "kubernetes", "devops"]
```

### Cloud Platform Posts

```yaml
# AWS
tags: ["aws", "cloud", "devops"]

# Azure
tags: ["azure", "cloud", "devops"]

# Multi-cloud
tags: ["cloud", "aws", "azure"]
```

### Automation Posts

```yaml
tags: ["automation", "ansible", "terraform", "infrastructure-as-code"]
```

### Development Posts

```yaml
# Python
tags: ["python", "code", "automation"]

# Web development
tags: ["web", "code", "tools"]
```

### Music Posts

```yaml
# Weekly listening (tunes posts) carry no tags
tags: []

# Year-in-music posts (tunes collection) - chips link to the tunes hubs
tags: ["listened", "yearend"]

# Vinyl posts (blog collection)
tags: ["vinyl"]
```

### Book Posts

```yaml
# Books you've written
tags: ["author", "book", "docker"]

# Books you're reading
tags: ["book", "devops"]
```

## Tag Archive URLs

All tag archives follow the pattern:

```
/tags/[tag-name]/
/tags/[tag-name]/2/        (page 2)
/tags/[tag-name]/?year=2024
/tags/[tag-name]/rss.xml
```

**Examples:**
- https://www.russ.cloud/tags/docker/
- https://www.russ.cloud/tags/kubernetes/
- https://www.russ.cloud/tags/python/

## Troubleshooting

### Tag missing its name or introduction

Check the normalised slug in `TAG_METADATA` in `src/consts.ts`. The directory and topic pages deliberately strip emoji from titles. Unmapped tags fall back to the slug and a generic description.

### Wrong Avatar Displaying

**Problem**: Post shows unexpected avatar

**Solution**: Check every mapped tag and its title patterns. Specify an avatar to keep it fixed.

```yaml
# With JavaScript disabled the first mapped tag wins
tags: ["linux", "docker"]  # Defaults to the Linux portrait

# Or override
tags: ["linux", "docker"]
avatar: "docker"  # Force Docker avatar
```

### Tag Page 404

Check that a published blog post uses the slug. A book, glossary entry or metadata record alone cannot create a topic page. Check the route in `pnpm run dev` and rebuild the static site before deployment.

## Related Documentation

- **[Creating Posts](./creating-posts.md)** - How to write posts with tags
- **[Frontmatter Fields](../reference/frontmatter-fields.md)** - Complete frontmatter reference
- **[Avatar review](../avatar-review/README.md)** - Portraits and generation history

## Tag Definition Source

**File**: `src/consts.ts`

- `TAG_METADATA` - Tag names, emojis, descriptions, introductions and optional search aliases (plus retired `colorLight`/`colorDark` fields)
- `TAG_AVATAR_MAP` - Tag-to-avatar mappings

---

**Last Updated**: December 2026
