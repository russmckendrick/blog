// Lens artwork sits behind the frames. Keep the eyes clear through each pass.
const azure = {
  title: 'Azure',
  note: 'Following a deployment from the first node to the last',
  review: 'The blue route lights up across the lenses. The Azure mark sits between the open sides of the checked shirt.',
  duration: 5,
  defs: `<clipPath id="focus">
    <path d="M494 384Q523 359 568 385Q546 400 494 384ZM695 385Q722 360 767 383Q745 402 695 385Z"/>
  </clipPath>`,
  face: `<g clip-path="url(#focus)">
    <path fill="#ecdbd3" d="M481 363H778V401H481Z"/>
    <g id="progress">
      ${[531, 731].map(x => `<g transform="translate(${x} 379)">
        <circle r="17" fill="#606454" stroke="#342725" stroke-width="3"/>
        <circle r="9" fill="#100f10"/>
        <circle cx="6" cy="-3" r="3" fill="white"/>
      </g>`).join('')}
    </g>
    <path fill="#6a3527" opacity=".24" d="M480 369H775V380L480 378Z"/>
  </g>
  <g id="route" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path stroke="#042341" stroke-width="9" opacity=".36" d="M455 415H497L515 427H562M696 427H742L761 415H803"/>
    <path class="hop first" stroke="#79eaff" stroke-width="6" d="M455 415H497L515 427H562"/>
    <path class="hop second" stroke="#79eaff" stroke-width="6" d="M696 427H742L761 415H803"/>
    <g fill="#0862aa" stroke="#bbf6ff" stroke-width="4">
      <circle cx="455" cy="415" r="10"/>
      <circle cx="562" cy="427" r="10"/>
      <circle cx="696" cy="427" r="10"/>
      <circle cx="803" cy="415" r="10"/>
    </g>
    <g id="success" opacity="0">
      <circle cx="803" cy="415" r="17" fill="#0862aa" stroke="#91ecff" stroke-width="4"/>
      <path d="M795 415L801 421L812 408" stroke="#fff" stroke-width="5"/>
    </g>
  </g>`,
  props: `<g id="azure-print" transform="translate(626 1072) scale(.95)">
    <path fill="#127bda" d="M-44 -92H20L-44 92H-94Q-108 92 -103 78L-54 -84Q-52 -92 -44 -92Z"/>
    <path fill="#0655a9" d="M-55 72L-40 20H37L6 48L-9 37L-33 92H-56Z"/>
    <path fill="#239bf0" d="M-40 20H64L103 82Q103 92 92 92H45Q38 92 34 88L-44 29Q-51 20 -40 20Z"/>
    <path fill="#39c1fa" d="M-44 -92H45Q52 -92 55 -84L104 79Q107 91 95 92H39Q48 91 44 80L-6 -82Q-9 -92 -18 -92Z"/>
  </g>`,
  css: `
    #progress { animation: follow-route 5s ease-in-out infinite }
    @keyframes follow-route {
      0%, 86%, 100% { transform: none }
      9%, 19% { transform: translate(-10px, 3px) }
      48%, 69% { transform: translate(12px, 3px) }
    }
    .hop { stroke-dasharray: 130; animation: connect 5s ease-in-out infinite }
    .second { animation-delay: .95s }
    #success { animation: deployed 5s ease-out infinite }
    @keyframes connect {
      0%, 7%, 77%, 100% { stroke-dashoffset: 130 }
      27%, 69% { stroke-dashoffset: 0 }
    }
    @keyframes deployed { 0%, 44%, 79%, 100% { opacity: 0 } 48%, 72% { opacity: 1 } }`
}

