// All positions are in the original 1254px drawing space. Each layer is embedded
// in the export so an SVG still works when loaded as an image on another site.
import { readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { batchTwo } from './batch-two.mjs'
import { batchThree } from './batch-three.mjs'
import { batchFour } from './batch-four.mjs'
import { batchFive } from './batch-five.mjs'
import { batchSix } from './batch-six.mjs'
import { batchSeven } from './batch-seven.mjs'
import { batchEight } from './batch-eight.mjs'
import { batchNine } from './batch-nine.mjs'
import { batchTen } from './batch-ten.mjs'
import { batchEleven } from './batch-eleven.mjs'
import { batchTwelve } from './batch-twelve.mjs'

const remaining = { ...batchSix, ...batchSeven, ...batchEight, ...batchNine, ...batchTen, ...batchEleven, ...batchTwelve }

const file = path => new URL('avatars/' + path, import.meta.url)
const read = path => readFileSync(file(path), 'utf8')
const contents = name => {
  const source = read('layers/' + name + '.svg')
  return source.slice(source.indexOf('</title>') + 8, source.lastIndexOf('</svg>')).trim()
}

const frames = contents('frames')
const fit = {
  'hoodie-down': [630, 397, 0, .269, .29],
  python: [666, 333, 7.3, .203, .221],
  hacker: [626, 542, 0, .265, .29],
  cables: [641, 314, -1.5, .201, .22],
  keyboard: [629, 350, 0, .219, .239],
  github: [627, 348, 0, .233, .254],
  founder: [631, 377, 0, .24, .259],
  watch: [630, 377, 0, .24, .259],
  linux: [643, 307, 0, .208, .226],
  'laptop-02': [606, 307, 0, .196, .211],
  azure: [629, 386, 0, .258, .28],
  'coffee-02': [631, 344, 0, .217, .235],
  terminal: [641, 500, 0, .305, .328],
  speaker: [632, 382, 0, .252, .27],
  docker: [628, 442, 0, .224, .237],
  'ai-coffee': [628, 334, -3.2, .194, .211],
  ansible: [629, 393, 0, .27, .292],
  book: [629, 355, 0, .216, .233],
  devops: [628, 309, 0, .206, .225],
  cloud: [628, 361, 0, .258, .284],
  headphones: [617, 488, -0.8, .302, .32],
  coffee: [634, 338, -0.9, .218, .234],
  'arms-folded': [627, 327, -1.1, .209, .22],
  'laptop-01': [629, 337, 0, .216, .226],
  'record-01': [628, 320, 0, .193, .20]
}
const eyes = {
  'hoodie-down': [[466, 379, 114, 32], [685, 378, 112, 32]],
  python: [[545, 309, 82, 23], [704, 329, 85, 23]],
  hacker: [[460, 522, 114, 33], [681, 522, 113, 33]],
  cables: [[516, 306, 86, 22], [680, 302, 81, 23]],
  keyboard: [[496, 339, 93, 24], [673, 339, 90, 24]],
  github: [[487, 332, 96, 29], [672, 331, 96, 29]],
  founder: [[488, 369, 100, 26], [680, 369, 99, 26]],
  watch: [[486, 369, 100, 26], [679, 369, 99, 26]],
  linux: [[520, 288, 86, 27], [685, 287, 86, 27]],
  'laptop-02': [[492, 298, 79, 22], [646, 298, 79, 22]],
  azure: [[480, 365, 105, 33], [681, 364, 104, 34]],
  'coffee-02': [[502, 329, 94, 28], [673, 329, 92, 28]],
  terminal: [[458, 483, 126, 36], [699, 483, 126, 36]],
  speaker: [[479, 362, 110, 33], [681, 361, 104, 34]],
  docker: [[498, 430, 95, 27], [672, 430, 95, 28]],
  'ai-coffee': [[521, 326, 82, 25], [666, 317, 83, 26]],
  ansible: [[466, 369, 118, 39], [681, 369, 118, 39]],
  book: [[502, 342, 94, 28], [669, 342, 95, 28]],
  devops: [[501, 294, 92, 24], [669, 293, 92, 25]],
  cloud: [[474, 332, 111, 45], [676, 332, 106, 45]],
  headphones: [[425, 457, 133, 41], [678, 455, 132, 41]],
  coffee: [[492, 317, 100, 28], [678, 314, 97, 30]],
  'arms-folded': [[490, 304, 96, 26], [665, 294, 96, 36]],
  'laptop-01': [[496, 325, 96, 26], [672, 324, 92, 27]],
  'record-01': [[505, 304, 89, 25], [662, 303, 85, 26]]
}

function glasses(name) {
  if (!fit[name]) return ''
  const [x, y, angle, sx, sy] = fit[name]
  return `<g id="glasses" transform="translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy}) translate(-1086 -363)">
    ${frames}
  </g>`
}

function lids(name) {
  if (!eyes[name]) return ''
  const down = remaining[name]?.down || ['record-01', 'laptop-01', 'ai-coffee', 'book', 'coffee-02', 'terminal', 'docker', 'founder', 'watch', 'laptop-02', 'python', 'cables', 'keyboard'].includes(name)
  return `<g id="eyelids" opacity="0">${eyes[name].map(([x, y, w, h], i) => `
    <g transform="translate(${x} ${y}) scale(${w / 100} ${h / 36})">
      <path fill="${remaining[name]?.lid || (i ? '#fca374' : '#e37b53')}" d="${down ? 'M-2 24 L0 3 Q52 -9 102 4 L102 24' : 'M-2 24 Q45 -26 102 24'} Q50 52 -2 24Z"/>
      <path fill="#34170e" d="M-2 23 Q48 41 102 23 Q49 51 -2 23Z"/>
    </g>`).join('')}
  </g>`
}

const beat = {
  title: 'AirPods Max',
  note: 'A smile, a nod and a pulse on each beat',
  review: 'The headband clears the crop, both lens openings are clear and the earcups move with the head.',
  duration: 2.4,
  defs: `<clipPath id="neck"><path d="M0 790H1254V1254H0Z"/></clipPath>
  <clipPath id="face"><path d="M0 0H1254V794H850 Q756 902 623 902 Q493 905 399 794H0Z"/></clipPath>`,
  layout: (face, moving) => `<use href="#drawing" clip-path="url(#neck)"/>
    <g id="listening">
      <use href="#drawing" clip-path="url(#face)"/>
      ${face}
      ${moving ? `<g fill="none" stroke-linecap="round" stroke-width="15" opacity="0" id="beats">
        ${[0,1].map(i => `<g transform="translate(${i*1254} 0) scale(${i ? -1 : 1} 1)">
          <path class="near" stroke="#11c7dd" d="M157 462 Q123 541 161 620"/>
          <path class="far" stroke="#0ea6c5" d="M104 418 Q45 543 109 665"/>
        </g>`).join('')}
      </g>` : ''}
    </g>`,
  css: `
    #listening { transform-origin: 627px 877px; animation: listen 2.4s ease-in-out infinite }
    @keyframes listen {
      0%, 50%, 100% { transform: none }
      13%, 37% { transform: translateY(17px) rotate(2.2deg) }
      25% { transform: rotate(1deg) }
      63%, 87% { transform: translateY(17px) rotate(-2.2deg) }
      75% { transform: rotate(-1deg) }
    }
    #beats { opacity: 1 }
    .near, .far { animation: pulse 1.2s ease-out infinite; opacity: 0 }
    .far { animation-delay: .09s }
    @keyframes pulse {
      0%, 44%, 51%, 90%, 100% { opacity: 0; transform: translateX(8px) }
      15% { opacity: 1; transform: translateX(0) }
      43%, 89% { opacity: 0; transform: translateX(-25px) }
      65% { opacity: .7; transform: translateX(0) }
    }`
}

// The forearm rises from the elbow. The hand translates with its far end.
const coffee = {
  title: 'Coffee',
  note: 'A slow blink and a lift of the steaming mug',
  review: 'The thumb rests on the handle above four curled fingers. The wrist keeps the mug upright through the lift.',
  duration: 5.6,
  face: `<path fill="#f39263" d="M564 453Q597 437 629 440L634 458Q598 459 564 469Z"/>
    <path fill="#f9a675" d="M632 441Q662 441 689 453L677 461L632 458Z"/>`,
  props: `<g id="pour" stroke="#24130e" stroke-width="7" stroke-linejoin="round">
    <g id="forearm">
      <path fill="#fba675" d="M35 1370 Q0 1214 96 1161 C152 1123 220 1127 313 1057 L446 959 L448 1147 L242 1370Z"/>
      <path fill="#c05734" stroke="none" d="M210 1370L414 1124L447 1105L445 1146L240 1370Z"/>
      <path fill="#ffce98" stroke="none" d="M50 1213 Q79 1160 170 1141 Q255 1118 334 1046 L430 978 Q302 1105 168 1156 Q91 1184 50 1213Z"/>
    </g>
    <g id="grip">
      <path fill="#482213" d="M694 850Q709 826 788 826T884 850 Q884 977 865 1061 C860 1093 724 1093 717 1059L709 1027 Q605 1035 605 938 C605 865 647 863 695 870Z
      M698 898Q633 885 634 937Q637 1000 706 998Z" fill-rule="evenodd"/>
      <path fill="#28120c" stroke="none" d="M707 871Q726 881 753 882Q742 990 771 1081L726 1069Z"/>
      <path fill="#bb896a" stroke="none" d="M827 875L857 869Q857 951 841 1034L839 979L827 1007Z"/>
      <ellipse cx="789" cy="850" rx="93" ry="22" fill="#ba896b"/>
      <ellipse cx="789" cy="850" rx="79" ry="15" fill="#1f100c" stroke="none"/>
      <path stroke="#fff1ce" stroke-width="5" stroke-linecap="round" d="M725 838L754 834M827 866L856 861"/>
      <g id="steam" fill="none" stroke="#fff5dc" stroke-width="9" stroke-linecap="round" opacity=".85">
        <path d="M760 827C792 790 727 775 764 727" />
        <path d="M804 823C835 783 777 757 812 704" />
      </g>
      <path fill="#fba675" d="M424 975Q444 961 463 934Q515 866 561 854L599 841Q612 836 632 844L671 851 C689 858 682 878 661 882Q682 886 682 912Q683 934 663 942Q695 947 692 973 Q692 1000 668 1004Q693 1014 681 1040Q675 1056 658 1058Q665 1087 638 1092L592 1101Q579 1123 525 1116L477 1116Q450 1144 424 1173" />
      <path fill="#c05734" stroke="none" d="M411 1127L426 1115Q494 1021 469 967L510 922Q502 936 536 965Q518 989 548 998Q534 1027 562 1037Q541 1069 571 1085Q582 1095 618 1094L587 1099Q566 1118 521 1112L475 1112L422 1167L417 1155Z"/>
      <path fill="#ffd3a3" stroke="none" d="M404 998Q448 960 490 911Q529 872 567 857L613 844L639 854Q575 858 524 902L504 895Q475 953 404 998Z"/>
      <path fill="#f98e60" stroke="none" d="M590 945L680 939L630 952ZM595 1003L678 1000L626 1014ZM592 1059L653 1054L618 1066Z"/>
      <path fill="#341610" stroke="none" d="M522 887Q564 874 598 877L660 873L667 886Q606 878 522 887ZM583 944Q626 936 669 940L667 946Q612 951 583 944ZM595 1005Q624 999 675 1000L673 1007Q625 1013 595 1005ZM592 1060Q610 1055 660 1054L660 1061Q623 1064 592 1060Z"/>
      <path fill="#ffd0a1" stroke="#df815a" stroke-width="2" d="M644 850L674 855L665 863L645 859Z"/>
    </g>
  </g>`,
  css: `
    #forearm { transform-origin: 40px 1250px; animation: lift 5.6s ease-in-out infinite }
    #grip { animation: balance 5.6s ease-in-out infinite }
    @keyframes lift { 0%, 16%, 85%, 100% { transform: none } 43%, 59% { transform: skewY(-15deg) } }
    @keyframes balance { 0%, 16%, 85%, 100% { transform: none } 43%, 59% { transform: translateY(-103px) } }
    #steam path { stroke-dasharray: 56 160; animation: wisp 2.8s linear infinite }
    #steam path + path { animation-delay: -1.4s }
    @keyframes wisp { 0% { stroke-dashoffset: 56; opacity: 0 } 30% { opacity: .85 } 100% { stroke-dashoffset: -140; opacity: 0 } }`
}

const folded = {
  title: 'Folded arms',
  note: 'A sceptical glance and two impatient taps',
  review: 'A slight lift of one brow accompanies the taps. Four fingers rest on the sleeve with the thumb tucked behind.',
  duration: 4.5,
  face: `<path fill="#f89c74" d="M633 424Q647 418 662 420L655 454L637 454Z"/>
    <path fill="#f89c74" d="M618 207L669 170L777 173L793 203L795 275L719 274L677 287L647 290L622 272L611 247Z"/>
    <path fill="#ffc49b" d="M684 222Q735 192 764 208L780 229Q752 211 711 222Z"/>
    <g id="brow">
      <path fill="#dc7350" d="M642 272Q653 278 677 269Q736 243 771 269L753 265L700 276Q647 300 642 272Z"/>
      <path fill="#87452e" d="M648 274L656 275Q692 261 704 262L698 260Q749 246 771 272Q752 262 717 269L675 279Q655 286 648 274Z"/>
      <path fill="#52281c" d="M659 280L681 269L677 273Q703 259 726 259L718 261Q747 255 762 267Q739 260 707 270L713 267Z"/>
    </g>`,
  props: `<g id="sleeve">
    <path fill="#fa5f44" d="M190 881L246 879L314 902L371 951L342 975Q240 924 190 932Z"/>
    <path fill="#ba3f25" d="M309 900L342 934L318 930L287 881Z"/>
    <path fill="#fca575" stroke="#210f09" stroke-width="5" d="M315 951Q348 917 383 954L422 1035" />
    <path fill="#fca575" d="M312 959L349 927L385 965L411 1025L371 1001Z"/>
    <g id="index-finger">
      <path fill="#fca575" stroke="#210f09" stroke-width="5" d="M389 961Q353 916 257 896C200 881 195 922 225 933Q281 945 311 961Q333 973 351 988"/>
      <path fill="#f98c5c" d="M215 915Q252 936 289 941L336 966Q315 948 317 937L334 922L314 917Q295 942 267 923Z"/>
      <path fill="#ffbf99" stroke="#e48056" stroke-width="3" d="M221 900Q235 896 251 903L245 919Q229 920 216 912Z"/>
      <path fill="#fff2db" d="M220 903L234 900L225 907L217 909Z"/>
    </g>
  </g>`,
  css: `
    #brow { animation: lift-brow 4.5s ease-in-out infinite }
    @keyframes lift-brow { 0%, 12%, 54%, 100% { transform: none } 25%, 39% { transform: translateY(-4px) } }
    #index-finger { animation: tap 4.5s ease-in-out infinite; transform-origin: 356px 952px }
    @keyframes tap {
      0%, 18%, 29%, 34%, 45%, 100% { transform: none }
      24% { transform: rotate(12deg) }
      40% { transform: rotate(9deg) }
    }`
}

const laptop = {
  title: 'MacBook Pro',
  note: 'A focused gaze, typing in bursts and screen reflections',
  review: 'The back of the MacBook faces the viewer. Both wrists move behind the lid and the reflected lines stay below the pupils.',
  duration: 4.2,
  face: `<path fill="#f89c70" d="M551 472L573 449L585 441L619 448L625 467L603 472L570 468Z"/>
    <path fill="#dc744c" d="M570 469Q595 466 605 444L620 446L616 463L598 470Z"/>`,
  defs: `<clipPath id="typing"><path d="M65 1054L217 1054L228 1157L70 1157Z"/></clipPath>`,
  props: `${[0, 1].map(i => `<g transform="translate(${i*1254} 0) scale(${i ? -1 : 1} 1)" clip-path="url(#typing)">
      <path fill="#e6744a" d="M72 1088Q119 1050 195 1089L208 1082L217 1091L244 1138L145 1106L88 1100Z"/>
      <g id="wrist-${i}">
        <path fill="#fba06e" d="M67 1090C113 1063 167 1090 243 1121V1184H92L108 1110L67 1121Z"/>
        <path fill="#be5835" d="M71 1091C116 1056 167 1085 244 1120L245 1128Q130 1067 71 1091Z"/>
        <path fill="#1c0e0a" d="M93 1081Q132 1064 240 1118L241 1126Q134 1070 93 1081Z"/>
        <path fill="#ee7f51" d="M120 1116Q153 1091 243 1130L245 1149Q156 1107 120 1116Z"/>
      </g>
    </g>`).join('')}
    <g id="reflections" fill="none" stroke-linecap="round" stroke-width="5" opacity=".84">
      <path stroke="#8beaff" d="M500 363H514M676 363H690"/>
      <path class="command" stroke="#fff4de" d="M523 363H560M699 363H736"/>
      <path class="result" stroke="#8beaff" d="M513 374H533M541 374H578M689 374H709M717 374H754"/>
      <path id="cursor" stroke="#fff" d="M568 359V366M744 359V366"/>
    </g>`,
  css: `
    #wrist-0, #wrist-1 { transform-origin: 71px 1103px; animation: type 2.1s ease-in-out infinite }
    #wrist-1 { animation-delay: -.31s }
    @keyframes type {
      0%, 13%, 23%, 37%, 66%, 78%, 100% { transform: none }
      7%, 18%, 31%, 61%, 73% { transform: rotate(-5.5deg) }
    }
    .command, .result { stroke-dasharray: 42; animation: type-line 4.2s steps(6) infinite }
    .result { animation-delay: .75s }
    #cursor { animation: caret .84s steps(2, jump-none) infinite }
    @keyframes type-line { 0%, 94%, 100% { stroke-dashoffset: 42 } 28%, 90% { stroke-dashoffset: 0 } }
    @keyframes caret { 50% { opacity: 0 } }`
}

// Project the disc and the tonearm into the same horizontal plane. A turn at
// 33 1/3 rpm takes 1.8 seconds. The bearing and spindle stay fixed.
const vinyl = {
  title: 'Vinyl',
  note: 'Watching the needle settle on a spinning LP',
  review: 'Both hands stay clear. The cartridge and counterweight swing about the same bearing, with the stylus lifted for the return.',
  duration: 9,
  defs: `<linearGradient id="chrome"><stop stop-color="#686876"/><stop offset=".45" stop-color="#fcfbff"/><stop offset="1" stop-color="#858591"/></linearGradient>`,
  props: `<g id="deck">
    <path fill="#bc432a" d="M286 938L348 951L325 1027H275Z"/>
    <path fill="#3b3b3f" d="M244 1031H410Q327 1046 333 1105Q338 1137 397 1156L356 1176H186Z"/>
    <path fill="#171518" d="M408 1025L357 1045L277 1052V1025Z"/>
    <ellipse cx="632" cy="1072" rx="288" ry="75" fill="#131319" stroke="#09080a" stroke-width="5"/>
    <g transform="translate(632 1072) scale(1 .26)">
      <g fill="none" stroke="#34343b" stroke-width="3">
        ${[115,139,142,160,178,195,200,221,230,248,259,272].map(r=>`<circle r="${r}"/>`).join('')}
      </g>
      <path fill="#aeb2bb" opacity=".32" d="M-271 -82Q-257 -148 -187 -212L-82 -68L-96 -34Z M271 82Q257 148 187 212L82 68L96 34Z"/>
      <path fill="#abb0b5" opacity=".16" d="M-238 159L-94 37L-73 68L-191 209Z M238 -159L94 -37L73 -68L191 -209Z"/>
      <g id="spinning">
        <circle r="92" fill="#ea422a" stroke="#060509" stroke-width="6"/>
        <path fill="#ffc580" d="M-75 -10A76 76 0 0 1 75 -10Z"/>
        <path fill="#241e28" d="M-61 -25L-31 -50L-5 -25L11 -41L30 -25L47 -40L61 -25Z"/>
        <path fill="none" stroke="#581f1b" stroke-width="6" d="M-38 40H38M-22 54H22"/>
        <path fill="none" stroke="#eeeaf8" opacity=".4" stroke-width="5" d="M-251 26A252 252 0 0 1 -89 -236M132 185A228 228 0 0 1 23 226"/>
      </g>
    </g>
    <path fill="url(#chrome)" stroke="#11111a" stroke-width="3" d="M625 1057Q632 1051 639 1057V1071Q632 1076 625 1071Z"/>
    <ellipse cx="632" cy="1057" rx="7" ry="3" fill="#eee"/>
    <ellipse cx="276" cy="1139" rx="64" ry="25" fill="#1e1c22" stroke="#0c0c10" stroke-width="5"/>
    <path stroke="#151419" stroke-width="13" fill="none" d="M284 1081V1051M263 1041V1059H305V1041"/>
    <path stroke="#78757d" stroke-width="4" fill="none" d="M264 1042V1057H305"/>
    <g id="bearing" stroke="#131219" stroke-width="5">
      <path fill="url(#chrome)" d="M244 1116H310V1136C309 1157 245 1157 244 1136Z"/>
      <ellipse cx="277" cy="1116" rx="33" ry="13" fill="#41414d"/>
    </g>
    <g transform="translate(277 1116) scale(1 .39)">
      <g id="tonearm">
        <g id="tube">
          <path stroke="#100f13" stroke-width="26" d="M-6 108L23 -349"/>
          <path stroke="#83828a" stroke-width="17" d="M-6 108L23 -349"/>
          <path stroke="#ececef" stroke-width="7" d="M-9 108L20 -349"/>
          <g id="cartridge" stroke-linejoin="round">
            <path fill="#17161b" stroke="#08080c" stroke-width="6" d="M2 -319L8 -382H53L48 -319Z"/>
            <path fill="#64636c" d="M9 -367H49L45 -340H6Z"/>
            <path stroke="#d8d6de" stroke-width="6" d="M42 -351H74"/>
            <path fill="#eb5139" d="M13 -378H47V-364H13Z"/>
          </g>
        </g>
        <ellipse rx="23" ry="32" fill="url(#chrome)" stroke="#101014" stroke-width="6"/>
        <circle r="9" fill="#202028"/>
        <g id="counterweight">
          ${Array.from({ length: 10 }, (_, i) => `<g transform="translate(${-3 - i * .35} ${49 + i * 5})">
            <g class="weight-section">
              <g transform="scale(1 2.56)">
                <ellipse rx="25" ry="23" fill="${i === 9 ? '#aaa9af' : i === 4 || i === 6 ? '#24242b' : 'url(#chrome)'}" stroke="#111116" stroke-width="${i === 0 || i === 9 ? 5 : 0}"/>
                ${i === 9 ? '<path fill="none" stroke="#f5f3f6" stroke-width="3" d="M-17 -3Q-3 -25 17 -6"/><circle r="6" fill="#383842"/>' : ''}
              </g>
            </g>
          </g>`).join('')}
        </g>
      </g>
    </g>
  </g>`,
  css: `
    #spinning { animation: spin 1.8s linear infinite; transform-origin: 0 0 }
    @keyframes spin { to { transform: rotate(360deg) } }
    #tonearm { animation: cue 9s ease-in-out infinite; transform-origin: 0 0 }
    @keyframes cue {
      0%, 10%, 91%, 100% { transform: none }
      25%, 30% { transform: rotate(36deg) }
      69%, 75% { transform: rotate(39deg) }
    }
    /* Keep the end face of the cylinder upright in the projected plane. */
    .weight-section { animation: perspective 9s ease-in-out infinite; transform-origin: 0 0 }
    @keyframes perspective {
      0%, 10%, 91%, 100% { transform: rotate(0deg) skewY(0deg) scaleX(1) }
      25%, 30% { transform: rotate(-36deg) skewY(36deg) scaleX(.81) }
      69%, 75% { transform: rotate(-39deg) skewY(39deg) scaleX(.78) }
    }
    #tube { animation: lower 9s ease-in-out infinite; transform-origin: 0 0 }
    @keyframes lower {
      0%, 6%, 96%, 100% { transform: none }
      10%, 25%, 75%, 91% { transform: scaleY(1.072) }
      30%, 69% { transform: scaleY(.97) }
    }`
}

for (const [name, pose] of Object.entries(remaining)) {
  fit[name] = pose.fit
  eyes[name] = pose.eyes
}

export const poses = { headphones: beat, coffee, 'arms-folded': folded, 'laptop-01': laptop, 'record-01': vinyl, ...batchTwo, ...batchThree, ...batchFour, ...batchFive, ...remaining }

function draw(name, animated) {
  const pose = poses[name]
  const base = contents((pose.base ?? name) + '-base')
  const blink = name === 'record-01' ? '0%, 61.8%, 64.2%, 100% { opacity: 0 } 62.4%, 63.6% { opacity: 1 }' :
    name === 'coffee-02' ? '0%, 33%, 53%, 100% { opacity: 0 } 37%, 49% { opacity: 1 }' :
    name === 'coffee' ? '0%, 42%, 56%, 100% { opacity: 0 } 45%, 53% { opacity: 1 }' :
    '0%, 61%, 65%, 100% { opacity: 0 } 62%, 64% { opacity: 1 }'
  const style = animated ? `<style>
  @media (prefers-reduced-motion: no-preference) {
    #eyelids { animation: blink ${pose.duration}s ${pose.blinkTiming || 'linear'} infinite }
    @keyframes blink { ${blink} }${pose.css}
  }
  </style>` : ''
  const face = (pose.face || '') + (animated ? lids(name) : '') + glasses(name)
  const scene = pose.layout ? pose.layout(face, animated) : '<use href="#drawing"/>' + face
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1254 1254" width="1254" height="1254">
  <title>Russ McKendrick — ${pose.title}</title>
  <defs>
    ${pose.defs || ''}
    <g id="drawing">${base}</g>
  </defs>
  ${style}
  ${scene}
  ${pose.props || ''}
</svg>\n`.replace(/^[ \t]+/gm, '')
}

export async function exportPortraits(names = Object.keys(poses)) {
  for (const name of names) {
    const pose = poses[name]
    const still = draw(name, false)
    writeFileSync(file('static/' + name + '.svg'), still)
    writeFileSync(file(name + '.svg'), draw(name, true))
    await sharp(Buffer.from(still)).resize(1024).png({ compressionLevel: 9 }).toFile(file(name + '.png').pathname)
    const history = JSON.parse(read(name + '.prompt.json'))
    if (remaining[name]) {
      const batch = Math.floor(Object.keys(poses).indexOf(name) / 5) - 5
      const source = ['six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][batch]
      history.revision = {
        nextPrompt: pose.nextPrompt ?? history.steps.at(-1).prompt.split('\n')[1],
        vectorEdits: pose.review,
        source: pose.source ?? '../batch-' + source + '.mjs',
        ...(pose.expressionSource && { expressionSource: pose.expressionSource }),
        ...(fit[name] && { framesPrompt: 'layers/frames.prompt.json' })
      }
    }
    history.systemPrompt = '../system-prompt.md'
    history.motion = { action: pose.note, periodSeconds: pose.duration, review: pose.review }
    history.layers = { drawing: 'layers/' + (pose.base ?? name) + '-base.svg', ...(fit[name] && { frames: 'layers/frames.svg', placement: fit[name] }) }
    if (name === 'thumbs-up' || name === 'thumbs-down') history.layers.arm = 'layers/' + name + '-arm.svg'
    history.files = { animated: name + '.svg', static: 'static/' + name + '.svg', fallback: name + '.png' }
    writeFileSync(file(name + '.prompt.json'), JSON.stringify(history, null, 2) + '\n')
  }
}
