import { getCFImageUrl, generateCFSrcSet } from './cloudflare-images'
import { CF_IMAGE_PRESETS } from '../consts'

type ImageSource = Parameters<typeof generateCFSrcSet>[0]

/**
 * Image attributes for the homepage lead cover — the page's LCP element.
 * index.astro preloads exactly these values and HomeLead renders them, so the
 * preload and the <img> can never drift apart and fetch twice.
 *
 * The split layout gives the cover 1.28 of 2.28 shares after the gap.
 */
export function leadImageAttrs(image: ImageSource) {
  const preset = CF_IMAGE_PRESETS.hero
  return {
    src: getCFImageUrl(image, { width: 1536, quality: preset.quality, format: preset.format, fit: preset.fit }),
    srcset: generateCFSrcSet(image, preset.widths, preset.quality, preset.format),
    sizes: '(min-width: 1320px) 665px, (min-width: 1024px) calc(53.8vw - 45px), (min-width: 768px) calc(53.8vw - 27px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)',
  }
}
