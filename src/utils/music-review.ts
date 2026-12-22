import type { CollectionEntry } from 'astro:content'
import { getPostUrl } from './url'

// Read the generated Markdown rather than rendering other MDX posts recursively.
// Keep the artist in the album key: several records are called "Greatest Hits".
export function musicReview(entry: CollectionEntry<'tunes'>) {
  const body = entry.body ?? ''
  const section = (name: string) => body.split(`class="${name}">`)[1]?.split('</section>')[0] ?? ''
  const rankings = (kind: string) => {
    const list = section(`year-ranking year-${kind}`)
    return Array.from(list.matchAll(/^- (?:🥇|🥈|🥉|\*\*\d+\.\*\*) (.+) - ([\d,]+) plays?$/gm), match => ({
      name: match[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'),
      plays: Number(match[2].replaceAll(',', ''))
    }))
  }
  const months = Array.from(section('year-months').matchAll(/^\| (\w+) \| ([\d,]+) \|/gm), match => ({
    name: match[1],
    plays: Number(match[2].replaceAll(',', ''))
  }))
  return {
    year: entry.data.pubDate.getFullYear(),
    url: getPostUrl(entry.data.pubDate, entry.data.title),
    artists: rankings('artists'),
    albums: rankings('albums'),
    months
  }
}

export type Review = ReturnType<typeof musicReview>

export function pastRanks(reviews: Review[], current: Review, kind: 'artists' | 'albums') {
  const winner = current[kind][0]
  if (!winner) return []
  return reviews.filter(r => r.year < current.year).flatMap(review => {
    const index = review[kind].findIndex(row => row.name.toLowerCase() === winner.name.toLowerCase())
    if (index < 0) return []
    return [{ year: review.year, url: review.url, rank: index + 1, plays: review[kind][index].plays }]
  })
}
