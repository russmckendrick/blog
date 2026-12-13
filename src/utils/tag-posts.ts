import { getCollection, type CollectionEntry } from 'astro:content'
import { getTagName, getTagUrl, normalizeTagSlug } from './tags'

type Post = CollectionEntry<'blog'>

// Count each post once per topic even if it has two spellings of the same tag.
function postTags(post: Post) {
  return new Set(post.data.tags.map(normalizeTagSlug))
}

export async function getTagPosts() {
  const posts = (await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())

  const groups = new Map<string, Post[]>()
  for (const post of posts) {
    for (const tag of postTags(post)) {
      const group = groups.get(tag) ?? []
      group.push(post)
      groups.set(tag, group)
    }
  }
  return { groups, total: posts.length }
}

export function relatedTags(tag: string, posts: Post[]) {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const other of postTags(post)) {
      if (other !== tag) counts.set(other, (counts.get(other) ?? 0) + 1)
    }
  }
  return Array.from(counts, ([slug, count]) => ({
    name: getTagName(slug), href: getTagUrl(slug), count
  })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en'))
}