const coffee = {
  title: 'Coffee break',
  note: 'A long blink over a steaming cup held in both hands',
  review: 'The fingers wrap around the cup and handle. The steam rises from the coffee, clear of the chin.',
  duration: 6,
  props: `<g id="warmth" fill="none" stroke-linecap="round">
    <path stroke="#e5a159" stroke-width="4" opacity=".8" d="M573 810Q629 793 715 808"/>
    <g id="steam" stroke="#fff7de" stroke-width="10" opacity=".79">
      <path d="M597 796C574 753 622 728 590 687"/>
      <path d="M647 791C681 739 607 712 653 648"/>
      <path d="M694 794C674 765 719 740 695 703"/>
    </g>
  </g>`,
  css: `
    #steam path { stroke-dasharray: 69 210; animation: steam 3s linear infinite }
    #steam path:nth-child(2) { animation-delay: -1s }
    #steam path:nth-child(3) { animation-delay: -2s }
    #warmth > path { animation: ripple 3s ease-in-out infinite; transform-origin: 646px 811px }
    @keyframes steam {
      0% { stroke-dashoffset: 70; opacity: 0 }
      32% { opacity: 1 }
      100% { stroke-dashoffset: -170; opacity: 0; transform: translateX(13px) }
    }
    @keyframes ripple { 50% { transform: scale(.77,.62); opacity: .25 } }`
}

// Two copies of the same terminal display. The first four lines repeat at
// the end of the strip so the scroll wraps without a jump.
function consoleLines(x) {
  const rows = [
    'M0 0H25M38 0H90M102 0H126', 'M15 0H36M49 0H104',
    'M15 0H60M74 0H95M109 0H145', 'M0 0H47M61 0H80',
    'M0 0H16M30 0H70M83 0H139', 'M18 0H58M73 0H92',
    'M18 0H42M55 0H123', 'M0 0H30M45 0H75M90 0H113'
  ]
  return `<g transform="translate(${x} 410)" stroke-width="6" stroke-linecap="round">
    <g clip-path="url(#output)"><g class="scroll">
      ${[...rows, ...rows].map((d, i) => `<path transform="translate(0 ${18 * i})" stroke="${i % 4 ? '#53ff9a' : '#c5ff91'}" d="${d}"/>`).join('')}
    </g></g>
    <path stroke="#9effb9" stroke-width="7" stroke-linejoin="round" d="M9 130L21 139L9 148M35 147H55"/>
    <path class="command" stroke="#67ffb1" d="M68 140H100M114 140H132"/>
    <path class="caret" stroke="#ceffad" d="M148 132V147"/>
  </g>`
}

const terminal = {
  title: 'Terminal',
  note: 'Reading the output as the next command appears',
  review: 'The green lines scroll in both lenses. The centre stays clear so you can see the eyes scan the output.',
  duration: 4.8,
  defs: `<clipPath id="output">
    <path d="M-4 28H154V62H-4Z"/>
  </clipPath>
  <clipPath id="readout">
    <path d="M482 490Q524 495 564 487Q531 534 482 490ZM717 488Q759 495 801 490Q761 535 717 488Z"/>
  </clipPath>`,
  face: `<g clip-path="url(#readout)">
    <rect x="470" y="480" width="350" height="45" fill="#eadbd6"/>
    <g id="reading">
      ${[525, 759].map(x => `<g transform="translate(${x} 495)">
        <circle r="20" fill="#5b6250" stroke="#35291f" stroke-width="4"/>
        <circle r="11" fill="#101516"/>
        <circle cx="6" cy="-2" r="4" fill="#fff"/>
      </g>`).join('')}
    </g>
    <path fill="#502718" opacity=".22" d="M470 480H810V498H470Z"/>
  </g>
  <g id="console" fill="none">
    ${consoleLines(437)}
    ${consoleLines(711)}
  </g>`,
  css: `
    .scroll { animation: output 4.8s steps(8,end) infinite }
    .command { stroke-dasharray: 34; animation: input 4.8s steps(5,end) infinite }
    .caret { animation: cursor .8s steps(1,end) infinite }
    #reading { animation: scan 4.8s ease-in-out infinite }
    @keyframes output { 0%, 37% { transform: none } 82%, 100% { transform: translateY(-144px) } }
    @keyframes input { 0%, 5%, 45%, 100% { stroke-dashoffset: 34 } 31%, 43% { stroke-dashoffset: 0 } }
    @keyframes cursor { 50% { opacity: 0 } }
    @keyframes scan { 0%, 100% { transform: none } 28%, 67% { transform: translateX(10px) } 38%, 78% { transform: translateX(-13px) } }`
}

