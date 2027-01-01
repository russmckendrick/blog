import 'dotenv/config'
import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import { LastFMYearClient } from './lib/lastfm-year-client.js'
import { YearStatsCalculator } from './lib/year-stats-calculator.js'
import { CollectionManager } from './lib/collection-manager.js'
import { ContentGenerator } from './lib/content-generator.js'
import { ImageHandler } from './lib/image-handler.js'
import { ConfigLoader } from './lib/config-loader.js'
import { normalizeForFilename, lookupArtistData, lookupAlbumData, isVariousArtists } from './lib/text-utils.js'
import { wrappedMedia, gallery, links, ranking, shelf } from './lib/wrapped-media.js'
import { createFALTunesCover } from './fal-tunes-cover.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Configuration
const CONFIG = {
  featuredAlbums: 5,         // Number of albums to get AI-generated deep dives
  topArtistsToShow: 25,      // Top artists in the list
  topAlbumsToShow: 50,       // Top albums in the list
  hiddenGemsToShow: 6,       // Hidden gems to highlight
  newDiscoveriesToShow: 10   // New releases from the year
}

async function main() {
  try {
    // Parse command line arguments
    const args = process.argv.slice(2)
    const yearArg = args.find(arg => arg.startsWith('--year='))
    const debugMode = args.includes('--debug')
    const skipResearch = args.includes('--skip-research')
    const useCache = args.includes('--use-cache')
    // --cover-only: fetch the year's data and top sleeves, generate the cover, and stop -
    // no research, no extra image downloads, no MDX. For a year still in progress, or to
    // give a year its artwork before (or without) writing the post.
    const coverOnly = args.includes('--cover-only')

    // Default to current year if not specified
    const year = yearArg ? parseInt(yearArg.split('=')[1]) : new Date().getFullYear()

    console.log(`\n🎵 Generating ${year} Year in Music Wrapped`)
    console.log('='.repeat(50))

    if (debugMode) {
      console.log('Running in debug mode - limited processing')
    }

    if (coverOnly) {
      console.log('Cover only - the post will not be written')
    }

    // Initialize clients
    console.log('\n📡 Initializing clients...')
    const lastfm = new LastFMYearClient(
      process.env.LASTFM_USER,
      process.env.LASTFM_API_KEY
    )
    const collectionManager = new CollectionManager(process.env.COLLECTION_URL)

    // Load configuration for content generation
    const configLoader = new ConfigLoader()
    await configLoader.load()
    const contentGenerator = new ContentGenerator(configLoader)
    const imageHandler = new ImageHandler()

    // Setup folder structure
    const postSlug = `${year}-year-in-music`
    const postPath = path.join(process.cwd(), 'src', 'content', 'tunes', `${postSlug}.mdx`)
    const albumsFolder = path.join(process.cwd(), 'public', 'assets', postSlug, 'albums')
    const artistsFolder = path.join(process.cwd(), 'public', 'assets', postSlug, 'artists')
    const srcAssetsFolder = path.join(process.cwd(), 'src', 'assets', postSlug)

    await fs.mkdir(albumsFolder, { recursive: true })
    await fs.mkdir(srcAssetsFolder, { recursive: true })
    if (!coverOnly) {
      await fs.mkdir(artistsFolder, { recursive: true })
    }

    // Check for cached data
    const cacheFile = path.join(__dirname, `.year-wrapped-cache-${year}.json`)
    let wrappedData

    if (useCache) {
      try {
        const cached = await fs.readFile(cacheFile, 'utf-8')
        wrappedData = JSON.parse(cached)
        console.log('\n📦 Using cached Last.fm data')
      } catch {
        console.log('\n⚠️  No cache found, fetching fresh data')
        wrappedData = null
      }
    }

    if (!wrappedData) {
      // Fetch year-end data from Last.fm
      console.log('\n📊 Fetching Last.fm data for', year)
      console.log('This may take a minute or two as we page through every scrobble...')
      wrappedData = await lastfm.getYearWrappedData(year)

      // Cache the data for potential re-runs
      await fs.writeFile(cacheFile, JSON.stringify(wrappedData, null, 2))
      console.log(`\n💾 Cached data to ${cacheFile}`)
    }

    // Fetch collection data
    console.log('\n📚 Fetching collection metadata...')
    const collectionInfo = await collectionManager.getCollectionData()

    // Calculate insights
    console.log('\n🔮 Calculating wrapped insights...')
    const statsCalculator = new YearStatsCalculator(wrappedData, collectionInfo.info)
    const insights = statsCalculator.getAllInsights(collectionInfo.info)
    insights.hiddenGems = insights.hiddenGems.slice(0, CONFIG.hiddenGemsToShow)
    insights.newDiscoveries = insights.newDiscoveries.slice(0, CONFIG.newDiscoveriesToShow)

    // Print summary
    printSummary(insights)

    // Process top artists and albums
    const topArtists = wrappedData.topArtists
      .filter(a => !isVariousArtists(a.name))
      .slice(0, CONFIG.topArtistsToShow)
      .map(a => [a.name, a.playcount])

    const topAlbums = wrappedData.topAlbums
      .filter(a => !isVariousArtists(a.artist))
      .slice(0, CONFIG.topAlbumsToShow)
      .map(a => [[a.artist, a.album], a.playcount])

    // Featured albums for deep dives
    const featuredAlbums = topAlbums.slice(0, debugMode ? 1 : CONFIG.featuredAlbums)

    // Print links for verification
    printLinks(collectionInfo.info, topArtists.slice(0, 10), featuredAlbums)

    // Wait for verification
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Download images
    console.log('\n🖼️  Downloading images...')
    // Download top 20 album images for gallery and AI cover
    const top20Albums = topAlbums.slice(0, 20)
    await imageHandler.downloadAlbumImages(top20Albums, collectionInfo.info, albumsFolder)

    let media
    let blogSections = ''
    if (!coverOnly) {
      // Everything the post itself needs: gallery images, featured-album research
      // Download top 12 artist images for gallery
      await imageHandler.downloadArtistImages(topArtists.slice(0, 12), collectionInfo.info, artistsFolder)
      // Also download featured albums (may overlap with top 12)
      await imageHandler.downloadAlbumImages(featuredAlbums, collectionInfo.info, albumsFolder, true)

      // Also download artist images for featured albums (in case they're not in top 20)
      console.log('Downloading featured album artist images...')
      const featuredArtists = featuredAlbums.map(([[artist]]) => [artist])
      await imageHandler.downloadArtistImages(featuredArtists, collectionInfo.info, artistsFolder, true)

      // Download hidden gems album and artist images
      const hiddenGems = insights.hiddenGems || []
      if (hiddenGems.length > 0) {
        console.log('Downloading hidden gems images...')
        const hiddenGemsAlbums = hiddenGems.map(gem => [[gem.artist, gem.album], gem.playcount])
        await imageHandler.downloadAlbumImages(hiddenGemsAlbums, collectionInfo.info, albumsFolder, true)
        const hiddenGemsArtists = hiddenGems.map(gem => [gem.artist])
        await imageHandler.downloadArtistImages(hiddenGemsArtists, collectionInfo.info, artistsFolder, true)
      }

      // Download new discoveries album and artist images
      const newDiscoveries = insights.newDiscoveries || []
      if (newDiscoveries.length > 0) {
        console.log('Downloading new discoveries images...')
        const newDiscoveriesAlbums = newDiscoveries.map(album => [[album.artist, album.album], album.playcount])
        await imageHandler.downloadAlbumImages(newDiscoveriesAlbums, collectionInfo.info, albumsFolder, true)
        const newDiscoveriesArtists = newDiscoveries.map(album => [album.artist])
        await imageHandler.downloadArtistImages(newDiscoveriesArtists, collectionInfo.info, artistsFolder, true)
      }

      const rankedAlbums = topAlbums.map(([[artist, album]]) => ({ artist, album }))
      const records = [...rankedAlbums, ...hiddenGems, ...newDiscoveries]
      media = wrappedMedia(postSlug, collectionInfo.info, records)
      // Fill gaps after reusing downloaded sleeves and the weekly archive.
      const missingArtists = topArtists.filter(([artist]) => !media.artist(artist).src)
      const missingAlbums = topAlbums.filter(([[artist, album]]) => !media.album(artist, album).src)
      await imageHandler.downloadArtistImages(missingArtists, collectionInfo.info, artistsFolder, true)
      await imageHandler.downloadAlbumImages(missingAlbums, collectionInfo.info, albumsFolder, true)
      blogSections = await featuredContent(skipResearch, featuredAlbums, collectionInfo.info, contentGenerator, media)
    }

    // Generate cover
    console.log('\n🎨 Generating AI cover...')
    const coverOutputPath = path.join(srcAssetsFolder, `wrapped-cover-${year}.png`)

    // Hand the cover generator the top 20 downloaded sleeves in ranked order; it keeps the
    // cleanest ~8 (play rank, colour, and text density), so lettering-heavy sleeves in the
    // top 12 no longer have to be used just because they ranked.
    const albumImagePaths = []
    for (const [[, album]] of topAlbums.slice(0, 20)) {
      const expectedFilename = `${normalizeForFilename(album)}.jpg`
      const imagePath = path.join(albumsFolder, expectedFilename)
      try {
        await fs.access(imagePath)
        albumImagePaths.push(imagePath)
      } catch {
        // Image doesn't exist, skip
      }
    }

    console.log(`  Found ${albumImagePaths.length} top album images for cover generation`)

    if (!process.env.FAL_KEY) {
      throw new Error('FAL_KEY is required for year wrapped cover generation; the old local fallback has been removed.')
    }

    if (albumImagePaths.length < 5) {
      throw new Error(`Year wrapped cover generation requires at least 5 album images; found ${albumImagePaths.length}.`)
    }

    try {
      // Same pipeline as the weekly header (factual summaries, photographic art direction,
      // likeness guards, configured backend) plus the year built into the scene. Writes the
      // full-size hero, a -small copy, and a .json sidecar, and records the run under the
      // "wrapped" history type so later years avoid this one's concept and year treatment.
      await createFALTunesCover(albumImagePaths, coverOutputPath, {
        year,
        seed: new Date(`${year}-12-31`).getTime(),
        width: 1400,
        height: 800,
        dateLabel: `${year}-12-31`,
        recordHistory: true,
        debug: debugMode
      })
      console.log(`✅ AI cover generated: ${coverOutputPath}`)
    } catch (error) {
      throw new Error(`Year wrapped AI cover generation failed and no local fallback is supported: ${error.message}`)
    }

    if (coverOnly) {
      console.log('\n' + '='.repeat(50))
      console.log(`✅ Generated the ${year} Year in Music cover (no post written)`)
      console.log(`🖼️  Cover: ${coverOutputPath}`)
      console.log(`📁 Sleeves: public/assets/${postSlug}/albums/`)
      return
    }

    // Generate title and intro
    console.log('\n📝 Generating title and introduction...')
    const title = `My ${year} Year in Music`
    const description = `A comprehensive look back at my ${year} listening journey - ${insights.basicStats.totalScrobbles.toLocaleString('en-GB')} scrobbles, ${insights.basicStats.uniqueArtists} artists, and countless musical moments.`

    // Render the blog post
    console.log('\n📄 Rendering blog post...')
    await renderWrappedPost({
      postPath,
      year,
      title,
      description,
      insights,
      topArtists,
      topAlbums,
      blogSections,
      media
    })

    console.log('\n' + '='.repeat(50))
    console.log(`✅ Successfully generated ${year} Year in Music Wrapped!`)
    console.log(`📁 Post location: ${postPath}`)
    console.log(`🖼️  Assets: public/assets/${postSlug}/`)

  } catch (error) {
    console.error('\n❌ Error generating year wrapped:', error)
    process.exit(1)
  }
}

