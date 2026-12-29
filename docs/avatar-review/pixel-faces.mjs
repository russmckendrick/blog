// Front views from the supplied status bar sheet, top row only.
// Coordinates are in 10-unit pixels. Keep the brows inside the glasses.
const ink = '#270f10'
const dark = '#6c251b'
const shade = '#bb5036'
const peach = '#faa372'
const glow = '#ffdaaa'

function path(fill, d) {
  return `<path fill="${fill}" d="${d}"/>`
}

const brows = {
  steady: 'M1 5H4V4H10V5H14V6H18V8H13V7H8V6H1Z',
  raised: 'M1 6H3V5H6V4H10V3H16V5H11V6H8V7H1Z',
  fierce: 'M0 4H6V5H10V6H13V7H16V8H19V11H15V10H12V9H9V8H5V7H0Z'
}

function eye(mode, offset, right) {
  const wide = mode === 'shout'
  const glowEyes = mode === 'gold'
  const fierce = mode === 'grit' || mode === 'grin'
  const arch = wide ? 'raised' : fierce || offset < 0 ? 'fierce' : 'steady'
  const x = 10 + offset
  const socket = wide
    ? 'M3 9H5V8H14V9H16V10H17V14H15V15H5V14H3Z'
    : fierce
      ? 'M3 10H9V11H14V12H16V14H5V13H3Z'
      : 'M3 11H5V10H13V11H16V14H4V13H3Z'
  const edge = wide
    ? 'M2 9H4V8H5V7H14V8H16V9H18V14H16V15H15V16H5V15H3V14H2Z'
    : fierce
      ? 'M1 9H9V10H14V11H17V12H18V14H16V15H5V14H3V13H1Z'
      : 'M1 11H3V10H5V9H14V10H16V11H18V14H16V15H5V14H3V13H1Z'
  const iris = glowEyes ? '' : `<g transform="translate(${x} 12)">
    ${path('#33413c', 'M-3 -3H2V-2H3V2H2V3H-2V2H-3Z')}
    ${path('#77856d', 'M-2 -1H2V2H-2Z')}
    ${path('#120e13', 'M-2 -2H1V-1H2V1H1V2H-2Z')}
    ${path('#fff9e1', 'M0 -2H1V-1H0Z')}
  </g>`
  return `<g transform="translate(${right ? 85 : 41} 40) scale(${right ? -1 : 1} 1)">
    ${path(right ? peach : '#f78a5a', 'M0 3H19V16H17V17H3V16H0Z')}
    ${path(shade, 'M0 6H5V5H15V6H18V8H19V15H17V16H14V17H5V16H2V15H0Z')}
    ${path(peach, 'M2 8H6V6H14V7H16V10H13V11H3Z')}
    ${path(glow, wide ? 'M4 7H10V6H14V7H13V8H4Z' : 'M5 8H11V9H5Z')}
    ${path('#451c12', brows[arch])}
    ${path(ink, edge)}
    ${path(glowEyes ? '#ffb524' : '#cbb4a8', socket)}
    <clipPath id="${mode}-${right ? 'r' : 'l'}"><path d="${socket}"/></clipPath>
    <g clip-path="url(#${mode}-${right ? 'r' : 'l'})">
    ${path(glowEyes ? '#ffffc2' : '#fff6eb', 'M4 11H17V16H4Z')}
      ${iris}
    </g>
    ${path(glowEyes ? '#ffed74' : dark, 'M6 15H14V16H6Z')}
  </g>`
}

