import assert from 'node:assert/strict'
import test from 'node:test'
import { artistVideoIds, channelHint, checkChannels, createCatalogue, selectVideos, weeklyPlays } from '../lib/tunes-playlist.js'

const artist = 'The Group'
const album = 'The Record'
const uri = '/album/the-record-123/'
const item = { artist, album, albumUrl: 'https://www.russ.fm' + uri }
const video = (id, title, kind = 'video') => ({ id: id.repeat(11), title, kind })
const first = video('a', 'First')
const second = video('b', 'Second')
const release = { artist, name: album, uri, videos: [first, second] }
const post = { items: [item], body: 'I liked **“Second”**.' }
const catalogue = createCatalogue([release])

test('checks artist sources and falls back to a catalogue pick if oEmbed fails', async t => {
  const link = id => 'https://www.youtube.com/watch?v=' + id
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.pathname === '/artist/the-group/the-group.json') {
      return Response.json({ raw_data: {
        theaudiodb_videos: [{ uri: link(first.id) }],
        wikidata_videos: [{ uri: link(second.id) }]
      } })
    }
    if (url.searchParams.get('url') === link(first.id)) throw new Error('Offline')
    return Response.json({ author_name: artist + ' - Topic', title: 'Song' })
  })
  const artistIds = await artistVideoIds([{ artistUrl: 'https://www.russ.fm/artist/the-group/' }], null)
  assert.deepEqual([...artistIds], [first.id, second.id])
  const shortlist = selectVideos(post, catalogue, { artistIds })
  const channels = await checkChannels(shortlist, catalogue, 'scripts/tests')
  assert.deepEqual(channels, { [second.id]: 'audio' })
  assert.equal(selectVideos(post, catalogue, { artistIds, channels })[0].id, first.id)
})

test('matches artist and label channels conservatively and filters art tracks', () => {
  const source = (author_name, title = 'Song') => channelHint({ author_name, title }, artist, ['DFA'])
  assert.equal(source('TheGroupVEVO'), 'artist')
  assert.equal(source('The Group Official'), 'artist')
  assert.equal(source('DFA Records'), 'label')
  assert.equal(source('The Group - Topic'), 'audio')
  assert.equal(source('The Group', 'Song (Official Audio)'), 'audio')
  assert.equal(source('The Group Fans'), 'other')
  assert.equal(source('Fan', 'Song (Official Music Video)'), 'title')
})

test('artist videos beat quoted uploads, channel matches beat catalogue hints, Topic tracks are excluded', () => {
  const artistIds = new Set([first.id])
  assert.equal(selectVideos(post, catalogue)[0].id, second.id)
  assert.equal(selectVideos(post, catalogue, { artistIds })[0].id, first.id)
  const channels = { [first.id]: 'audio', [second.id]: 'label' }
  const [choice] = selectVideos(post, catalogue, { artistIds, channels })
  assert.equal(choice.id, second.id)
  assert.equal(choice.backup, undefined)
  assert.equal(selectVideos(post, catalogue, { artistIds, channels: { [second.id]: 'artist' } })[0].id, second.id)
})

test('matches a unique artist and album only, and uses the exact pressing for ambiguous titles', () => {
  const unlinked = { artist: 'The Gróup', album: 'The.Record' }
  assert.equal(catalogue.find(unlinked), release)
  assert.equal(catalogue.find({ ...unlinked, artist: 'Another group' }), undefined)
  const ambiguous = createCatalogue([release, { ...release, uri: '/album/another-456/' }])
  assert.equal(ambiguous.find(unlinked), null)
  assert.equal(ambiguous.find(item), release)
})

test('keeps album order, credits the performer and reserves backups only after all main picks', () => {
  const third = { ...video('c', 'Third'), artist: 'Solo' }
  const other = { ...release, name: 'Collection', uri: '/album/collection-3/', videos: [third, second] }
  const tv = createCatalogue([release, other])
  const ordered = { items: [{ artist, album: 'Collection' }, item, item], body: '' }
  const songs = selectVideos(ordered, tv)
  assert.deepEqual(songs.map(song => song.id), [third.id, first.id])
  assert.equal(songs[0].artist, 'Solo')
  assert.equal(songs[0].backup, undefined)
  assert.equal(songs[1].backup.id, second.id)
  const duplicate = createCatalogue([release, { ...other, videos: [second, first] }])
  assert.ok(selectVideos(ordered, duplicate).every(song => !song.backup))
})

test('requires evidence for other uploads and rejects long videos and malformed IDs', () => {
  const tv = createCatalogue([{ ...release, videos: [
    { ...first, duration: 721 }, { ...second, id: 'bad' }, video('c', 'Trailer', 'other'),
    video('d', 'Second', 'other')
  ] }])
  assert.equal(selectVideos(post, tv)[0].id, 'ddddddddddd')
  assert.deepEqual(selectVideos({ ...post, body: '' }, tv), [])
  assert.throws(() => createCatalogue([]))
})

test('uses dated plays from every page and retains the pick without storing listening history', async () => {
  const track = { date: { uts: '100' }, artist: { '#text': artist }, album: { '#text': album }, name: 'First' }
  const client = {
    async getRecentTracks(from, to, page) {
      assert.deepEqual([from, to], [10, 200])
      return {
        '@attr': { totalPages: '2' },
        track: page === 1 ? [track, { ...track, name: 'Second' }] : [track, { ...track, name: 'Second', date: null }]
      }
    }
  }
  const plays = await weeklyPlays(client, 10, 200)
  const picks = selectVideos(post, catalogue, { plays })
  assert.equal(picks[0].id, first.id)
  assert.equal(picks[0].played, true)
  assert.ok(!JSON.stringify(picks).includes('uts'))
  assert.deepEqual(selectVideos(post, catalogue, { previous: picks }), picks)
})
