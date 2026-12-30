import { getCFImageUrl, generateCFSrcSet } from './cloudflare-images'

const leadSizes = '(min-width: 1200px) 216px, (min-width: 640px) max(160px, 18vw), 28vw'
const gridSizes = '(min-width: 1320px) 222px, (min-width: 1200px) 17vw, (min-width: 900px) 21vw, (min-width: 640px) 29vw, 45vw'

export function bookCoverAttrs(cover: string, featured = true) {
  return {
    src: getCFImageUrl(cover, { width: 480, quality: 70, format: 'auto' }),
    srcset: generateCFSrcSet(cover, [160, 240, 320, 480, 640], 70, 'auto'),
    sizes: featured ? leadSizes : `auto, ${gridSizes}`
  }
}
