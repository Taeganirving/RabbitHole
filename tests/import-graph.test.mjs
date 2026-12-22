import test from 'node:test'
import assert from 'node:assert/strict'
import { importSession } from '../frontend/src/utils/importSession.ts'
import { buildNavigationGraph } from '../frontend/src/utils/buildNavigationGraph.ts'

const timestamp = '2026-01-01T00:00:00Z'
const session = { id: 'original', title: 'Plants', startedAt: timestamp, active: false }
const seed = 'https://example.org/seed'
const events = ['seed', 'soil', 'light'].map((title, index) => ({
  id: title, sessionId: session.id, title, timestamp, tabId: 1,
  url: 'https://example.org/' + title, fromUrl: index ? seed : null
}))

function file(overrides = {}) {
  return new File([JSON.stringify({
    format: 'rabbithole-session', version: 1, session, events, ...overrides
  })], 'fixture.json')
}

test('session imports', async t => {
  const stored = {}
  globalThis.browser = { storage: { local: {
    async get() { return stored },
    async set(data) { Object.assign(stored, data) }
  } } }
  t.after(() => { delete globalThis.browser })

  await t.test('v1 returns the title and stores remapped session and event IDs', async () => {
    assert.equal(await importSession(file()), session.title)
    assert.equal(stored.sessions.length, 1)
    const [saved] = stored.sessions
    assert.ok(saved.id)
    assert.notEqual(saved.id, session.id)
    assert.equal(saved.title, session.title)
    assert.equal(saved.active, false)
    assert.equal(stored.navigationEvents.length, events.length)
    stored.navigationEvents.forEach((event, i) => {
      assert.ok(event.id)
      assert.notEqual(event.id, events[i].id)
      assert.deepEqual(event, { ...events[i], sessionId: saved.id, id: event.id })
    })
  })

  for (const [name, input, message] of [
    ['unknown format', file({ format: 'other' }), /Unsupported/],
    ['unknown version', file({ version: 2 }), /Unsupported/],
    ['non-web URL', file({ events: [{ ...events[0], url: 'about:blank' }] }), /invalid navigation/],
    ['oversized file', { size: 10 * 1024 * 1024 + 1 }, /too large/]
  ]) {
    await t.test('rejects ' + name, async () => {
      const before = structuredClone(stored)
      await assert.rejects(importSession(input), message)
      assert.deepEqual(stored, before)
    })
  }
})

test('empty history yields an empty graph', () => {
  assert.deepEqual(buildNavigationGraph([], 'default'), { nodes: [], edges: [] })
})

test('branches have directed edges with existing endpoints', () => {
  const { nodes, edges } = buildNavigationGraph(events, 'default')
  assert.equal(nodes.length, 3)
  const urls = new Map(nodes.map(node => [node.id, node.data.url]))
  assert.equal(edges.length, 2)
  const paths = edges.map(({ source, target }) => {
    assert.ok(urls.has(source) && urls.has(target))
    return [urls.get(source), urls.get(target)]
  })
  assert.deepEqual(paths, events.slice(1).map(event => [seed, event.url]))
})