function printSummary(insights) {
  console.log('\n' + '='.repeat(50))
  console.log(`📊 ${insights.year} WRAPPED SUMMARY`)
  console.log('='.repeat(50))
  console.log(`\n🎵 Total Scrobbles: ${insights.basicStats.totalScrobbles.toLocaleString('en-GB')}`)
  console.log(`⏱️  Estimated Hours: ${insights.basicStats.estimatedHours.toLocaleString('en-GB')}`)
  console.log(`🎤 Unique Artists: ${insights.basicStats.uniqueArtists}`)
  console.log(`💿 Unique Albums: ${insights.basicStats.uniqueAlbums}`)
  console.log(`📅 Average per day: ${insights.basicStats.avgPerDay}`)

  if (insights.artistOfTheYear) {
    console.log(`\n🏆 Artist of the Year: ${insights.artistOfTheYear.name} (${insights.artistOfTheYear.playcount.toLocaleString('en-GB')} plays)`)
  }
  if (insights.albumOfTheYear) {
    console.log(`🥇 Album of the Year: "${insights.albumOfTheYear.album}" by ${insights.albumOfTheYear.artist}`)
  }
  if (insights.basicStats.peakMonth) {
    console.log(`📈 Peak Month: ${insights.basicStats.peakMonth.month} (${insights.basicStats.peakMonth.totalPlays.toLocaleString('en-GB')} plays)`)
  }
  console.log('')
}

