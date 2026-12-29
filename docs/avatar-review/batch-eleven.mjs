import { portrait, chart, pulse } from './portrait-tools.mjs'

const dark = portrait('Dark mode', 'Reading by the glow of a monitor',
  'The screen reflects in both lenses as the stars by the crescent brighten and fade.', [634, 457, 237], {
    lid: '#965658',
    face: chart(443, 517, 10, 15, '#99d2ff') + chart(684, 517, 10, 15, '#99d2ff'),
    props: `<path fill="#ffe2a0" d="M1024 169A77 77 0 1 0 1112 265A89 89 0 0 1 1024 169Z"/>
      <g fill="#90bbff" id="stars"><path d="M1138 109l6 24 22 7-22 6-6 23-6-23-22-6 22-7Z"/>
      <circle cx="1097" cy="196" r="8"/><circle cx="961" cy="117" r="6"/></g>`,
    css: pulse + `
    #stars { animation: night 2.5s ease-in-out infinite alternate }
    @keyframes night { to { opacity: .18 } }`
  })

const glitch = portrait('Glitch', 'A startled look as the signal breaks up',
  'Bands of the portrait slip out of alignment for two short bursts and lock back into place.', [630, 444, 238], {
    eyes: [[452, 420, 121, 48], [689, 420, 121, 48]],
    defs: `<clipPath id="slices"><path d="M246 232h750v36H246ZM244 425h811v23H244ZM217 618h813v51H217Z"/></clipPath>`,
    layout: face => `<g id="signal"><use href="#drawing"/>${face}</g>
      <g clip-path="url(#slices)"><g id="drop"><use href="#signal"/>
        <path d="M321 254h232M777 442h180M328 624h128" stroke="#1cffff" stroke-width="10"/>
        <path d="M791 240h93M380 428h138M739 643h105" stroke="#ff2185" stroke-width="10"/>
      </g></g>`,
    css: `
    #drop { animation: signal 5s steps(1) infinite }
    @keyframes signal {
      0%, 28%, 79%, 100% { opacity: 0 }
      21%, 75% { opacity: 1; transform: translateX(36px) }
      24%, 77% { transform: translateX(-28px) }
    }`
  })

const noir = portrait('Noir', 'Keeping watch through the blinds',
  'A passing beam of light moves across the fedora and face in the direction of the glance.', [641, 519, 215], {
    lid: '#8c8c8c',
    defs: `<clipPath id="window"><path d="M434 444L483 390L811 351L866 469L850 640Q631 1000 463 714Z"/></clipPath>`,
    face: `<g clip-path="url(#window)"><path id="beam" fill="#fff" opacity=".18" d="M378 688L919 470V535L378 753Z"/></g>`,
    css: `
    #beam { animation: beam 5s ease-in-out infinite }
    @keyframes beam {
      0%, 73%, 100% { opacity: 0; transform: translateY(220px) }
      26% { opacity: .26 }
      60%, 72% { opacity: 0; transform: translateY(-240px) }
    }`
  })

const matrix = portrait('Matrix', 'Reading streams of green code',
  'Columns of binary digits scroll at different speeds in the dark lenses.', [628, 436, 238], {
    eyes: null,
    defs: `<clipPath id="lenses"><rect x="398" y="388" width="196" height="106" rx="35"/>
      <rect x="666" y="388" width="193" height="106" rx="35"/></clipPath>`,
    face: `<g clip-path="url(#lenses)">
      <rect x="385" y="375" width="490" height="144" fill="#03160f"/>
      ${[410, 677].map(start => Array.from({ length: 9 }, (_, i) =>
        `<g transform="translate(${start + 21 * i} 380)"><g class="bits" style="animation-delay:-${i * .49}s">
          ${Array.from({ length: 12 }, (_, j) =>
            `<path transform="translate(0 ${(j - 6) * 22})" stroke="${j % 6 === i % 6 ? '#c0ffd1' : '#29d970'}" fill="none" stroke-width="3" d="${(j * 3 + i * 7) % 9 > 3 ? 'M1 5L6 1V15' : 'M1 1H10V15H1Z'}"/>`).join('')}
        </g></g>`).join('')).join('')}
    </g>`,
    css: `
    .bits { animation: rain 2.5s linear infinite }
    g:nth-child(even) > .bits { animation-duration: 1.25s }
    @keyframes rain { to { transform: translateY(132px) } }`
  })

const anon = portrait('Anonymous', 'Peeking through a paper bag',
  'Two curious eyes dart from side to side behind the cutouts.', [626, 404, 209], {
    eyes: null,
    face: `<g id="peek">${[521, 731].map(x => `<g transform="translate(${x} 404)">
      <ellipse rx="19" ry="26" fill="#fff7dc"/><circle r="10"/><circle cx="4" cy="-6" r="4" fill="white"/>
    </g>`).join('')}</g>`,
    css: `
    #peek { animation: peek 5s ease-in-out infinite; transform-origin: 626px 404px }
    @keyframes peek {
      0%, 13%, 81%, 100% { transform: none }
      18%, 38% { transform: translateX(-16px) }
      43%, 68% { transform: translateX(16px) }
      70% { transform: translateX(16px) scaleY(.05) }
      72% { transform: translateX(16px) }
    }`
  })

export const batchEleven = { 'dark-mode': dark, glitch, noir, matrix, anon }
