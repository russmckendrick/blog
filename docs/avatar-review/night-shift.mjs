import { portrait, lettering } from './portrait-tools.mjs'

// Seven-segment alarm clock. Leave the display on the laptop facing Russ.
function digit(n, x) {
  const segments = [
    'M6 0H51L44 7H13Z', 'M52 2V40L45 36V9Z', 'M52 44V82L45 75V48Z',
    'M51 84H6L13 77H44Z', 'M5 82V44L12 48V75Z', 'M5 40V2L12 9V36Z',
    'M6 42L13 38H44L51 42L44 46H13Z'
  ]
  return `<g transform="translate(${x} 1102) skewX(-4)">
    ${segments.map((d, i) => `<path d="${d}" opacity="${(n === 3 ? [4, 5].includes(i) : i === 6) ? .09 : 1}"/>`).join('')}
  </g>`
}

export const deployment = portrait('3 AM deployment', 'Waiting for the production rollout at 03:00',
  'The alarm clock reads 03:00 as a build progresses across the lenses. A green tick confirms success. A rocket sticker marks the deploy laptop.',
  [630, 363, 170, true, -1.4], {
    source: '../night-shift.mjs',
    eyes: [[496, 352, 95, 27], [672, 348, 93, 27]],
    lid: '#cd8279',
    props: `<g fill="#ff6258" stroke="#ff6258" stroke-width="1.7">
      ${digit(0, 63)}${digit(3, 128)}${digit(0, 220)}${digit(0, 285)}
      <path id="colon" d="M197 1125h12v12h-12ZM195 1150h12v12h-12Z"/>
      ${lettering('AM', 369, 1105, 51, 29)}
    </g>
    <g transform="translate(1020 1082) rotate(-8)" stroke-linejoin="round">
      <path d="M-122 -12H-71L-74 -39L-41 -59L-26 -58Q3 -98 71 -92Q74 -54 53 -12H122V56H-122Z" fill="#131832" stroke="#fff4d8" stroke-width="10"/>
      <path d="M-34 -31L-60 -28L-39 -48L-16 -47ZM27 -28L25 -4H2Z" fill="#fb714e"/>
      <path d="M-26 -31Q5 -86 61 -83Q59 -27 4 -4Z" fill="#effbff"/>
      <path d="M31 -79L57 -55L62 -84Z" fill="#ff7549"/>
      <circle cx="20" cy="-46" r="13" fill="#41d9fa" stroke="#101b39" stroke-width="6"/>
      <path d="M-30 -25L-11 -8L-53 -5Z" fill="#ffbd45"/>
      <g fill="#fff4d8">${lettering('DEPLOY', 0, 7, 203, 36)}</g>
    </g>`,
    face: `<g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <path stroke="#303149" d="M485 394H590M668 390H748"/>
      <path stroke="#8af3ff" id="build" d="M485 394H590"/>
      <path stroke="#76ffc4" id="ship" d="M668 390H748"/>
      <path stroke="#76ffc4" id="tick" d="M763 388L770 395L785 376"/>
    </g>`,
    css: `
    #colon { animation: tick 1s steps(1) infinite }
    @keyframes tick { 50% { opacity: .18 } }
    #build, #ship, #tick { animation: deploy 5s ease-in-out infinite; stroke-dasharray: 110 }
    #ship { animation-name: release }
    #tick { animation-name: confirm; stroke-dasharray: 38 }
    @keyframes deploy { 0% { stroke-dashoffset: 110 } 38%, 92% { stroke-dashoffset: 0; opacity: 1 } 96%, 100% { opacity: 0 } }
    @keyframes release { 0%, 38% { stroke-dashoffset: 110 } 72%, 92% { stroke-dashoffset: 0; opacity: 1 } 96%, 100% { opacity: 0 } }
    @keyframes confirm { 0%, 72% { stroke-dashoffset: 38 } 80%, 92% { stroke-dashoffset: 0; opacity: 1 } 96%, 100% { opacity: 0 } }`
  })
