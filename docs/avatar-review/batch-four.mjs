// All lettering is converted to outlines so the props look the same offline.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

const font = opentype.parse(Uint8Array.from(readFileSync(new URL('../../public/fonts/atkinson-bold.woff', import.meta.url))).buffer)

function lettering(text, x, y, width, height) {
  const path = font.getPath(text, 0, 0, 100)
  const box = path.getBoundingBox()
  return `<path transform="translate(${x} ${y}) scale(${width / (box.x2 - box.x1)} ${height / (box.y2 - box.y1)}) translate(${-(box.x1 + box.x2) / 2} ${-box.y1})" d="${path.toPathData(1)}"/>`
}

// Clip the irises to the eye openings so the lids stay still during a glance.
function gaze(outline) {
  return `<clipPath id="eyes"><path d="${outline}"/></clipPath>`
}

function scanning(centres, scale = 1) {
  return `<g clip-path="url(#eyes)">
    <path fill="#e5d4cd" d="M465 287H790V368H465Z"/>
    <g id="scan">
      ${centres.map(([x, y]) => `<g transform="translate(${x} ${y}) scale(${scale})">
        <circle r="16" fill="#666858" stroke="#372d26" stroke-width="3"/>
        <circle r="8" fill="#110f0e"/>
        <circle cx="6" cy="-4" r="3" fill="#fff"/>
      </g>`).join('')}
    </g>
    <path fill="#512b24" opacity=".24" d="M485 294H755V309L485 310ZM485 327H780V345L485 343Z"/>
  </g>`
}

// The branch is reflected in the lenses. The Octocat stays on the fabric.
const github = {
  title: 'GitHub',
  note: 'Checking a diff and merging a pull request',
  review: 'The red and green lines give way to a merged branch in the other lens. Check the Octocat whiskers at small sizes.',
  duration: 5,
  defs: gaze('M501 348Q534 323 573 353Q526 365 501 348ZM686 348Q723 322 754 347Q737 364 686 351Z'),
  face: `${scanning([[535, 346], [719, 345]])}<g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <g id="diff" stroke="#ff9589">
      <path d="M466 365h12m14 0h51"/>
      <path stroke="#7dffcb" d="M469 382h12m-6 -6v12m17 -6h77"/>
    </g>
    <g stroke="#cdb4ff">
      <path d="M691 383h89"/>
      <path id="branch" d="M701 365h17c17 0 11 18 33 18"/>
      <g fill="#503080" stroke-width="5"><circle cx="701" cy="365" r="7"/><circle cx="751" cy="383" r="8"/></g>
      <path id="approved" stroke="#7dffcb" stroke-width="9" d="M768 369l9 9 20 -22" opacity="0"/>
    </g>
  </g>`,
  props: `<g id="octocat" transform="translate(627 1045) scale(1.16)" fill="#faf7ff">
    <ellipse cy="104" rx="80" ry="17" fill="#aca3df"/>
    <path d="M-69 -70Q-76 -96 -67 -114Q-53 -114 -29 -99Q0 -105 29 -99Q55 -115 68 -114Q76 -97 69 -70C101 -24 75 16 22 17Q31 24 30 46V83Q30 91 43 93C61 99 24 109 20 88L16 53V95Q16 108 30 106C40 111 9 119 7 99L2 52H-2L-7 99C-9 119 -40 111 -30 106Q-16 108 -16 95V53L-20 88C-24 109 -61 99 -43 93Q-30 91 -30 83V63C-82 75 -73 28 -99 30C-108 27 -91 19 -77 28C-63 38 -66 55 -30 46Q-31 26 -22 17C-76 16 -100 -24 -69 -70Z"/>
    <path fill="#342149" d="M-56 -21C-56 -58 -31 -46 0 -46S56 -58 56 -21Q56 10 0 9Q-56 10 -56 -21Z"/>
    ${[-1, 1].map(s => `<g transform="scale(${s} 1)">
      <ellipse cx="29" cy="-19" rx="8" ry="13"/>
      <path fill="none" stroke="#faf7ff" stroke-width="4" stroke-linecap="round" d="M67 -9Q102 -16 131 -9M65 -3Q103 -4 128 8M62 2Q97 6 119 22"/>
    </g>`).join('')}
    <circle cy="-11" r="3"/>
    <path fill="none" stroke="#faf7ff" stroke-width="2.5" d="M-6 -5Q0 2 6 -5"/>
  </g>`,
  css: `
    #scan { animation: read-diff 5s ease-in-out infinite }
    @keyframes read-diff {
      0%, 89%, 100% { transform: none }
      11%, 33% { transform: translateX(-9px) }
      42%, 76% { transform: translateX(9px) }
    }
    #diff { animation: inspect 5s ease-in-out infinite }
    #branch { stroke-dasharray: 62; animation: merge 5s ease-in-out infinite }
    #approved { animation: approve 5s ease-in-out infinite }
    @keyframes inspect {
      0%, 100% { opacity: .4 }
      20%, 40% { opacity: 1; transform: translateY(-7px) }
      51%, 85% { opacity: .2 }
    }
    @keyframes merge { 0%, 30%, 96%, 100% { stroke-dashoffset: 62 } 50%, 83% { stroke-dashoffset: 0 } }
    @keyframes approve { 0%, 50%, 94%, 100% { opacity: 0 } 55%, 84% { opacity: 1 } }`
}

