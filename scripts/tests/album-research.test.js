import test from 'node:test'
import assert from 'node:assert/strict'

import { ContentGenerator } from '../lib/content-generator.js'
import { PerplexityMusicSearchTool } from '../lib/perplexity-tool.js'

function stubFetch(t, status, body) {
  const requests = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    requests.push({ url: String(url), headers: new Headers(init.headers), body: JSON.parse(init.body) })
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' }
    })
  })
  return requests
}

function agentResponse(text, overrides = {}) {
  return {
    object: 'response',
    status: 'completed',
    error: null,
    incomplete_details: null,
    output: [
      { type: 'search_results', results: [{ id: 1, title: 'Review', url: 'https://example.com' }] },
      { type: 'message', role: 'assistant', content: [{ type: 'output_text', text, annotations: [] }] }
    ],
    ...overrides
  }
}

const perplexityConfig = {
  tools: { perplexity: { effort: 'low', research_prompt: 'Research {query}. Focus: {focus_areas}' } }
}

test('sends album research to the Perplexity Agent API and returns the written answer', async t => {
  const requests = stubFetch(t, 200, agentResponse('Recorded in 1976 at Relight Studios.'))
  const tool = new PerplexityMusicSearchTool('test-key', perplexityConfig)
  tool.setFocusAreas('recording history')

  assert.equal(await tool._call('Wind & Wuthering by Genesis'), 'Recorded in 1976 at Relight Studios.')
  assert.equal(requests.length, 1)
  assert.equal(requests[0].url, 'https://api.perplexity.ai/v1/responses')
  assert.equal(requests[0].headers.get('authorization'), 'Bearer test-key')
  // The Agent API rejects Sonar model names, so no model may be sent alongside the effort
  assert.deepEqual(requests[0].body, {
    effort: 'low',
    input: 'Research Wind & Wuthering by Genesis. Focus: recording history'
  })
})

test('uses the fast effort level when the config does not set one', () => {
  assert.equal(new PerplexityMusicSearchTool('test-key').effort, 'fast')
})

test('throws when Perplexity rejects, fails or returns nothing', async t => {
  const cases = [
    [401, { error: { message: 'Invalid API key' } }, /401/],
    [200, agentResponse('', { status: 'failed', error: { message: 'Upstream error' } }), /Upstream error/],
    [200, agentResponse('', { status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' } }), /max_output_tokens/]
  ]

  for (const [status, body, expected] of cases) {
    stubFetch(t, status, body)
    await assert.rejects(new PerplexityMusicSearchTool('test-key')._call('Any album'), expected)
    t.mock.restoreAll()
  }
})

// Runs researchAlbum with a scripted writer that makes one tool call per search result
async function researchWith(t, searches, { githubActions = false } = {}) {
  const saved = { ...process.env }
  t.after(() => { process.env = saved })
  process.env.OPENAI_API_KEY = 'test-key'
  for (const key of ['PERPLEXITY_API_KEY', 'EXA_API_KEY', 'TAVILY_API_KEY', 'GITHUB_ACTIONS']) {
    delete process.env[key]
  }
  if (githubActions) process.env.GITHUB_ACTIONS = 'true'

  const output = []
  for (const method of ['log', 'warn', 'error']) {
    t.mock.method(console, method, (...args) => output.push(args.join(' ')))
  }

  const generator = new ContentGenerator()
  const cached = []
  const toolMessages = []
  let turn = 0

  generator.searchCache = {
    init: async () => {},
    get: async () => null,
    set: async (...args) => cached.push(args)
  }
  generator.tools = [{
    name: 'music_search',
    _call: async () => {
      const result = searches[turn - 1]
      if (result instanceof Error) throw result
      return result
    }
  }]
  generator.llm = {
    bindTools: () => ({
      invoke: async messages => {
        const last = messages.at(-1)
        if (last.role === 'tool') toolMessages.push(last.content)
        if (turn < searches.length) {
          turn += 1
          return { tool_calls: [{ id: `call-${turn}`, name: 'music_search', args: { query: 'album' } }] }
        }
        return { content: '## Hup by The Wonder Stuff', tool_calls: [] }
      }
    })
  }

  const section = await generator.researchAlbum('The Wonder Stuff', 'Hup')
  return { section, cached, toolMessages, output }
}

test('caches a researched section and raises no warning', async t => {
  const { section, cached, toolMessages, output } = await researchWith(t, ['Released in 1989.'])

  assert.equal(section, '## Hup by The Wonder Stuff')
  assert.deepEqual(toolMessages, ['Released in 1989.'])
  assert.equal(cached.length, 1)
  assert.ok(!output.some(line => line.includes('searches failed')))
})

test('warns about a failed search, keeps the error from the writer and skips the cache', async t => {
  const { section, cached, toolMessages, output } = await researchWith(t, [new Error('401 Invalid API key')])

  assert.equal(section, '## Hup by The Wonder Stuff')
  assert.equal(cached.length, 0)
  assert.match(toolMessages[0], /search failed/i)
  assert.ok(!toolMessages[0].includes('401'))
  assert.ok(output.some(line => line.includes('Hup by The Wonder Stuff: 1 of 1 searches failed (401 Invalid API key)')))
})

test('raises a single-line GitHub annotation when only some searches fail', async t => {
  const { cached, output } = await researchWith(
    t,
    ['Released in 1989.', new Error('429 limit\n100% used')],
    { githubActions: true }
  )

  const annotations = output.filter(line => line.startsWith('::warning '))
  assert.equal(annotations.length, 1)
  assert.match(annotations[0], /1 of 2 searches failed \(429 limit%0A100%25 used\)/)
  assert.ok(!annotations[0].includes('\n'))
  assert.equal(cached.length, 0)
})
