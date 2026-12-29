import { portrait } from './portrait-tools.mjs'

const source = '../record-browsing.mjs'
const outline = 'M0 0H1254V1254H0Z'

// Both hands, elbows and the jacket share one transform. Keep the upper
// arms under this layer, so the sleeves of the shirt never move.
const holding = `M309 633Q308 618 324 618H924Q941 618 940 635V910
  C977 895 990 912 1020 912Q1058 912 1064 950L1066 963Q1081 984 1079 1038
  L1105 1056Q1179 1032 1221 1082L1254 1132V1254H0V1103L43 1070
  Q90 1030 146 1051L175 1033Q170 986 188 961Q190 915 231 912L279 905L309 909Z`

export const sleeve = portrait('Led Zeppelin IV', 'Lifting a favourite LP into view',
  'Both hands hold the jacket by its edges. The cover rises with the hands and catches a little light. The vinyl stays inside.',
  [632, 266, 146], {
    source,
    eyes: [[518, 254, 83, 24], [665, 254, 83, 24]],
    defs: `<clipPath id="jacket"><path d="${holding}"/></clipPath>
      <clipPath id="body"><path clip-rule="evenodd" d="${outline}M312 638H937V916L983 910L1053 924L1077 998L1072 1049L1254 1093V1254H0V1081L147 1050L182 1030L179 998L198 933L222 923L275 911L312 917Z"/></clipPath>
      <clipPath id="paper"><path d="M319 629H930V916Q872 942 931 983V1233H319V982Q387 952 319 917Z"/></clipPath>`,
    layout: face => `<path fill="#7d2a1d" stroke="#1f0e0a" stroke-width="6" d="M230 1259L234 1141L988 1119L998 1259Z"/>
      <path fill="#fba16f" d="M48 1085L103 1010L177 1024L193 1093H48ZM1066 1084L1079 1038L1162 1020L1200 1098Z"/>
      <use href="#drawing" clip-path="url(#body)"/>${face}
      <g id="lift">
        <use href="#drawing" clip-path="url(#jacket)"/>
        <g clip-path="url(#paper)"><path fill="#fffbe5" id="sheen" opacity="0" d="M274 624H421L182 1240H35Z"/></g>
      </g>`,
    css: `
    #lift { animation: lift 5s ease-in-out infinite }
    #sheen { animation: light 5s ease-in-out infinite }
    @keyframes lift { 0%, 13%, 86%, 100% { transform: none } 34%, 65% { transform: translateY(-29px) } }
    @keyframes light {
      0%, 21% { opacity: 0; transform: none }
      38% { opacity: .19 }
      57%, 100% { opacity: 0; transform: translateX(925px) }
    }`
  })

// Isolate the entire browsing forearm, including all the fingertips.
// The other hand braces the stack on the near side of the gap.
const reaching = `M0 916Q12 867 52 838Q73 816 130 815Q177 815 210 791
  L245 758Q268 727 289 729L323 711Q345 703 366 721
  Q417 768 436 825C451 865 476 917 443 923Q428 926 418 916
  Q422 946 400 951Q377 957 365 930L338 884Q343 914 315 914Q300 914 294 908
  Q273 928 246 913Q214 964 196 990Q145 1066 43 1034Q0 1019 0 965Z`

// Project the top edge of each jacket about its buried lower edge.
// As it tilts towards the viewer its top gets lower and a little wider.
// Align the index finger with that edge for the entire stroke.
// Time in percent, then projected top edges of the two jackets and
// the contact point on the hand. Lift clear before picking up the next one.
const tracks = [
  [0, 899, 886, 899],
  [9, 899, 886, 899],
  [26, 949, 886, 949],
  [30, 949, 886, 949],
  [39, 949, 886, 873],
  [44, 949, 886, 886],
  [61, 949, 937, 937],
  [73, 949, 937, 937],
  [90, 899, 886, 886],
  [96, 899, 886, 899],
  [100, 899, 886, 899]
].map(([at, a, b, contact]) => ({
  at, a, b, angle: Math.asin((contact - 927) / 296) * 180 / Math.PI
}))

