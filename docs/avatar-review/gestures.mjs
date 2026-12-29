import { readFileSync } from 'node:fs'

// Paint the shirt and upper arm behind the original hand before adding the
// separately traced forearm. The thumb stays fixed relative to the fist.
const shapes = {
  down: {
    clear: 'M0 380H389L478 560V710L383 747L401 894H272L293 739H100L0 843Z',
    back: `<path fill="#511e57" d="M61 771L90 747L213 765L259 748L333 760L403 758V905H255L247 810Z"/>
      <path fill="none" stroke="#100913" stroke-width="15" d="M254 749Q331 765 402 758"/>
      <path fill="none" stroke="#08d6f2" stroke-width="8" d="M253 752Q339 769 405 761"/>
      <path fill="#fba676" stroke="#1d0d11" stroke-width="6" d="M-20 881V652Q20 694 79 748L68 877Z"/>`,
    pivot: '0px 728px', angle: 6
  },
  up: {
    clear: 'M0 1175L51 1107L110 1026L144 920L192 861L220 539H357L367 750L400 744L467 815V1039L291 1075L277 1195L262 1254H0Z',
    back: `<path fill="#047c67" d="M34 1198L60 1055L136 963L183 852L207 817L302 791L411 738L479 822V1044L289 1099L244 1265H50Z"/>
      <path fill="#014f40" d="M42 1133L132 984L145 882L195 957L234 831L337 779L476 928L328 881L266 1028L319 998L275 1203L255 1259H63Z"/>
      <path fill="none" stroke="#100d0c" stroke-width="14" d="M180 814Q317 779 410 733"/>
      <path fill="none" stroke="#00d4e5" stroke-width="8" d="M181 819Q317 783 411 737"/>
      <path fill="#ed8458" stroke="#170d0c" stroke-width="6" d="M7 1268Q23 1080 119 1106L254 1185Q270 1204 258 1268Z"/>`,
    pivot: '113px 1248px', angle: -4
  }
}

export function gesture(direction) {
  const { clear, back, pivot, angle } = shapes[direction]
  const arm = readFileSync(new URL(`avatars/layers/thumbs-${direction}-arm.svg`, import.meta.url), 'utf8')
  return {
    defs: `<clipPath id="still"><path clip-rule="evenodd" d="M0 0H1254V1254H0Z${clear}"/></clipPath>`,
    layout: face => `${back}<use href="#drawing" clip-path="url(#still)"/>${face}
      <g id="arm">${arm.slice(arm.indexOf('</title>') + 8, arm.lastIndexOf('</svg>'))}</g>`,
    css: `
    #arm { animation: gesture 5s ease-in-out infinite; transform-origin: ${pivot} }
    @keyframes gesture {
      0%, 11%, 56%, 100% { transform: none }
      24%, 40% { transform: rotate(${angle}deg) }
    }`
  }
}
