// All lettering is converted to outlines so the props look the same offline.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

const font = opentype.parse(Uint8Array.from(readFileSync(new URL('../../public/fonts/atkinson-bold.woff', import.meta.url))).buffer)

export function lettering(text, x, y, width, height) {
  const path = font.getPath(text, 0, 0, 100)
  const box = path.getBoundingBox()
  return `<path transform="translate(${x} ${y}) scale(${width / (box.x2 - box.x1)} ${height / (box.y2 - box.y1)}) translate(${-(box.x1 + box.x2) / 2} ${-box.y1})" d="${path.toPathData(1)}"/>`
}

// Measure the two eye centres in the 1254-unit drawing. Each pose may
// override the automatic blink area for a low lid, tilt or a stylised face.
export function portrait(title, note, review, [x, y, distance, down = false, angle = 0], layers) {
  const scale = distance / 780
  const w = Math.round(distance * .55)
  const h = Math.round(distance * (down ? .143 : .17))
  const eyes = [-1, 1].map(side => [
    Math.round(x + side * distance / 2 - w / 2),
    Math.round(y - h / 2 + side * distance / 2 * Math.tan(angle * Math.PI / 180)), w, h
  ])
  return {
    title, note, review, duration: 5,
    fit: [x, y + (down ? -2 : 4), angle, +scale.toFixed(3), +(scale * 1.078).toFixed(3)],
    eyes, down, ...layers
  }
}

export function gleam(x, y, width, height, angle = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <clipPath id="shine-limit"><rect width="${width}" height="${height}" rx="6"/></clipPath>
    <g clip-path="url(#shine-limit)"><path id="shine" fill="white" opacity="0" d="M-70 0H0L-49 ${height}H-119Z"/></g>
  </g>`
}

export const glint = `
    #shine { animation: catch-light 5s ease-in-out infinite }
    @keyframes catch-light {
      0%, 23% { transform: none; opacity: 0 }
      38% { opacity: .53 }
      54%, 100% { transform: translateX(500px); opacity: 0 }
    }`

export function chart(x, y, count, pitch, colour) {
  return `<g transform="translate(${x} ${y})">
    ${Array.from({ length: count }, (_, i) => `<g transform="translate(${i * pitch} 0)">
      <path class="meter" style="animation-delay:-${(i * .27).toFixed(2)}s" stroke="${colour}" stroke-width="${pitch * .68}" d="M0 0V-${[13, 25, 17, 22, 29, 18][i % 6]}"/>
    </g>`).join('')}
  </g>`
}

export const pulse = `
    .meter { animation: level 1.25s ease-in-out infinite }
    @keyframes level { 0%, 100% { transform: scaleY(.25) } 32% { transform: scaleY(1) } 74% { transform: scaleY(.58) } }`


export function glance(outline, centres, dx, radius = 16) {
  return {
    defs: `<clipPath id="sclera"><path d="${outline}"/></clipPath>`,
    face: `<g clip-path="url(#sclera)"><rect width="1254" height="850" fill="#e8d5cb"/>
      <g id="pupils">${centres.map(([x, y]) => `<g transform="translate(${x} ${y})">
        <circle r="${radius}" stroke="#3a2a21" stroke-width="3" fill="#666958"/>
        <circle r="${radius * .51}" fill="#141111"/>
        <circle cx="5" cy="-4" r="3" fill="white"/>
      </g>`).join('')}</g>
    </g>`,
    css: `
    #pupils { animation: glance 5s ease-in-out infinite }
    @keyframes glance {
      0%, 18%, 85%, 100% { transform: none }
      23%, 56% { transform: translateX(${dx}px) }
      60%, 77% { transform: translateX(${dx * .7}px) }
    }`
  }
}