function scaleAt(edge) {
  return `scale(${(1 + (edge - 927) * .00095).toFixed(5)}, ${((1520 - edge) / 593).toFixed(5)})`
}

function flip(id, key) {
  return `
    #${id} { animation: ${id} 5s ease-in-out infinite; transform-origin: 596px 1520px }
    @keyframes ${id} {
      ${tracks.map(frame => `${frame.at}% { transform: ${scaleAt(frame[key])} }`).join('\n      ')}
    }`
}

function jacket(id, colour, edge) {
  const top = id === 'cream' ? tracks[0].a : tracks[0].b
  return `<g id="${id}" transform="translate(596 1520) ${scaleAt(top)} translate(-596 -1520)">
    <rect x="275" y="927" width="642" height="600" rx="5" fill="${colour}" stroke="#201512" stroke-width="5"/>
    <path d="M280 932H912" stroke="${edge}" stroke-width="6"/>
    <path d="M289 938H905" stroke="#271510" stroke-opacity=".22" stroke-width="3"/>
    <path fill="#241b19" opacity=".67" d="M843 943h56v3h-56ZM858 950h41v2h-41Z"/>
  </g>`
}

export const bin = portrait('Record bin', 'Flipping through the LPs',
  'Two jackets tip forward in sequence under the fingertips. The other hand steadies the stack. Both lower edges stay inside the bin.',
  [628, 317, 147, true], {
    source,
    eyes: [[508, 307, 86, 23], [661, 306, 86, 23]],
    defs: `<clipPath id="reach"><path d="${reaching}"/></clipPath>
      <clipPath id="rest"><path clip-rule="evenodd" d="${outline}M0 866L87 790L185 778L218 779L303 700L363 700L432 774L470 866L416 965L238 949L207 995L160 1045H0Z"/></clipPath>
      <clipPath id="gap"><path d="M246 859H916L931 920L925 955L932 969H248Z"/></clipPath>`,
    layout: face => `<path fill="#72132b" d="M157 873L264 694L377 679L479 781L492 864L304 864L257 957H201Z"/>
      <path fill="#8f223c" d="M325 657L361 674L472 788L472 820Z"/>
      <path fill="#591026" d="M263 936L316 768L296 887L383 895Z"/>
      <path fill="#faa375" stroke="#150907" stroke-width="5" d="M19 893Q50 838 86 790Q139 735 222 785L263 856L148 998L45 987Z"/>
      <path fill="#d7832c" stroke="#281208" stroke-width="4" d="M152 1050L229 953H270L204 1052Z"/>
      <path fill="#824312" d="M192 1031L239 956H271L227 1045Z"/>
      <use href="#drawing" clip-path="url(#rest)"/>${face}
      <g clip-path="url(#gap)">
        <path d="M268 894H907L927 978H253Z" fill="#391d16"/>
        <path fill="#145060" stroke="#150f10" stroke-width="5" d="M297 877H894L901 887L914 970H276Z"/>
        <path d="M299 880H893" stroke="#8ab2ad" stroke-width="4"/>
        ${jacket('rust', '#c55330', '#ffb775')}
        ${jacket('cream', '#f4cd8c', '#fff4d2')}
      </g>
      <g id="browse" transform="rotate(${tracks[0].angle} 96 927)"><use href="#drawing" clip-path="url(#reach)"/></g>`,
    css: flip('cream', 'a') + flip('rust', 'b') + `
    #browse { animation: browse 5s ease-in-out infinite; transform-origin: 96px 927px }
    @keyframes browse {
      ${tracks.map(frame => `${frame.at}% { transform: rotate(${frame.angle.toFixed(3)}deg) }`).join('\n      ')}
    }`
  })
