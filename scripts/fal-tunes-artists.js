import 'dotenv/config'
import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { fal } from '@fal-ai/client'
import {
  saveGeneratedImage,
  isContentPolicyViolation,
  humanizeImageName
} from './fal-tunes-cover.js'
import { ConfigLoader } from './lib/config-loader.js'
import { getBackend, BACKENDS } from './lib/image-backends/index.js'
import { appendHistory, recentConcepts, writeSidecar } from './lib/tunes-image-history.js'
import {
  applyArtistReuseRule,
  displayNameFor,
  recentlyUsedArtists,
  recordArtistUsage,
  DEFAULT_REUSE_WEEKS
} from './lib/tunes-artist-usage.js'
import {
  artistCloseUpBox,
  isCastableArtist,
  buildArtistGenerationPrompt,
  designArtistArtDirection,
  summarizeArtistPhotos
} from './lib/tunes-artist-art-direction.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PROJECT_ROOT = path.resolve(__dirname, '..')

const DEFAULT_BACKEND = 'nano-banana-pro'
const MIN_TIMESTAMP_SEED = 604800000

// Resolve the image backend: explicit option first, then the tunes-config.yaml switch, then the
// default. Unknown ids warn and fall back. The backends themselves live in lib/image-backends/
// and are generic - only the config key and default below are artist-portrait specific.
async function resolveBackend(explicit) {
  let requested = explicit
  if (!requested) {
    try {
      const config = new ConfigLoader()
      await config.load()
      requested = config.getArtistPortraitBackend()
    } catch {
      requested = DEFAULT_BACKEND
    }
  }

  const backend = getBackend(requested)
  if (backend && (backend.maxInputImages ?? 1) > 1) return backend

  if (backend) {
    console.warn(`  Backend "${backend.id}" only accepts one input image and cannot compose a group; falling back to ${DEFAULT_BACKEND}`)
  } else {
    console.warn(`  Unknown image backend "${requested}"; falling back to ${DEFAULT_BACKEND}`)
  }
  return BACKENDS[DEFAULT_BACKEND]
}

async function resolveHistorySize() {
  try {
    const config = new ConfigLoader()
    await config.load()
    return config.getCoverHistorySize()
  } catch {
    return 8
  }
}

// How many weeks an artist is benched for after appearing in a portrait.
// Precedence: env -> explicit option -> tunes-config.yaml -> code default. Zero disables
// the rule entirely.
// Resolve the backend to switch to when the primary refuses on a content-policy violation.
// Precedence: explicit option -> env -> tunes-config.yaml -> default (nano-banana-pro, when it
// is not already primary). "none"/"off"/"" disables it. Portraits are real-person likenesses,
// which the GPT backends moderate hardest, so the weekly run should degrade to a more
// permissive model rather than failing the whole post.
async function resolveFallbackBackend(primaryBackend, explicit) {
  let requested = explicit ?? process.env.TUNES_ARTIST_PORTRAIT_FALLBACK_BACKEND
  if (requested == null) {
    try {
      const config = new ConfigLoader()
      await config.load()
      requested = config.getArtistPortraitFallbackBackend()
    } catch {
      requested = undefined
    }
  }

  if (requested == null) {
    requested = primaryBackend.id === DEFAULT_BACKEND ? '' : DEFAULT_BACKEND
  }

  const normalized = String(requested).trim().toLowerCase()
  if (!normalized || normalized === 'none' || normalized === 'off') return null

  const backend = getBackend(requested)
  if (!backend) {
    console.warn(`  Unknown artist portrait fallback backend "${requested}"; disabling fallback`)
    return null
  }
  if ((backend.maxInputImages ?? 1) <= 1) {
    console.warn(`  Artist portrait fallback backend "${backend.id}" cannot compose a group; disabling fallback`)
    return null
  }

  return backend.id === primaryBackend.id ? null : backend
}

