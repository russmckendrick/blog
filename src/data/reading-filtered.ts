import rawData from './reading.json'
import { cutoff } from './reading-config.json'

export interface ReadingItem {
  bookmark_id: number
  title: string
  time: string
  url: string
  tags: string[]
}

const bookmarks: ReadingItem[] = rawData
const readingData = bookmarks.filter(item => item.time >= cutoff)

const counts = new Map<string, number>()
for (const item of readingData) {
  for (const tag of item.tags ?? []) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
}

export const readingTopics = [...counts].sort((a, b) => b[1] - a[1])
export default readingData
