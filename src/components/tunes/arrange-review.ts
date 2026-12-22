// The MDX keeps conventional lists and LightGallery blocks so it also works
// as plain Markdown. Move gallery anchors (including their original metadata)
// next to their labels. Missing images must never shift the remaining covers.
function key(text: string) {
  return text.normalize('NFKC').toLowerCase().replaceAll('&#39;', "'").replaceAll('&quot;', '"')
    .replace(/[‘’]/g, "'").replace(/[“”"↗]/g, '').replace(/\s+/g, ' ').trim()
}

export function arrangeReview(document: Document) {
  for (const section of document.querySelectorAll('.year-ranking, .year-shelf')) {
    const gallery = section.querySelector('.lightgallery-wrapper')
    const photos = Array.from(section.querySelectorAll('a[data-lg-id]'))
    const shelf = section.classList.contains('year-shelf')
    const genres = section.classList.contains('year-genres')
    let max = 0
    for (const [index, item] of Array.from(section.querySelectorAll('li')).entries()) {
      if (!shelf) {
        const last = item.lastChild
        const count = last?.textContent?.match(/ - ([\d,]+) plays?(.*)$/)
        if (!last || !count) continue
        const plays = Number(count[1].replaceAll(',', ''))
        if (index === 0) max = Math.max(1, plays)
        last.textContent = last.textContent!.slice(0, count.index)
        const first = item.firstChild!
        if (genres) first.textContent = first.textContent!.replace(/^\d+\. /, '')
        else if (first.nodeType === 3) first.textContent = first.textContent!.replace(/^(🥇|🥈|🥉) /, '')
        else if (first.nodeName === 'STRONG') first.remove()

        const bar = document.createElement('i')
        bar.style.width = `${100 * plays / max}%`
        const name = document.createElement('div')
        name.append(...Array.from(item.childNodes), bar)
        const value = document.createElement('b')
        value.textContent = genres ? count[1] + count[2] : `${count[1]} ${plays === 1 ? 'play' : 'plays'}`
        const number = document.createElement('span')
        number.textContent = String(index + 1).padStart(2, '0')
        item.append(number, name, value)
      }
      const label = shelf ? item : item.querySelector('div')
      if (!label || genres) continue
      const title = key(label.textContent ?? '')
      const photo = photos.find(a => key(a.querySelector('img')?.alt ?? '') === title)
      if (shelf) {
        const title = item.firstElementChild
        if (title?.querySelector('a[href*="/album/"]')) title.classList.add('year-title')
      }
      if (photo) {
        const frame = document.createElement('div')
        frame.className = 'lightgallery-component year-photo'
        photo.removeAttribute('class')
        frame.append(photo)
        if (shelf) item.prepend(frame)
        else label.before(frame)
      }
    }
    if (!gallery?.querySelector('a[data-lg-id]')) gallery?.remove()
  }

  for (const section of document.querySelectorAll('.year-award, .year-story')) {
    const copy = document.createElement('div')
    copy.className = 'year-copy'
    const gallery = section.querySelector('.lightgallery-wrapper')
    for (const child of Array.from(section.children)) {
      if (child !== gallery && child.tagName !== 'SCRIPT') copy.append(child)
    }
    // Keep the MDX heading and its permalink, but give the artist a byline.
    const record = section.classList.contains('year-record')
    const story = section.classList.contains('year-story')
    const heading = copy.querySelector(record ? 'h3' : 'h2')
    if ((story || record) && heading && !heading.children.length) {
      const title = heading.textContent!
      // Older featured album links ended in a hyphen from the space before 🎵.
      if (story && heading.id && !section.id) {
        // Astro adds -1 when the album already appeared in the awards.
        const base = heading.id.replace(/-1$/, '')
        const repeated = document.querySelector('.year-record h3')?.id === base
        section.id = (repeated ? base : heading.id) + '-'
      }
      const split = title.lastIndexOf(' by ')
      if (split > 0) {
        const byline = document.createElement('span')
        byline.textContent = title.slice(split + 4)
        heading.textContent = title.slice(0, split).replace(/^[“"]|[”"]$/g, '')
        heading.append(byline)
      }
    }
    const links = copy.lastElementChild
    if (links?.tagName === 'UL' && links.querySelector('a[href*="russ.fm/"]')) {
      links.classList.add('year-links')
      for (const li of links.querySelectorAll('li')) {
        const anchor = li.querySelector('a')
        if (!anchor || !li.textContent?.startsWith('View ')) continue
        const kind = anchor.href.includes('/artist/') ? 'Artist' : 'Album'
        anchor.textContent = kind + ' on russ.fm'
        li.firstChild!.textContent = ''
      }
    }
    section.append(copy)
    if (gallery) section.classList.add('has-art')
    if (story) {
      const count = copy.querySelector('blockquote')
      if (count) copy.prepend(count)
    }
  }
}
