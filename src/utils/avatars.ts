import { readdirSync } from 'fs'
import { join } from 'path'
import { EXCLUDED_AVATARS, CF_IMAGE_PRESETS, TAG_AVATAR_MAP } from '../consts'
import { getCFImageUrl } from './cloudflare-images'
import { normalizeTagSlug } from './tags'

// Public image URLs are immutable for a year. Bump when replacing a set in place.
export function avatarUrl(path: string): string {
  return `${path}?v=2`
}

export function avatarPath(name: string): string {
  if (/^avatar(?:\.svg|\.png)?$/.test(name)) return '/images/avatar-192x192.png'
  return '/images/avatars/' + (name.includes('.') ? name : name + '.svg')
}

// Topic headers omit the title, so they always show the primary portrait.
export function tagAvatar(tag: string, title?: string): string | undefined {
  const slug = normalizeTagSlug(tag)
  if (!Object.hasOwn(TAG_AVATAR_MAP, slug)) return
  const { primary, variants } = TAG_AVATAR_MAP[slug]
  const match = title && variants?.find(([pattern]) => pattern.test(title))
  return avatarPath(match ? match[1] : primary)
}

// Tags such as Docker and Containers can lead to the same illustration.
export function postAvatars(tags: string[], title: string): string[] {
  const paths = new Set<string>()
  for (const tag of tags) {
    const path = tagAvatar(tag, title)
    if (path) paths.add(path)
  }
  return paths.size ? [...paths] : [avatarPath('anon')]
}

/**
 * Get all available avatar filenames from the avatars directory
 * Automatically excludes files in the EXCLUDED_AVATARS list from consts.ts
 */
export function getAvailableAvatars(): string[] {
  try {
    const avatarsDir = join(process.cwd(), 'public', 'images', 'avatars')
    const files = readdirSync(avatarsDir)

    // Filter to only include .svg and .png files, excluding the excluded list
    return files
      .filter(file => (file.endsWith('.svg') || file.endsWith('.png')))
      .filter(file => !EXCLUDED_AVATARS.includes(file))
      .sort()
  } catch (error) {
    console.error('Error reading avatars directory:', error)
    return []
  }
}

/**
 * Resolve an avatar path to a size-appropriate delivery URL.
 *
 * The avatar SVGs are detailed illustrations — ~90 KiB over the wire — and SVGs
 * deliberately bypass Cloudflare (see cloudflare-images.ts), so they ship at full
 * weight no matter how small they render. A 36px byline avatar was the heaviest
 * asset on a post page, competing with the LCP image for bandwidth.
 *
 * Every avatar ships with a same-name PNG twin, so swap to that and let
 * Cloudflare resize it to the box we actually draw. `fit: 'cover'` mirrors the
 * CSS `object-cover` these images are always rendered with, so framing is
 * unchanged; the source illustrations are square.
 *
 * @param avatarPath - Path under /images/avatars/ (extension optional)
 * @param renderedSize - Largest CSS pixel size the avatar is drawn at
 */
export function getAvatarImageUrl(avatarPath: string, renderedSize: number): string {
  const pngPath = /\.(svg|png)$/i.test(avatarPath)
    ? avatarPath.replace(/\.svg$/i, '.png')
    : `${avatarPath}.png`

  // 2x so the avatar stays crisp on high-DPI screens
  const size = renderedSize * 2
  const preset = CF_IMAGE_PRESETS.avatar

  return getCFImageUrl(avatarUrl(pngPath), {
    width: size,
    height: size,
    fit: preset.fit,
    quality: preset.quality,
    format: preset.format
  })
}
