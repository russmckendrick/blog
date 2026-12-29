import { readFileSync, writeFileSync } from 'node:fs'
import { exportPortraits, poses } from './motion.mjs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const write = (path, text) => writeFileSync(new URL(path, import.meta.url), text)
const history = name => JSON.parse(read('avatars/' + name + '.prompt.json'))

const names = Object.keys(poses)
const target = process.argv[2]
let selected = names
if (target?.startsWith('--pose=')) {
  selected = names.filter(name => name === target.slice(7))
} else if (target && /^--batch=[1-9]\d*$/.test(target)) {
  const first = (Number(target.slice(8)) - 1) * 5
  selected = names.slice(first, first + 5)
} else if (target) {
  throw new Error('Expected --pose=name or --batch=N')
}
if (!selected.length) throw new Error('Unknown pose or batch')
await exportPortraits(selected)

// Retain the original comparison once the reviewed files replace public assets.
const page = read('index.html')
const marker = '<script type="application/json" id="artwork">'
const start = page.indexOf(marker)
const end = page.indexOf('</script>', start)
if (start < 0 || end < 0) throw new Error('Missing artwork block')
const originals = new Map(JSON.parse(page.slice(start + marker.length, end)).map(({ name, png }) => [name, png]))

const data = Object.entries(poses).map(([name, { title, note, review, duration }]) => ({
  name, title, note, review, duration,
  files: history(name).files,
  png: originals.get(name) ?? 'data:image/png;base64,' + readFileSync(new URL('avatars/' + name + '.png', import.meta.url)).toString('base64'),
  // Allow an explicit Play action even when the initial state is reduced motion.
  svg: read('avatars/' + name + '.svg').replace('@media (prefers-reduced-motion: no-preference)', '@media all')
}))
const artwork = JSON.stringify(data).replaceAll('<', '\\u003c')
write('index.html', page.slice(0, start + marker.length) + artwork + page.slice(end))

const histories = [...Object.keys(poses), 'layers/headphones-base', 'layers/frames'].map(history)
write('prompts.json', JSON.stringify({ systemPrompt: read('system-prompt.md'), histories }, null, 2) + '\n')
