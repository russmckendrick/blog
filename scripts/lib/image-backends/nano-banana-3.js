import { fal } from '@fal-ai/client'
import { isContentPolicyViolation } from '../fal-content-policy.js'

// Generic FAL Google Nano Banana 3 edit backend. Identity-preserving multi-reference image
// editing with configurable resolution (1K-8K) and thinking level (minimal/medium/high).
export const id = 'nano-banana-3'
export const label = 'Nano Banana 3'

// Accepts up to 14 reference images for weekly album covers and artist portraits.
export const maxInputImages = 14

const RESOLUTIONS = ['1K', '2K', '4K', '8K']
const DEFAULT_RESOLUTION = '2K'
const THINKING_LEVELS = ['minimal', 'medium', 'high']
const DEFAULT_THINKING_LEVEL = 'high'

function runModel(modelName, input, debug) {
  return fal.subscribe(modelName, {
    input,
    logs: debug,
    onQueueUpdate: update => {
      if (debug && update.status === 'IN_PROGRESS') {
        update.logs?.map(log => log.message).forEach(message => console.log(`  [FAL] ${message}`))
      }
    }
  })
}

function resolveSafetyTolerance(value) {
  const parsed = Number(value)
  return String(Number.isInteger(parsed) && parsed >= 1 && parsed <= 6 ? parsed : 5)
}

function resolveResolution(value) {
  const requested = String(value || '').trim().toUpperCase()
  if (RESOLUTIONS.includes(requested)) return requested
  if (requested) console.warn(`  Unknown Nano Banana 3 resolution "${value}"; using "${DEFAULT_RESOLUTION}"`)
  return DEFAULT_RESOLUTION
}

function resolveThinkingLevel(value) {
  const requested = String(value || '').trim().toLowerCase()
  if (THINKING_LEVELS.includes(requested)) return requested
  if (requested) console.warn(`  Unknown Nano Banana 3 thinking level "${value}"; using "${DEFAULT_THINKING_LEVEL}"`)
  return DEFAULT_THINKING_LEVEL
}

export function buildInput({
  imageUrls,
  prompt,
  seed,
  aspectRatio = '16:9',
  resolution,
  safetyTolerance,
  thinkingLevel
}) {
  return {
    prompt,
    image_urls: imageUrls,
    aspect_ratio: aspectRatio,
    resolution: resolveResolution(resolution || process.env.NANO_BANANA_3_RESOLUTION),
    output_format: 'png',
    num_images: 1,
    safety_tolerance: resolveSafetyTolerance(safetyTolerance ?? process.env.NANO_BANANA_3_SAFETY_TOLERANCE),
    limit_generations: true,
    enable_web_search: false,
    enable_image_search: false,
    thinking_level: resolveThinkingLevel(thinkingLevel || process.env.NANO_BANANA_3_THINKING_LEVEL),
    seed
  }
}

// Build the Nano Banana 3 input and call the model. Content-policy errors are re-thrown so
// the caller can retry with alternate inputs or a fallback backend; other failures use an
// explicitly configured fallback model when set.
export async function generate(options) {
  const input = buildInput(options)
  const modelName = process.env.NANO_BANANA_3_MODEL || 'google/nano-banana-3/edit'
  const fallbackModelName = process.env.NANO_BANANA_3_FALLBACK_MODEL || ''

  try {
    const result = await runModel(modelName, input, options.debug)
    const imageUrl = result.data?.images?.[0]?.url
    if (!imageUrl) throw new Error('FAL.ai returned no image URL')
    return { imageUrl, model: modelName }
  } catch (error) {
    if (isContentPolicyViolation(error)) throw error

    if (fallbackModelName && fallbackModelName !== modelName) {
      console.warn(`  Primary FAL model failed; retrying with fallback model ${fallbackModelName}`)
      const result = await runModel(fallbackModelName, input, options.debug)
      const imageUrl = result.data?.images?.[0]?.url
      if (!imageUrl) throw new Error('FAL.ai returned no image URL')
      return { imageUrl, model: fallbackModelName }
    }

    throw error
  }
}
