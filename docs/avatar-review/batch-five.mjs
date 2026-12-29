// All lettering is converted to outlines so the props look the same offline.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

const font = opentype.parse(Uint8Array.from(readFileSync(new URL('../../public/fonts/atkinson-bold.woff', import.meta.url))).buffer)

function lettering(text, x, y, width, height) {
  const path = font.getPath(text, 0, 0, 100)
  const box = path.getBoundingBox()
  return `<path transform="translate(${x} ${y}) scale(${width / (box.x2 - box.x1)} ${height / (box.y2 - box.y1)}) translate(${-(box.x1 + box.x2) / 2} ${-box.y1})" d="${path.toPathData(1)}"/>`
}

// Reflect the build below the eyes, keeping the sunset print stationary.
const packer = {
  title: 'Packer',
  note: 'Watching a machine image build, one block at a time',
  review: 'Follow the build across the glasses to the check mark. The sunset and Packer emblem stay inside the open zip.',
  duration: 5.4,
  defs: `<clipPath id="sun"><circle cx="628" cy="1137" r="142"/></clipPath>`,
  face: `<g id="build">
    ${[452, 486, 520, 554, 698, 732, 766, 800].map((x, i) => `<g transform="translate(${x} 422)">
      <rect width="26" height="11" rx="3" fill="#183f54" opacity=".6"/>
      <rect class="block" width="26" height="11" rx="3" fill="#81fbff" style="animation-delay: ${i * .31}s"/>
    </g>`).join('')}
    <path id="built" d="M790 398L801 408L825 382" fill="none" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" stroke="#acffb8" opacity="0"/>
  </g>`,
  props: `<g id="sunset" clip-path="url(#sun)">
    ${['#ffe4a0', '#ffbf68', '#ff9555', '#f36e53', '#e64755', '#c7395c'].map((c, i) =>
      `<path fill="${c}" d="M475 ${990 + i * 45}h315v${43 - i * 2}H475Z"/>`).join('')}
    <path fill="#201e43" d="M476 1172L527 1124L539 1142L573 1110L618 1189L690 1165L722 1132L777 1182V1270H476Z"/>
    <path fill="#494068" d="M487 1213L568 1161L626 1196L709 1154L781 1205V1266H487Z"/>
    <g fill="#fff4da" stroke="#201e43" stroke-width="8" stroke-linejoin="round">
      <path d="M579 1016L684 1075Q704 1086 704 1107V1154Q704 1176 683 1164L633 1136V1074L579 1043Z"/>
      <path d="M564 1040L629 1077V1218L564 1181Z"/>
    </g>
  </g>`,
  css: `
    .block { animation: build 5.4s ease-in-out infinite both }
    #built { animation: ready 5.4s ease-out infinite }
    @keyframes build {
      0%, 6%, 58%, 100% { opacity: 0 }
      10%, 55% { opacity: 1 }
    }
    @keyframes ready {
      0%, 50%, 83%, 100% { opacity: 0; stroke-dashoffset: 55; stroke-dasharray: 55 }
      56%, 76% { opacity: 1; stroke-dashoffset: 0; stroke-dasharray: 55 }
    }`
}


// Keep the coils and the two points of contact fixed. Only the portion
// above the index finger can move. Lettering is outlined for offline use.
const snake = 'M372 381H467V450H372Z'
const symbol = `<g id="python-print" transform="translate(669 980) scale(1.28)">
  ${['#458ac2', '#ffd144'].map((fill, i) => `<g fill="${fill}" transform="rotate(${180 * i})">
    <path fill-rule="evenodd" d="M-49 -54V-77Q-49 -100 0 -100Q49 -100 49 -73V-25Q49 -3 24 -3H-23Q-55 -3 -55 28V47H-72Q-100 47 -100 0Q-100 -47 -71 -47H1V-54ZM-20 -78a9 9 0 1 0 -18 0a9 9 0 1 0 18 0"/>
  </g>`).join('')}
</g>`