function printLinks(collectionInfo, topArtists, topAlbums) {
  console.log('\n=== Top Artist Links ===')
  for (const [artist] of topArtists.slice(0, 5)) {
    const artistData = lookupArtistData(artist, collectionInfo)
    console.log(`${artist}: ${artistData?.link || 'No link'}`)
  }

  console.log('\n=== Featured Album Links ===')
  for (const [[artist, album]] of topAlbums.slice(0, 5)) {
    const albumData = lookupAlbumData(artist, album, collectionInfo)
    console.log(`${album} by ${artist}: ${albumData?.link || 'No link'}`)
  }
}

async function featuredContent(skipResearch, featuredAlbums, collectionInfo, contentGenerator, media) {
  if (skipResearch) return generateSimpleFeaturedSections(featuredAlbums, media)

  const sections = []

  for (const [[artist, album], playcount] of featuredAlbums) {
    console.log(`  Researching: ${album} by ${artist}...`)
    try {
      const albumData = lookupAlbumData(artist, album, collectionInfo)
      const artistData = lookupArtistData(artist, collectionInfo)

      const collectionContext = {
        genres: albumData?.genres || [],
        release_year: albumData?.original_year || null,
        biography: artistData?.biography || null
      }

      const section = contentGenerator.normalizeHeadings(
        await contentGenerator.researchAlbum(artist, album, collectionContext)
      )
      const enrichedSection = addImagesAndLinksToSection(section, artist, album, media, playcount)
      sections.push(enrichedSection)
    } catch (error) {
      console.error(`  Error researching ${album}: ${error.message}`)
      const fallback = generateFallbackSection(artist, album, playcount)
      const enrichedFallback = addImagesAndLinksToSection(fallback, artist, album, media, playcount)
      sections.push(enrichedFallback)
    }
  }

  return sections.join('\n\n')
}

