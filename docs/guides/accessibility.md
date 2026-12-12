# Accessibility Guide

This guide documents the accessibility features implemented in the blog to ensure WCAG 2.1 Level AA compliance.

## Overview

The site achieves full WCAG 2.1 Level AA compliance through:
- Build-time accessibility fixes via custom plugins
- Component-level aria-labels for interactive elements
- Runtime fallback for dynamically loaded content
- Automated testing via `@casoon/astro-webvitals`

## Implemented Solutions

### 1. Expressive Code Accessibility

**Problems**:
- Copy buttons only have `title` attributes, not `aria-label`
- Multiple code blocks have identical `role="region"` landmarks with same aria-label

**Solution**: Custom Expressive Code plugin that adds unique, descriptive aria-labels at build time.

**File**: `src/utils/expressive-code-a11y-plugin.ts`

```typescript
export const expressiveCodeA11yPlugin = () => {
  return {
    name: 'expressive-code-a11y',
    hooks: {
      postprocessRenderedBlock: ({ codeBlock, renderData }) => {
        // Use title if available, otherwise capitalize language
        const title = codeBlock.title;
        const language = codeBlock.language || 'text';
        let ariaLabel: string;
        if (title) {
          ariaLabel = title;  // e.g., "Terminal", "app.js"
        } else {
          const langDisplay = language.charAt(0).toUpperCase() + language.slice(1);
          ariaLabel = `${langDisplay} code`;  // e.g., "Javascript code"
        }

        const processNode = (node: any) => {
          // Add aria-label to buttons from title attribute
          if (node.tagName === 'button') {
            if (props.title && !props['aria-label']) {
              props['aria-label'] = props.title;
            }
          }
          // Add unique aria-label to pre elements for landmark uniqueness
          if (node.tagName === 'pre' && !props['aria-label']) {
            props['aria-label'] = ariaLabel;
          }
        };
        processNode(renderData.blockAst);
      }
    }
  };
};
```

**Configuration** (`astro.config.mjs`):
```javascript
import { expressiveCodeA11yPlugin } from './src/utils/expressive-code-a11y-plugin.ts';

export default defineConfig({
  integrations: [
    expressiveCode({
      // ... other options
      plugins: [expressiveCodeA11yPlugin()],
    }),
  ],
});
```

### 2. LightGallery Image Links

**Problem**: Gallery image links contain only images, lacking accessible text for screen readers.

**Solution**: Add aria-labels to all gallery links based on image alt text.

**File**: `src/components/embeds/LightGalleryNew.astro`

```astro
<a
  href={img.src}
  class="astro-lightgallery-adaptive-item"
  data-lg-id="true"
  data-src={img.src}
  data-sub-html={img.alt ? `<h4>${img.alt}</h4>` : ''}
  aria-label={img.alt ? `View ${img.alt}` : 'View image in gallery'}
>
  <img src={img.thumbnail} alt={img.alt || ''} loading="lazy" decoding="async" />
</a>
```

### 3. Inline Image Component

**Problem**: The Img component has zoom and external link variants that need accessible labels.

**Solution**: Add context-aware aria-labels to both zoom and external link modes.

**File**: `src/components/embeds/Img.astro`

```astro
<!-- Zoom link -->
<a href={highResSrc} data-lg-id="true" aria-label={alt ? `View ${alt}` : 'View image in full size'}>
  <img src={imgSrc} alt={alt} />
</a>

<!-- External link -->
<a href={link} target="_blank" rel="noopener noreferrer"
   aria-label={alt ? `${alt} (opens in new tab)` : 'View image (opens in new tab)'}>
  <img src={imgSrc} alt={alt} />
</a>
```

### 4. Navigation Links

The brand link wraps an assistive-technology-hidden SVG and the visually hidden text “Russ.Cloud home”. Index pages show the six `INDEX_NAV` labels with `aria-current="page"` for an exact match and `aria-current="true"` for the containing section. On other pages the seven `MASTHEAD_ITEMS` labels remain accessible while visually collapsed and appear on hover, keyboard focus and touch. Reduced motion disables the label animation and logo blink.

Search links include “Search the archive” as visually hidden text and work without scripts. The enhanced search dialog manages focus, keyboard navigation and Escape. The toggle button has an accessible name. Below 768px the mobile disclosure uses `aria-controls`, `aria-expanded` and a changing Open/Close label. Escape restores focus to the trigger. Index pages keep the theme toggle beside search.