async function resolveReuseWeeks(options) {
  const fromEnv = process.env.TUNES_ARTIST_REUSE_WEEKS
  if (fromEnv !== undefined && fromEnv !== '') {
    const value = Number(fromEnv)
    if (Number.isFinite(value) && value >= 0) return value
  }
  if (Number.isFinite(options.reuseWeeks) && options.reuseWeeks >= 0) return options.reuseWeeks

  try {
    const config = new ConfigLoader()
    await config.load()
    return config.getArtistReuseWeeks()
  } catch {
    return DEFAULT_REUSE_WEEKS
  }
}

// Resolve the largest cast (featureCount), the size a thin week shrinks towards (minCount), and
// how many candidates to upload.
// Precedence: env -> explicit option -> tunes-config.yaml -> code default. The config tier
// matters: the weekly generator passes options explicitly, but the regenerate harness and
// direct CLI runs do not, and they must still honour settings.artist_portrait_inputs.
async function resolveCastCounts(options) {
  let configInputs
  let configMinInputs
  let configCandidates
  try {
    const config = new ConfigLoader()
    await config.load()
    configInputs = config.getArtistPortraitInputs()
    configMinInputs = config.getArtistPortraitMinInputs()
    configCandidates = config.getArtistPortraitCandidates()
  } catch {
    // fall through to code defaults
  }

  const featureCount = Number(process.env.TUNES_ARTIST_PORTRAIT_INPUTS || options.inputs || configInputs || 4)
  const minCount = Number(process.env.TUNES_ARTIST_PORTRAIT_MIN_INPUTS || options.minInputs || configMinInputs || 4)

  return {
    featureCount,
    minCount: Math.max(1, Math.min(featureCount, minCount)),
    candidateCount: Number(process.env.TUNES_ARTIST_PORTRAIT_CANDIDATES || options.candidates || configCandidates || 12)
  }
}

// The portrait PNG lives in public/assets/, which Astro deploys verbatim - a sidecar next
// to it would publish the run metadata (prompts, casting inputs) at a live URL. Mirror it
// into src/assets/<same subpath> instead, beside the cover's sidecar; outputs anywhere else
// keep the sidecar alongside the image.
function sidecarTargetFor(outputPath) {
  const publicAssets = path.join(PROJECT_ROOT, 'public', 'assets') + path.sep
  if (outputPath.startsWith(publicAssets)) {
    return path.join(PROJECT_ROOT, 'src', 'assets', outputPath.slice(publicAssets.length))
  }
  return outputPath
}

function buildSourceReferences(imagePaths) {
  return imagePaths.map((imagePath, index) => ({
    source: index + 1,
    filename: path.basename(imagePath),
    artist: humanizeImageName(imagePath)
  }))
}

// The week a run belongs to. Callers pass dateLabel; direct CLI runs fall back to the seed,
// which the weekly and regenerate paths both set to the week's timestamp.
function weekDateFor(dateLabel, seed) {
  if (dateLabel) return dateLabel
  if (Number.isFinite(seed) && seed >= MIN_TIMESTAMP_SEED) return new Date(seed).toISOString().slice(0, 10)
  return ''
}

// Usage tracking follows the image, not the --record flag: if a run overwrote the week's
// real portrait then the tracked cast has to match what is now in the archive, otherwise
// later weeks bench artists who are no longer there. Throwaway outputs (--output=/tmp/...,
// testing mode) leave the record alone.
function writesCanonicalPortrait(outputPath) {
  return outputPath.startsWith(path.join(PROJECT_ROOT, 'public', 'assets') + path.sep)
}

// Unlike the album cover upload, never centre-crop - that slices heads off. Fit the whole
// portrait inside a square and let the model keep the full face.
async function uploadArtistImages(imagePaths, debug = false) {
  const urls = []

  for (const imagePath of imagePaths) {
    const buffer = await sharp(imagePath)
      .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true, kernel: sharp.kernel.lanczos3 })
      .jpeg({ quality: 92 })
      .toBuffer()

    const file = new File([buffer], path.basename(imagePath), { type: 'image/jpeg' })
    const url = await fal.storage.upload(file)
    urls.push(url)

    if (debug) {
      console.log(`    Uploaded ${path.basename(imagePath)} -> ${url}`)
    }
  }

  return urls
}