export function generateSimpleFeaturedSections(featuredAlbums, media) {
  const sections = []

  for (const [[artist, album], playcount] of featuredAlbums) {
    const section = generateFallbackSection(artist, album, playcount)
    const enriched = addImagesAndLinksToSection(section, artist, album, media, playcount)
    sections.push(enriched)
  }

  return sections.join('\n\n')
}

function generateFallbackSection(artist, album, playcount) {
  return `## 🎵 ${album} by ${artist}

### A Year-End Highlight 🎸

With **${playcount.toLocaleString('en-GB')} plays** this year, "${album}" by ${artist} earned its place as one of my most-listened albums. This record showcases the artist's distinctive sound and continues to resonate with each listen.

### Why It Matters 🌟

The impact of this work demonstrates why it became a staple in my rotation throughout the year. Its staying power speaks to the quality of the music and its ability to connect.`
}

function addImagesAndLinksToSection(section, artist, album, media, playcount) {
  const items = [media.album(artist, album), media.artist(artist)]
  const lines = section.split('\n')
  const heading = lines.findIndex(line => line.startsWith('## '))
  // Research can return a trailing emoji or omit it entirely.
  if (heading >= 0) lines[heading] = `## 🎵 ${album} by ${artist}`
  const count = `> **${playcount.toLocaleString('en-GB')} plays**`
  lines.splice(heading + 1, 0, '', count, '', gallery(items))
  const body = [lines.join('\n').trim(), links(items)].filter(Boolean).join('\n\n')
  return `<section class="year-story">\n\n${body}\n\n</section>`
}

