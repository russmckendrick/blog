import { readFileSync } from 'node:fs'
import { portrait, chart, pulse } from './portrait-tools.mjs'

// White outlines traced from the corresponding original band T-shirts.
function print(name, centre, y, width, scale) {
  const svg = readFileSync(new URL('avatars/layers/' + name + '-print.svg', import.meta.url), 'utf8')
  const paths = svg.slice(svg.indexOf('</title>') + 8, svg.lastIndexOf('</svg>'))
  return `<g id="print" transform="translate(${centre} ${y}) scale(${scale}) translate(${-width / 2} 0)">${paths}</g>`
}

const metal = portrait('Metallica', 'Watching lightning cross the stage',
  'A bolt traces across each lens in turn. The white wordmark is centred below the collar.', [628, 412, 224], {
    props: print('band-02', 628, 1036, 538, .96),
    face: `<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#9af4ff" stroke-width="8">
      <path class="bolt" d="M444 386L483 425H463L516 459"/>
      <path class="bolt" d="M838 382L790 426H813L752 459"/>
    </g>`,
    css: `
    .bolt { stroke-dasharray: 164; animation: strike 5s ease-in-out infinite }
    .bolt + .bolt { animation-delay: -.6s }
    @keyframes strike {
      0%, 28%, 66%, 100% { stroke-dashoffset: 164; opacity: 0 }
      31%, 50% { opacity: 1 }
      44%, 54% { stroke-dashoffset: 0 }
    }`
  })

const spectrum = ['#ff5353', '#ff9e45', '#fbdb52', '#38da8c', '#50bdff', '#ac86ff']
const floyd = portrait('Pink Floyd', 'Following a spectrum of stage light',
  'A narrow beam enters the left lens and fans into colour in the right one. The prism on the tee stays fixed.', [632, 375, 217], {
    eyes: [[465, 352, 115, 41], [685, 352, 114, 41]],
    props: `<g transform="translate(628 1115)" stroke-linejoin="round">
      <path fill="none" stroke="#eeeef7" stroke-width="7" d="M-231 3L-37 -21M-103 81L0 -91L103 81Z"/>
      <path fill="#ffffff" opacity=".4" d="M-38 -21L31 -39L48 -12Z"/>
      ${spectrum.map((c, i) => `<path fill="${c}" d="M${31 + i * 2.6} ${-39 + i * 4.5}L234 ${-12 + i * 11}v12L${34 + i * 2.6} ${-34 + i * 4.5}Z"/>`).join('')}
    </g>`,
    face: `<path stroke="white" stroke-width="5" d="M453 419L569 403"/>
      <g id="refract">${spectrum.map((c, i) => `<path fill="none" stroke="${c}" stroke-width="6" d="M698 405L809 ${394 + i * 6}"/>`).join('')}</g>`,
    css: `
    #refract { transform-origin: 698px 405px; animation: refract 5s ease-in-out infinite }
    @keyframes refract { 0%, 100% { transform: scaleY(.22); opacity: .5 } 50% { transform: scaleY(1.3) } }`
  })

const motor = portrait('Motörhead', 'Catching the bass line in the crowd',
  'Amber and red level meters respond together below the eyes. The Snaggletooth print remains still.', [628, 308, 166], {
    face: chart(484, 348, 7, 14, '#ffdf79') + chart(678, 348, 7, 14, '#ff694d'),
    css: pulse
  })

