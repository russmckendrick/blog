import { deployment } from './night-shift.mjs'
import { portrait, lettering, chart, pulse, gleam, glint } from './portrait-tools.mjs'

const data = portrait('Data', 'Reading a live chart on the phone',
  'The bars reflected below each eye update independently. The phone stays in both hands.', [631, 358, 182, true], {
    face: chart(475, 401, 7, 16, '#92fff5') + chart(692, 401, 7, 16, '#89fbde'),
    css: pulse
  })

const phone = portrait('Phone', 'Focusing and taking a landscape photo',
  'The focus ring contracts on the camera before the small flash fires.', [630, 343, 188], {
    props: `<circle id="focus" cx="757" cy="967" r="14" stroke="#b2eaff" stroke-width="3" fill="none"/>
    <g id="flash" transform="translate(675 963)" opacity="0" fill="#fffde0">
      <circle r="55" opacity=".28"/><circle r="34" opacity=".5"/>
      <path d="M0 -92L10 -12L57 -56L17 -6L85 0L12 9L51 53L4 14L0 92L-10 10L-55 55L-16 4L-92 0L-13 -9L-54 -52L-6 -14Z"/>
    </g>`,
    css: `
    #focus { transform-origin: 757px 967px; animation: focus 5s ease-in-out infinite }
    #flash { animation: shutter 5s linear infinite }
    @keyframes focus { 0%, 12%, 43%, 100% { opacity: 0 } 20% { transform: scale(1.55); opacity: .65 } 32% { transform: scale(.57); opacity: 1 } }
    @keyframes shutter { 0%, 35%, 41%, 100% { opacity: 0 } 36% { opacity: .96 } }`
  })

const tablet = portrait('Tablet', 'Sketching with an Apple Pencil',
  'The pencil pivots in the grip and the line in the lenses follows the stroke.', [630, 324, 156, true], {
    props: `<path fill="#501937" d="M321 805Q329 772 355 791L402 819L366 833Z"/>
    <g id="pencil">
      <path d="M370 831L332 810Q316 801 327 790Q334 782 347 788L401 820Q383 824 370 831Z" stroke="#100e16" stroke-width="4" fill="#fafafa"/>
      <path fill="#d3d6da" d="M330 799L378 825L370 829L332 808Z"/>
    </g>`,
    face: `<path id="ink" fill="none" stroke="#c2faff" stroke-width="5" stroke-linecap="round" d="M495 349q13 -16 26 1t27 0t24 0M690 349q14 -19 22 0t27 0l18 3"/>`,
    css: `
    #pencil { animation: draw 5s ease-in-out infinite; transform-origin: 383px 825px }
    #ink { animation: stroke 5s ease-in-out infinite; stroke-dasharray: 110 }
    @keyframes draw { 0%, 14%, 53%, 100% { transform: none } 23%, 37% { transform: rotate(10deg) } 30%, 44% { transform: rotate(-6deg) } }
    @keyframes stroke { 0%, 14%, 85%, 100% { stroke-dashoffset: 110 } 53%, 74% { stroke-dashoffset: 0 } }`
  })

const pass = portrait('Pass', 'Scanning in at the conference',
  'The scanner crosses the barcode and the badge reader confirms entry.', [631, 307, 165], {
    props: `<g fill="#123346">
      ${lettering('RUSS', 630, 976, 99, 28)}
      ${Array.from({ length: 23 }, (_, i) => `<path d="M${576 + i * 4.7} 1016v30" stroke="#132e41" stroke-width="${[3, 1, 2, 4][i % 4]}"/>`).join('')}
    </g>
    <path id="scan" d="M567 1016H694" stroke="#ff354a" stroke-width="5" opacity="0"/>
    <g id="admit" opacity="0"><circle cx="630" cy="1031" r="21" fill="#008259"/><path d="M618 1031l9 9 15 -17" fill="none" stroke="white" stroke-width="6"/></g>
    ${gleam(549, 936, 165, 126)}`,
    css: glint + `
    #scan { animation: scan 5s linear infinite }
    #admit { animation: admit 5s ease-out infinite }
    @keyframes scan { 0%, 12%, 43%, 100% { opacity: 0 } 13%, 40% { opacity: 1 } 26% { transform: translateY(30px) } }
    @keyframes admit { 0%, 43%, 92%, 100% { opacity: 0 } 48%, 83% { opacity: 1 } }`
  })

export const batchSix = { '3am': deployment, data, phone, tablet, pass }
