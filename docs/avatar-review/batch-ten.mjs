import { portrait, lettering, glance } from './portrait-tools.mjs'

const hipster = portrait('Hipster', 'A wink over the top of a vintage record tee',
  'The right eyelid closes briefly. The small record graphic is centred between the plaid lapels.', [626, 337, 163], {
    props: `<g transform="translate(628 915)">
      <circle r="90" fill="#1b1622" stroke="#fee6b9" stroke-width="5"/>
      ${[45, 56, 67, 78].map(r => `<circle r="${r}" stroke="#9d897f" fill="none" stroke-width="2"/>`).join('')}
      <circle r="33" fill="#fa9058"/><circle r="7" fill="#101022"/>
      <path d="M-86 -15A86 86 0 0 1 -54 -66L-23 -27L-36 -7ZM86 15A86 86 0 0 1 54 66L23 27L36 7Z" fill="#ffe2b3" opacity=".58"/>
    </g>`,
    face: `<g id="wink" opacity="0">
      <path d="M497 342Q537 299 590 341Q541 370 497 342Z" fill="#e88b5f"/>
      <path d="M497 341Q545 356 590 341Q548 367 497 341Z" fill="#461e16"/>
    </g>`,
    css: `
    #wink { animation: wink 5s ease-in-out infinite }
    @keyframes wink { 0%, 23%, 34%, 100% { opacity: 0 } 25%, 32% { opacity: 1 } }`
  })

const nerd = portrait('Calculator', 'Working out the answer on a pocket calculator',
  'The LCD changes from 6 × 7 to 42. The pen, braces and bow tie stay in place.', [625, 372, 200], {
    props: `<g fill="#1a3522">
      <g id="sum">${lettering('6 × 7', 882, 1072, 78, 21)}</g>
      <g id="answer" opacity="0">${lettering('42', 906, 1072, 43, 22)}</g>
    </g>`,
    face: `<path id="spark" d="M795 379L800 399L820 405L800 409L795 430L790 409L770 405L790 399Z" fill="#fffbaf" opacity="0"/>`,
    css: `
    #sum { animation: sum 5s steps(1) infinite }
    #answer { animation: answer 5s steps(1) infinite }
    #spark { animation: spark 5s ease-in-out infinite; transform-origin: 795px 405px }
    @keyframes sum { 0%, 92% { opacity: 1 } 43% { opacity: 0 } }
    @keyframes answer { 0%, 92% { opacity: 0 } 43% { opacity: 1 } }
    @keyframes spark { 0%, 41%, 57%, 100% { opacity: 0; transform: scale(.2) } 47% { opacity: 1; transform: scale(1) } }`
  })

const rollneck = portrait('Roll neck', 'Checking the next slide offstage',
  'The gaze shifts from the wings back to the audience. The jacket and collar stay still.', [630, 422, 228],
  glance('M466 427Q520 385 567 430Q523 449 466 427ZM704 429Q755 388 803 423Q757 445 704 429Z', [[535, 421], [770, 420]], -31, 19)
)

const snug = portrait('Snug', 'Looking up as the first snow falls',
  'Snowflakes drift around the cardigan and shoulder strap. The mountain scene under the strap stays still.', [627, 345, 193], {
    props: `<g fill="#f5fcff" stroke="#bbd5e4" stroke-width="2">
      ${Array.from({ length: 26 }, (_, i) => {
        const x = (i % 2 ? 936 : 68) + (i * 93 % 282)
        return `<circle class="flake" cx="${x}" cy="${(i * 157) % 1100 + 78}" r="${6 + i % 6}" style="animation-delay:-${(i * .38).toFixed(2)}s"/>`
      }).join('')}
    </g>`,
    css: `
    .flake { animation: snow 5s linear infinite }
    @keyframes snow {
      0% { transform: translate(-32px,-165px); opacity: 0 }
      20%, 75% { opacity: .88 }
      100% { transform: translate(20px,185px); opacity: 0 }
    }`
  })

const suit = portrait('Suit', 'Taking a listening break between meetings',
  'Light moves over the silver AirPods Max on the lapels. Both cups stay attached to the headband behind the collar.', [632, 342, 187], {
    defs: `<clipPath id="cups"><path d="M390 732C455 688 492 741 508 845Q523 928 435 932C365 935 329 765 390 732ZM866 732C800 690 761 735 744 845Q727 930 818 932C890 932 927 764 866 732Z"/></clipPath>`,
    props: `<g clip-path="url(#cups)" fill="#fff" opacity=".5">
      <path id="sheen" d="M149 940L248 706H299L200 940ZM488 940L587 706H638L539 940Z"/>
    </g>`,
    css: `
    #sheen { animation: gleam 5s ease-in-out infinite }
    @keyframes gleam { 0%, 17% { transform: none } 62%, 100% { transform: translateX(440px) } }`
  })

export const batchTen = { hipster, nerd, jobs: rollneck, snug, suit }