// A cast member who is only part of their photo (one face in a band shot) is sent as a padded
// crop cut from the original file, so the image model gets that face at full size instead of a
// fraction of a 1024px frame shared with the rest of the band.
const CLOSE_UP_SIZE = 1024
const MIN_CLOSE_UP_PIXELS = 96

async function uploadArtistCloseUp(imagePath, box, debug = false) {
  const { width = 0, height = 0 } = await sharp(imagePath).metadata()
  const left = Math.floor(box[0] * width)
  const top = Math.floor(box[1] * height)
  const cropWidth = Math.min(width - left, Math.ceil((box[2] - box[0]) * width))
  const cropHeight = Math.min(height - top, Math.ceil((box[3] - box[1]) * height))
  if (cropWidth < MIN_CLOSE_UP_PIXELS || cropHeight < MIN_CLOSE_UP_PIXELS) return null

  const buffer = await sharp(imagePath)
    .extract({ left, top, width: cropWidth, height: cropHeight })
    .resize(CLOSE_UP_SIZE, CLOSE_UP_SIZE, { fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .jpeg({ quality: 92 })
    .toBuffer()
  const name = `closeup-${path.basename(imagePath)}`
  const url = await fal.storage.upload(new File([buffer], name, { type: 'image/jpeg' }))
  if (debug) console.log(`    Uploaded close-up ${name} (${cropWidth}x${cropHeight}) -> ${url}`)
  return url
}

async function createFALArtistPortrait(imagePaths, outputPath, options = {}) {
  const {
    width = 1400,
    height = 800,
    seed = Date.now(),
    debug = process.env.DEBUG_COLLAGE === '1',
    recordHistory = false
  } = options

  const falKey = process.env.FAL_KEY
  if (!falKey) {
    throw new Error('FAL_KEY environment variable is required for artist portrait generation')
  }
  fal.config({ credentials: falKey })

  const { featureCount, minCount, candidateCount } = await resolveCastCounts(options)
  const historySize = await resolveHistorySize()
  // Only weeks before this one, so a regenerated portrait does not read later weeks as recent.
  const avoidConcepts = await recentConcepts('artist', historySize, undefined, { before: options.dateLabel || '' })
  if (debug) {
    if (options.hint) console.log(`  Author's steer: ${options.hint}`)
    if (avoidConcepts.length > 0) console.log(`  Avoiding recent concepts: ${avoidConcepts.join(' | ')}`)
  }

  // De-duplicate, keep play-rank order.
  const seen = new Set()
  const uniquePaths = []
  for (const imagePath of imagePaths) {
    const key = path.basename(imagePath).toLowerCase().replace(/[^a-z0-9]/g, '')
    if (!seen.has(key)) {
      seen.add(key)
      uniquePaths.push(imagePath)
    }
  }

  if (uniquePaths.length === 0) {
    throw new Error('No artist images provided for portrait generation')
  }

  const primaryBackend = await resolveBackend(options.backend)
  const fallbackBackend = await resolveFallbackBackend(primaryBackend, options.fallbackBackend)
  const backendChain = fallbackBackend ? [primaryBackend, fallbackBackend] : [primaryBackend]

  // Bench anyone who already fronted a portrait in the last few weeks. Play rank alone kept
  // handing the art director the same heavy rotation, so the filter runs before the candidate
  // slice - a benched artist should not even occupy a casting slot.
  const reuseWeeks = await resolveReuseWeeks(options)
  const weekDate = weekDateFor(options.dateLabel, seed)
  let eligiblePaths = uniquePaths
  let reuseReport = null

  if (reuseWeeks > 0 && weekDate) {
    const recentlyUsed = await recentlyUsedArtists(weekDate, reuseWeeks)
    if (recentlyUsed.size > 0) {
      reuseReport = applyArtistReuseRule({
        imagePaths: uniquePaths,
        recentlyUsed,
        minimum: minCount
      })
      eligiblePaths = reuseReport.imagePaths

      const benched = [...reuseReport.stillBlocked, ...reuseReport.relaxed]
      if (benched.length > 0) {
        console.log(`  Reuse rule (${reuseWeeks}-week): benched ${benched.length} recently used artist(s)`)
        if (debug) {
          for (const item of benched) {
            console.log(`    - ${item.name} (used ${item.week}, ${item.weeksAgo} week(s) ago)`)
          }
        }
      }
      // A thin week can bench almost everyone. Say so out loud rather than silently
      // producing a portrait that breaks the rule the run is supposed to enforce.
      if (reuseReport.relaxed.length > 0) {
        const names = reuseReport.relaxed.map(item => `${item.name} (${item.week})`).join(', ')
        console.warn(`  ⚠ Only ${reuseReport.imagePaths.length - reuseReport.relaxed.length} unused artist(s) available; relaxing the rule for the least recently used: ${names}`)
      }
    }
  } else if (debug && reuseWeeks <= 0) {
    console.log('  Reuse rule disabled (artist_portrait_reuse_weeks is 0)')
  }

  if (eligiblePaths.length === 0) {
    throw new Error('No eligible artist images left after applying the reuse rule')
  }

  // Upload a wider candidate pool for factual analysis, then let the separate art-direction
  // stage cast the most interesting subset. The image backend anchors on every reference it
  // is handed, so only the cast's references and the one location photo reach the final call.
  const candidatePaths = eligiblePaths.slice(0, Math.max(1, candidateCount))
  if (debug) {
    console.log(`  Image backend: ${backendChain.map(b => `${b.label} (${b.id})`).join(' -> ')}`)
  }

  const candidateUrls = await uploadArtistImages(candidatePaths, debug)
  const sourceReferences = buildSourceReferences(candidatePaths)
  const artistSummaries = await summarizeArtistPhotos({
    imageUrls: candidateUrls,
    sourceReferences,
    debug
  })
  // The cast fills up to featureCount only with artists whose face is large enough to copy. A
  // week short of those shrinks towards minCount, and only below that does the art-direction
  // stage let a tiny face back in.
  const usableFaces = artistSummaries.filter(isCastableArtist).length
  const castSize = Math.min(
    candidatePaths.length,
    Math.max(1, featureCount),
    Math.max(minCount, usableFaces)
  )
  console.log(`  Casting ${castSize} from ${candidatePaths.length} candidate photo(s), ${usableFaces} with a usable face`)

  const artDirection = await designArtistArtDirection({
    artistSummaries,
    sourceReferences,
    imageUrls: candidateUrls,
    featureCount: castSize,
    hint: options.hint,
    avoidConcepts,
    debug
  })
  if (debug) {
    const locationPath = candidatePaths[artDirection.locationSource - 1]
    console.log(
      `  Location anchor: source ${artDirection.locationSource} (${path.basename(locationPath || 'unknown')})`
    )
    console.log(`    Setting: ${artDirection.locationSetting}`)
    console.log(`    Evidence: ${artDirection.locationEvidence}`)
  }

  // Resolve the cast: map selected source numbers back to candidates. The location photo is a
  // separate, setting-only reference and does not have to supply a cast member.
  const bySource = new Map(candidatePaths.map((p, i) => [
    i + 1,
    { source: i + 1, path: p, url: candidateUrls[i] }
  ]))
  let cast = artDirection.selection
    .map(source => bySource.get(source))
    .filter(Boolean)
    .slice(0, castSize)
  if (cast.length === 0) {
    cast = candidatePaths.slice(0, castSize).map((p, i) => ({
      source: i + 1,
      path: p,
      url: candidateUrls[i]
    }))
  }

  const locationUrl = candidateUrls[artDirection.locationSource - 1] || candidateUrls[0]
  const summaryBySource = new Map(artistSummaries.map(summary => [summary.source, summary]))
  for (const item of cast) {
    const box = artistCloseUpBox(summaryBySource.get(item.source))
    if (!box) continue
    try {
      const closeUpUrl = await uploadArtistCloseUp(item.path, box, debug)
      if (closeUpUrl) {
        item.url = closeUpUrl
        item.closeUp = box.map(value => Number(value.toFixed(3)))
      }
    } catch (error) {
      console.warn(`  Could not crop ${path.basename(item.path)} to its cast member; sending the whole photo: ${error.message}`)
    }
  }

  if (debug) {
    console.log(`  Cast ${cast.length} artist photo(s):`)
    cast.forEach((item, index) => {
      console.log(`    ${index + 1}. ${path.basename(item.path)}${item.closeUp ? ' (close-up crop)' : ''}`)
    })
  }

  // Each attempt drops one more cast member, so a content-policy refusal can retry with a
  // smaller, simpler group rather than failing outright. Upload and casting are already done.
  const attemptSets = []
  for (let count = cast.length; count >= Math.min(2, cast.length); count--) {
    attemptSets.push(cast.slice(0, count))
  }

  // Try each backend in turn. Within a backend, content-policy refusals retry with a smaller
  // cast; once those are exhausted we drop to the next backend (typically the more permissive
  // nano-banana-pro) rather than failing the whole post. Non-policy errors throw at once.
  for (let b = 0; b < backendChain.length; b++) {
    const backend = backendChain[b]
    const isLastBackend = b === backendChain.length - 1
    if (b > 0) {
      console.warn(`  ${backendChain[b - 1].label} refused all attempts; falling back to ${backend.label}`)
    }
    for (let attempt = 0; attempt < attemptSets.length; attempt++) {
      const attemptCast = attemptSets[attempt]

      try {
        if (debug) {
          console.log(`  Attempt ${attempt + 1} (${backend.label}): generating group portrait from ${attemptCast.length} cast photos`)
        }

        const imageUrls = [...attemptCast.map(item => item.url), locationUrl]
        const selectedSources = attemptCast.map(item => item.source)
        const prompt = buildArtistGenerationPrompt(artDirection, selectedSources)

        if (debug) {
          console.log(`  Prompt: ${prompt}`)
        }

        const { imageUrl, model } = await backend.generate({ imageUrls, prompt, seed, debug })

        const saved = await saveGeneratedImage(imageUrl, outputPath, width, height, debug)
        console.log(`  Created tunes artist portrait (${backend.label}) from ${attemptCast.length} artist photos`)
        console.log(`    Direction: ${artDirection.creativeDirection}`)
        console.log(`    Full:  ${saved.outputPath}`)
        console.log(`    Small: ${saved.smallOutputPath}`)

        const castNames = attemptCast.map(item => displayNameFor(item.path))
        const runRecord = {
          version: 2,
          date: weekDate,
          type: 'artist',
          lane: null,
          lighting: null,
          shootDirection: null,
          colourTreatment: null,
          concept: artDirection.concept,
          creativeDirection: artDirection.creativeDirection,
          scene: artDirection.scene,
          locationSource: artDirection.locationSource,
          locationSetting: artDirection.locationSetting,
          locationEvidence: artDirection.locationEvidence,
          locationReference: attemptCast.length + 1,
          locationInput: path.basename(bySource.get(artDirection.locationSource)?.path || ''),
          cast: artDirection.cast,
          selection: artDirection.selection,
          palette: artDirection.palette,
          mood: artDirection.mood,
          artistSummaries,
          hint: options.hint || null,
          composeBackend: backend.id,
          model,
          prompt,
          reuseWeeks,
          reuseBlocked: reuseReport ? reuseReport.stillBlocked.map(item => ({ artist: item.name, lastUsed: item.week })) : [],
          reuseRelaxed: reuseReport ? reuseReport.relaxed.map(item => ({ artist: item.name, lastUsed: item.week })) : [],
          inputs: attemptCast.map(item => path.basename(item.path)),
          closeUps: Object.fromEntries(
            attemptCast.filter(item => item.closeUp).map(item => [path.basename(item.path), item.closeUp])
          )
        }

        try {
          const sidecarPath = await writeSidecar(sidecarTargetFor(outputPath), runRecord)
          if (debug) console.log(`  Wrote run sidecar: ${sidecarPath}`)
          if (recordHistory) await appendHistory(runRecord)
          if (weekDate && writesCanonicalPortrait(outputPath)) {
            await recordArtistUsage(weekDate, castNames)
            if (debug) console.log(`  Recorded cast for ${weekDate}: ${castNames.join(', ')}`)
          }
        } catch (error) {
          console.warn(`  Could not record portrait metadata: ${error.message}`)
        }

        return {
          ...saved,
          selectedImages: attemptCast.map(item => item.path),
          imageUrl,
          model,
          backend: backend.id,
          creativeDirection: artDirection.creativeDirection,
          concept: artDirection.concept,
          locationSource: artDirection.locationSource,
          locationSetting: artDirection.locationSetting,
          locationEvidence: artDirection.locationEvidence,
          locationInput: bySource.get(artDirection.locationSource)?.path || '',
          artistSummaries,
          mode: 'summaries_to_prompt',
          prompt
        }
      } catch (error) {
        if (isContentPolicyViolation(error)) {
          if (attempt < attemptSets.length - 1) {
            console.warn(`  Content policy violation on attempt ${attempt + 1} (${backend.label}); retrying with a smaller group`)
            continue
          }
          // Exhausted the attempt sets on this backend - hand off to the next one if we have it.
          if (!isLastBackend) break
        }

        let message = error.message
        if (error.body) message += `\nResponse body: ${JSON.stringify(error.body, null, 2)}`
        throw new Error(`Artist portrait generation failed using ${backend.label}: ${message}`)
      }
    }
  }

  throw new Error('Artist portrait generation failed after all attempts')
}

function parseArgs(args) {
  const options = {
    input: null,
    output: null,
    width: 1400,
    height: 800,
    seed: null,
    hint: null,
    reuseWeeks: null,
    record: false,
    debug: false,
    help: false
  }

  for (const arg of args) {
    if (arg === '--help' || arg === '-h') options.help = true
    else if (arg === '--debug' || arg === '-d') options.debug = true
    else if (arg === '--record') options.record = true
    else if (arg.startsWith('--input=')) options.input = arg.slice('--input='.length)
    else if (arg.startsWith('--output=')) options.output = arg.slice('--output='.length)
    else if (arg.startsWith('--width=')) options.width = Number(arg.slice('--width='.length))
    else if (arg.startsWith('--height=')) options.height = Number(arg.slice('--height='.length))
    else if (arg.startsWith('--seed=')) options.seed = Number(arg.slice('--seed='.length))
    else if (arg.startsWith('--hint=')) options.hint = arg.slice('--hint='.length)
    else if (arg.startsWith('--reuse-weeks=')) options.reuseWeeks = Number(arg.slice('--reuse-weeks='.length))
    else if (!arg.startsWith('--') && !options.input) options.input = arg
    else if (!arg.startsWith('--') && !options.output) options.output = arg
    else throw new Error(`Unknown argument: ${arg}`)
  }

  return options
}

async function findLatestArtistsFolder() {
  const publicAssetsDir = path.join(PROJECT_ROOT, 'public', 'assets')
  const entries = await fs.readdir(publicAssetsDir, { withFileTypes: true })
  const latest = entries
    .filter(entry => entry.isDirectory() && entry.name.endsWith('-listened-to-this-week'))
    .map(entry => entry.name)
    .sort()
    .reverse()[0]

  return latest ? path.join(publicAssetsDir, latest, 'artists') : null
}

// A direct CLI run has no --week, but its input folder almost always names one
// (public/assets/2026-04-20-listened-to-this-week/artists). Recover the date from there so
// the reuse rule looks at the right window instead of defaulting to today.
function weekFromInputFolder(inputFolder) {
  const match = inputFolder.match(/(\d{4}-\d{2}-\d{2})-listened-to-this-week/)
  return match ? match[1] : null
}

async function readInputImages(inputFolder) {
  const files = await fs.readdir(inputFolder)
  return files
    .filter(file => /\.(jpg|jpeg|png|webp)$/i.test(file) && !file.endsWith('.meta'))
    .sort((a, b) => a.localeCompare(b))
    .map(file => path.join(inputFolder, file))
}

function showHelp() {
  console.log(`
Tunes Artist Portrait Generator

Creates one photorealistic group portrait for weekly tunes posts from the downloaded
artist photos, keeping each artist recognisable from their reference image.

Usage:
  node scripts/fal-tunes-artists.js --input=<artists-folder> --output=<portrait.png> [options]
  node scripts/fal-tunes-artists.js <artists-folder> <portrait.png> [options]

Options:
  --output=<path>     Output PNG path (also writes <name>-small.png and <name>.json)
  --width=<px>        Small output width (default: 1400)
  --height=<px>       Small output height (default: 800)
  --seed=<number>     Image backend seed
  --hint=<string>     Optional author steer for the AI art director
  --reuse-weeks=<n>   Weeks an artist is benched for after being cast (default: the
                      settings.artist_portrait_reuse_weeks value, 6; 0 disables)
  --record            Append this run to scripts/.tunes-image-history.json (the
                      weekly generator records automatically; manual runs opt in)
  --debug, -d         Verbose output
  --help, -h          Show this help

Notes:
  - Requires FAL_KEY.
  - Requires OPENAI_API_KEY for factual photo research. Artist research fails closed
    after one retry; set TUNES_ARTIST_ALLOW_DEGRADED_SUMMARIES=1 only to explicitly
    allow filename-based fallback summaries.
  - Uses two separate OpenAI passes when OPENAI_API_KEY is available: factual photo
    summaries first, then casting and photographic art direction using those findings
    plus the candidate photos to anchor the scene to their strongest visible location.
  - OPENAI_TUNES_ARTIST_SUMMARY_MODEL and OPENAI_TUNES_ARTIST_DIRECTION_MODEL can
    override the two prompt stages; OPENAI_TUNES_ARTIST_MODEL is their shared fallback.
  - Uploads the top TUNES_ARTIST_PORTRAIT_CANDIDATES artists (default 12) as casting
    options, then features up to TUNES_ARTIST_PORTRAIT_INPUTS of them (6 in config) - only
    the cast is rendered. A week short of fresh, usable faces shrinks towards
    TUNES_ARTIST_PORTRAIT_MIN_INPUTS (default 4) rather than relaxing the reuse rule.
  - The place and the people are chosen separately: the photo with the strongest location
    is attached as a setting-only reference, the cast comes from photos whose face is
    large enough to copy, and a cast member who is one face in a band shot is sent as a
    close crop of that person.
  - Artists cast in the previous artist_portrait_reuse_weeks weeks (default 6, env
    TUNES_ARTIST_REUSE_WEEKS) are dropped from the candidate pool before casting, using
    scripts/.tunes-artist-usage.json. A week with too few unused artists relaxes the rule
    least-recently-used first and warns. Runs that write the week's real portrait update
    the usage file; throwaway --output paths do not.
  - The image backend (nano-banana-3, gpt-image-2-6, gpt-image-2-5, nano-banana-pro, gpt-image-2,
    or nano-banana) is chosen by settings.artist_portrait_backend in scripts/tunes-config.yaml. On a
    content-policy refusal the generator retries with a smaller cast, then drops to the
    fallback backend (settings.artist_portrait_fallback_backend, env
    TUNES_ARTIST_PORTRAIT_FALLBACK_BACKEND, "none" to disable).
`)
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  if (options.help) {
    showHelp()
    return
  }

  const defaultInputFolder = options.input || await findLatestArtistsFolder()
  if (!defaultInputFolder) {
    throw new Error('No input folder supplied and no listened-to-this-week artists folder found')
  }
  const inputFolder = path.resolve(defaultInputFolder)

  const outputPath = path.resolve(options.output || path.join(PROJECT_ROOT, 'test-output', 'tunes-artists.png'))
  const imagePaths = await readInputImages(inputFolder)
  if (imagePaths.length === 0) {
    throw new Error(`No artist images found in ${inputFolder}`)
  }

  console.log('Generating tunes artist portrait')
  console.log(`  Input: ${inputFolder}`)
  console.log(`  Output: ${outputPath}`)

  const weekFromFolder = weekFromInputFolder(inputFolder)
  await createFALArtistPortrait(imagePaths, outputPath, {
    width: options.width,
    height: options.height,
    seed: options.seed || (weekFromFolder ? new Date(weekFromFolder).getTime() : Date.now()),
    hint: options.hint,
    reuseWeeks: options.reuseWeeks,
    dateLabel: weekFromFolder,
    recordHistory: options.record,
    debug: options.debug
  })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error(`Error: ${error.message}`)
    process.exit(1)
  })
}

export {
  createFALArtistPortrait,
  resolveFallbackBackend
}
