import { existsSync, readFileSync } from 'node:fs'
import { lookupAlbumData, lookupArtistData, normalizeForFilename, normalizeText } from './text-utils.js'

// Match spelling and punctuation variants without guessing from the title alone.
const key = name => normalizeText(name).replace(/[^\p{L}\p{N}]/gu, '')
const albumKey = (artist, album) => key(artist) + '|' + key(album)

export function wrappedMedia(postSlug, collection, records) {
  const index = JSON.parse(readFileSync(new URL('../../src/data/tunes-index.json', import.meta.url), 'utf8'))
  const artists = new Map(index.artists.map(item => [key(item.name), item]))
  const albums = new Map(index.albums.map(item => [albumKey(item.artist, item.name), item]))
  const releases = new Map(index.albums.filter(item => item.albumUrl)
    .map(item => [item.albumUrl.replace('/albums/', '/album/'), item]))
  // Some legacy weekly entries share the same filename for different
  // artists' Greatest Hits. Only reuse an unambiguous image.
  const weeklyOwners = new Map()
  for (const item of index.albums) {
    if (!weeklyOwners.has(item.image)) weeklyOwners.set(item.image, new Set())
    weeklyOwners.get(item.image).add(key(item.artist))
  }
  const owners = new Map()
  for (const { artist, album } of records) {
    const file = normalizeForFilename(album).toLowerCase()
    if (!owners.has(file)) owners.set(file, new Set())
    owners.get(file).add(key(artist))
  }

  function artwork(folder, name, fallback) {
    const src = `/assets/${postSlug}/${folder}/${normalizeForFilename(name)}.jpg`
    const ambiguous = folder === 'albums' && owners.get(normalizeForFilename(name).toLowerCase())?.size > 1
    if (!ambiguous && existsSync('public' + src)) return src
    if (fallback && existsSync('public' + fallback)) return fallback
  }

  function artist(name) {
    const weekly = artists.get(key(name))
    return {
      name,
      link: lookupArtistData(name, collection)?.link || weekly?.artistUrl,
      src: artwork('artists', name, weekly?.image),
      alt: name
    }
  }

  function album(performer, name) {
    const release = lookupAlbumData(performer, name, collection)
    const weekly = releases.get(release?.link) || albums.get(albumKey(performer, name))
    const fallback = weeklyOwners.get(weekly?.image)?.size === 1 ? weekly.image : undefined
    return {
      name,
      link: release?.link || weekly?.albumUrl?.replace('/albums/', '/album/'),
      src: artwork('albums', name, fallback),
      alt: `${name} by ${performer}`
    }
  }

  return { artist, album }
}

export function gallery(items) {
  const images = items.filter(item => item.src).map(({ src, alt }) =>
    `      { src: ${JSON.stringify(src)}, alt: ${JSON.stringify(alt)} }`
  )
  if (!images.length) return ''
  return `<LightGallery
  layout={{
    imgs: [
${images.join(',\n')}
    ]
  }}
/>`
}

export function links(items) {
  return items.filter(item => item.link)
    .map(item => `- View ${item.name} on [russ.fm](${item.link})`).join('\n')
}

function linked(item, quoted = false) {
  const text = quoted ? `"${item.name}"` : item.name
  return item.link ? `[${text}](${item.link})` : text
}

export function ranking(items, kind) {
  const lines = items.map(({ record, performer, count }, index) => {
    const rank = ['🥇', '🥈', '🥉'][index] || `**${index + 1}.**`
    const name = record ? `${linked(record)} by ${linked(performer)}` : linked(performer)
    return `- ${rank} ${name} - ${count.toLocaleString('en-GB')} ${count === 1 ? 'play' : 'plays'}`
  })
  const images = gallery(items.map(item => item.record || item.performer))
  const more = lines.length > 10 ? `<details>
<summary>View ${kind} 11-${lines.length}</summary>

${lines.slice(10).join('\n')}

</details>` : ''
  return [lines.slice(0, 10).join('\n'), images, more].filter(Boolean).join('\n\n')
}

export function shelf(records, media) {
  const items = records.map(({ artist, album }) => media.album(artist, album))
  const lines = items.map((item, i) => `- ${linked(item, true)} by ${linked(media.artist(records[i].artist))}`)
  return [gallery(items), lines.join('\n')].filter(Boolean).join('\n\n')
}
