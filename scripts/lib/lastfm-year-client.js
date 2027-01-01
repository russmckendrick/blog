import axios from 'axios'
import { LastFMClient } from './lastfm-client.js'
import { removeBracketedSuffix, normalizeText } from './text-utils.js'

/**
 * Extended Last.fm client with year-end wrapped functionality
 * Adds support for:
 * - Top artists/albums by period (12month, 6month, etc.)
 * - User info (total scrobbles, registration date)
 * - Every scrobble in a calendar year, counted by artist, album and month
 */
export class LastFMYearClient extends LastFMClient {
  constructor(username, apiKey) {
    super(username, apiKey)
    this.trackCountCache = new Map()
  }

  /**
   * Get track count for an album with caching
   * @param {string} artist - Artist name
   * @param {string} album - Album name
   * @returns {Promise<number|null>} Track count or null if unavailable
   */
  async getAlbumTrackCount(artist, album) {
    const cacheKey = `${artist.toLowerCase()}|||${album.toLowerCase()}`

    if (this.trackCountCache.has(cacheKey)) {
      return this.trackCountCache.get(cacheKey)
    }

    const albumInfo = await this.getAlbumInfo(artist, album)
    let trackCount = null

    if (albumInfo?.tracks?.track) {
      const tracks = albumInfo.tracks.track
      trackCount = Array.isArray(tracks) ? tracks.length : 1
    }

    this.trackCountCache.set(cacheKey, trackCount)
    return trackCount
  }

  /**
   * Get user info including total playcount and registration date
   */
  async getUserInfo() {
    try {
      const params = {
        method: 'user.getinfo',
        user: this.username,
        api_key: this.apiKey,
        format: 'json'
      }

      const response = await axios.get(this.baseUrl, { params })
      return response.data.user
    } catch (error) {
      console.error(`Error fetching user info: ${error.message}`)
      throw error
    }
  }

  /**
   * Get top artists for a specific period
   * @param {string} period - overall | 7day | 1month | 3month | 6month | 12month
   * @param {number} limit - Number of results to fetch (max 1000)
   */
  async getTopArtists(period = '12month', limit = 50) {
    try {
      const params = {
        method: 'user.gettopartists',
        user: this.username,
        api_key: this.apiKey,
        format: 'json',
        period,
        limit
      }

      const response = await axios.get(this.baseUrl, { params })
      return response.data.topartists
    } catch (error) {
      console.error(`Error fetching top artists: ${error.message}`)
      throw error
    }
  }

  /**
   * Get top albums for a specific period
   * @param {string} period - overall | 7day | 1month | 3month | 6month | 12month
   * @param {number} limit - Number of results to fetch (max 1000)
   */
  async getTopAlbums(period = '12month', limit = 50) {
    try {
      const params = {
        method: 'user.gettopalbums',
        user: this.username,
        api_key: this.apiKey,
        format: 'json',
        period,
        limit
      }

      const response = await axios.get(this.baseUrl, { params })
      return response.data.topalbums
    } catch (error) {
      console.error(`Error fetching top albums: ${error.message}`)
      throw error
    }
  }

  /**
   * Get top tracks for a specific period
   * @param {string} period - overall | 7day | 1month | 3month | 6month | 12month
   * @param {number} limit - Number of results to fetch (max 1000)
   */
  async getTopTracks(period = '12month', limit = 50) {
    try {
      const params = {
        method: 'user.gettoptracks',
        user: this.username,
        api_key: this.apiKey,
        format: 'json',
        period,
        limit
      }

      const response = await axios.get(this.baseUrl, { params })
      return response.data.toptracks
    } catch (error) {
      console.error(`Error fetching top tracks: ${error.message}`)
      throw error
    }
  }

  /**
   * Fetch every scrobble in a calendar year.
   * Weekly charts run Sunday to Sunday, so they bring in plays from the neighbouring
   * years and miss the last days of December until that week's chart is published.
   * Throws rather than returning a partial year, which would quietly skew the rankings.
   * @param {number} year - The year to fetch (e.g., 2025)
   * @returns {Promise<Object[]>} Last.fm tracks, each with a date
   */
  async getYearScrobbles(year) {
    const from = Math.floor(new Date(year, 0, 1).getTime() / 1000)
    const yearEnd = Math.floor(new Date(year + 1, 0, 1).getTime() / 1000)
    // Stop at the present so new plays can't shift the pages of a year in progress
    const to = Math.min(yearEnd, Math.floor(Date.now() / 1000))

    console.log(`Fetching all scrobbles for ${year}...`)
    const scrobbles = []
    let total = 0
    let totalPages = 1

    for (let page = 1; page <= totalPages; page++) {
      const data = await this.getScrobblePage(from, to, page)

      if (page === 1) {
        total = parseInt(data?.['@attr']?.total) || 0
        totalPages = parseInt(data?.['@attr']?.totalPages) || 1
        console.log(`  Found ${total.toLocaleString('en-GB')} scrobbles across ${totalPages} pages`)
      }

      // A single result comes back as an object, and a playing track has no date
      scrobbles.push(...[].concat(data?.track || []).filter(track => track.date))
      process.stdout.write(`\r  Progress: page ${page}/${totalPages}`)
      await this.delay(100)
    }
    console.log('')

    if (scrobbles.length !== total) {
      throw new Error(`Incomplete Last.fm data for ${year}: got ${scrobbles.length} of ${total} scrobbles`)
    }
    return scrobbles
  }