export async function renderWrappedPost({
  postPath,
  year,
  title,
  description,
  insights,
  topArtists,
  topAlbums,
  blogSections,
  media
}) {
  // Load template
  const templatePath = path.join(__dirname, 'year-wrapped-template.mdx')
  const template = await fs.readFile(templatePath, 'utf-8')

  // Generate intro section
  const introSection = generateIntroSection(insights)

  // Generate artist of the year section
  const artistOfTheYearSection = generateArtistOfTheYearSection(insights, media)

  // Generate album of the year section
  const albumOfTheYearSection = generateAlbumOfTheYearSection(insights, media)

  const top25ArtistsSection = ranking(topArtists.map(([artist, count]) => ({
    performer: media.artist(artist), count
  })), 'artists')
  const top50AlbumsSection = ranking(topAlbums.map(([[artist, album], count]) => ({
    performer: media.artist(artist), record: media.album(artist, album), count
  })), 'albums')

  // Generate monthly breakdown
  const monthlyBreakdownSection = generateMonthlyBreakdownSection(insights)

  // Generate genre breakdown
  const genreBreakdownSection = generateGenreBreakdownSection(insights)

  // Generate hidden gems section
  const hiddenGemsSection = generateHiddenGemsSection(insights, media)

  // Generate new discoveries section
  const newDiscoveriesSection = generateNewDiscoveriesSection(insights, media)

  // Peak month text
  const peakMonthText = insights.basicStats.peakMonth
    ? `My peak listening month was **${insights.basicStats.peakMonth.month}** with ${insights.basicStats.peakMonth.totalPlays.toLocaleString('en-GB')} scrobbles.`
    : ''

  // Replace all template variables
  const content = template
    .replace(/\{\{title\}\}/g, title)
    .replace(/\{\{description\}\}/g, description)
    .replace(/\{\{pubDate\}\}/g, `${year}-12-31`)
    .replace(/\{\{year\}\}/g, year.toString())
    .replace(/\{\{totalScrobbles\}\}/g, insights.basicStats.totalScrobbles.toLocaleString('en-GB'))
    .replace(/\{\{estimatedHours\}\}/g, insights.basicStats.estimatedHours.toLocaleString('en-GB'))
    .replace(/\{\{uniqueArtists\}\}/g, insights.basicStats.uniqueArtists.toString())
    .replace(/\{\{uniqueAlbums\}\}/g, insights.basicStats.uniqueAlbums.toString())
    .replace(/\{\{estimatedDays\}\}/g, insights.basicStats.estimatedDays.toString())
    .replace(/\{\{avgPerDay\}\}/g, insights.basicStats.avgPerDay.toString())
    .replace(/\{\{peakMonthText\}\}/g, peakMonthText)
    .replace(/\{\{introSection\}\}/g, introSection)
    .replace(/\{\{artistOfTheYearSection\}\}/g, artistOfTheYearSection)
    .replace(/\{\{albumOfTheYearSection\}\}/g, albumOfTheYearSection)
    .replace(/\{\{top25ArtistsSection\}\}/g, top25ArtistsSection)
    .replace(/\{\{top50AlbumsSection\}\}/g, top50AlbumsSection)
    .replace(/\{\{monthlyBreakdownSection\}\}/g, monthlyBreakdownSection)
    .replace(/\{\{genreBreakdownSection\}\}/g, genreBreakdownSection)
    .replace(/\{\{hiddenGemsSection\}\}/g, hiddenGemsSection)
    .replace(/\{\{newDiscoveriesSection\}\}/g, newDiscoveriesSection)
    .replace(/\{\{albumSections\}\}/g, blogSections)

  await fs.writeFile(postPath, content)
  console.log(`  ✓ Blog post written to: ${postPath}`)
}

