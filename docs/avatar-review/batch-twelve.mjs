import { pixelFaces } from './pixel-faces.mjs'
import { portrait, gleam, glint } from './portrait-tools.mjs'
import { sleeve, bin } from './record-browsing.mjs'
import { newspaper } from './newspaper.mjs'

const pixil = portrait('Doomguy', 'Checking both sides, then flashing a grin',
  'Seven front-facing expressions adapted from the clean top row of the supplied Doomguy sheet. The glasses, head and shirt stay still.', [630, 523, 240], pixelFaces)

const classic = portrait('Classic', 'A quick wink to the viewer',
  'The right eye winks as a small reflection crosses the opposite lens.', [630, 465, 246], {
    eyes: [[438, 445, 137, 41]],
    face: gleam(702, 409, 154, 113),
    css: glint
  })

export const batchTwelve = { 'record-02': sleeve, 'record-03': bin, pixil, avatar: classic, newspaper }