// The microphone stays anchored behind the ear. Only the lips part. The badge
// and its clip pivot together around the point where the lanyard meets them.
const speaker = {
  title: 'Conference speaker',
  note: 'A few words into the headset, then a pause',
  review: 'The microphone clears the mouth. The badge swings from its clip and settles between phrases.',
  duration: 5.6,
  props: `<g id="speech">
    <path fill="#d55747" d="M557 552Q619 561 719 550Q700 592 638 592Q580 590 557 552Z"/>
    <path fill="#501a1e" d="M553 551Q586 550 624 553Q660 555 722 549Q695 584 642 584Q582 584 553 551Z"/>
    <path fill="#fff5dd" d="M566 553Q607 554 631 556Q673 556 709 552L700 560Q641 568 578 560Z"/>
    <path fill="#b93e44" d="M601 578Q635 567 675 579Q637 588 601 578Z"/>
  </g>
  <g id="headset">
    <path fill="none" stroke="#151925" stroke-width="10" stroke-linecap="round" d="M393 363Q372 375 392 449Q409 519 510 552"/>
    <path fill="none" stroke="#818d9d" stroke-width="3" d="M395 457Q413 515 507 549"/>
    <rect x="381" y="392" width="28" height="61" rx="14" fill="#24242e" stroke="#0d101a" stroke-width="6" transform="rotate(-12 395 423)"/>
    <g transform="translate(501 549) rotate(14)">
      <rect x="-26" y="-14" width="54" height="30" rx="14" fill="#242631" stroke="#0c0b12" stroke-width="6"/>
      <path d="M-11 -7H14" stroke="#656b7c" stroke-linecap="round" stroke-width="5"/>
    </g>
  </g>
  <g id="lanyard">
    <path fill="none" stroke="#171621" stroke-width="26" d="M451 805L627 1034L804 805"/>
    <path fill="none" stroke="#39475c" stroke-width="13" d="M451 805L627 1034L804 805"/>
    <path fill="none" stroke="#57d0e4" stroke-width="5" stroke-dasharray="29 14" d="M451 805L627 1034L804 805"/>
    <circle cx="627" cy="1034" r="19" fill="#9ba6b3" stroke="#151625" stroke-width="6"/>
    <g id="pass">
      <rect x="613" y="1033" width="28" height="64" rx="9" fill="#c1c6cf" stroke="#1d1b27" stroke-width="6"/>
      <rect x="495" y="1081" width="264" height="151" rx="13" fill="#fdf6e9" stroke="#151827" stroke-width="7"/>
      <path fill="#254361" d="M499 1095Q499 1085 510 1085H744Q755 1085 755 1095V1125H499Z"/>
      <rect x="596" y="1093" width="62" height="12" rx="5" fill="#101727"/>
      <rect x="608" y="1070" width="38" height="31" rx="5" fill="#dbe5e9" stroke="#141828" stroke-width="4"/>
      <g transform="translate(520 1144)" fill="#172840" fill-rule="evenodd" aria-label="Speaker">
        <path d="M0 0H25V10H10V19H25V46H0V36H15V28H0Z M32 0H57V29H42V46H32ZM42 10V19H48V10Z M64 0H88V10H74V18H86V27H74V36H88V46H64Z M92 46L101 0H114L123 46H113L111 37H103L102 46ZM107 13L105 28H110Z M127 0H137V17L146 0H157L145 21L157 46H146L137 26V46H127Z M161 0H184V10H171V18H183V27H171V36H184V46H161Z M191 0H215V25L210 28L217 46H207L201 29V46H191ZM201 10V19H206V10Z"/>
      </g>
      <path stroke="#29bcd4" stroke-width="9" d="M520 1209H735"/>
    </g>
  </g>`,
  css: `
    #speech { transform-origin: 637px 553px; animation: talk 5.6s ease-in-out infinite }
    @keyframes talk {
      0%, 10%, 19%, 30%, 45%, 61%, 75%, 89%, 100% { transform: scaleY(0); opacity: 0 }
      14%, 25%, 38%, 68%, 82% { transform: scaleY(.96); opacity: 1 }
      17%, 33%, 42%, 65%, 78%, 85% { transform: scaleY(.47); opacity: 1 }
    }
    #pass { transform-origin: 627px 1034px; animation: settle 5.6s ease-in-out infinite }
    @keyframes settle {
      0%, 51%, 100% { transform: none }
      12% { transform: rotate(4deg) }
      27%, 67% { transform: rotate(-2.6deg) }
      40%, 81% { transform: rotate(1.5deg) }
    }`
}