const mouths = {
  straight: [
    [shade, 'M-13 4H-11V3H-7V2H-1V3H2V2H8V3H12V4H13V6H11V5H-11V6H-13Z'],
    [ink, 'M-12 5H-10V4H-6V3H6V4H11V5H13V6H10V5H5V4H-5V5H-10V6H-12Z'],
    ['#ffb888', 'M-6 5H5V6H-6Z'],
    [shade, 'M-5 7H4V8H-5Z']
  ],
  grit: [
    [dark, 'M-13 3H-11V2H-7V1H7V2H11V3H13V8H10V7H-10V8H-13Z'],
    [ink, 'M-12 4H-10V3H-6V2H6V3H10V4H12V7H9V6H-9V7H-12Z'],
    ['#c7a99a', 'M-10 4H-6V3H6V4H10V6H-10Z'],
    ['#fff5da', 'M-9 4H-5V3H5V4H9V5H-9Z'],
    [shade, 'M-6 8H6V9H-6Z']
  ],
  shout: [
    [shade, 'M-10 4H-9V2H-6V1H6V2H9V4H10V11H8V13H-8V11H-10Z'],
    [ink, 'M-8 4H-7V3H-5V2H5V3H7V4H8V11H6V12H-6V11H-8Z'],
    ['#fff3d4', 'M-6 3H6V5H-6Z'],
    ['#8f3030', 'M-6 10H-4V9H4V10H6V12H-6Z'],
    ['#e86552', 'M-4 10H3V11H-4Z']
  ],
  grin: [
    [shade, 'M-16 0H-14V1H-10V2H10V1H14V0H16V3H14V5H12V7H9V9H6V10H-6V9H-9V7H-12V5H-14V3H-16Z'],
    [ink, 'M-15 1H-13V2H-9V3H9V2H13V1H15V3H13V5H11V6H9V7H7V8H-7V7H-9V6H-11V5H-13V3H-15Z'],
    ['#ccada0', 'M-12 3H-9V4H9V3H12V4H10V5H8V6H6V7H-6V6H-8V5H-10V4H-12Z'],
    ['#fff5de', 'M-11 3H-9V4H9V3H11V4H9V5H6V6H-6V5H-9V4H-11Z'],
    [glow, 'M-4 10H4V11H-4Z']
  ]
}

function mouth(mode) {
  const style = mouths[mode] || mouths.straight
  return `<g transform="translate(63 69)">
    ${path(peach, 'M-13 2H13V3H14V6H11V8H-10V7H-14V3H-13Z')}
    ${path('#f58759', 'M-14 3H-8V5H-4V7H1V8H-10V7H-14Z')}
    ${style.map(([colour, d]) => path(colour, d)).join('')}
  </g>`
}

// Each hold is an integer number of ticks at ten ticks per second.
const sequence = [
  ['centre', 7], ['left', 6], ['centre', 3], ['right', 6], ['centre', 4],
  ['grit', 5], ['shout', 4], ['grit', 3], ['centre', 4], ['grin', 9],
  ['gold', 5], ['centre', 4]
]
const ticks = sequence.reduce((total, [, hold]) => total + hold, 0)
const modes = [...new Set(sequence.map(([mode]) => mode))]

function expression(mode) {
  const dx = mode === 'left' ? -3 : mode === 'right' ? 3 : 0
  const crease = mode === 'grin' || mode === 'grit'
    ? path(shade, 'M54 39H56V40H59V41H61V43H59V42H57V41H54ZM72 39H70V40H67V41H65V43H67V42H69V41H72Z')
    : ''
  return `<g id="face-${mode}" opacity="${mode === 'centre' ? 1 : 0}">
    ${crease}${eye(mode, dx, false)}${eye(mode, -dx, true)}${mouth(mode)}
  </g>`
}

function timing(mode) {
  let t = 0
  const keyframes = sequence.map(([name, hold]) => {
    const at = +(100 * t / ticks).toFixed(4)
    t += hold
    return `${at}% { opacity: ${name === mode ? 1 : 0} }`
  })
  return `
    #face-${mode} { animation: ${mode} ${ticks / 10}s steps(1, end) infinite }
    @keyframes ${mode} { ${keyframes.join(' ')} }`
}

export const pixelFaces = {
  duration: ticks / 10,
  nextPrompt: 'Keep Russ front-facing in turquoise with the shared black frames. Use the supplied Doomguy sheet as the expression reference. Recreate only the clean front-facing poses in top-row columns 1, 2, 3, 6, 7, 8 and 9. Change gaze, brows and mouth in discrete pixel steps. No head turns, injuries, blood, heart or floating icons. Keep the shirt and background unchanged.',
  expressionSource: '../pixel-faces.mjs',
  eyes: null,
  layout: (frames, animated) => `<use href="#drawing"/>
    <g transform="scale(10)" shape-rendering="crispEdges">
      ${(animated ? modes : ['centre']).map(expression).join('')}
    </g>${frames}`,
  css: modes.map(timing).join('')
}