const python = {
  title: 'Python',
  note: 'Running a tiny Python program with a little help',
  review: 'The snake leans forward and flicks its tongue as the output appears on the tablet. Check that its coils stay between the thumb and finger.',
  duration: 5,
  defs: `<clipPath id="body"><path clip-rule="evenodd" d="M0 0H1254V1254H0Z${snake}"/></clipPath>
  <clipPath id="snake"><path d="${snake}"/></clipPath>`,
  layout: face => `<use href="#drawing" clip-path="url(#body)"/>
    ${face}
    <g id="peek">
      <use href="#drawing" clip-path="url(#snake)"/>
      <path id="tongue" fill="#fb4562" stroke="#2d1424" stroke-width="1.7" stroke-linejoin="round"
        d="M454 431Q462 430 470 436L483 435L474 440L479 449L467 441Q462 436 454 436Z"/>
    </g>`,
  props: `${symbol}
    <g id="tablet" transform="matrix(1 -.095 -.328 1 976 863)" fill="#05384d">
      ${lettering('def hiss():', 78, 0, 156, 31)}
      ${lettering('return "sss"', 126, 44, 177, 26)}
      ${lettering('print(hiss())', 92, 110, 184, 32)}
      <path d="M0 163H133" stroke="#d5ffff" stroke-width="3"/>
      <g fill="#f0ffcb" id="result">${lettering('sss', 35, 190, 70, 23)}</g>
      <path id="cursor" stroke="#f0ffcb" stroke-width="6" d="M80 184V215"/>
    </g>`,
  css: `
    #peek { transform-origin: 404px 450px; animation: peek 5s ease-in-out infinite }
    #tongue { transform-origin: 454px 433px; animation: hiss 5s ease-out infinite }
    #result { animation: output 5s linear infinite }
    #cursor { animation: cursor 1s steps(2, jump-none) infinite }
    @keyframes peek {
      0%, 14%, 78%, 100% { transform: none }
      32%, 52% { transform: skewX(-14deg) }
    }
    @keyframes hiss {
      0%, 26%, 39%, 51%, 100% { transform: scale(0) }
      31%, 46% { transform: scale(.86, 1) }
    }
    @keyframes output { 0%, 29%, 94%, 100% { opacity: 0 } 32%, 89% { opacity: 1 } }
    @keyframes cursor { from { opacity: 0 } to { opacity: 1 } }`
}

// The hood frames a dim display. Clip its reflection to the inner lens edges.
const security = {
  title: 'Security',
  note: 'Watching a security scan finish and the lock close',
  review: 'A green line scans the left lens. The shackle drops into the lock on the right and a tick confirms the result.',
  duration: 5.6,
  defs: `<clipPath id="lenses">
    <path d="M407 513Q414 487 548 496Q606 495 600 525L581 578Q574 596 534 596H452Q416 596 407 513ZM652 520Q650 493 707 495Q838 486 844 515L834 573Q829 596 789 596H711Q677 596 671 578Z"/>
  </clipPath>
  <linearGradient id="tint" x2="0" y2="1">
    <stop stop-color="#021d3d" stop-opacity=".07"/>
    <stop offset=".56" stop-color="#012539" stop-opacity=".08"/>
    <stop offset="1" stop-color="#002431" stop-opacity=".88"/>
  </linearGradient>`,
  face: `<g clip-path="url(#lenses)">
    <path fill="url(#tint)" d="M393 488H858V598H393Z"/>
    <g stroke="#62ffc9" fill="none" stroke-width="4" stroke-linecap="round">
      <path d="M458 506H432V521M447 565V580H467M556 506H577V520M548 580H563L568 566"/>
      <g id="sweep">
        <path d="M418 564H590" stroke-width="13" opacity=".17"/>
        <path d="M418 564H590" stroke-width="3"/>
      </g>
      <path id="shackle" stroke-width="6" d="M787 559V544C787 525 812 525 812 544V559"/>
      <rect x="778" y="551" width="42" height="33" rx="6" fill="#053943"/>
      <path id="tick" stroke-width="5" d="M788 566L797 575L811 560"/>
      ${[721, 742, 763].map(x => `<circle cx="${x}" cy="574" r="4" fill="#89ffde"/>`).join('')}
    </g>
  </g>`,
  css: `
    #sweep { animation: scan 5.6s ease-in-out infinite }
    #shackle { animation: lock 5.6s ease-in-out infinite }
    #tick { animation: verified 5.6s linear infinite }
    @keyframes scan {
      0%, 50%, 100% { opacity: 0; transform: translateY(-66px) }
      8%, 42% { opacity: .94 }
      26% { transform: translateY(21px) }
    }
    @keyframes lock {
      0%, 43%, 94%, 100% { transform: translate(-23px, -6px) }
      50%, 84% { transform: none }
    }
    @keyframes verified { 0%, 50%, 88%, 100% { opacity: 0 } 53%, 83% { opacity: 1 } }`
}


