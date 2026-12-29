import { ai, neural } from './artificial-intelligence.mjs'
import { portrait, lettering, chart, pulse } from './portrait-tools.mjs'

const lights = `
    .light { animation: ethernet 1.25s steps(1) infinite }
    @keyframes ethernet { 0%, 20%, 38%, 90% { opacity: .14 } 10%, 31%, 66%, 98% { opacity: 1 } }`

const switchBox = portrait('Network switch', 'Watching a switch run its power-on test',
  'Sixteen port indicators blink in sequence. The switch stays level between both hands.', [631, 309, 173], {
    props: `<g fill="#e4e9ef">${lettering('GbE', 277, 1032, 65, 23)}</g>
      <circle cx="278" cy="1016" r="7" fill="#70ff80"/>
      ${Array.from({ length: 16 }, (_, i) => `<g transform="translate(${330 + i * 43} 1024)">
        <rect width="42" height="40" rx="3" fill="#aab1bb" stroke="#161828" stroke-width="2"/>
        <path fill="#10131c" d="M5 11H13V5H29V11H37V34H5Z"/>
        <path d="M9 29H33" stroke="#c99c5f" stroke-width="6" stroke-dasharray="2 1"/>
        <rect class="light" x="10" y="-15" width="21" height="7" rx="2" fill="#a4ff66" style="animation-delay:${i * .13}s"/>
      </g>`).join('')}`,
    css: lights
  })

const wired = portrait('Patch panel', 'Checking traffic on three live connections',
  'Packets run into the switch along the blue, green and yellow cables. The status lights respond above the ports.', [631, 397, 188, true], {
    props: `<g fill="none" stroke-linecap="round" stroke-width="9">
      ${['M618 1097Q632 1167 619 1255', 'M679 1097Q700 1175 682 1255', 'M738 1097Q748 1157 738 1255'].map((d, i) => `<g>
        <path d="${d}" class="traffic" stroke="${['#b7fbff', '#b8ffac', '#fff8bd'][i]}" style="animation-delay:-${i * .38}s"/>
        <path class="light" d="M${612 + i * 60} 1008h16" stroke="#76ff80" style="animation-delay:-${i * .38}s"/>
      </g>`).join('')}
    </g>`,
    css: lights + `
    .traffic { stroke-dasharray: 26 210; animation: packet 1.25s linear infinite }
    @keyframes packet { to { stroke-dashoffset: 236 } }`
  })

const off = portrait('Headphones off', 'Pausing the track to listen to someone else',
  'The level meters in the glasses fall silent and a pause symbol appears. The headphones rest on the neck.', [628, 421, 224], {
    face: `<g id="fade">${chart(447, 471, 7, 19, '#92f8ff')}${chart(694, 471, 7, 19, '#92f8ff')}</g>
      <path id="pause" stroke="#beffff" stroke-width="11" d="M741 441V472M764 441V472" opacity="0"/>`,
    css: pulse + `
    #fade { animation: cut 5s ease-out infinite }
    #pause { animation: paused 5s ease-out infinite }
    @keyframes cut { 0%, 31%, 95%, 100% { opacity: 1 } 40%, 87% { opacity: 0 } }
    @keyframes paused { 0%, 40%, 87%, 100% { opacity: 0 } 48%, 78% { opacity: 1 } }`
  })

export const batchSeven = { network: switchBox, 'network-02': wired, ai, 'ai-02': neural, 'headphones-off': off }