// Two stacks seen from slightly above. Each container has the same pitch so
// the corner castings line up when the spreader seats the load.
const boxHeight = 166
const travel = 140
const liftedY = 1082 - boxHeight - travel
const anchor = 514 - liftedY
const cableLength = -159 - anchor
const ink = '#102039'

function container(colour, shade, highlight, mark = '') {
  return `<g stroke="${ink}" stroke-width="7" stroke-linejoin="round">
    <path fill="${highlight}" d="M0 0L53 -17H458L405 0Z"/>
    <path fill="${shade}" d="M405 0L458 -17V149L405 166Z"/>
    <path fill="${colour}" d="M0 0H405V166H0Z"/>
    <g stroke="none">
      <path fill="${shade}" d="M5 9H401V156H5Z"/>
      <path fill="${colour}" d="M13 18H396V150H13Z"/>
      ${Array.from({ length: 13 }, (_, i) => `<g transform="translate(${21 + 29 * i} 18)">
        <path fill="${shade}" d="M0 0H13V125L8 132H0Z"/>
        <path fill="${highlight}" d="M13 0H17V126L13 132Z"/>
      </g>`).join('')}
      <path fill="${highlight}" d="M5 4H401V9H5ZM5 156H401V160H5Z"/>
      <path fill="${ink}" d="M430 -4L434 -6V152L430 154Z"/>
      <path fill="${colour}" d="M415 14L420 12V145L415 147ZM441 5L446 3V136L441 138Z"/>
      <path fill="${ink}" d="M409 76L426 71V80L409 85ZM435 67L452 62V71L435 76Z"/>
      ${[4, 379].map(x => [4, 145].map(y => `<g transform="translate(${x} ${y})">
        <rect width="22" height="17" rx="2" fill="${colour}"/>
        <rect x="4" y="4" width="13" height="8" rx="3" fill="${ink}"/>
      </g>`).join('')).join('')}
      ${mark}
    </g>
  </g>`
}

const whale = `<g transform="translate(198 83) scale(.55)" fill="#fff">
  ${[[0, 5], [1, 3], [3, 1]].map(([start, count], row) =>
    Array.from({ length: count }, (_, i) => `<rect x="${-144 + 48 * (start + i)}" y="${-23 - row * 37}" width="42" height="31" rx="3"/>`).join('')
  ).join('')}
  <path d="M-183 15H75Q111 15 124 3Q101 -24 119 -55Q148 -41 153 -16Q180 -24 204 -9Q191 16 150 17Q119 113 -33 113Q-172 113 -183 15Z"/>
</g>`

