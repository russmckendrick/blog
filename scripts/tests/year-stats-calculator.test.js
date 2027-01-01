import assert from 'node:assert/strict'
import test from 'node:test'
import { CollectionManager } from '../lib/collection-manager.js'
import { YearStatsCalculator } from '../lib/year-stats-calculator.js'

function collection(...releases) {
  const manager = new CollectionManager('https://example.com')
  const info = {}
  for (const [artist, album, original, pressing] of releases) {
    manager.processRelease({
      release_artist: artist,
      release_name: album,
      uri_release: '/album/test/',
      year_original: original,
      date_release_year: `${pressing}-01-01`
    }, info, {})
  }
  return info
}

const played = (artist, album, playcount, scrobbles = playcount) => ({ artist, album, playcount, scrobbles })
const calculator = topAlbums => new YearStatsCalculator({ year: 2025, topAlbums })

test('album ages and new releases use the year an album first came out, not its pressing', () => {
  const info = collection(
    ['Tracy Chapman', 'Tracy Chapman', 1988, 2025],
    ['Stereolab', 'Instant Holograms On Metal Film', 2025, 2025]
  )
  const stats = calculator([
    played('Tracy Chapman', 'Tracy Chapman', 3),
    played('Stereolab', 'Instant Holograms On Metal Film', 1)
  ])
  assert.deepEqual(stats.getNewDiscoveries(info).map(({ album }) => album), ['Instant Holograms On Metal Film'])
  // (1988 * 3 + 2025) / 4
  assert.equal(stats.getListeningAge(info).avgYear, 1997)
  assert.equal(stats.getListeningAge(info).topDecade.decade, 1980)
})

test('an original year after the pressing is ignored, and a missing one falls back to it', () => {
  const info = collection(
    ['The Beatles', 'Help!', 1971, 1965],
    ['Blur', 'Leisure', null, 1991],
    ['David Bowie', 'BBC Radio Theatre', null, '0']
  )
  assert.deepEqual(Object.values(info).map(release => release.original_year), [1965, 1991, null])
})

test('new releases level with the 100th album count, most played first', () => {
  const info = collection(
    ['Jason Isbell', 'Foxes in the Snow', 2025, 2025],
    ['Doves', 'Constellations for the Lonely', 2025, 2025],
    ['Peter Gabriel', 'o\\i (Dark-Side Mixes)', 2025, 2025],
    ['Pulp', 'More.', 2025, 2025]
  )
  const stats = calculator([
    ...Array.from({ length: 100 }, (_, i) => played('Filler', `Album ${i}`, 2)),
    played('Jason Isbell', 'Foxes in the Snow', 2, 22),
    played('Doves', 'Constellations for the Lonely', 2, 30),
    // Last.fm drops the edition from the title
    played('Peter Gabriel', 'o\\i', 2, 12),
    played('Pulp', 'More.', 1, 40)
  ])
  assert.deepEqual(stats.getNewDiscoveries(info).map(({ artist }) => artist), ['Doves', 'Jason Isbell', 'Peter Gabriel'])
  assert.deepEqual(new YearStatsCalculator({ year: 2025, topAlbums: [] }).getNewDiscoveries(info), [])
})
