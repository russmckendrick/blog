// All lettering is converted to outlines so the props look the same offline.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

const font = opentype.parse(Uint8Array.from(readFileSync(new URL('../../public/fonts/atkinson-bold.woff', import.meta.url))).buffer)

function lettering(text, x, y, width, height) {
  const path = font.getPath(text, 0, 0, 100)
  const box = path.getBoundingBox()
  return `<path transform="translate(${x} ${y}) scale(${width / (box.x2 - box.x1)} ${height / (box.y2 - box.y1)}) translate(${-(box.x1 + box.x2) / 2} ${-box.y1})" d="${path.toPathData(1)}"/>`
}

const ai = {
  title: 'AI coffee',
  note: 'A curious glance at a hovering chip as the coffee steams',
  review: 'The chip floats above the open palm. Check the gap above the fingers and the steam rising from the coffee.',
  duration: 4.8,
  props: `<g id="chip" transform="translate(1006 760)">
    <g id="hover">
      <g stroke-linecap="round" stroke-width="13" stroke="#1e3447">
        ${[0, 90, 180, 270].map(angle => `<path transform="rotate(${angle})" d="M-52 -71V-97M-18 -71V-97M18 -71V-97M52 -71V-97"/>`).join('')}
      </g>
      <rect x="-79" y="-79" width="158" height="158" rx="24" fill="#66e6f3" stroke="#112337" stroke-width="9"/>
      <rect x="-62" y="-62" width="124" height="124" rx="13" fill="#13293e"/>
      <g fill="#fff">${lettering('AI', 0, -31, 96, 62)}</g>
      <circle id="led" cx="-46" cy="-47" r="6" fill="#50eaff"/>
    </g>
  </g>
  <g id="vapour" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round">
    <path d="M521 887C552 851 486 818 526 778"/>
    <path d="M566 878C599 827 536 825 573 751"/>
  </g>`,
  css: `
    #hover { animation: float 2.4s ease-in-out infinite; transform-origin: 0 0 }
    #led { animation: led 1.2s ease-in-out infinite }
    @keyframes float { 0%, 100% { transform: none } 50% { transform: translateY(-54px) rotate(5deg) } }
    @keyframes led { 45% { opacity: .15 } }
    #vapour path { stroke-dasharray: 71 180; animation: rise 2.4s linear infinite }
    #vapour path + path { animation-delay: -1.2s }
    @keyframes rise { from { stroke-dashoffset: 72; opacity: 0 } 40% { opacity: .98 } to { stroke-dashoffset: -176; opacity: 0 } }`
}

// Extend the bottom of the playbook and grip beyond the artboard so they can
// lift together. The static Ansible print is independent of the moving cover.
const ansible = {
  title: 'Ansible',
  note: 'A quick lift of the playbook to show the cover',
  review: 'The thumb follows the playbook and stays below the lettering. The red Ansible mark stays on the shirt.',
  duration: 5.2,
  props: `<g id="ansible-print" transform="translate(627 1092) scale(.77)">
    <circle r="118" fill="#c92027"/>
    <path fill="#fff" fill-rule="evenodd" d="M-82 73L-14 -77Q0 -100 14 -77L82 71Q83 90 63 83L-35 5L-64 73ZM-24 -17L37 35L0 -52Z"/>
  </g>
  <path fill="#D8E3EC" d="M150 1027L479 943L492 963L547 1247H199L146 1042Z"/>
  <path fill="#94A9BD" d="M176 1136L183 1247H215L173 1051Z"/>
  <g id="playbook">
    <g transform="translate(153 1032) rotate(-13)">
      <rect width="342" height="470" rx="17" fill="#fff5e4" stroke="#131216" stroke-width="8"/>
      <path fill="#dcc4ac" d="M4 22Q5 4 21 4H30V458H4Z"/>
      <path fill="#fffdf7" d="M26 5H322Q336 5 337 24Q330 13 316 14H26Z"/>
      <g fill="#162036">
        ${lettering('ANSIBLE', 181, 36, 210, 46)}
        ${lettering('PLAYBOOK', 181, 96, 257, 46)}
      </g>
      <path d="M58 163H305" stroke="#c92027" stroke-width="7"/>
      <path fill="#fa9e6d" stroke="#271209" stroke-width="7" d="M-26 249Q1 217 63 205Q111 185 164 191L203 194C242 196 240 248 211 257Q179 268 143 268L97 306L92 433H-48Z"/>
      <path fill="#d2633c" d="M53 238Q129 268 222 244Q214 261 145 265L102 300L118 268Q78 259 53 238Z"/>
      <path fill="#ffbe93" d="M12 227Q106 183 202 198L164 202Q103 201 12 227Z"/>
      <path fill="#ffb58e" stroke="#d16a46" stroke-width="3" d="M179 200Q219 193 222 212Q228 235 211 238L182 236Q170 223 179 200Z"/>
      <path fill="#fff1d7" d="M180 203L196 202L180 217Z"/>
    </g>
  </g>`,
  css: `
    #playbook { animation: present 5.2s ease-in-out infinite; transform-origin: 324px 1310px }
    @keyframes present {
      0%, 16%, 73%, 100% { transform: none }
      32% { transform: translateY(-79px) rotate(1deg) }
      39%, 55% { transform: translateY(-69px) rotate(1deg) }
    }`
}