// A complete Starman emblem for the unobscured shirt. The classic block
// capitals use a double keyline to separate the lettering from the fabric.
const starman = `<g id="starman" transform="translate(628 1095)">
  <g fill="none" stroke="#ff3846" stroke-width="11">
    <circle r="123"/>
    <path d="M0 -116L68 94L-110 -35H110L-68 94Z"/>
  </g>
  <g fill="#fff6de" stroke="#200f22" stroke-width="2.8" stroke-linejoin="round">
    <path d="M-49 -45Q-57 -49 -53 -57Q-54 -69 -42 -74Q-32 -78 -27 -67L-25 -61L-21 -58L-24 -53L-22 -47L-31 -46L-31 -40Q-20 -43 -10 -42L8 -50L24 -68L25 -80L29 -74L34 -86L36 -84L34 -74L42 -81L43 -78L38 -70L46 -72L45 -68L31 -62Q22 -44 12 -37L-6 -25L-18 -8L-15 12Q-12 18 -9 29L-4 61L4 79L13 121L27 129Q27 136 2 133L-2 124L-8 110L-23 78L-32 54L-57 80L-78 106L-88 127L-101 127L-104 118L-93 102Q-85 78 -73 71L-70 62L-55 34Q-61 23 -48 9L-46 -3L-55 -25Q-70 -26 -80 -44L-89 -61L-100 -72L-105 -82L-95 -77L-99 -89L-96 -91L-89 -80L-87 -91L-84 -89L-84 -76L-80 -80L-81 -66L-68 -51L-57 -43L-49 -40Z"/>
    <path fill="#301630" stroke="none" d="M-55 -60Q-48 -78 -33 -72L-28 -66L-38 -65L-37 -55L-44 -58L-45 -48L-52 -49ZM-51 -36L-30 -22L-40 -25L-37 -1L-45 -27ZM-14 -36L-26 -24L-24 -7L-20 -23ZM-49 13Q-31 3 -23 17Q-32 13 -38 25Q-37 15 -49 13ZM-48 31L-39 38L-64 69L-54 47ZM-24 25L-14 55L-19 62ZM-80 81L-85 99L-72 78ZM-13 84L-3 98L2 116Z"/>
  </g>
  <g transform="translate(-159 -227) scale(.94 .9)" fill-rule="evenodd" stroke-linejoin="round">
    <defs><path id="rush" d="M-7 0H57L76 15V41L60 53L91 96L55 82L27 49V73L34 80H0L7 71V10ZM27 16V36H51L55 32V20L50 16ZM79 0H117L110 9V56L118 64H136L144 56V9L137 0H173L166 10V62L149 80H109L89 62V10ZM181 0H243V25L235 16H201L197 21V27L244 50V67L231 80H176V55L186 64H220V59L175 36V9ZM248 0H285L278 9V31H311V9L304 0H346L333 11V73L341 80H304L311 71V49H278V71L285 80H248L256 71V10Z"/></defs>
    <use href="#rush" stroke="#fff6df" stroke-width="8" fill="#fff6df"/>
    <use href="#rush" stroke="#26162d" stroke-width="3" fill="#fdf6dd"/>
  </g>
</g>`

const rush = portrait('Rush', 'Catching the stage lights above the Starman tee',
  'A red star catches each lens in turn. Both arms hang at the sides and the full Starman sits directly below the collar.', [628, 344, 186], {
    props: starman,
    face: `<g fill="#ff6354" stroke="#fff4cd" stroke-width="2">
      ${[475, 787].map(x => `<g transform="translate(${x} 366)"><path class="star" d="M0 -23L5 -6L23 -6L9 4L14 21L0 10L-14 21L-9 4L-23 -6H-5Z"/></g>`).join('')}
    </g>`,
    css: `
    .star { animation: star 5s ease-in-out infinite }
    g + g > .star { animation-delay: -.35s }
    @keyframes star { 0%, 13%, 53%, 100% { opacity: 0; transform: scale(.1) } 26%, 34% { opacity: 1; transform: scale(.93) } }`
  })

const ipod = portrait('iPod', 'Turning up the music on a white click-wheel iPod',
  'The bars move on the player screen. White cables connect the player and earbuds over a red check shirt. The background is transparent.', [637, 387, 210], {
    props: `<g transform="translate(153 677) rotate(-1) scale(.91 .96)">
      <path d="M17 13L17 36L36 24Z" fill="#fff"/>
      <path d="M45 24H142" stroke="#7e7479" stroke-width="5"/>
      <path d="M45 24H106" stroke="#fff" stroke-width="5"/>
      <g transform="translate(22 98) scale(1 1.6)">${chart(0, 0, 11, 12, '#fcf9f9')}</g>
    </g>`,
    css: pulse
  })

export const batchEight = { 'band-01': rush, 'band-02': metal, 'band-03': floyd, 'band-04': motor, 'band-05': ipod }
