import { portrait, lettering } from './portrait-tools.mjs'

const voice = [12, 22, 34, 23, 40, 26, 16].map((height, i) =>
  `<g transform="translate(${(i - 3) * 14} 43)">
    <path class="voice" style="animation-delay:-${i * .11}s" stroke-linecap="round" stroke-width="9" stroke="#98fff4" d="M0 ${-height / 2}V${height / 2}"/>
  </g>`).join('')

export const ai = portrait('AI assistant', 'Listening as a little desk robot answers',
  'Russ looks down at the assistant. Its eyes blink, the waveform follows its reply and the LEDs curl into a smile.',
  [631, 332, 164, true, -1], {
    source: '../artificial-intelligence.mjs',
    eyes: [[504, 318, 96, 26], [676, 316, 90, 26]],
    props: `<g transform="translate(945 819) rotate(11)">
      <g id="robot-eyes" fill="#47faff">
        ${[-57, 57].map(x => `<rect x="${x - 15}" y="-58" width="30" height="58" rx="15"/>`).join('')}
      </g>
      <path id="smile" d="M-30 34Q0 64 30 34" stroke="#98fff4" stroke-width="11" stroke-linecap="round" fill="none"/>
      <g id="answer" opacity="0">${voice}</g>
    </g>`,
    css: `
    #robot-eyes { animation: listen 5s ease-in-out infinite; transform-origin: 0 -29px }
    #answer { animation: speak 5s linear infinite }
    #smile { animation: smile 5s ease-out infinite }
    .voice { animation: talk .5s ease-in-out infinite alternate }
    @keyframes listen {
      0%, 10%, 15%, 71%, 76%, 100% { transform: none }
      12%, 73% { transform: scaleY(.09) }
      21%, 63% { transform: translate(-9px,-8px) }
    }
    @keyframes smile { 0%, 14%, 72%, 100% { opacity: 1 } 18%, 68% { opacity: 0 } }
    @keyframes speak { 0%, 18%, 68%, 100% { opacity: 0 } 21%, 65% { opacity: 1 } }
    @keyframes talk { 0% { transform: scaleY(.13) } 48% { transform: scaleY(1.2) } 100% { transform: scaleY(.6) } }`
  })

// Each hemisphere carries a set of circuit traces leading into the chip.
function hemisphere(side) {
  const colour = side === 1 ? '#dab6ff' : '#68fcff'
  const branches = [
    ['M31 -48V-85L60 -114V-143', 60, -143],
    ['M48 -29H71L109 -67V-101', 109, -101],
    ['M48 -6H98L126 -34H164', 164, -34],
    ['M48 18H122L147 43H183', 183, 43],
    ['M48 37H79L116 74V109', 116, 109],
    ['M24 50V83L58 117V142', 58, 142]
  ]
  return `<g transform="scale(${side} 1)" stroke="${colour}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path fill="${side === 1 ? '#41267c' : '#064977'}" fill-opacity=".91" stroke-width="8"
      d="M0 -37V-135C0 -202 81 -206 102 -162C149 -172 185 -135 183 -98C225 -86 246 -36 222 5C251 44 230 100 179 105C174 144 132 167 98 155C71 202 0 190 0 137V49"/>
    <path opacity=".65" stroke-width="7" d="M102 -162Q73 -154 80 -121M183 -98Q153 -101 145 -75M222 5Q201 -20 180 1M179 105Q174 81 149 79M98 155Q77 144 85 118M14 -87V-119"/>
    ${branches.map(([d, x, y], i) => `<g>
      <path d="${d}" stroke-width="6" opacity=".73"/>
      <path class="pulse" d="${d}" style="animation-delay:-${i * .35}s" stroke="white" stroke-width="7" stroke-dasharray="23 200"/>
      <circle cx="${x}" cy="${y}" r="9" stroke-width="5" fill="#fff"/>
    </g>`).join('')}
  </g>`
}

export const neural = portrait('Neural network', 'Projecting a neural network from a handheld device',
  'Light travels from the chip through both halves of a holographic brain. The projector stays level between the hands.',
  [630, 357, 175, true], {
    source: '../artificial-intelligence.mjs',
    eyes: [[489, 343, 98, 28], [674, 342, 98, 28]],
    defs: `<linearGradient id="beam" x2="0" y2="1">
      <stop stop-color="#baacff" stop-opacity=".04"/>
      <stop offset="1" stop-color="#64faff" stop-opacity=".65"/>
    </linearGradient>`,
    props: `<path fill="url(#beam)" d="M411 863L841 863L719 1136Q624 1150 535 1136Z"/>
      <ellipse cx="626" cy="1136" rx="109" ry="8" fill="#d4ffff"/>
      <g transform="translate(626 898)">
        <g id="brain">
          ${hemisphere(-1)}${hemisphere(1)}
          <rect x="-54" y="-54" width="108" height="108" rx="19" fill="#14153b" stroke="white" stroke-width="7"/>
          <g fill="#ecffff">${lettering('AI', 0, -25, 65, 50)}</g>
        </g>
      </g>`,
    css: `
    #brain { animation: project 5s ease-in-out infinite }
    .pulse { animation: transmit 2.5s linear infinite }
    @keyframes project { 50% { transform: translateY(-23px) } }
    @keyframes transmit { to { stroke-dashoffset: -223 } }`
  })
