import { batchNine, sideGaze } from './batch-nine.mjs'
import { lettering } from './portrait-tools.mjs'

// Draw the masthead as condensed slab serifs. Keep the strokes heavy enough
// to read as newsprint even when the whole portrait is only 68px across.
const type = {
  T: 'M0 0H68V35H56L51 12H45V90H55V100H13V90H23V12H17L12 35H0Z',
  H: 'M0 0H36V10H29V42H47V10H40V0H76V10H69V90H76V100H40V90H47V55H29V90H36V100H0V90H7V10H0Z',
  E: 'M0 0H64V31H53L47 12H29V43H39L42 32H50V67H42L39 55H29V88H48L54 67H65V100H0V90H7V10H0Z',
  D: 'M0 0H34Q72 0 72 49Q72 100 33 100H0V90H7V10H0ZM30 11V89Q49 91 49 50Q49 9 30 11Z',
  A: 'M0 100V90H6L26 0H49L68 90H74V100H36V90H44L41 73H23L20 90H28V100ZM25 61H39L32 24Z',
  I: 'M0 0H39V10H31V90H39V100H0V90H8V10H0Z',
  L: 'M0 0H41V10H30V88H45L51 60H63V100H0V90H7V10H0Z',
  Y: 'M0 0H38V10H31L43 45L54 10H47V0H75V10H69L49 62V90H59V100H17V90H27V63L6 10H0Z',
  C: 'M65 2V38H52Q48 10 38 10Q24 10 24 50Q24 89 39 89Q51 89 54 63H67Q65 101 36 101Q0 101 0 50Q0 -1 36 -1Q48 -1 55 6L59 2Z',
  O: 'M37 -1Q74 -1 74 50Q74 101 37 101Q0 101 0 50Q0 -1 37 -1ZM37 10Q24 10 24 50Q24 90 37 90Q50 90 50 50Q50 10 37 10Z',
  U: 'M0 0H38V10H30V72Q30 88 43 88Q55 88 55 72V10H47V0H77V10H70V71Q70 101 39 101Q7 101 7 71V10H0Z'
}

function headline(word, x, y, scale) {
  const widths = { T: 68, H: 76, E: 65, D: 72, A: 74, I: 39, L: 63, Y: 75, C: 67, O: 74, U: 77 }
  let pen = 0
  const letters = [...word].map(letter => {
    const glyph = `<path transform="translate(${pen} 0)" d="${type[letter]}"/>`
    pen += widths[letter] + 5
    return glyph
  })
  return `<g transform="translate(${x} ${y}) scale(${scale} 1)" fill-rule="evenodd">${letters.join('')}</g>`
}

function column(x, y, width, rows) {
  const lengths = [1, .93, .97, .99, .82, 1, .95, .6]
  const lines = Array.from({ length: rows }, (_, i) =>
    `M${x} ${y + i * 16}h${Math.round(width * lengths[i % lengths.length])}`
  )
  return `<path fill="none" stroke="#615f58" stroke-width="7" d="${lines.join('')}"/>`
}

// The two halves slope towards the centre crease. All ink is fixed to the
// paper, even the blacked-out headlines and the little weather illustration.
const paper = `
  <g stroke="#201f1f" stroke-linejoin="round">
    <path fill="#c5bdad" stroke-width="9" d="M152 465L177 443L624 476L1061 437L1093 462L1040 1310H216Z"/>
    <path fill="#fff9e8" stroke-width="5" d="M162 465L189 452L625 480L1067 446L1083 478L621 565Z"/>
    <path fill="#faf4e4" stroke-width="10" d="M148 461Q415 469 625 492Q854 462 1098 456L1042 1320H214Z"/>
  </g>
  <path fill="#e5dfd2" d="M626 498Q855 467 1093 461L1037 1316H626Z"/>
  <path fill="#bfb6a7" opacity=".55" d="M626 498L668 492L637 810L668 1290H626Z"/>
  <path fill="#fffdf4" d="M597 494L624 498V1290L608 960Z"/>
  <g fill="#191c23" transform="translate(185 489) skewY(4)">
    <path d="M0 -6H440V1H0ZM0 120H440V131H0Z"/>
    ${headline('THE', 0, 10, .66)}
    ${headline('DAILY', 175, 10, .72)}
    <g fill="#a63829">${lettering('RUSS.CLOUD', 74, 142, 146, 19)}</g>
    ${lettering('MORNING EDITION', 335, 142, 197, 19)}
    <path d="M0 173H440V177H0ZM19 203L321 198L321 253L19 257ZM337 200L440 198V253H337ZM28 271H182V319H28ZM193 273L406 269L408 317L193 320Z"/>
    <path d="M150 345H412V355H150Z"/>
    ${column(152, 378, 118, 17)}
    ${column(291, 378, 122, 17)}
    ${column(72, 585, 60, 6)}
  </g>
  <g fill="#191c23" transform="translate(625 520) skewY(-4)">
    <path d="M0 -6H439V1H0ZM0 120H439V131H0Z"/>
    ${headline('CLOUD', 19, 10, 1.11)}
    ${lettering('THE READING LIST', 128, 142, 197, 19)}
    <g fill="#a63829">${lettering('ONE PENNY', 375, 142, 118, 19)}</g>
    <path d="M0 173H439V177H0ZM0 198H132V252H0ZM152 198H388V252H152Z"/>
    <g transform="translate(30 274)">
      <path fill="#93aab6" stroke="#202731" stroke-width="7" d="M0 0H244V204H0Z"/>
      <circle cx="159" cy="80" r="58" fill="#c54b34"/>
      <path fill="#435969" d="M2 129L64 104L92 144L175 88L242 131V202H2Z"/>
      <path fill="#273949" d="M2 173L137 127L242 170V202H2Z"/>
      <path fill="#faf5e7" stroke="#202731" stroke-width="6" d="M61 158A34 34 0 0 1 57 90A54 54 0 0 1 163 93A33 33 0 1 1 177 158Z"/>
      <path fill="#c6ceca" d="M37 143H196Q189 155 176 155H62Q44 155 37 143Z"/>
    </g>
    ${column(30, 505, 109, 11)}
    ${column(161, 505, 110, 11)}
    ${column(287, 280, 68, 23)}
  </g>
  <path fill="none" stroke="#5c5853" stroke-width="3" d="M625 495V1280M173 628L186 773M1072 623L1060 777"/>
  <path fill="#76634c" opacity=".14" d="M176 799L353 820L374 919L305 1060L222 1120ZM1073 792L916 819L894 901L926 1041L1012 1106Z"/>
`