The Tags and Glossary filters have accessible names and a no-matches status. All links remain available without JavaScript. The reading topic filter uses native `details` and links with the active topic marked by `aria-current`.

**File**: `src/components/layout/Header.astro`

```astro
<!-- Brand link (Logo.astro renders one aria-hidden SVG) -->
<a href="/" class="header-logo flex items-center no-underline">
  <Logo />
  <span class="sr-only">Russ.Cloud home</span>
</a>

<!-- Desktop navigation (glyph + text; the text is the accessible name,
     collapsed to zero width on pointer devices and unfurled on hover/focus) -->
<a
  href={item.url}
  class="header-nav-item no-underline py-1.5 inline-flex items-center"
  style={`--nav-label-w: ${item.name.length + 1}ch`}
>
  <Icon name={item.icon} size={15} class="nav-glyph" aria-hidden="true" />
  <span class="nav-label">{item.name}</span>
</a>

<!-- Mobile menu trigger -->
<button
  id="menu-trigger"
  class="..."
  aria-controls="mobile-menu"
  aria-expanded="false"
>
  <span id="mobile-menu-label" class="sr-only">Open main menu</span>
  <svg class="icon-bars" aria-hidden="true">...</svg>
  <svg class="icon-close" aria-hidden="true">...</svg>
</button>
```

### 5. Listing Tiles (PostCard)

Each `PostCard` uses one link with a real heading. Set `headingLevel` to match the surrounding heading structure. Tiles use `cover.alt` where supplied and otherwise leave the decorative image alt empty. AI-generated Tunes carry a visible credit. Each linked sleeve under the latest week names the album and artist in its alt text.

`HomeLead` links the headline. Its duplicate cover link uses `aria-hidden="true"` and `tabindex="-1"` so keyboard and screen-reader users encounter the post once.

### 6. Pagination

`Pagination.astro` names its navigation landmark “Pagination”. Numbered links mark the current page with `aria-current="page"`. Below 800px the page number and total replace the numbered links. The Newer and Older links have 44px minimum targets, accessible labels and `rel="prev"` or `rel="next"`, including when the visible labels collapse to arrows below 540px.

### Naming icon-only links

A link whose only content is an SVG, or an overlay with no content at all, needs an accessible name. Both `aria-label` and a visually hidden text node satisfy that, and the runtime fallback below treats them the same. Prefer the `sr-only` span on **links**:

- An `aria-label` leaves the `<a>` textless in the markup, so crawlers see a link with no anchor text — a Seobility "links don't have anchor text" finding, and a lost relevance signal on internal links.
- A `sr-only` span is real text: identical accessible name, plus anchor text. It is not hidden-text spam — it repeats the adjacent visible heading or the destination's own name, never keywords the page doesn't show.
- `aria-label` still belongs on **buttons** (theme toggle, dialog close), on landmarks (`<nav aria-label>`), and wherever the accessible name must differ from the visible text.

Applied to: the masthead brand link and both search triggers (`Header.astro`). The footer's social links no longer need it, because they now show their names. The footer's own logo link home uses `aria-label="Russ.Cloud home"`.

**Image-only links** are the exception, and carry an `aria-label` as well as the image's `alt`. An `<img alt>` already names a link for assistive tech, but the dev WebVitals panel's "Missing Labels" check counts only `textContent` and `aria-label`, so these links were flagged. They are:
- the About page’s book and record shelves
- the `HomeLead` cover link, which duplicates the visible headline link

The label uses the book or post title, or the album title and artist. The About portrait is a keyboard-operable button. It stays disabled until the shuffle handler is ready.

### 7. Runtime Fallback

**Problem**: Some third-party libraries or dynamic content may add elements without proper accessibility.

**Solution**: JavaScript fallback that adds aria-labels after DOM mutations.

**File**: `src/layouts/BaseLayout.astro`

```javascript
function fixButtonAccessibility() {
  const buttons = document.querySelectorAll('button:not([aria-label])');
  buttons.forEach(btn => {
    const textContent = btn.textContent?.trim();
    // Skip if has meaningful text
    if (textContent && textContent.length > 1 && textContent.length < 50) {
      return;
    }

    // Use title if available
    const title = btn.getAttribute('title');
    if (title) {
      btn.setAttribute('aria-label', title);
      return;
    }

    // Handle specific patterns
    if (btn.hasAttribute('data-copied') || btn.closest('.copy')) {
      btn.setAttribute('aria-label', 'Copy code to clipboard');
    }
    // ... more patterns
  });
}

// Run on page load and View Transitions
fixButtonAccessibility();
document.addEventListener('astro:page-load', fixButtonAccessibility);

// Watch for dynamic content
const observer = new MutationObserver((mutations) => {
  // Debounced fix for added nodes
});
observer.observe(document.body, { childList: true, subtree: true });
```

