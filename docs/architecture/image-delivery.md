# Image Delivery Architecture

This document explains how images are processed and delivered in the Russ.Cloud blog using Cloudflare Image Transformations.

## Overview

The blog uses **Cloudflare Image Transformations** for on-demand image optimization and delivery. This approach eliminates build-time image processing, reduces build times from 20+ minutes to 2-3 minutes, and provides automatic format selection (AVIF/WebP) based on browser support.

**SVG exception**: SVG files are never routed through Cloudflare Image Transformations. `getCFImageUrl()` returns the raw asset path for any `.svg` source and `generateCFSrcSet()` returns no responsive variants, so SVGs are delivered byte-for-byte as static assets with no compression, sanitization, or format conversion anywhere in the pipeline (`scripts/optimize-images.js` also excludes SVGs).

**Illustrated avatars** ship as static SVGs, animated SVGs and PNG previews. About, Books, Reading list and the first page of each mapped topic load one animated SVG. The avatar gallery loads an SVG when a visitor presses Play. Small bylines and directory portraits use resized PNGs through Cloudflare. See [Avatar delivery](#avatar-delivery).

## Architecture Comparison

### Traditional Approach (Not Used)

```mermaid
graph TB
    A[Source Image] --> B[Build Time]
    B --> C[Sharp Processing]
    C --> D[Generate WebP]
    C --> E[Generate AVIF]
    C --> F[Generate PNG]
    D --> G[Multiple Sizes]
    E --> G
    F --> G
    G --> H[9,320+ Files]
    H --> I[dist/ Folder]
    I --> J[Deploy to CDN]
    J --> K[User Request]
    K --> L[Deliver Pre-generated]

    style C fill:#f99,stroke:#333
    style H fill:#f99,stroke:#333
```

**Problems**:
- 20+ minute builds
- 9,320+ image operations per build
- Large `dist/` folder
- Heavy cache dependency
- Build timeouts on Cloudflare Pages

### Current Approach (Cloudflare Image Transformations)

```mermaid
graph TB
    A[Source Image] --> B[Build Time]
    B --> C[Copy Original]
    C --> D[dist/assets/]
    D --> E[Deploy to Cloudflare]

    F[User Request] --> G{URL Pattern}
    G -->|/cdn-cgi/image/*| H[Cloudflare Edge]
    G -->|/assets/*| I[Original Image]

    H --> J[Fetch Original]
    J --> K[Transform on Demand]
    K --> L[Resize]
    K --> M[Optimize]
    K --> N[Convert Format]

    L --> O[Cache Result]
    M --> O
    N --> O

    O --> P[Global CDN Cache]
    P --> Q[Deliver to User]
    I --> Q

    style C fill:#9f9,stroke:#333
    style K fill:#9cf,stroke:#333
    style P fill:#fcf,stroke:#333
```

**Benefits**:
- 2-3 minute builds (no processing)
- No image processing at build time
- Small `dist/` folder (original images only)
- On-demand optimization
- Global CDN caching

## How It Works

### Request Flow

```mermaid
sequenceDiagram
    participant User
    participant CF as Cloudflare CDN
    participant Edge as Image Transform
    participant Origin as Workers (Static)

    User->>CF: GET /cdn-cgi/image/width=800/assets/image.jpg
    CF->>Edge: Check Transform Cache
    alt Cache Hit
        Edge->>User: Return Cached Transform
    else Cache Miss
        Edge->>Origin: Fetch /assets/image.jpg
        Origin->>Edge: Original Image
        Edge->>Edge: Transform Image
        Edge->>Edge: Cache Result
        Edge->>User: Return Transformed Image
    end
```

### URL Structure

**Format**:
```
/cdn-cgi/image/{parameters}/{original-path}
```

**Example**:
```
/cdn-cgi/image/width=800,quality=85,format=auto/assets/2024-04-14/hero.jpg
```

**Parameters**:
- `width=800` - Resize to 800px width
- `quality=85` - Set quality to 85 (1-100)
- `format=auto` - Auto-select format (AVIF → WebP → original)

## Implementation

### Helper Utilities

**File**: `src/utils/cloudflare-images.ts`

```typescript
// Generate Cloudflare Image Resizing URL
export function getCFImageUrl(
  src: string | { src: string },
  options: CFImageOptions = {}
): string {
  const imagePath = typeof src === 'string' ? src : src.src;

  // Skip transformation for external URLs
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // Serve SVGs untouched as static assets
  if (isSvgPath(imagePath)) {
    return imagePath;
  }

  const params: string[] = [];
  if (options.width) params.push(`width=${options.width}`);
  if (options.quality) params.push(`quality=${options.quality}`);
  // ... more parameters

  // Defaults
  if (!options.format) params.push('format=auto');
  if (!options.quality) params.push('quality=85');

  return `/cdn-cgi/image/${params.join(',')}${imagePath}`;
}

// Generate responsive srcset
export function generateCFSrcSet(
  src: string | { src: string },
  widths: number[],
  quality: number = 85
): string {
  return widths
    .map(w => `${getCFImageUrl(src, { width: w, quality })} ${w}w`)
    .join(', ');
}
```

### Quality Presets

**File**: `src/utils/cloudflare-images.ts`

```typescript
export const CF_IMAGE_PRESETS = {
  // Default quality for all images
  default: {
    quality: 60
  },

  // Hero images for blog posts
  hero: {
    quality: 60,
    format: 'avif' as const,
    fit: 'cover' as const,
    widths: [640, 720, 1024, 1536, 2048]
  },

  // PostCard thumbnails (vertical layout, priority/high quality for LCP)
  thumbnailPriority: {
    quality: 28,
    format: 'avif' as const,
    fit: 'cover' as const,
    // 320/1000 added so high-DPR mobile (Lighthouse DPR 2.625) picks 1000w not 1200w
    widths: [320, 480, 640, 800, 1000, 1200]
  },

  // PostCard thumbnails (vertical layout)
  thumbnail: {
    quality: 25,
    format: 'avif' as const,
    fit: 'cover' as const,
    widths: [256, 320, 400, 600, 800, 1200]
  },

  // Square sleeves and portraits in Tunes directories
  tunesDirectory: {
    quality: 30,
    format: 'avif' as const,
    fit: 'cover' as const,
    widths: [160, 240, 320, 400, 480, 640]
  },

  // Gallery/lightbox images (high quality)
  gallery: {
    quality: 60,
    format: 'avif' as const,
    fit: 'scale-down' as const,
    widths: [640, 720, 1024, 1536, 2048, 2560]
  },

  // Avatar images
  avatar: {
    quality: 60,
    format: 'auto' as const,
    fit: 'cover' as const,
    widths: [40, 48, 80, 96, 160, 192]
  }
};
```

### Avatar delivery

For bylines, gallery previews and small portraits, `getAvatarImageUrl(avatarPath, renderedSize)`
in `src/utils/avatars.ts` swaps the `.svg` for its `.png` twin and asks Cloudflare for a
square at `renderedSize * 2` (for high-DPI screens), using the `CF_IMAGE_PRESETS.avatar`
quality, format, and `fit: 'cover'` — which mirrors the CSS `object-cover` the avatars are
always drawn with, so framing is unchanged. The current illustrations are square.

```astro
---
import { getAvatarImageUrl } from '../utils/avatars'

// Desktop bylines use a 128px circle
const avatarSrc = getAvatarImageUrl('/images/avatars/laptop-02.svg', 128)
// → /cdn-cgi/image/width=256,height=256,quality=60,format=auto,fit=cover/images/avatars/laptop-02.png?v=2
---
```

Public images have a one-year immutable cache lifetime. When replacing files in place, bump the query version in `avatarUrl()` in `src/utils/avatars.ts`. The gallery includes the version on download and copy links.

`AvatarPortrait.astro` provides the blue circle on About, Books, Reading list, topic pages and post bylines. A circular mask clips the shoulders and arms to the blue background. A second, smaller circle exposes the top of the head. For [post bylines](../guides/using-tags.md#1-avatar-selection), the browser picks one of the distinct PNG URLs before the lazy image loads. The first option supplies the no-script image and its original path goes to the structured data.

Current call sites:

| Location | Rendered size | Notes |
|---|---|---|
| `src/layouts/BlogPost.astro` | 72px or 128px | The byline uses a 256px square above the right-hand tools from 1200px, or above the StoryBar on smaller screens. |
| `src/layouts/BlogPost.astro` | 72px | Author card closing non-tunes posts (`arms-folded.png`; 56px below `sm`) |
| `src/pages/about.astro` | Up to 360px | The image stores eligible SVG paths in `data-avatars`. The browser chooses one at random on load. Shuffle excludes the current portrait. Without JavaScript, About shows `arms-folded.svg`. |
| `src/components/reading/ReadingHeader.astro` | 68–96px | The Daily Cloud uses `newspaper.svg` and a 192px PNG fallback on the index, older pages and topic filters. |
| `src/pages/books/index.astro` | 68–96px | The animated reading portrait uses `book.svg` with a 192px PNG fallback. |
| `src/pages/books/[slug].astro` | 52–72px | The same reading portrait appears beside “About the book” with a 144px PNG fallback. |
| `src/pages/tags/index.astro` | 44px | Directory rows lazy-load 88px squares for the mapped topics. |
| `src/pages/tags/[tag]/[...page].astro` | 96–144px | First pages show the animated primary SVG with a 288px PNG fallback. Numbered pages omit the avatar. |

The gallery at `src/pages/avatars.astro` uses lazy-loaded 192px PNG previews through `getAvatarImageUrl()` and lists the classic portrait alongside the named avatars. Each card links to a static SVG in `public/images/avatars/static/`, the animated SVG and the PNG. Each link has a separate Copy button for the production URL and a size in decimal kB from the original file. Keep the static SVG free of animation markup. Play swaps the selected preview for its SVG. Stop or starting another preview restores the previous PNG. Each SVG honours `prefers-reduced-motion` internally. Export the matching transparent PNG at 1024 × 1024 with reduced motion enabled. The standalone `public/images/avatar.svg` uses `public/images/avatar-192x192.png` for its small fallback.

Every `.svg` directly in `public/images/avatars/` must keep its same-name `.png` twin (59 of each at
time of writing). `getAvatarImageUrl()` assumes the twin exists. The article byline also supplies an `onerror` fallback.

### Component Usage

#### PostCard.astro (Listing Tiles)

Post grids use 16:10 covers and the **thumbnail** preset. For a Tunes entry without a hero, `PostCard` uses the first available album sleeve from `getTuneCovers()`. When a grid opens the page, the first two images use **thumbnailPriority**, eager loading and high fetch priority. Grids use one, two and three columns at the base, 640px and 1024px breakpoints. Compact article recommendations have two columns from 640px.

#### Books

`bookCoverAttrs()` in `src/utils/book-cover.ts` supplies uncropped covers with 160–640px candidates at quality 70. The initial featured cover on the index and the individual book cover load eagerly at high priority with matching responsive preloads. The remaining index covers load lazily and use automatic sizing with a grid fallback. Filtering reuses the existing images. “More books” thumbnails request 144px at quality 75.

#### Topic pages

On topic pages the extra tiles for year filtering live in an inert `template`. Their images load only when the tiles enter the grid. `TagResources.astro` requests 96px book covers at quality 75 for the 42×54px thumbnails.

#### About

`HomeProjects.astro` uses the **thumbnail** preset for 16:9 covers from the linked posts. The book and record shelves request 120–480px candidates at quality 70. Albums come from the same Tunes index lookup as the weekly feature.

#### Reading list (ReadingList.astro)

The Reading list and its topic pages use `src/utils/reading-preview.ts` to look up each bookmark URL in `src/data/reading-image-cache.json`. Cloudflare serves the cached JPEGs from `public/assets/reading-previews/` using the `linkPreview` preset. The first three cards load their previews eagerly, and the rest load lazily. The first page and topic pages give the featured preview high fetch priority and a wider responsive image size. A missing or failed preview shows the publisher domain on blue with a bookmark and the Books ripple. The cached publisher description remains available independently of the image.

See [Reading List Image Refresh](./build-deployment.md#reading-list-image-refresh) for how the deploy and the local workflow fill this cache.

#### Writing and Tunes (HomeLead.astro)

Both indexes prioritise the lead cover in `HomeLead.astro`:
`loading="eager"`, `fetchpriority="high"`, `decoding="sync"`, using the **hero**
preset. From 768px the cover shares the frame with the headline and reaches about 665px wide. `leadImageAttrs()` in `src/utils/home-lead.ts`
returns its `src`, `srcset` and `sizes`, and `index.astro` builds its
`<link rel="preload">` from the same call, so the preload and the `<img>` always
agree and the browser never fetches twice. The six `PostCard` tiles below it are
not given `priority` and load lazily.

#### WatchTheWeek.astro

The weekly player uses the transparent screen in `public/images/tunes-tv.webp` from russ.fm’s living room. Keep the screen cutout and 3:2 proportions intact. The 1536px room, 480px artist portrait and 100px album sleeves use `getCFImageUrl()` and lazy loading. The opening sleeve or post cover can take the portrait’s place. Missing sleeves get a disc icon. The opening screen needs no YouTube requests.

#### TunesDirectory.astro (Artists and albums)

The directories use square crops with `gravity: 'auto'` via `getCFImageUrl()`. The `tunesDirectory` preset supplies 160–640px candidates for grids of two to six columns. Artist images are circular. If an image is missing, the initial remains visible. The latest week on `/tunes/` links up to seven sleeves using 144px square crops.

#### Tunes year pages (Year in Music artwork)

`/tunes/year/{year}/` leads with the year's Year in Music `heroImage` on the
**hero** preset — eager, `fetchpriority="high"`, and preloaded from the page
head with the same `src`/`srcset`/`sizes`, since it is the LCP element.
The parent `/tunes/year/` uses thumbnail versions of the artwork, falling back to a post cover for that year.

#### BlogPost.astro (Hero Images)

The hero is also a lightbox item. Zoom links the **original asset**, bypassing
Cloudflare: every CF variant is capped at a preset width and re-encoded lossily,
so the largest one is still smaller and softer than the source. Since the image
service is `noop`, an imported hero lands in `/_astro/` byte-for-byte and
`displayImage.src` is the full-resolution file. The on-page `<img>` is unchanged
and keeps its **hero** preset srcset (see `docs/reference/embed-components.md`).
The hero spans the 1320px frame; `HERO_SIZES` in `BlogPost.astro` is shared by
the hero preload `<link>` and the `<img>` so both choose the same candidate.

```astro
---
const preset = CF_IMAGE_PRESETS.hero;
const heroSrcSet = generateCFSrcSet(displayImage, preset.widths, preset.quality);
const heroLightboxSrc = typeof displayImage === 'string' ? displayImage : displayImage?.src;
---

<div class="lightgallery-component" data-options={JSON.stringify({ thumbnail: false, download: false })}>
  <a href={heroLightboxSrc} data-lg-id="true" data-sub-html={`<h4>${title}</h4>`} class="block cursor-zoom-in">
    <img
      src={getCFImageUrl(displayImage, { width: 1536, quality: preset.quality })}
      srcset={heroSrcSet}
      sizes={HERO_SIZES}
      alt={title}
      loading="eager"
      fetchpriority="high"
      class="hero-image"
    />
  </a>
</div>
```

#### Img.astro (Embed Component)

```astro
---
const isExternal = src.startsWith('http://') || src.startsWith('https://');
const dimensions = !isExternal ? await getImageDimensions(src) : null;

const imageSrcSet = !isExternal
  ? [640, 1024, 1536, 2048].map(w => `${getCFImageUrl(src, { width: w })} ${w}w`).join(', ')
  : '';

const resolvedWidth = width ?? dimensions?.width;
const resolvedHeight = height ?? dimensions?.height;
---

<img
  src={isExternal ? src : getCFImageUrl(src, { width: 1200 })}
  srcset={imageSrcSet}
  alt={alt}
  loading="lazy"
  width={resolvedWidth}
  height={resolvedHeight}
  sizes={sizes || '(min-width: 66em) 1010px, (min-width: 40em) calc(100vw - 48px), calc(100vw - 32px)'}
  class="max-w-full h-auto"
/>
```

For local assets in `public/`, the component now attempts to detect intrinsic dimensions at build time. If dimensions cannot be inferred, authors can provide `height` and/or `aspectRatio` to reserve space and reduce CLS.

## Transformation Parameters

### Size Parameters

```mermaid
graph LR
    A[Original 2000x1500] --> B{Parameters}
    B -->|width=800| C[800x600]
    B -->|height=400| D[533x400]
    B -->|width=800,height=400| E[800x400]
    B -->|width=800,fit=contain| F[800x600 Contained]

    style E fill:#f99,stroke:#333,stroke-dasharray: 5 5
```

| Parameter | Description | Example |
|-----------|-------------|---------|
| `width` | Maximum width | `width=800` |
| `height` | Maximum height | `height=600` |
| `fit` | How to fit (scale-down/contain/cover/crop/pad) | `fit=cover` |
| `dpr` | Device pixel ratio (1-3) | `dpr=2` |

### Quality & Format

| Parameter | Description | Example | Default |
|-----------|-------------|---------|---------|
| `quality` | Image quality (1-100) | `quality=85` | 85 |
| `format` | Output format | `format=auto` | auto |

**Format Options**:
- `auto` - Browser-based selection (AVIF → WebP → original)
- `webp` - Force WebP
- `avif` - Force AVIF
- `jpeg` - Force JPEG
- `png` - Force PNG

### Advanced Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `gravity` | Crop focus (auto/left/right/top/bottom/center) | `gravity=auto` |
| `sharpen` | Sharpening (0-10) | `sharpen=1` |
| `blur` | Gaussian blur (0-250) | `blur=50` |
| `metadata` | Keep/strip metadata (keep/copyright/none) | `metadata=none` |
| `onerror` | Error handling | `onerror=redirect` |

## Format Selection

### Auto Format Logic

```mermaid
graph TD
    A[Request with format=auto] --> B{Browser Supports AVIF?}
    B -->|Yes| C[Serve AVIF]
    B -->|No| D{Browser Supports WebP?}
    D -->|Yes| E[Serve WebP]
    D -->|No| F[Serve Original Format]

    style C fill:#9f9,stroke:#333
    style E fill:#9cf,stroke:#333
    style F fill:#fcf,stroke:#333
```

### Browser Support

| Format | Chrome | Firefox | Safari | Edge | File Size |
|--------|--------|---------|--------|------|-----------|
| **AVIF** | 85+ | 93+ | 16+ | 85+ | Smallest (~50% of JPEG) |
| **WebP** | 23+ | 65+ | 14+ | 18+ | Small (~75% of JPEG) |
| **JPEG** | All | All | All | All | Baseline |
| **PNG** | All | All | All | All | Lossless |

### Format Recommendations

| Use Case | Recommended Format | Quality | Why |
|----------|-------------------|---------|-----|
| Hero Images | `auto` | 85 | Balance quality/size, browser optimization |
| Thumbnails | `auto` | 80 | Smaller size, still good quality |
| Gallery (zoom) | `auto` | 90 | High quality for detailed viewing |
| Avatars | `auto` | 85 | Small files, good quality |
| Screenshots | `auto` | 90 | Preserve detail |
| Photos | `auto` | 85 | Natural compression |

## Caching Strategy

### Cache Hierarchy

```mermaid
graph TD
    A[User Request] --> B{Browser Cache?}
    B -->|Hit| C[Deliver from Browser]
    B -->|Miss| D{Cloudflare Cache?}
    D -->|Hit| E[Deliver from Edge]
    D -->|Miss| F[Transform Image]
    F --> G[Cache at Edge]
    G --> E

    style C fill:#9f9,stroke:#333
    style E fill:#9cf,stroke:#333
```

### Cache Levels

1. **Browser Cache**:
   - Controlled by HTTP headers
   - Typically 7 days for images
   - Fastest delivery

2. **Cloudflare Edge Cache**:
   - 280+ global locations
   - Automatic cache management
   - ~90%+ hit rate after warmup

3. **Transform Cache**:
   - Separate cache for transformations
   - 30-day sliding window for billing
   - Unique URL = unique transformation

### Cache Headers

```http
cache-control: public, max-age=604800, immutable
cf-cache-status: HIT
cf-ray: 7a8b9c0d1e2f3g4h
content-type: image/webp
vary: Accept
```

## Performance Metrics

### Build Time Comparison

| Metric | Sharp (Old) | Cloudflare (Current) | Improvement |
|--------|-------------|----------------------|-------------|
| **First Build** | 20+ min | 2-3 min | **85% faster** |
| **Cached Build** | 2-5 min | 2-3 min | Consistent |
| **Image Processing** | 9,320 operations | 0 operations | **100% reduction** |
| **dist/ Size** | Large | Small | **90%+ smaller** |

### Runtime Performance

| Metric | Value |
|--------|-------|
| **First Request** | ~100-300ms (transform + cache) |
| **Cached Request** | ~10-50ms (edge delivery) |
| **Cache Hit Ratio** | >90% after warmup |
| **Global Latency** | <50ms from nearest edge |

### Free Tier Limits

| Resource | Free Tier | Current Usage | Headroom |
|----------|-----------|---------------|----------|
| **Unique Transformations** | 5,000/month | ~700/month | 86% available |
| **Requests** | 100,000/day | ~1,000/day | 99% available |
| **Bandwidth** | Unlimited (Workers) | ~10GB/month | Unlimited |

**Calculation Example**:
- 173 source images × 4 responsive widths = ~700 unique transformations
- Well within free tier

### Transformation Count

**What counts as unique**:
- Different URL = unique transformation
- `/cdn-cgi/image/width=800/image.jpg` ≠ `/cdn-cgi/image/width=1024/image.jpg`
- `format=auto` = 1 transformation (not 3)

**30-Day Sliding Window**:
- Transformations count for 30 days
- After 30 days, no longer count toward limit
- Effectively: monthly reset

## Monitoring & Debugging

### Cloudflare Dashboard

**Navigate to**: Cloudflare Dashboard → Images → Transformations

**Metrics Available**:
- Total transformations
- Unique transformations (billing metric)
- Cache hit ratio
- Bandwidth saved
- Error rate

### Browser DevTools

**Network Tab**:
```http
Request URL: /cdn-cgi/image/width=800,quality=85,format=auto/assets/image.jpg
Status: 200 OK
Content-Type: image/webp
CF-Cache-Status: HIT
CF-Ray: 7a8b9c0d1e2f3g4h
```

**Response Headers to Check**:
- `content-type` - Verify format (webp/avif/jpeg)
- `cf-cache-status` - HIT/MISS/DYNAMIC
- `cf-ray` - Unique request ID for debugging

### Testing Transformations

```bash
# Test transformation URL
curl -I "https://www.russ.cloud/cdn-cgi/image/width=800,quality=85,format=auto/assets/image.jpg"

# Check cache status
curl -I "https://www.russ.cloud/cdn-cgi/image/width=800/assets/image.jpg" | grep CF-Cache

# Test format selection
curl -H "Accept: image/avif" -I "https://www.russ.cloud/cdn-cgi/image/format=auto/assets/image.jpg"
```

### Common Issues

#### Images Not Transforming

**Symptom**: Original images served instead of transformed

**Possible Causes**:
1. Cloudflare Image Transformations not enabled for zone
2. URL pattern incorrect (must be `/cdn-cgi/image/...`)
3. External URL (transformations only work for same-origin)

**Solution**:
- Enable in Cloudflare dashboard: Images → Transformations
- Verify URL pattern: `/cdn-cgi/image/{params}/{path}`
- Check browser network tab for transformation URL

#### High Transformation Count

**Symptom**: Approaching free tier limit

**Possible Causes**:
1. Too many responsive sizes
2. URL parameters changing frequently
3. Cache not working properly

**Solution**:
- Reduce number of widths in srcset
- Use consistent URL parameters
- Check cache hit ratio in dashboard

#### Poor Image Quality

**Symptom**: Images look pixelated or compressed

**Possible Causes**:
1. Quality setting too low
2. Source image low resolution
3. Over-scaling (enlarging images)

**Solution**:
- Increase quality parameter (85-90)
- Use higher resolution source images
- Avoid enlarging beyond original size

## Migration from Sharp

### Before (Sharp Processing)

```astro
---
import { Image, Picture } from 'astro:assets';
---

<Picture
  src={heroImage}
  alt={alt}
  widths={[320, 640, 1024, 1536]}
  formats={['avif', 'webp']}
  quality={85}
/>
```

**Build time**: 20+ minutes

**Output**: 9,320+ processed images in `dist/_astro/`

### After (Cloudflare Transformations)

```astro
---
import { getCFImageUrl, generateCFSrcSet } from '../utils/cloudflare-images';
---

<img
  src={getCFImageUrl(heroImage, { width: 1200, quality: 85 })}
  srcset={generateCFSrcSet(heroImage, [320, 640, 1024, 1536], 85)}
  alt={alt}
/>
```

**Build time**: 2-3 minutes

**Output**: Original images only in `dist/assets/`

### Key Changes

1. **Remove Astro Image components**: Replace with standard `<img>` tags
2. **Add helper functions**: Use `getCFImageUrl()` and `generateCFSrcSet()`
3. **Remove build config**: No Sharp or image service configuration
4. **Update GitHub Actions**: Remove build cache for processed images

## Best Practices

### 1. Use Quality Presets

```typescript
// Good: Use predefined presets
import { CF_IMAGE_PRESETS } from '../utils/cloudflare-images';
const preset = CF_IMAGE_PRESETS.hero;

// Avoid: Hardcoding quality values
const quality = 85; // Less maintainable
```

### 2. Limit Responsive Sizes

```typescript
// Good: 4-5 breakpoints is optimal
widths: [320, 640, 1024, 1536, 2048]

// Avoid: Too many sizes increases transformation count
widths: [200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000]
```

### 3. Use format=auto

```typescript
// Good: Auto-select format
getCFImageUrl(src, { format: 'auto' })

// Avoid: Forcing specific formats (unless needed)
getCFImageUrl(src, { format: 'webp' })
```

### 4. Skip External URLs

```typescript
// Good: Check for external URLs
const isExternal = src.startsWith('http://') || src.startsWith('https://');
if (isExternal) return src;

// Avoid: Trying to transform external URLs (won't work)
getCFImageUrl('https://example.com/image.jpg')
```

### 5. Use Appropriate fit Values

```typescript
// Good: Preserve aspect ratio for photos
getCFImageUrl(src, { width: 800, fit: 'scale-down' })

// Good: Fill space for thumbnails
getCFImageUrl(src, { width: 400, height: 300, fit: 'cover' })

// Avoid: Stretching images
getCFImageUrl(src, { width: 800, height: 600 }) // May distort
```

## Troubleshooting Guide

### Problem: Images not loading

**Check**:
1. Network tab shows `/cdn-cgi/image/` URL
2. Response status is 200
3. Original image exists at specified path

**Solution**:
- Verify image path is correct
- Check Cloudflare dashboard for errors
- Test original image URL directly

### Problem: Low cache hit rate

**Check**:
- `CF-Cache-Status` header mostly shows MISS
- Transformation count increasing rapidly

**Solution**:
- Ensure URL parameters are consistent
- Check for dynamic parameters
- Review srcset sizes for duplicates

### Problem: Quality issues

**Check**:
- Quality parameter in URL
- Source image resolution
- Browser DevTools image details

**Solution**:
- Increase quality parameter (85-90)
- Use higher resolution source images
- Check original image quality

## Link Preview Image Caching

External Open Graph images from `<LinkPreview>` components are downloaded at build time and served locally through Cloudflare Image Transformations.

### Why Cache OG Images?

```mermaid
graph LR
    subgraph "Before (External)"
        A[User Request] --> B[Page Load]
        B --> C[Fetch External OG Image]
        C --> D[No CDN Optimization]
        D --> E[Variable Load Times]
    end

    subgraph "After (Cached)"
        F[User Request] --> G[Page Load]
        G --> H[Local Image]
        H --> I[Cloudflare CDN]
        I --> J[Optimized Delivery]
    end
```

**Benefits**:
- Cloudflare CDN optimization (quality, format, sizing)
- Faster page loads (no external image fetches)
- Reliable builds (no network dependency)
- Responsive srcset support

### How It Works

1. **Prebuild**: `cache-link-preview-images.js` scans MDX files for `<LinkPreview>` components
2. **Download**: OG images are downloaded to `public/assets/link-previews/`
3. **Manifest**: URL-to-path mappings stored in `src/data/link-preview-cache.json`
4. **Render**: Component uses local images with CF transformations

### Files Involved

| File | Purpose |
|------|---------|
| `scripts/cache-link-preview-images.js` | Prebuild script to download images |
| `src/data/link-preview-cache.json` | Manifest of cached URLs |
| `src/utils/link-preview.ts` | Helper utilities |
| `public/assets/link-previews/` | Downloaded images |
| `.github/workflows/refresh-link-previews.yml` | Weekly refresh workflow |

### Commands

```bash
# Download new images only (runs automatically in prebuild)
pnpm run cache-link-previews

# Re-download stale images (older than 7 days)
pnpm run refresh-link-previews

# Force re-download all images
node scripts/cache-link-preview-images.js --force
```

### Preset

```typescript
// src/consts.ts
linkPreview: {
  quality: 60,
  format: 'avif' as const,
  fit: 'cover' as const,
  widths: [300, 600, 800, 1200],
}
```

## Related Documentation

- [Architecture Overview](./overview.md)
- [Build & Deployment](./build-deployment.md)
- [Component Reference](../reference/embed-components.md)
- [Cloudflare Image Transformations Docs](https://developers.cloudflare.com/images/transform-images/)

---

**Last Updated**: December 2025