// One end of the green lead comes out behind the fist. Pivot the free
// section and its USB-C connector together, leaving the grip undisturbed.
const cables = {
  title: 'Cables',
  note: 'Following the loose end of a tangle of cables',
  review: 'The green USB-C lead swings from the upper grip and the eyes follow it. Check that the plug stays attached at both ends of the swing.',
  duration: 4.8,
  defs: `<clipPath id="fist"><path d="M223 647Q242 600 281 594L338 582V713H223Z"/></clipPath>
    <clipPath id="gaze"><path d="M532 312Q552 315 591 308Q565 342 532 312ZM691 307Q724 311 748 306Q723 337 691 307Z"/></clipPath>`,
  face: `<g clip-path="url(#gaze)">
    <path fill="#e7d1c7" d="M508 302H760V333H508Z"/>
    <g id="follow">
      ${[[556, 316], [713, 314]].map(([x, y]) => `<g transform="translate(${x} ${y})">
        <circle r="14" fill="#606658" stroke="#302422" stroke-width="3"/>
        <circle r="7" fill="#110f0e"/><circle cx="5" cy="-4" r="2.6" fill="white"/>
      </g>`).join('')}
    </g>
  </g>`,
  props: `<g id="loose">
    <g fill="none" stroke-linecap="round">
      <path stroke="#090e12" stroke-width="29" d="M279 623C136 587 80 684 96 839"/>
      <path stroke="#148839" stroke-width="21" d="M279 623C136 587 80 684 96 839"/>
      <path stroke="#79eb78" stroke-width="6" d="M279 619C136 583 75 684 91 839"/>
    </g>
    <g transform="translate(96 824) rotate(-6)" stroke="#0c0d13" stroke-width="5" stroke-linejoin="round">
      <rect x="-17" y="61" width="34" height="39" rx="6" fill="#e2e8ed"/>
      <path fill="none" stroke="#8a97a7" d="M-10 78V95H10"/>
      <path fill="#24262e" d="M-16 0H16L21 22Q27 25 27 35V68Q27 75 20 75H-20Q-27 75 -27 68V35Q-27 25 -21 22Z"/>
      <path stroke="#686b73" d="M-18 32V63M-10 9H10M-12 18H12"/>
      <path stroke="#52c26a" d="M-23 65H23"/>
    </g>
  </g>
  <use href="#drawing" clip-path="url(#fist)"/>`,
  css: `
    #follow { animation: follow 4.8s ease-in-out infinite }
    #loose { transform-origin: 268px 621px; animation: swing 4.8s ease-in-out infinite }
    @keyframes swing {
      0%, 100% { transform: rotate(-5deg) }
      24% { transform: rotate(8deg) }
      50% { transform: rotate(-11deg) }
      76% { transform: rotate(5deg) }
    }
    @keyframes follow {
      0%, 100% { transform: none }
      23%, 74% { transform: translate(-5px, -1px) }
      49% { transform: translate(7px, 1px) }
    }`
}

// Each key travels with its own fingertip. Use the ink in the gaps between
// fingers as the cut line and keep the back of each hand and cuff fixed.
const strokes = [
  [443, 1181, 'M365 1081H448L478 1158L465 1178L448 1185H427L407 1170Z', [12, 37, 74]],
  [507, 1173, 'M448 1081H516L538 1154L530 1172L516 1179H496L483 1166Z', [5, 24, 48, 84]],
  [746, 1173, 'M735 1081H809L765 1168L754 1178H731L715 1164L717 1140Z', [17, 41, 68, 90]],
  [817, 1181, 'M809 1081H889L845 1164L827 1183H796L779 1165Z', [30, 54, 79]]
]

function press(i, times) {
  return `
    .press-${i} { animation: type-${i} 4.2s ease-in-out infinite }
    @keyframes type-${i} {
      0%, 100% { transform: none }
      ${times.map(t => `${t - 1.9}%, ${t + 2.9}% { transform: none }
      ${t}%, ${t + .6}% { transform: scaleY(1.092) }`).join('\n      ')}
    }`
}

// A continuous foreground row hides the key stems even at full travel.
const frontRow = `<g id="front-row">
  ${Array.from({ length: 18 }, (_, i) => {
    const accent = [1, 4, 8, 9, 14, 16].includes(i)
    return `<g transform="translate(${66 + i * 66} 1193)">
      <path fill="${accent ? '#008ca7' : '#00599c'}" stroke="#041127" stroke-width="3" d="M-32 28L-28 6L-22 -2H22L28 6L32 28Z"/>
      <path fill="${accent ? '#15ccda' : '#008dc8'}" d="M-26 6L-21 0H21L27 6Z"/>
      <path stroke="${accent ? '#82ffff' : '#58dffd'}" stroke-width="2" d="M-21 1H21"/>
    </g>`
  }).join('')}
</g>`

const keyboard = {
  title: 'Keyboard',
  note: 'Typing in short bursts on a mechanical keyboard',
  review: 'Four fingers press individual keys in staggered bursts. Watch the blue keycaps sink and return while the sleeves stay still.',
  duration: 4.2,
  defs: strokes.map(([, , d], i) => `<clipPath id="finger-${i}"><path d="${d}"/></clipPath>`).join(''),
  props: `<path fill="#020e1f" d="M44 1187H1211L1223 1223H31Z"/>` + strokes.map(([x, y], i) => `<g>
    <path d="M${x - 31} ${y - 3}h62v28h-62Z" fill="#03152c"/>
    <g class="press-${i}" style="transform-origin: ${x}px 1081px">
      <path fill="#0077a9" stroke="#071124" stroke-width="4" d="M${x - 33} ${y + 21}l4 -20q1 -4 5 -4h48q4 0 5 4l4 20Z"/>
      <path fill="#32ddf4" d="M${x - 27} ${y + 3}l5 -5h44l5 5Z"/>
      <use href="#drawing" clip-path="url(#finger-${i})"/>
    </g>
  </g>`).join('') + frontRow,
  css: strokes.map(([, , , times], i) => press(i, times)).join('')
}

export const batchFive = { 'hoodie-down': packer, python, hacker: security, cables, keyboard }