## Testing Accessibility

### Using @casoon/astro-webvitals

The site includes `@casoon/astro-webvitals` for real-time accessibility testing:

1. Start the dev server: `pnpm run dev`
2. Open any page in the browser
3. Look for the Performance widget in the bottom-right corner
4. Click to expand and select the "Accessibility" tab
5. Target: "No accessibility issues detected - WCAG 2.1 Level AA compliant"

Its "Missing Labels" count reads only a link's `textContent` and `aria-label`, not an `<img alt>` inside it, so give image-only links an `aria-label` too (see [Naming icon-only links](#naming-icon-only-links)).

### Pages to Test

Test accessibility on pages with different content types:

1. **Homepage** (`/`) - Navigation, lead cover, post tiles and pagination
2. **Blog posts with code** - Expressive Code copy buttons
3. **Indexes** - Mobile menu, theme, directory filters, reading topics, Tunes credits and keyboard access to links
4. **Posts with inline images** - Img component zoom/links

### Common Issues to Check

| Issue | Component | Solution |
|-------|-----------|----------|
| "Button has no accessible text" | Expressive Code | Ensure a11y plugin is loaded |
| "Landmarks should have unique labels" | Expressive Code | Plugin uses title/language for unique labels |
| "Scrollable content not keyboard accessible" | Expressive Code | Plugin adds tabindex="0" + client-side script re-adds after EC dynamic removal |
| "Links not distinguishable from text" | Prose content | CSS adds subtle underline to all prose links |
| "Link has no accessible text" | LightGallery | Check aria-label on `<a>` tags |
| "Link has no accessible text" | Navigation | Verify the icon link's `sr-only` name ([Naming icon-only links](#naming-icon-only-links)) |

## Creating Accessible Components

### Checklist for New Components

When creating new interactive components:

- [ ] All `<button>` elements have `aria-label` or visible text
- [ ] All `<a>` elements with only images or icons carry a `sr-only` name ([Naming icon-only links](#naming-icon-only-links))
- [ ] Icon-only elements have descriptive labels
- [ ] External links indicate they open in new tab
- [ ] Form inputs have associated labels
- [ ] Dynamic content triggers accessibility fix

### Code Examples

**Image Link with Accessibility:**
```astro
<a
  href={imageUrl}
  aria-label={altText ? `View ${altText}` : 'View image'}
>
  <img src={thumbnailUrl} alt={altText || ''} />
</a>
```

**Icon Button with Accessibility:**
```astro
<button
  type="button"
  aria-label="Close dialog"
  title="Close"
>
  <Icon name="x" />
</button>
```

**External Link with Accessibility:**
```astro
<a
  href={externalUrl}
  target="_blank"
  rel="noopener noreferrer"
  aria-label={`${linkText} (opens in new tab)`}
>
  {linkText}
  <Icon name="external-link" />
</a>
```

## File Reference

| File | Purpose |
|------|---------|
| `src/utils/expressive-code-a11y-plugin.ts` | Build-time plugin for code copy buttons |
| `src/components/embeds/LightGalleryNew.astro` | Gallery component with aria-labels |
| `src/components/embeds/Img.astro` | Image component with aria-labels |
| `src/components/layout/Header.astro` | Navigation with aria-labels |
| `src/components/layout/Logo.astro` | Brand lockup as decorative SVG (aria-hidden, reduced-motion-aware cursor) |
| `src/layouts/BaseLayout.astro` | Runtime accessibility fallback |
| `astro.config.mjs` | Plugin configuration |

## Troubleshooting

### Issues Still Appearing After Fix

1. **Clear browser cache** - Old JS may be cached
2. **Restart dev server** - Config changes require restart
3. **Check plugin order** - Expressive Code plugin must be in plugins array
4. **Verify component import** - Ensure using correct component version

### Third-Party Components

For third-party components without accessibility:

1. First, check if the library has accessibility options
2. If not, add runtime fix to BaseLayout.astro
3. Consider creating a wrapper component with proper aria-labels
4. Report issues upstream to library maintainers

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [Astro Accessibility](https://docs.astro.build/en/guides/accessibility/)
- [@casoon/astro-webvitals](https://github.com/casoon/astro-webvitals)
