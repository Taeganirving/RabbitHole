import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync('extension/background.js', 'utf8')
const seed = 'https://example.org/seed'
const soil = 'https://example.org/soil'

function recorder(active = true) {
  const state = { currentSession: { id: 'study', active }, navigationEvents: [] }
  const local = {
    async get(keys) {
      const names = Array.isArray(keys) ? keys : [keys]
      return structuredClone(Object.fromEntries(names.map(k => [k, state[k]])))
    },
    async set(data) { Object.assign(state, structuredClone(data)) }
  }
  let listener
  let counter = 0
  const tabs = {
    onUpdated: { addListener(fn) { listener = fn } },
    onRemoved: { addListener() {} }
  }
  runInNewContext(source, {
    browser: { tabs, storage: { local } },
    crypto: { randomUUID: () => String(++counter) },
    console: { error: () => assert.fail('Recording failed') }
  })
  return {
    state,
    visit(url = seed, status = 'complete', incognito = false) {
      return listener(7, { status }, { url, title: 'Study', incognito })
    }
  }
}

for (const [name, active, args] of [
  ['inactive session', false, []],
  ['incomplete load', true, [seed, 'loading']],
  ['non-web URL', true, ['about:blank']],
  ['private window', true, [seed, 'complete', true]]
]) {
  test('ignores ' + name, async () => {
    const { state, visit } = recorder(active)
    await visit(...args)
    assert.deepEqual(state.navigationEvents, [])
  })
}

test('records completed HTTPS pages once per consecutive same-tab visit', async () => {
  const { state, visit } = recorder()
  await visit()
  assert.equal(state.navigationEvents.length, 1)
  const first = state.navigationEvents[0]
  assert.equal(first.url, seed)
  assert.equal(first.sessionId, 'study')
  assert.equal(first.tabId, 7)
  assert.equal(first.fromUrl, null)
  await visit()
  assert.equal(state.navigationEvents.length, 1)
})

test('a revisit links back to the intervening page', async () => {
  const { state, visit } = recorder()
  await visit(seed)
  await visit(soil)
  await visit(seed)
  assert.deepEqual(state.navigationEvents.map(e => [e.fromUrl, e.url]),
    [[null, seed], [seed, soil], [soil, seed]])
})
