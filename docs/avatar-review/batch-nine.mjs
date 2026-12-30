import { portrait, glance } from './portrait-tools.mjs'
import { gesture } from './gestures.mjs'

export const sideGaze = (x = 0, y = 0) => glance(
  'M503 353Q550 323 585 356Q536 369 503 353ZM694 354Q741 318 764 346Q741 364 694 354Z',
  [[556 + x, 350 + y], [741 + x, 347 + y]], -20
)

const side = portrait('Side glance', 'Spotting someone just out of frame',
  'The eyes turn from the right back to the viewer under the stationary frames.', [629, 350, 184], {
    ...sideGaze(),
    eyes: [[495, 337, 96, 29], [680, 332, 92, 30]]
  })

const folded = portrait('Waiting', 'Drumming a finger on a folded arm',
  'The top finger taps twice. The other fingers and the olive sleeve remain in place.', [628, 325, 170], {
    props: `<path fill="#494420" d="M225 950Q245 916 321 936L344 959L334 984Z"/>
    <g id="tap">
      <path fill="#fca371" stroke="#21100e" stroke-width="5" d="M348 987Q326 955 264 936C235 929 221 957 258 966L314 986L342 1009"/>
      <path fill="#ffd0ae" stroke="#c9634d" stroke-width="2" d="M246 946Q249 936 267 942L264 957Q240 955 246 946Z"/>
    </g>`,
    css: `
    #tap { animation: tap 5s ease-in-out infinite; transform-origin: 346px 987px }
    @keyframes tap { 0%, 20%, 30%, 40%, 100% { transform: none } 25%, 35% { transform: rotate(6deg) } }`
  })

const down = portrait('Thumbs down', 'Giving an emphatic no',
  'The arm pivots from the elbow over a clean shirt. The thumb stays fixed to the fist and the blink switches to opaque lids.', [703, 386, 195], {
    ...gesture('down'),
    blinkTiming: 'step-end'
  })

const up = portrait('Thumbs up', 'Giving the all-clear',
  'The forearm, fist and thumb swing together from the elbow. The sleeve stays still.', [633, 378, 212], gesture('up'))

const hood = portrait('Hood up', 'Looking out from under a folded navy hood',
  'A brief glance to the side under the shadow of the hood. The folds, drawcords and zip stay still.', [624, 542, 249], {
    ...glance('M445 546Q493 513 553 549Q494 567 445 546ZM695 549Q756 510 806 544Q756 564 695 549Z', [[500, 543], [749, 542]], -22, 22),
    eyes: [[432, 522, 139, 41], [682, 521, 139, 41]]
  })

export const batchNine = { 'arms-to-side': side, 'arms-folded-02': folded, 'thumbs-down': down, 'thumbs-up': up, 'hoodie-up': hood }
