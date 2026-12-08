// Registry of generic image-generation backends. Each backend exports { id, label, generate }
// (plus maxInputImages, the most reference images it accepts) and is interchangeable:
// generate({ imageUrls, prompt, seed, debug, ...modelOptions }) returns { imageUrl, model }.
// Reusable by any flow that needs to swap image models behind a switch. Every backend here
// composes from multiple references; images are never sent through a second image-to-image
// pass, which reliably degraded the album motifs.
import * as nanoBanana from './nano-banana.js'
import * as nanoBananaPro from './nano-banana-pro.js'
import * as nanoBanana3 from './nano-banana-3.js'
import * as gptImage2 from './gpt-image-2.js'
import * as gptImage25 from './gpt-image-2-5.js'
import * as gptImage26 from './gpt-image-2-6.js'

export const BACKENDS = {
  [nanoBanana.id]: nanoBanana,
  [nanoBananaPro.id]: nanoBananaPro,
  [nanoBanana3.id]: nanoBanana3,
  [gptImage2.id]: gptImage2,
  [gptImage25.id]: gptImage25,
  [gptImage26.id]: gptImage26
}

// Map loose input to a known backend id (e.g. "gpt", "gpt-image2" -> "gpt-image-2",
// "gpt-image-2.5" -> "gpt-image-2-5"). Punctuation is stripped first, so the 2.5 and 2.6
// families are recognised by the "25" / "26" left behind.
export function normalizeBackendId(value) {
  const key = String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  if (key.startsWith('gpt')) {
    if (key.includes('26')) return gptImage26.id
    if (key.includes('25')) return gptImage25.id
    return gptImage2.id
  }
  if (key.includes('nanobanana3') || key === 'nb3') return nanoBanana3.id
  if (key.startsWith('nanobananapro') || key === 'nbpro') return nanoBananaPro.id
  if (key.startsWith('nano')) return nanoBanana.id
  return value || ''
}

// Resolve a backend by id (loose matching). Returns null for unknown ids so callers can decide
// on their own default.
export function getBackend(value) {
  return BACKENDS[normalizeBackendId(value)] || null
}
