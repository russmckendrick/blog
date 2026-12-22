// Match whole emoji sequences, including flags, skin tones and joined characters.
const emoji = /\p{RGI_Emoji}/gv

/** @param {string} text */
export function tunesTocLabel(text) {
  const icons = text.match(emoji)
  if (icons) {
    const label = text.replace(emoji, '').trim().replace(/\s{2,}/g, ' ')
    return label ? icons.join('') + '\u00a0' + label : icons.join('')
  }

  if (/^Top Artists \(Week \d+\)$/i.test(text)) return '🎤\u00a0' + text
  if (/^Top Albums \(Week \d+\)$/i.test(text)) return '📀\u00a0' + text
  return text
}

/** @param {Element} heading */
export function formatWeeklyHeading(heading) {
  const text = heading.textContent ?? ''
  const label = tunesTocLabel(text)
  if (label === text) return
  if (!heading.childElementCount) {
    heading.textContent = label
    return
  }

  // Preserve emphasis and links by editing only the text inside them.
  const walker = heading.ownerDocument.createTreeWalker(heading, 4 /* SHOW_TEXT */)
  const nodes = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    node.textContent = node.textContent.replace(emoji, '').replace(/\s{2,}/g, ' ')
    if (node.textContent.trim()) nodes.push(node)
    else if (!nodes.length) node.textContent = ''
  }
  if (!nodes.length) {
    heading.textContent = label
    return
  }
  nodes[0].textContent = nodes[0].textContent.trimStart()
  nodes.at(-1).textContent = nodes.at(-1).textContent.trimEnd()
  heading.prepend(label.slice(0, label.indexOf('\u00a0') + 1))
}
