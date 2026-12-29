// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import expressiveCode from 'astro-expressive-code';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import astroIcon from 'astro-icon';
import { rehypeExternalLinks } from './src/utils/rehype-external-links.ts';
import { rehypeGlossaryLinks } from './src/utils/rehype-glossary-links.ts';
import { remarkDropEmptyCode } from './src/utils/remark-drop-empty-code.ts';
import { getGlossaryTermMap } from './src/utils/glossary-terms.ts';
import { getPostModifiedDateMap } from './src/utils/post-dates.ts';
import { shouldIncludeInSitemap } from './src/utils/sitemap-filter.ts';
import { expressiveCodeA11yPlugin } from './src/utils/expressive-code-a11y-plugin.ts';
import pagefind from 'astro-pagefind';

const glossaryTermMap = getGlossaryTermMap();
const postModifiedDateMap = getPostModifiedDateMap();

// https://astro.build/config
export default defineConfig({
	site: 'https://www.russ.cloud/',
	// Applies to both `astro dev` and `astro preview`. PORT is set by the
	// Claude Code preview launcher (autoPort in .claude/launch.json) when
	// 4321 is already taken; defaults to 4321 otherwise.
	server: { port: Number(process.env.PORT) || 4321 },
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Geist',
			cssVariable: '--font-geist',
			fallbacks: ['-apple-system', 'Helvetica Neue', 'Arial', 'sans-serif'],
			options: {
				variants: [
					// Vercel's Geist (OFL, npm `geist`), instanced to wght 400-800 and
					// subset to Latin with fonttools — one face for UI, headings and body.
					{ weight: '400 800', style: 'normal', src: ['./src/assets/fonts/geist-variable-latin.woff2'] },
					{ weight: '400 700', style: 'italic', src: ['./src/assets/fonts/geist-variable-italic-latin.woff2'] }
				]
			}
		},
		{
			provider: fontProviders.local(),
			name: 'Geist Mono',
			cssVariable: '--font-geist-mono',
			fallbacks: ['ui-monospace', 'Cascadia Code', 'Consolas', 'Courier New', 'monospace'],
			options: {
				variants: [
					{ weight: '400 700', style: 'normal', src: ['./src/assets/fonts/geist-mono-variable-latin.woff2'] }
				]
			}
		}
	],
	markdown: {
		syntaxHighlight: false,
		processor: unified({
			remarkPlugins: [remarkDropEmptyCode],
			rehypePlugins: [
				rehypeExternalLinks,
				[rehypeGlossaryLinks, { termMap: glossaryTermMap }],
			],
		}),
	},
	integrations: [
		react(),
		expressiveCode({
			// catppuccin-macchiato is never activated page-wide: it exists as a
			// third token layer (--2) that terminal frames read in global.css so
			// terminals always render as a dark slate-navy window (matching the
			// author's actual terminal profile) in both site themes.
			themes: ['github-dark', 'github-light', 'catppuccin-macchiato'],
			themeCssSelector: (theme) =>
				theme.name === 'catppuccin-macchiato'
					? "[data-theme='terminal-profile-only']"
					: `[data-theme='${theme.type}']`,
			styleOverrides: {
				borderRadius: '12px',
				borderColor: 'var(--color-outline-variant)',
				codeFontFamily: 'var(--font-geist-mono), ui-monospace, Consolas, monospace',
				uiFontFamily: 'var(--font-geist-mono), ui-monospace, Consolas, monospace',
				codeBackground: 'var(--color-surface-container-lowest)',
				frames: {
					editorBackground: 'var(--color-surface-container-lowest)',
					editorTabBarBackground: 'var(--color-surface-container-low)',
					// Terminal frames are fully restyled as macOS windows in
					// global.css (see "Terminal frames"); no config values needed.
					frameBoxShadowCssValue: 'none',
				},
			},
			plugins: [expressiveCodeA11yPlugin()],
		}),
		mdx(),
		astroIcon(),
		pagefind(),
		sitemap({
			// Drafts, avatars, search, pagination and thin tunes browse pages stay
			// out of the sitemap - see src/utils/sitemap-filter.ts for the policy.
			filter: shouldIncludeInSitemap,
			changefreq: 'weekly',
			priority: 0.5,
			serialize: (item) => {
				// Prefer the post's actual modified date (lastModified/updatedDate/pubDate)
				// so revised posts signal freshness to crawlers.
				const pathname = new URL(item.url).pathname;
				if (postModifiedDateMap[pathname]) {
					item.lastmod = postModifiedDateMap[pathname];
					return item;
				}
				// Fallback: extract publish date from URL pattern /YYYY/MM/DD/
				const match = item.url.match(/\/(\d{4})\/(\d{2})\/(\d{2})\//);
				if (match) {
					const [, year, month, day] = match;
					item.lastmod = new Date(`${year}-${month}-${day}`).toISOString();
				}
				return item;
			}
		})
	],
	image: {
		// Use passthrough service - no build-time image processing
		// Images are optimized on-demand by Cloudflare Image Transformations
		service: {
			entrypoint: 'astro/assets/services/noop'
		},
		remotePatterns: [{ protocol: "https" }],
	},
	vite: {
		plugins: [tailwindcss()],
		server: {
			watch: {
				// 1Password can mount .env as a named pipe, and that pipe can report a
				// change when it is only being read. Vite reads .env on every start, so
				// watching it as well can put the dev server in a restart loop. It is
				// still loaded; restart `pnpm run dev` by hand after changing a value.
				ignored: ['**/.env'],
			},
		},
		build: {
			// Note: dynamic imports (the lightgallery chunks, fetched on first
			// interaction) are always wrapped in Vite's preload-helper on client
			// builds — Vite 8 injects it unconditionally and no config removes it.
			// The helper's dep arrays are empty here, so the wrapper is inert; the
			// BlogPost.js -> preload-helper.js hop in PageSpeed's dependency tree
			// is a 1.5 KiB framework floor, not a tuning opportunity.
			// Optimize chunking strategy
			rollupOptions: {
				// Astro 7 wraps every MDX content module in a proxy that starts with
				// a "use astro:head-inject" directive, and Rolldown (Vite 8) warns
				// that it can't preserve module-level directives. Astro reads the
				// directive while analysing the module graph, before bundling, so
				// dropping it from the output is harmless. Silence just that pair;
				// every other warning still reaches the default handler.
				onwarn(warning, defaultHandler) {
					if (
						warning.code === 'MODULE_LEVEL_DIRECTIVE' &&
						warning.message.includes('astro:head-inject')
					) {
						return;
					}
					defaultHandler(warning);
				},
				output: {
					// Group small vendor chunks together to reduce requests
					manualChunks: (id) => {
						// Keep Expressive Code together
						if (id.includes('expressive-code')) {
							return 'expressive-code';
						}
					}
				}
			},
			chunkSizeWarningLimit: 1000,
		}
	},
	build: {
		format: 'directory',
		inlineStylesheets: 'always'  // Inline all CSS to eliminate render-blocking requests
	}
});
