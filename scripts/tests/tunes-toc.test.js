import assert from 'node:assert/strict'
import test from 'node:test'
import { parseHTML } from 'linkedom'
import { formatWeeklyHeading, tunesTocLabel } from '../../src/utils/tunes-toc.js'

test('Tunes contents labels keep whole emoji sequences before the title', () => {
  assert.equal(tunesTocLabel('Legacy by David Bowie 🎭'), '🎭\u00a0Legacy by David Bowie')
  assert.equal(tunesTocLabel('Figure 8 🎹 by Elliott Smith'), '🎹\u00a0Figure 8 by Elliott Smith')
  const label = '👩🏽‍🎤🇬🇧\u00a0Live'
  assert.equal(tunesTocLabel('👩🏽‍🎤 Live 🇬🇧'), label)
  assert.equal(tunesTocLabel(label), label)
})

test('only weekly chart headings without an emoji receive defaults', () => {
  assert.equal(tunesTocLabel('Top Artists (Week 01)'), '🎤\u00a0Top Artists (Week 01)')
  assert.equal(tunesTocLabel('Top Albums (Week 49)'), '📀\u00a0Top Albums (Week 49)')
  assert.equal(tunesTocLabel('Top Albums (Week 49) 💿'), '💿\u00a0Top Albums (Week 49)')
  assert.equal(tunesTocLabel('Figure 8'), 'Figure 8')
})

test('weekly headings match the rail and retain inline markup and permalinks', () => {
  for (const html of [
    '<em>Heathen</em> by David Bowie 🌫️',
    '<a href="/artist/">Prince</a> 🎤 live',
    'Top Albums (Week 49)',
    'Top Artists (Week 49)'
  ]) {
    const { document } = parseHTML(`<h2 id="original">${html}</h2>`)
    const heading = document.documentElement
    const expected = tunesTocLabel(heading.textContent)
    const markup = heading.firstElementChild?.outerHTML
    formatWeeklyHeading(heading)
    assert.equal(heading.textContent, expected)
    assert.equal(heading.id, 'original')
    assert.equal(heading.firstElementChild?.outerHTML, markup)
  }
})
