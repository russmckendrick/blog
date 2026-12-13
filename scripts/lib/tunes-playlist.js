import fs from 'node:fs'
import path from 'node:path'
import { isVariousArtists, normalizeText } from './text-utils.js'

// Keep the album and artist together. A title alone is never a safe join.
function key(text) {
  return normalizeText(text).replace(/[^\p{L}\p{N}]/gu, '')
}

function albumKey(artist, album) {
  return [isVariousArtists(artist) ? 'various' : key(artist), key(album)].join('|')
}

export async function loadTv(directory = process.env.RUSS_FM_PUBLIC_DIR) {
  let tv
  if (directory) {
    tv = JSON.parse(fs.readFileSync(path.join(directory, 'tv.json'), 'utf8'))
  } else {
    const url = new URL('/tv.json', process.env.COLLECTION_URL || 'https://www.russ.fm')
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
    if (!response.ok) throw new Error(`TV catalogue returned HTTP ${response.status}`)
    tv = await response.json()
  }
  if (tv?.version !== 1 || !Array.isArray(tv.releases) || !tv.releases.length) {
    throw new Error('Empty or unsupported TV catalogue')
  }
  return createCatalogue(tv.releases, directory)
}

// tv.json folds the official artist sources and Discogs into the same "video"
// kind. Recover the stronger signal by matching the exact YouTube ID against
// russ.fm's artist records. Only look up new weeks during network builds.
export async function artistVideoIds(items, directory = process.env.RUSS_FM_PUBLIC_DIR) {
  const ids = new Set()
  const slugs = new Set(items.map(item =>
    URL.parse(item.artistUrl || '', 'https://www.russ.fm')?.pathname.match(/^\/artist\/([a-z0-9-]+)\/?$/)?.[1]
  ).filter(Boolean))
  const load = async slug => {
    const file = `/artist/${slug}/${slug}.json`
    try {
      let artist
      if (directory) {
        artist = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'))
      } else {
        const url = new URL(file, process.env.COLLECTION_URL || 'https://www.russ.fm')
        const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
        if (!response.ok) return
        artist = await response.json()
      }
      for (const field of ['theaudiodb_videos', 'wikidata_videos']) {
        for (const video of artist.raw_data?.[field] || []) {
          const id = URL.parse(video.uri)?.searchParams.get('v')
          if (id) ids.add(id)
        }
      }
    } catch {
      // The TV catalogue already favours artist videos when details aren't available.
    }
  }
  const pending = [...slugs]
  while (pending.length) await Promise.all(pending.splice(0, 6).map(load))
  return ids
}

// These are ranking signals, not verification badges. The YouTube channel
// name sometimes distinguishes a real artist upload from an art track with
// exactly the same song title in Wikidata.
export function channelHint({ author_name: author, title }, artist, labels = []) {
  if (!author || !title) return
  if (/ - Topic$/i.test(author) || /\bofficial audio\b|\bvisuali[sz]er\b/i.test(title)) return 'audio'
  const channel = key(author).replace(/(?:vevo|official)$/, '')
  const name = key(artist)
  if (name && channel === name) return 'artist'
  const label = text => key(text).replace(/(?:records|recordings|music)$/, '')
  if (label(channel) && labels.some(value => label(value) === label(channel))) return 'label'
  if (/\bofficial (?:music )?video\b/i.test(title)) return 'title'
  return 'other'
}

// Only the week being generated needs oEmbed. Check a short list per album
// and persist the hints so ordinary builds don't re-query YouTube.
export async function checkChannels(queue, catalogue, directory = process.env.RUSS_FM_PUBLIC_DIR) {
  const file = path.join(directory || '.', 'collection.json')
  const collection = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
  const labels = new Map(collection.map(record => [record.uri_release, record.labels]))
  const candidates = new Map()
  for (const track of queue) {
    const release = catalogue.find({ albumUrl: track.uri })
    const shortlist = [track.id, track.backup?.id, ...release.videos.map(video => video.id)]
    for (const id of [...new Set(shortlist.filter(Boolean))].slice(0, 6)) {
      const video = release.videos.find(candidate => candidate.id === id)
      if (video && /^[\w-]{11}$/.test(id)) {
        candidates.set(id, { artist: video.artist || release.artist, labels: labels.get(track.uri) })
      }
    }
  }
  const hints = {}
  const budget = AbortSignal.timeout(30000)
  const pending = [...candidates]
  while (pending.length && !budget.aborted) {
    await Promise.all(pending.splice(0, 4).map(async ([id, record]) => {
      const url = new URL('https://www.youtube.com/oembed')
      url.searchParams.set('url', 'https://www.youtube.com/watch?v=' + id)
      url.searchParams.set('format', 'json')
      try {
        const response = await fetch(url, { signal: AbortSignal.any([budget, AbortSignal.timeout(5000)]) })
        if (response.ok) hints[id] = channelHint(await response.json(), record.artist, record.labels)
      } catch {
        // Keep the catalogue ranking if YouTube is unavailable.
      }
    }))
  }
  console.log('[tunes-index] Checked YouTube metadata for', Object.keys(hints).length, 'videos')
  return hints
}