  /**
   * Fetch one page of scrobbles, trying up to three times
   */
  async getScrobblePage(from, to, page) {
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.getRecentTracks(from, to, page, 200)
      } catch (error) {
        if (attempt === 3) {
          throw new Error(`Could not fetch page ${page} of scrobbles: ${error.message}`, { cause: error })
        }
        await this.delay(1000 * attempt)
      }
    }
  }

  /**
   * Count plays per artist, for the year and for each month
   * @param {Object[]} scrobbles - Tracks from getYearScrobbles
   */
  countArtists(scrobbles) {
    const artistCounts = {}
    const monthlyData = {}
    for (let month = 0; month < 12; month++) {
      monthlyData[month] = { artists: {}, totalPlays: 0 }
    }

    for (const track of scrobbles) {
      const name = track.artist['#text']
      const month = monthlyData[new Date(track.date.uts * 1000).getMonth()]
      artistCounts[name] = (artistCounts[name] || 0) + 1
      month.artists[name] = (month.artists[name] || 0) + 1
      month.totalPlays++
    }

    return { artistCounts, monthlyData }
  }

  /**
   * Count the unique days each album was played, for the year and for each month
   * @param {Object[]} scrobbles - Tracks from getYearScrobbles
   */
  countAlbums(scrobbles) {
    const albumData = {} // key -> { artist, album, days: Set, scrobbles, monthlyDays: { month: Set } }
    const monthlyData = {}

    // Initialize monthly data
    for (let month = 0; month < 12; month++) {
      monthlyData[month] = { albums: {}, totalPlays: 0 }
    }

    for (const track of scrobbles) {
      const rawArtist = track.artist['#text']
      const albumName = track.album['#text']

      // Skip tracks with no album
      if (!albumName) continue

      // Normalize artist name (remove Last.fm disambiguation like "(3)")
      const artist = removeBracketedSuffix(rawArtist)
      // Normalize album name
      const normalizedAlbum = removeBracketedSuffix(albumName)
      const key = `${normalizeText(artist)}|||${normalizeText(normalizedAlbum)}`

      // Get the date (YYYY-MM-DD) from timestamp
      const trackDate = new Date(track.date.uts * 1000)
      const dateStr = trackDate.toISOString().split('T')[0]
      const month = trackDate.getMonth()

      // Initialize album entry if needed
      if (!albumData[key]) {
        albumData[key] = {
          artist,
          album: normalizedAlbum,
          days: new Set(),
          scrobbles: 0,
          monthlyDays: {}
        }
        for (let m = 0; m < 12; m++) {
          albumData[key].monthlyDays[m] = new Set()
        }
      } else if (normalizedAlbum.length < albumData[key].album.length) {
        // Prefer shorter album name
        albumData[key].album = normalizedAlbum
      }

      // Track unique days and scrobbles
      albumData[key].days.add(dateStr)
      albumData[key].scrobbles++
      albumData[key].monthlyDays[month].add(dateStr)
    }

    // Convert Sets to counts (playcount = unique days)
    const albumCounts = {}
    for (const [key, data] of Object.entries(albumData)) {
      albumCounts[key] = {
        artist: data.artist,
        album: data.album,
        playcount: data.days.size, // Unique days = album plays
        scrobbles: data.scrobbles
      }

      // Update monthly data
      for (let month = 0; month < 12; month++) {
        const monthDays = data.monthlyDays[month].size
        if (monthDays > 0) {
          monthlyData[month].albums[key] = {
            artist: data.artist,
            album: data.album,
            playcount: monthDays,
            scrobbles: data.scrobbles
          }
          monthlyData[month].totalPlays += monthDays
        }
      }
    }

    return { albumCounts, monthlyData }
  }

  /**
   * Get comprehensive year-end statistics
   * @param {number} year - The year to analyze
   */
  async getYearWrappedData(year) {
    console.log(`\nGathering ${year} wrapped data...`)

    // Get user info for context
    const userInfo = await this.getUserInfo()
    console.log(`User: ${userInfo.name} (${userInfo.playcount} total scrobbles)`)

    // Artists, albums and months all count the same scrobbles
    const scrobbles = await this.getYearScrobbles(year)
    const artistData = this.countArtists(scrobbles)
    const albumData = this.countAlbums(scrobbles)

    // Sort and rank
    const topArtists = Object.entries(artistData.artistCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, playcount], index) => ({
        rank: index + 1,
        name,
        playcount
      }))

    const topAlbums = Object.values(albumData.albumCounts)
      .sort((a, b) => b.playcount - a.playcount)
      .map((album, index) => ({
        rank: index + 1,
        ...album
      }))

    // Calculate statistics
    const totalScrobbles = scrobbles.length
    const uniqueArtists = topArtists.length
    const uniqueAlbums = topAlbums.length

    // Estimate listening time (avg 3.5 minutes per track)
    const estimatedMinutes = totalScrobbles * 3.5
    const estimatedHours = Math.round(estimatedMinutes / 60)

    // Find monthly breakdown
    const monthlyBreakdown = []
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December']

    for (let month = 0; month < 12; month++) {
      const monthArtists = Object.entries(artistData.monthlyData[month].artists)
        .sort((a, b) => b[1] - a[1])

      const monthAlbums = Object.values(albumData.monthlyData[month].albums)
        .sort((a, b) => b.playcount - a.playcount)

      monthlyBreakdown.push({
        month: monthNames[month],
        monthIndex: month,
        totalPlays: artistData.monthlyData[month].totalPlays,
        topArtist: monthArtists[0] ? { name: monthArtists[0][0], playcount: monthArtists[0][1] } : null,
        topAlbum: monthAlbums[0] || null
      })
    }

    // Find peak listening month
    const peakMonth = [...monthlyBreakdown].sort((a, b) => b.totalPlays - a.totalPlays)[0]

    return {
      year,
      userInfo,
      stats: {
        totalScrobbles,
        uniqueArtists,
        uniqueAlbums,
        estimatedHours,
        peakMonth
      },
      topArtists,
      topAlbums,
      monthlyBreakdown
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}