const docker = {
  title: 'Docker',
  note: 'Watching a crane lower the Docker container into place',
  review: 'The eyes follow the blue container. The spreader releases only once the corners line up on the stack.',
  duration: 7.2,
  defs: `<clipPath id="watch-load">
    <path d="M512 437Q537 439 569 434L582 438Q554 462 512 437ZM686 439Q715 433 748 437Q723 464 686 439Z"/>
  </clipPath>`,
  face: `<g clip-path="url(#watch-load)">
    <rect x="505" y="427" width="251" height="33" fill="#ede0d8"/>
    <g id="watching">
      ${[557, 726].map(x => `<g transform="translate(${x} 440)">
        <circle r="15" fill="#636455" stroke="#34211c" stroke-width="3"/>
        <circle r="8" fill="#171818"/>
        <circle cx="5" cy="-4" r="3.5" fill="#fff"/>
      </g>`).join('')}
    </g>
    <path fill="#572c21" opacity=".28" d="M508 432H754V441H508Z"/>
  </g>`,
  props: `<g id="dock" stroke-linejoin="round">
    <g id="crane" stroke="${ink}" stroke-width="8">
      <path fill="#e78c1d" d="M1134 477H1204V1250H1134Z"/>
      <path fill="#ffbe29" d="M1134 477H1179V1250H1134Z"/>
      <path fill="none" stroke="#985220" stroke-width="9" d="M1155 497V1245"/>
      <path fill="#ffbd21" d="M1002 483L1134 651V711L957 493Z"/>
      <path fill="#f9ae20" d="M1134 419H1204V477H1134Z"/>
      <path fill="none" d="M881 457L1152 328L1189 452"/>
      <path fill="none" stroke="#92a8bc" stroke-width="3" d="M881 456L1152 327L1189 451"/>
      <path fill="#ffbe29" d="M1110 460L1141 323H1164L1186 460Z"/>
      <path fill="#ed8a19" d="M866 456H1223V514H866Z"/>
      <path fill="#ffc922" d="M866 456H1223V499H866Z"/>
      <path fill="none" stroke="#fff2a6" stroke-width="6" d="M875 465H1212"/>
      <path fill="#2c5265" d="M1085 517H1180V582H1110L1085 552Z"/>
      <path fill="#9beafa" stroke-width="5" d="M1095 522H1131V564H1110L1095 546ZM1140 522H1170V564H1140Z"/>
      <path fill="#293b4d" d="M1116 1180H1220L1238 1247H1104Z"/>
    </g>
    <g id="stack">
      <g transform="translate(142 1082)">${container('#108c94', '#05545f', '#5ad3c1')}</g>
      <g transform="translate(142 ${1082 - boxHeight})">${container('#ef5a37', '#ab3025', '#ffae63')}</g>
      <g transform="translate(656 1082)">${container('#ffc244', '#c56e17', '#ffeb96')}</g>
    </g>
    <g transform="translate(656 ${liftedY})">
      <g id="load">${container('#087ced', '#054bb0', '#5ab9ff', whale)}</g>
      <g id="hoist">
        <g id="rig" stroke="${ink}" stroke-linejoin="round">
          <path d="M37 -35L229 -132L421 -35" stroke-width="9" fill="none"/>
          <path d="M37 -36L229 -133L421 -36" stroke="#a4bbce" stroke-width="3" fill="none"/>
          <path fill="#f7ab22" stroke-width="7" d="M196 -161H262L249 -119H209Z"/>
          <circle cx="229" cy="-142" r="10" fill="${ink}"/>
          <path fill="#ffbe29" stroke-width="7" d="M10 -43H448V-16H10Z"/>
          <path fill="${ink}" stroke="none" d="${Array.from({ length: 9 }, (_, i) => `M${30 + i * 47} -40h20l-13 21h-20Z`).join('')}"/>
          <path fill="#384656" stroke-width="6" d="M15 -18H58V-3H15ZM398 -18H444V-3H398Z"/>
        </g>
      </g>
      <g id="cables" stroke="${ink}" stroke-width="9">
        <path id="wire" d="M213 ${anchor}V-159M245 ${anchor}V-159"/>
        <use href="#wire" x="-1" stroke="#a4bbce" stroke-width="3"/>
      </g>
    </g>
    <path fill="#253749" stroke="${ink}" stroke-width="7" d="M109 1243H1237V1265H109Z"/>
  </g>`,
  css: `
    #load { animation: lift-box 7.2s ease-in-out infinite }
    #hoist { animation: spreader 7.2s ease-in-out infinite }
    #cables { transform-origin: 229px ${anchor}px; animation: spool 7.2s ease-in-out infinite }
    #watching { animation: watch 7.2s ease-in-out infinite }
    @keyframes lift-box {
      0%, 8%, 90%, 100% { transform: none }
      34%, 64% { transform: translateY(${travel}px) }
    }
    @keyframes spreader {
      0%, 8%, 90%, 100% { transform: none }
      34%, 38%, 60%, 64% { transform: translateY(${travel}px) }
      47%, 51% { transform: translateY(65px) }
    }
    @keyframes spool {
      0%, 8%, 90%, 100% { transform: none }
      34%, 38%, 60%, 64% { transform: scaleY(${1 + travel / cableLength}) }
      47%, 51% { transform: scaleY(${1 + 65 / cableLength}) }
    }
    @keyframes watch {
      0%, 8%, 90%, 100% { transform: none }
      34%, 64% { transform: translate(-4px, 4px) }
      48% { transform: translate(-12px, 4px) }
    }`
}

export const batchThree = { azure, 'coffee-02': coffee, terminal, speaker, docker }