function generateIntroSection(insights) {
  const { basicStats, artistOfTheYear, listeningAge } = insights

  let intro = `What a year for music! In ${insights.year}, I scrobbled **${basicStats.totalScrobbles.toLocaleString('en-GB')} tracks** across **${basicStats.uniqueArtists} different artists** and **${basicStats.uniqueAlbums} albums**. That's roughly **${basicStats.estimatedHours.toLocaleString('en-GB')} hours** of music - or about **${basicStats.estimatedDays} days** of non-stop listening.`

  // Add average album age if available
  if (listeningAge?.avgYear) {
    const avgAge = insights.year - listeningAge.avgYear
    intro += ` On average, the albums I listened to are **${avgAge} years old**.`
  }

  intro += `\n\n${artistOfTheYear ? artistOfTheYear.description : ''}`

  intro += `\n\nLet’s dive into the numbers and see what made ${insights.year} special.`

  return intro
}

function generateArtistOfTheYearSection(insights, media) {
  const artist = insights.artistOfTheYear
  if (!artist) return 'No artist data available.'

  const performer = media.artist(artist.name)

  let section = `### ${artist.name}

With **${artist.playcount.toLocaleString('en-GB')} plays** (${artist.percentageOfTotal}% of my total listening), ${artist.name} dominated my ${insights.year}.`

  if (artist.dominantMonths.length > 0) {
    section += ` They were my top artist in ${artist.dominantMonths.join(', ')}.`
  }

  return [section, gallery([performer]), links([performer])].filter(Boolean).join('\n\n')
}

function generateAlbumOfTheYearSection(insights, media) {
  const album = insights.albumOfTheYear
  if (!album) return 'No album data available.'

  const items = [media.album(album.artist, album.album), media.artist(album.artist)]

  let section = `### "${album.album}" by ${album.artist}

This album earned the top spot with **${album.playcount.toLocaleString('en-GB')} plays** (${album.percentageOfTotal}% of my listening).`

  if (album.dominantMonths.length > 0) {
    section += ` It was my most-played album in ${album.dominantMonths.join(', ')}.`
  }

  const cover = items[0].src ? gallery(items) : ''
  return [section, cover, links(items)].filter(Boolean).join('\n\n')
}

function generateMonthlyBreakdownSection(insights) {
  const { listeningPatterns } = insights
  const months = listeningPatterns.monthlyBreakdown

  let section = `**Most active month:** ${listeningPatterns.mostActiveMonth.month} (${listeningPatterns.mostActiveMonth.totalPlays.toLocaleString('en-GB')} plays)\n\n`
  section += `**Quietest month:** ${listeningPatterns.leastActiveMonth.month} (${listeningPatterns.leastActiveMonth.totalPlays.toLocaleString('en-GB')} plays)\n\n`
  section += `**Best quarter:** ${listeningPatterns.topQuarter.name} (${listeningPatterns.topQuarter.plays.toLocaleString('en-GB')} plays)`

  // Include table for accessibility
  section += '\n\n<details>\n<summary>View monthly data as table</summary>\n\n'
  section += '| Month | Plays | Above Average |\n'
  section += '|-------|------:|:-------------:|\n'
  for (const month of months) {
    const indicator = month.isAboveAverage ? '✓' : ''
    section += `| ${month.month} | ${month.plays.toLocaleString('en-GB')} | ${indicator} |\n`
  }
  section += '\n</details>'

  return section
}

function generateGenreBreakdownSection(insights) {
  const genres = insights.genreBreakdown

  if (genres.length === 0) {
    return 'Genre data not available for this year.'
  }

  let section = 'My top genres by plays and share of the year, based on album metadata from my collection.\n\n'

  for (const genre of genres) {
    section += `- **${genre.rank}. ${genre.genre}** - ${genre.plays.toLocaleString('en-GB')} plays (${genre.percentage}%)\n`
  }
  return section.trimEnd()
}

function generateHiddenGemsSection(insights, media) {
  return shelf(insights.hiddenGems, media) || 'No hidden gems identified this year.'
}

function generateNewDiscoveriesSection(insights, media) {
  const discoveries = shelf(insights.newDiscoveries, media)
  return discoveries
    ? `These albums were released in ${insights.year} and made their way into my rotation:\n\n${discoveries}`
    : `No albums released in ${insights.year} made it into my top 100 this year.`
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) main()