// Fingers curl onto the front of the paper. Thumbs brace it from behind.
// Extend the wrists past the lower crop throughout the downward movement.
const grip = `
  <path fill="#fa9c6a" stroke="#261615" stroke-width="8" d="M39 1309Q18 1172 68 1036L105 924Q99 881 119 857Q122 815 167 807Q225 795 305 820Q343 839 320 871Q354 886 333 922Q346 965 304 974Q316 1012 270 1027L217 1051Q196 1101 186 1146L175 1309Z"/>
  <path fill="#d46b42" d="M42 1290Q36 1175 80 1091L131 1012L181 1033L215 1024Q169 1158 174 1310ZM133 863Q150 842 162 853L228 865L319 865L306 878L187 875ZM157 915L333 912L313 931L177 929ZM175 966L301 956L285 985L225 988Z"/>
  <path fill="#ffbe8c" d="M65 1068Q80 1006 108 953L126 993ZM129 851Q133 818 178 812Q230 806 304 826L280 831L214 826Q154 822 129 851ZM155 889L171 874L280 883ZM169 940L190 926L266 934ZM193 987L211 975L273 977Z"/>
  <path fill="#813b28" d="M139 848Q174 860 194 857L309 869L323 864L319 877L182 865ZM154 907L189 914L330 916L334 924L189 921ZM174 960L203 966L305 966L306 975L205 973ZM104 919Q114 967 158 1011Q133 1005 118 979Z"/>
  <path fill="#ffbf93" stroke="#c26140" stroke-width="3" d="M274 833Q279 821 307 832Q325 842 310 860L275 855Q268 847 274 833ZM286 888Q293 876 323 888Q340 898 324 912H288Q280 904 286 888ZM279 939Q285 927 319 935Q327 947 315 958L278 959ZM257 987Q265 976 294 980Q299 1002 263 1006Z"/>
  <path fill="none" stroke="#ac5439" stroke-width="4" d="M208 830L207 848M223 832L222 848M214 884L214 900M225 884L225 898M212 934L214 946M224 935L225 944M210 988L214 997"/>
`

const base = 'arms-to-side'
export const newspaper = {
  ...batchNine[base],
  ...sideGaze(-28, 6),
  base,
  title: 'The Daily Cloud',
  note: 'Reading redacted headlines, then peeking over the paper',
  review: 'The gaze scans two lines, then meets the viewer as the paper drops. Both grips move with the folded newspaper. The masthead, illustration and redactions stay fixed to the pages.',
  source: '../newspaper.mjs',
  nextPrompt: 'Keep the grey shirt and level glasses. Hold The Daily Cloud open with the blacked-out headlines facing the viewer.',
  duration: 7,
  props: `<g id="press">
    ${paper}
    ${grip}
    <g transform="translate(1254 -12) scale(-1 1)">${grip}</g>
  </g>`,
  css: `
    #press { animation: lower-paper 7s ease-in-out infinite; transform-origin: 627px 930px }
    #pupils { animation: read-lines 7s ease-in-out infinite }
    @keyframes lower-paper {
      0%, 52%, 88%, 100% { transform: none }
      65%, 78% { transform: translateY(139px) rotate(-1.8deg) }
    }
    @keyframes read-lines {
      0%, 7%, 29%, 93%, 100% { transform: none }
      21%, 25% { transform: translateX(24px) }
      46%, 51% { transform: translate(24px,2px) }
      57%, 80% { transform: translate(12px,-6px) }
    }`
}