function patch(x, y, scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="#090a12">
    <rect x="-70" y="-20" width="140" height="43" rx="2"/>
    <path fill="#4d50a2" d="M-68 -18H68V4H-68Z"/>
    <path stroke="#1cb3ea" stroke-width="5" d="M-68 -10H68"/>
    <path stroke="#ff6035" stroke-width="4" d="M-68 -5H68"/>
    <path stroke="#fff" stroke-width="1.3" d="M-68 2L-53 -4L-47 0L-29 -7L-16 -2L-8 -7L-4 -5L3 -15L12 -3L18 -8L25 -4L31 -6L46 1L56 -4L68 0V6H-68" stroke-linejoin="round"/>
    <path d="M-68 3H68V9H-68Z"/>
    <g fill="white">${lettering('patagonia', 0, 2, 114, 19)}</g>
  </g>`
}

const cube = `<g stroke="#bdfcff" stroke-width="4" stroke-linejoin="round">
  <path fill="#0983bb" d="M-51 -27V30L0 59V0Z"/>
  <path fill="#15439a" d="M51 -27V30L0 59V0Z"/>
  <path fill="#55e4f8" d="M0 -55L51 -27L0 0L-51 -27Z"/>
  <path stroke-width="6" d="M11 15L39 0M11 28L39 13"/>
  <circle fill="#00ffc3" stroke="none" cx="-36" r="6"/>
</g>`

const founder = {
  title: 'Founder',
  note: 'Building infrastructure in the palm of a hand',
  review: 'Two servers connect to the top node. Watch the signal run down both links above the open palm.',
  duration: 6,
  props: `${patch(962, 961, 1)}
  <g transform="translate(391 846)">
    <g id="projection">
      <path fill="#00eafa" opacity=".17" d="M-176 67L-62 170H60L176 67Z"/>
      <path fill="#112b56" stroke="#81f6ff" stroke-width="4" d="M0 -10L176 67L0 149L-176 67Z"/>
      <path fill="none" stroke="#2cc9e5" stroke-width="3" d="M-116 40L56 122M116 40L-56 122M-56 15L116 95M56 15L-116 95"/>
      <path fill="none" stroke="#0fe4fc" stroke-width="9" d="M-160 86L0 160L160 86"/>
    </g>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="7" stroke="#68eaff">
      ${[-92, 92].map(x => `<path class="link" d="M0 -58L${x} -15V38"/>`).join('')}
    </g>
    ${[[-92, 22], [92, 22], [0, -83]].map(([x, y], i) =>
      `<g transform="translate(${x} ${y})"><g class="node node-${i}">${cube}</g></g>`).join('')}
  </g>`,
  css: `
    .node { animation: provision 6s ease-out infinite }
    .node-1 { animation-delay: -.45s }
    .node-0 { animation-delay: -.9s }
    .link { stroke-dasharray: 161; animation: connect 6s ease-in-out infinite }
    @keyframes provision {
      0%, 3%, 96%, 100% { transform: translateY(-35px); opacity: 0 }
      14%, 90% { transform: none; opacity: 1 }
    }
    @keyframes connect {
      0%, 14%, 79%, 100% { stroke-dashoffset: 161 }
      30%, 67% { stroke-dashoffset: 0; stroke: #68eaff }
      45%, 56% { stroke: #fff }
    }`
}

// Lift the pointing finger out of the trace at the knuckle. Keep the watch,
// crown, wrist, curled fingers and sleeve in the fixed layer.
const finger = 'M470 870L499 866L586 905L631 964C659 995 618 1032 574 1001Q553 988 540 974Q515 967 496 954L470 961Z'
const watch = {
  title: 'Watch',
  note: 'Tapping the watch to check the activity rings',
  review: 'The fingertip touches the glass before the dial switches to the rings. The display stays inside the bezel.',
  duration: 5,
  defs: `<clipPath id="index"><path d="${finger}"/></clipPath>`,
  props: `<path d="M471 871L500 869L586 905L649 965L644 1004L618 1012H586L471 965Z" fill="#014b68"/>
  <g transform="matrix(1 0 -.29 .65 649 1052)">
    <g id="dial" stroke="#f8ffff" stroke-linecap="round">
      ${Array.from({ length: 12 }, (_, i) => `<path stroke-width="${i % 3 ? 3 : 5}" d="M0 -43V-36" transform="rotate(${30 * i})"/>`).join('')}
      <path stroke-width="6" fill="none" d="M-26 18L0 0L21 11"/>
      <path id="seconds" stroke="#ff763c" stroke-width="3" d="M0 8V-40"/>
      <circle fill="#ff763c" r="4" stroke="none"/>
    </g>
    <g id="rings" opacity="0" transform="rotate(-90)" fill="none" stroke-width="10" stroke-linecap="round">
      ${['#ff2852', '#9bec28', '#15e5f3'].map((colour, i) => `<g stroke="${colour}">
        <circle r="${42 - i * 13}" opacity=".23"/>
        <circle class="goal" r="${42 - i * 13}" pathLength="100" stroke-dasharray="${88 - i * 14} 100"/>
      </g>`).join('')}
    </g>
  </g>
  <g id="tap"><use href="#drawing" clip-path="url(#index)"/></g>`,
  css: `
    #tap { animation: tap 5s ease-in-out infinite; transform-origin: 471px 913px }
    #seconds { animation: ticks 5s steps(5) infinite; transform-origin: 0 0 }
    #dial { animation: dial 5s ease-in-out infinite }
    #rings { animation: activity 5s ease-in-out infinite }
    .goal { animation: fill-rings 5s ease-out infinite }
    @keyframes tap {
      0%, 12%, 28%, 73%, 89%, 100% { transform: none }
      19%, 21%, 80%, 82% { transform: skewY(10deg) }
    }
    @keyframes ticks { to { transform: rotate(30deg) } }
    @keyframes dial { 0%, 19%, 84%, 100% { opacity: 1 } 23%, 80% { opacity: 0 } }
    @keyframes activity { 0%, 20%, 84%, 100% { opacity: 0 } 24%, 80% { opacity: 1 } }
    @keyframes fill-rings { 0%, 21% { stroke-dashoffset: 91 } 48%, 100% { stroke-dashoffset: 0 } }`
}

function steam(x, y, width) {
  return `<g transform="translate(${x} ${y}) scale(${width})" fill="none" stroke-linecap="round">
    <path id="ripple" d="M-48 0Q-10 -8 39 -3" stroke="#ffbf7c" stroke-width="3" opacity=".67"/>
    <g id="steam" stroke="#fff7e9" stroke-width="8" opacity=".74">
      <path d="M-33 -10C-68 -69 -2 -92 -48 -151"/>
      <path d="M-2 -9C39 -64 -49 -93 7 -190"/>
      <path d="M30 -9C-1 -68 71 -74 35 -139"/>
    </g>
  </g>`
}

const steamMotion = `
    #steam path { animation: steam 2.7s linear infinite; stroke-dasharray: 73 260 }
    #steam path:nth-child(2) { animation-delay: -.9s }
    #steam path:nth-child(3) { animation-delay: -1.8s }
    #ripple { animation: stir 2.7s ease-in-out infinite }
    @keyframes stir { 50% { transform: scale(.6, 1.25); opacity: .18 } }
    @keyframes steam {
      0% { opacity: 0; stroke-dashoffset: 75 }
      24% { opacity: 1 }
      100% { opacity: 0; stroke-dashoffset: -194; transform: translateX(-14px) }
    }`

const tux = `<g id="tux" transform="translate(660 901)" stroke="#131824" stroke-linejoin="round">
  <path fill="#171c28" stroke-width="7" d="M-65 -53C-64 -162 63 -162 65 -53C66 1 115 6 115 97Q110 161 0 159Q-116 161 -115 97C-115 9 -66 10 -65 -53Z"/>
  <path fill="#fffef4" stroke="none" d="M-39 -26C-42 26 -97 38 -75 121Q0 169 75 121C97 38 42 26 39 -26Z"/>
  ${[-1, 1].map(s => `<g transform="scale(${s} 1)">
    <ellipse cx="24" cy="-63" rx="21" ry="28" fill="#fff"/>
    <ellipse cx="19" cy="-59" rx="10" ry="16" fill="#171c28"/>
    <circle cx="16" cy="-65" r="4" fill="#fff" stroke="none"/>
    <path d="M-118 129Q-130 105 -109 105Q-94 70 -72 98L-37 144Q-28 164 -60 162L-126 154Q-140 146 -118 129Z" fill="#ffbc23" stroke-width="5"/>
  </g>`).join('')}
  <path fill="#ffbb21" stroke-width="4" d="M-39 -34Q-5 -70 39 -34Q39 -24 12 -12Q0 -4 -12 -12Q-39 -24 -39 -34Z"/>
  <path fill="#994510" stroke="none" d="M-32 -33Q-7 -22 32 -33Q0 -13 -32 -33"/>
</g>`

// The wrist is the seam. The index finger goes in front of the black hinge.
const hand = 'M171 520V224H430L434 262L459 253Q476 244 479 265Q480 291 443 301L432 306L433 350L447 398L416 520Z'
const linux = {
  title: 'Linux',
  note: 'Nudging the glasses up over a fresh coffee',
  review: 'The right index finger follows the hinge up and back. Steam rises in front of the Tux print.',
  duration: 5.4,
  defs: `<clipPath id="fixed"><path clip-rule="evenodd" d="M0 0H1254V1254H0Z${hand}"/></clipPath>
  <clipPath id="hand"><path d="${hand}"/></clipPath>
  <clipPath id="shirt"><path d="M500 752H820V962L760 992Q690 972 620 981Q555 987 555 1015L561 1080H500Z"/></clipPath>`,
  layout: face => `<use href="#drawing" clip-path="url(#fixed)"/>
    ${face}
    <g id="adjust"><use href="#drawing" clip-path="url(#hand)"/></g>`,
  props: `<g clip-path="url(#shirt)">${tux}</g>${steam(660, 1017, 1)}`,
  css: `${steamMotion}
    #frames { animation: push 5.4s ease-in-out infinite }
    #adjust { animation: lift 5.4s ease-in-out infinite; transform-origin: 293px 520px }
    @keyframes push {
      0%, 19%, 94%, 100% { transform: none }
      29%, 41% { transform: translateY(-54px) }
      51% { transform: translateY(-37px) }
    }
    @keyframes lift {
      0%, 19%, 94%, 100% { transform: none }
      29%, 41% { transform: scaleY(1.049) }
      51% { transform: scaleY(1.034) }
    }`
}

const laptop = {
  title: 'macOS',
  note: 'Switching windows on the MacBook Pro over coffee',
  review: 'The window reflections slide across the lenses. The Apple mark, Growth and gear stickers stay fixed on the lid.',
  duration: 5.4,
  defs: `${gaze('M506 307C529 308 543 301 562 302Q530 332 506 307ZM656 302C678 301 689 308 709 305Q688 331 656 302Z')}
  <clipPath id="screens">
    <path d="M465 321H551L543 340H474ZM662 321H745L737 340H670Z"/>
  </clipPath>`,
  face: `${scanning([[535, 309], [684, 309]], .82)}<g clip-path="url(#screens)" opacity=".64">
    <g id="windows">
      ${[456, 553, 653, 750].map((x, i) => `<g transform="translate(${x} 321)">
        <rect width="90" height="32" rx="6" fill="${i % 2 ? '#28469d' : '#234c68'}" fill-opacity=".38" stroke="#96f6ff" stroke-width="3"/>
        ${['#ff6158', '#ffcf4b', '#58fc88'].map((c, j) => `<circle cx="${16 + j * 10}" cy="8" r="4" fill="${c}"/>`).join('')}
        <path stroke="#a4f6ff" stroke-width="4" d="M45 8h33M15 18h${i % 2 ? 24 : 49}"/>
      </g>`).join('')}
    </g>
  </g>`,
  props: `${patch(880, 812, .66)}
    <g id="growth" transform="translate(319 994) rotate(-9)">
      <path fill="white" d="M-66 28H-29Q-68 13 -68 -47Q-27 -46 -9 -30Q9 -70 67 -65Q66 -2 10 14V28H66Q75 28 75 37V67H-75V37Q-75 28 -66 28Z"/>
      <path fill="#67ae36" d="M-6 29V18Q-51 17 -57 -35Q-17 -34 -9 -9L-9 3L-39 -20L-10 10Q-14 -51 55 -54Q54 -1 5 4L34 -32L4 -4V29Z"/>
      <g fill="#43851a">${lettering('Growth', 0, 34, 128, 26)}</g>
    </g>
    <g id="gear" transform="translate(701 1103) rotate(9)">
      <path fill="#2298ce" stroke="#fff" stroke-width="9" stroke-linejoin="round" d="${Array.from({ length: 40 }, (_, i) => {
        const r = [53, 53, 67, 67, 53][i % 5]
        const angle = i * Math.PI / 20
        return (i ? 'L' : 'M') + Math.round(r * Math.cos(angle)) + ' ' + Math.round(r * Math.sin(angle))
      }).join('')}Z"/>
      <circle r="36" fill="#fff" stroke="#164375" stroke-width="6"/>
      <circle r="19" fill="#247ab8"/>
    </g>
    ${steam(920, 1041, .87)}`,
  css: `${steamMotion}
    #scan { animation: read 5.4s ease-in-out infinite }
    @keyframes read {
      0%, 78%, 100% { transform: none }
      14%, 22% { transform: translateX(6px) }
      29%, 45% { transform: translateX(-7px) }
      55%, 68% { transform: translateX(5px) }
    }
    #windows { animation: switch-window 5.4s ease-in-out infinite }
    @keyframes switch-window {
      0%, 21%, 78%, 100% { transform: none }
      30%, 68% { transform: translateX(-98px) }
    }`
}

export const batchFour = { github, founder, watch, linux, 'laptop-02': laptop }
