import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { generateSimpleFeaturedSections, renderWrappedPost } from '../generate-year-wrapped.js'
import { wrappedMedia } from '../lib/wrapped-media.js'

test('shared album titles use distinct weekly covers and links, never a guessed sleeve', () => {
  const artists = ['The Police', 'Tom Petty and The Heartbreakers', 'Unknown performer']
  const records = artists.map(artist => ({ artist, album: 'Greatest Hits' }))
  const media = wrappedMedia('2024-year-in-music', {}, records)
  const [police, petty, missing] = artists.map(name => media.album(name, 'Greatest Hits'))
  assert.ok(police.src && petty.src)
  assert.notEqual(police.src, petty.src)
  assert.match(police.link, /\/album\/greatest-hits-/)
  assert.notEqual(police.link, petty.link)
  assert.equal(missing.src, undefined)
  assert.equal(missing.link, undefined)
})

test('offline annual render keeps the review layout, Markdown data and featured writing', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'music-review-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const postPath = path.join(dir, '2026-year-in-music.mdx')
  const media = wrappedMedia('2026-year-in-music', {}, [])
  const artist = 'The Police'
  const album = 'Greatest Hits'
  const topAlbums = [[[artist, album], 10]]
  const topArtists = [[artist, 1500], ...Array.from({ length: 10 }, (_, i) => ['Test Artist ' + i, 1])]
  const month = { month: 'January', plays: 1500, totalPlays: 1500, isAboveAverage: true }
  const insights = {
    year: 2026,
    basicStats: { totalScrobbles: 1500, estimatedHours: 88, estimatedDays: 3.7, uniqueArtists: 11, uniqueAlbums: 1, avgPerDay: 4 },
    artistOfTheYear: { name: artist, playcount: 1500, percentageOfTotal: 100, dominantMonths: [], description: artist },
    albumOfTheYear: { artist, album, playcount: 10, percentageOfTotal: 1, dominantMonths: [] },
    listeningPatterns: { monthlyBreakdown: [month], mostActiveMonth: month, leastActiveMonth: month, topQuarter: { name: 'Q1', plays: 1500 } },
    genreBreakdown: [{ rank: 1, genre: 'Rock', plays: 1500, percentage: 100 }],
    hiddenGems: [{ artist, album }],
    newDiscoveries: []
  }
  const blogSections = generateSimpleFeaturedSections(topAlbums, media)
  await renderWrappedPost({ year: 2026, title: 'Test', description: 'Test', postPath, media, topArtists, topAlbums, insights, blogSections })
  const body = await readFile(postPath, 'utf8')
  assert.ok(body.includes('<YearInMusic year={2026}>'))
  assert.ok(body.includes('View artists 11-11'))
  assert.ok(body.includes('| January | 1,500 | ✓ |'))
  assert.ok(body.includes('class="year-story"'))
  assert.ok(body.includes('## 🎧 My 2026 Wrapped'))
  assert.ok(body.includes('## 🎵 Greatest Hits by The Police'))
  assert.ok(body.includes('### Why It Matters'))
  assert.ok(body.includes('No albums released in 2026'))
  assert.ok(body.includes('Greatest Hits by The Police'))
  assert.doesNotMatch(body, /\.svg|undefined|\{\{\w+\}\}/)
})
