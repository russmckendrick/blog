import assert from 'node:assert/strict'
import test from 'node:test'
import { LastFMYearClient } from '../lib/lastfm-year-client.js'

const play = (artist, album, ...date) => ({
  artist: { '#text': artist },
  album: { '#text': album },
  date: { uts: String(new Date(...date).getTime() / 1000) }
})

// Serves a listening history the way user.getrecenttracks does: filtered by time, in pages,
// with the track playing now added to every page
function clientFor(history, pageSize = 2) {
  const client = new LastFMYearClient('someone', 'key')
  client.calls = []
  client.delay = async () => {}
  client.getUserInfo = async () => ({ name: 'someone', playcount: String(history.length) })
  client.getRecentTracks = async (from, to, page) => {
    client.calls.push({ from, to, page })
    const tracks = history.filter(({ date }) => date.uts >= from && date.uts < to)
    return {
      track: [
        { artist: { '#text': 'Playing now' }, album: { '#text': '' } },
        ...tracks.slice((page - 1) * pageSize, page * pageSize)
      ],
      '@attr': { total: String(tracks.length), totalPages: String(Math.ceil(tracks.length / pageSize)) }
    }
  }
  return client
}

test('a year counts only its own scrobbles, in the month they were played', async () => {
  const data = await clientFor([
    // The same Sunday to Sunday chart week as 1 January 2026, but the year before
    play('Levellers', 'Levelling the Land', 2025, 11, 30, 12),
    play('Levellers', 'Levelling the Land', 2025, 11, 31, 23, 59),
    play('Levellers', 'Levelling the Land', 2026, 0, 1, 12),
    play('Kate Bush', 'Hounds of Love', 2026, 3, 30, 12),
    play('Kate Bush', 'Hounds of Love', 2026, 3, 30, 13),
    play('Kate Bush', '', 2026, 4, 1, 12),
    // Played in the last week of the year, before its chart is published
    play('Zwan', 'Mary Star of the Sea', 2026, 11, 31, 12),
    play('Zwan', 'Mary Star of the Sea', 2026, 11, 31, 13),
    play('Zwan', 'Mary Star of the Sea', 2027, 0, 1, 12)
  ]).getYearWrappedData(2026)

  assert.deepEqual(data.topArtists.map(({ name, playcount }) => [name, playcount]), [
    ['Kate Bush', 3], ['Zwan', 2], ['Levellers', 1]
  ])
  assert.equal(data.stats.totalScrobbles, 6)
  assert.equal(data.stats.uniqueArtists, 3)

  const months = Object.fromEntries(data.monthlyBreakdown.map(month => [month.month, month.totalPlays]))
  assert.deepEqual([months.January, months.April, months.May, months.December], [1, 2, 1, 2])
  assert.equal(data.monthlyBreakdown.reduce((sum, month) => sum + month.totalPlays, 0), 6)
  assert.equal(data.monthlyBreakdown[11].topArtist.name, 'Zwan')

  // Albums count the days they were played, and plays without an album still count for the artist
  const hounds = data.topAlbums.find(({ album }) => album === 'Hounds of Love')
  assert.deepEqual([hounds.playcount, hounds.scrobbles], [1, 2])
  assert.equal(data.stats.uniqueAlbums, 3)
})

test('a page that fails is tried again, and a year with missing plays is refused', async t => {
  t.mock.method(console, 'error', () => {})
  const history = [1, 2, 3, 4].map(day => play('Suede', 'Coming Up', 2026, 5, day, 12))

  const flaky = clientFor(history)
  const fetchPage = flaky.getRecentTracks
  let failures = 2
  flaky.getRecentTracks = async (from, to, page) => {
    if (page === 2 && failures-- > 0) throw new Error('rate limited')
    return fetchPage(from, to, page)
  }
  assert.equal((await flaky.getYearScrobbles(2026)).length, 4)

  const broken = clientFor(history)
  broken.getRecentTracks = async () => { throw new Error('rate limited') }
  await assert.rejects(broken.getYearScrobbles(2026), /Could not fetch page 1 of scrobbles: rate limited/)

  const short = clientFor(history)
  const fullPage = short.getRecentTracks
  short.getRecentTracks = async (from, to, page) => {
    const data = await fullPage(from, to, page)
    return page === 2 ? { ...data, track: data.track.slice(0, -1) } : data
  }
  await assert.rejects(short.getYearScrobbles(2026), /got 3 of 4 scrobbles/)
})

test('a year in progress stops at the present', async () => {
  const client = clientFor([])
  assert.deepEqual(await client.getYearScrobbles(new Date().getFullYear()), [])
  assert.ok(client.calls[0].to <= Date.now() / 1000)
})