// Move the irises inside fixed eyelid outlines. The shared frames and blink
// overlays are painted above these parts, just as on the other portraits.
function gaze(id, shape, left, right, radius) {
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath>
    <g clip-path="url(#${id})">
      <path fill="#ede0db" d="${shape}"/>
      <g class="gaze">
        ${[left, right].map(([x, y]) => `<g transform="translate(${x} ${y})">
          <circle r="${radius}" fill="#686955" stroke="#302722" stroke-width="3"/>
          <circle r="9" fill="#100f0e"/>
          <circle cx="6" cy="-5" r="3.5" fill="#fff"/>
        </g>`).join('')}
      </g>
      <path fill="#572f29" opacity=".25" d="M460 322H800V354Q630 341 460 354Z"/>
    </g>`
}

const book = {
  title: 'Reading',
  face: gaze('reading-eyes', 'M518 349Q549 352 578 347Q558 379 518 349ZM681 347Q709 353 746 350Q719 380 681 347Z', [550, 353], [714, 353], 14),
  defs: `<clipPath id="page-edge"><path d="M175 450H1075V770L1013 784C801 830 675 808 625 908C582 820 478 830 242 784H175Z"/></clipPath>`,
  note: 'A page lifts, curls over the spine and settles',
  review: 'The page turns from the reader’s right to left. Both hands stay on the covers, thumbs inside.',
  duration: 5.4,
  props: `<g id="quill" transform="translate(835 977) rotate(29)" fill="none" stroke="#d2b985" stroke-width="6" stroke-linejoin="round">
    <path d="M0 171Q-59 112 -35 60L-15 76L-28 42Q-23 17 0 -18Q39 26 41 68L16 94L41 83Q41 144 0 171Z"/>
    <path d="M0 214Q-7 123 3 9M-2 134L21 112M-3 114L-20 96"/>
  </g>
  <g clip-path="url(#page-edge)"><g transform="translate(625 902)">
    <g id="leaf" opacity="0">
      <path fill="#fff9e8" stroke="#695942" stroke-width="5" stroke-linejoin="round" d="M0 14L-384 12L-351 -157C-191 -149 -68 -157 0 0Z"/>
      <path fill="#dfcfae" d="M0 8Q-58 -150 -224 -151Q-104 -148 -80 25Z"/>
    </g>
  </g></g>`,
  css: `
    .gaze { animation: read 5.4s linear infinite }
    @keyframes read {
      0%, 59%, 100% { transform: none }
      22%, 76%, 96% { transform: translateX(-10px) }
      48%, 78%, 98% { transform: translateX(9px) }
    }
    #leaf { animation: turn 5.4s linear infinite; transform-origin: 0 0 }
    @keyframes turn {
      0%, 23%, 63%, 100% { opacity: 0 }
      23%, 100% { transform: scale(1,.81) }
      28% { opacity: 1; transform: scale(.99,1.12) }
      40% { transform: scale(.42,1.42) }
      47% { transform: scale(-.36,1.4) }
      59% { opacity: 1; transform: scale(-1,1) }
      63% { transform: scale(-1,.82) }
    }`
}

const devops = {
  title: 'DevOps',
  note: 'A knowing wink to go with the T-shirt',
  review: 'The wink closes one eye behind the glasses. The folded arms and printed slogan stay still.',
  duration: 4.6,
  face: `<g id="wink" opacity="0">
    <path fill="#f99d70" d="M666 310Q699 268 750 295L770 309Q720 334 666 310Z"/>
    <path fill="#532015" d="M669 310Q708 313 757 305Q719 321 669 310ZM752 302L775 295L762 303ZM757 310L780 316L760 315Z"/>
    <path fill="#dc7046" d="M680 324Q712 331 745 319Q720 338 680 324Z"/>
  </g>`,
  // Hand-drawn block capitals share an 80-unit cap height. Scale the middle
  // line uniformly to keep its strokes and counters in proportion.
  props: `<g id="slogan" aria-label="It works on my machine" transform="translate(627 786)" fill="#fff8e6" fill-rule="evenodd">
    <g aria-label="IT WORKS" transform="translate(0 0) translate(-215 0)">
      <path transform="translate(0 0)" d="M0 0H18V80H0Z"/>
      <path transform="translate(25 0)" d="M0 0H52V16H35V80H17V16H0Z"/>
      <path transform="translate(102 0)" d="M0 0H18L24 48L33 0H49L58 48L64 0H82L68 80H49L41 37L33 80H14Z"/>
      <path transform="translate(191 0)" d="M14 0H41L55 14V66L41 80H14L0 66V14ZM21 16L18 19V61L21 64H34L37 61V19L34 16Z"/>
      <path transform="translate(253 0)" d="M0 0H41L53 12V41L43 51L55 80H36L26 54H18V80H0ZM18 16V38H32L35 35V19L32 16Z"/>
      <path transform="translate(315 0)" d="M0 0H18V31L36 0H56L33 37L56 80H35L21 52L18 57V80H0Z"/>
      <path transform="translate(378 0)" d="M13 0H40L52 12V26H34V18L32 16H20L18 18V27L21 30L42 36L52 46V67L39 80H12L0 68V53H18V62L20 64H32L34 62V52L31 49L10 43L0 33V13Z"/>
    </g>
    <g transform="translate(0 126)" fill="#53e5f4">
      <path id="stripes" d="M112 -22H201L190 -10H112ZM112 -6H187L176 6H112ZM112 10H173L162 22H112Z"/>
      <use href="#stripes" transform="scale(-1 1)"/>
    </g>
    <g aria-label="ON MY" transform="translate(0 98) scale(.7) translate(-144 0)">
      <path transform="translate(0 0)" d="M14 0H41L55 14V66L41 80H14L0 66V14ZM21 16L18 19V61L21 64H34L37 61V19L34 16Z"/>
      <path transform="translate(66 0)" d="M0 0H17L39 42V0H56V80H39L17 38V80H0Z"/>
      <path transform="translate(151 0)" d="M0 0H21L34 38L47 0H68V80H51V33L39 65H29L17 33V80H0Z"/>
      <path transform="translate(230 0)" d="M0 0H20L29 29L38 0H58L38 50V80H20V50Z"/>
    </g>
    <g aria-label="MACHINE" transform="translate(0 173) translate(-202 0)">
      <path transform="translate(0 0)" d="M0 0H21L34 38L47 0H68V80H51V33L39 65H29L17 33V80H0Z"/>
      <path transform="translate(76 0)" d="M19 0H41L60 80H41L38 65H21L18 80H0ZM30 19L24 50H35Z"/>
      <path transform="translate(144 0)" d="M13 0H40L53 13V31H35V19L32 16H21L18 19V61L21 64H32L35 61V49H53V67L40 80H13L0 67V13Z"/>
      <path transform="translate(205 0)" d="M0 0H18V31H36V0H54V80H36V47H18V80H0Z"/>
      <path transform="translate(267 0)" d="M0 0H18V80H0Z"/>
      <path transform="translate(293 0)" d="M0 0H17L39 42V0H56V80H39L17 38V80H0Z"/>
      <path transform="translate(357 0)" d="M0 0H47V16H18V31H43V47H18V64H47V80H0Z"/>
    </g>
  </g>`,
  css: `
    #wink { animation: wink 4.6s ease-in-out infinite }
    @keyframes wink { 0%, 17%, 30%, 100% { opacity: 0 } 19%, 27% { opacity: 1 } }`
}

const cloud = {
  title: 'Cloud',
  face: gaze('sky-eyes', 'M490 368Q515 312 570 368Q526 367 490 368ZM693 365Q736 314 767 365Q732 364 693 365Z', [520, 351], [721, 350], 16) + `
  <g clip-path="url(#lenses)" fill="#fff" opacity=".65">
    <g id="reflected-sky">
      ${[0, 1, 2, 3].map(i => `<use href="#cumulus" transform="translate(${289 + i * 225} 402) scale(.29 .18)"/>`).join('')}
    </g>
  </g>`,
  note: 'An upward glance follows clouds reflected in the glasses',
  review: 'The reflections move across the lenses below the eyes. The cloud print and hoodie stay still.',
  duration: 6,
  defs: `<path id="cumulus" d="M-74 52A45 45 0 0 1 -74 -38A62 62 0 0 1 47 -40A47 47 0 1 1 72 52Z"/>
    <clipPath id="lenses"><path d="M437 384H595L582 415H451ZM666 384H823L808 415H680Z"/></clipPath>`,
  props: `<g id="cloud-print" transform="translate(627 1113) scale(1.02)" stroke-linejoin="round">
    <use href="#cumulus" stroke="#347ba8" stroke-width="12" fill="#fff"/>
    <path d="M-69 39H71Q91 39 101 22Q78 33 55 24Q9 41 -16 30Q-58 38 -99 19Q-93 39 -69 39Z" fill="#c7e9fb"/>
  </g>`,
  css: `
    .gaze { animation: follow 6s ease-in-out infinite }
    @keyframes follow {
      0%, 10%, 64%, 100% { transform: none }
      44%, 58% { transform: translateX(17px) }
    }
    #reflected-sky { animation: drift 6s linear infinite }
    @keyframes drift { from { transform: translateX(0) } to { transform: translateX(225px) } }`
}

export const batchTwo = { 'ai-coffee': ai, ansible, book, devops, cloud }