export function createCatalogue(releases, directory) {
  const byUri = new Map()
  const byName = new Map()
  const tracklists = new Map()
  for (const release of releases) {
    if (!/^\/album\/[a-z0-9-]+\/$/.test(release.uri) || !Array.isArray(release.videos)) continue
    byUri.set(release.uri, release)
    const name = albumKey(release.artist, release.name)
    // Multiple pressings with the same name need an explicit link.
    byName.set(name, byName.has(name) ? null : release)
  }
  if (!byUri.size) throw new Error('No valid releases in TV catalogue')

  return {
    find(item) {
      const path = URL.parse(item.albumUrl || '', 'https://www.russ.fm')?.pathname
      const uri = path?.replace(/\/?$/, '/')
      return byUri.get(uri) ?? byName.get(albumKey(item.artist, item.album))
    },
    // A local archive pass can verify unlabelled uploads against Discogs
    // tracklists. Regular builds reuse those picks without 1,000 HTTP requests.
    hasTrack(uri, title) {
      if (!directory) return false
      if (!tracklists.has(uri)) {
        const file = path.join(directory, uri, path.basename(uri) + '.json')
        const release = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null
        tracklists.set(uri, new Set((release?.tracklist || []).map(track => key(track.title))))
      }
      return tracklists.get(uri).has(title)
    }
  }
}

// Only the selected video and whether it matched a play survive generation.
// The scrobbles (including their timestamps) never go into the site data.
export async function weeklyPlays(lastfm, from, to) {
  const counts = new Map()
  let pages = 1
  for (let page = 1; page <= pages; page++) {
    const data = await lastfm.getRecentTracks(from, to, page)
    pages = Number(data?.['@attr']?.totalPages) || 1
    for (const track of data?.track || []) {
      const artist = track.artist?.['#text']
      const album = track.album?.['#text']
      if (!track.date || !artist || !album || !track.name) continue
      const name = albumKey(artist, album) + '|' + key(track.name)
      counts.set(name, (counts.get(name) || 0) + 1)
    }
  }
  return counts
}

export function selectVideos(post, catalogue, { previous = [], plays, artistIds = new Set(), channels = {} } = {}) {
  const mentions = new Map()
  // Exclude MDX attributes and the closing charts from song mentions.
  const prose = post.body.split(/^##\s+Top (?:Artists|Albums)/im)[0]
  for (const [, song] of prose.matchAll(/(?:^|[\s(*_])["“]([^"“”\n]+)["”]/gm)) {
    const title = key(song)
    mentions.set(title, (mentions.get(title) || 0) + 1)
  }

  const queue = []
  const seen = new Set()
  for (const item of post.items) {
    const release = catalogue.find(item)
    if (!release || seen.has(release.uri)) continue
    const prior = previous.find(track => track.uri === release.uri)
    const candidates = []
    for (const video of release.videos) {
      if (!/^[\w-]{11}$/.test(video.id) || seen.has(video.id) || video.duration > 720) continue
      const title = key(video.title)
      const hint = channels[video.id]
      if (!title || hint === 'audio') continue
      const artist = video.artist || release.artist
      const saved = [prior, prior?.backup].find(pick => pick?.id === video.id && key(pick.title) === title)
      const curated = artistIds.has(video.id) || saved?.curated === true
      // Keep the primary ahead of its backup if both were scrobbled.
      const preference = saved?.played ? (saved === prior ? 2 : 1) : 0
      const count = plays
        ? plays.get(albumKey(artist, item.album) + '|' + title) || 0
        : preference
      const quoted = mentions.get(title) || 0
      const promo = video.kind === 'video'
      // 'other' also contains trailers and interviews. Require song evidence.
      if (!curated && !promo && !quoted && !count && !saved && !catalogue.hasTrack(release.uri, title)) continue

      const pick = { id: video.id, title: video.title }
      if (curated) pick.curated = true
      if (count) pick.played = true
      const channel = hint === 'artist' ? 3 : hint === 'label' ? 2 : hint === 'title' ? 1 : 0
      candidates.push({ pick, artist, promo, count, quoted, channel })
    }

    // Keep russ.fm's official-first order for ties. Never displace another
    // album's first choice to reserve a backup.
    candidates.sort((a, b) =>
      b.channel - a.channel || Number(!!b.pick.curated) - Number(!!a.pick.curated) ||
      Number(b.promo) - Number(a.promo) || b.count - a.count || b.quoted - a.quoted
    )
    const [first, ...alternatives] = candidates
    if (!first) continue
    seen.add(release.uri)
    seen.add(first.pick.id)
    queue.push({
      uri: release.uri, ...first.pick, artist: first.artist, album: item.album,
      image: item.image, alternatives
    })
  }
  return queue.map(({ alternatives, ...track }) => {
    const backup = alternatives.find(({ pick, artist }) => artist === track.artist && !seen.has(pick.id))
    if (backup) {
      seen.add(backup.pick.id)
      track.backup = backup.pick
    }
    return track
  })
}
