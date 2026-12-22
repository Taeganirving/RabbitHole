import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { setImmediate } from 'node:timers/promises'

const source = readFileSync('extension/popup.js', 'utf8')
const url = 'moz-extension://fixture/explorer/index.html'

async function popup(matches, failCreate = false) {
  const elements = {}
  for (const id of ['start-btn', 'session-title', 'status', 'open-explorer']) {
    elements[id] = {
      disabled: false, value: '', textContent: '',
      addEventListener(type, fn) { this[type] = fn }
    }
  }
  const calls = []
  const browser = {
    storage: { local: { async get() { return {} }, async set() {} } },
    runtime: { getURL: path => 'moz-extension://fixture/' + path },
    tabs: {
      async query(options) {
        calls.push(['query', { ...options }])
        return matches
      },
      async update(id, options) { calls.push(['update', id, { ...options }]) },
      async create(options) {
        calls.push(['create', { ...options }])
        if (failCreate) throw Error('Unavailable')
      }
    }
  }
  runInNewContext(source, {
    browser, document: { getElementById: id => elements[id] },
    console: { error() {} }
  })
  await setImmediate()
  const button = elements['open-explorer']
  const pending = button.click()
  assert.equal(button.disabled, true)
  await pending
  assert.equal(button.disabled, false)
  assert.deepEqual(calls.shift(), ['query', { currentWindow: true }])
  return { calls, status: elements.status.textContent }
}

test('activates the exact Explorer tab without creating another', async () => {
  const { calls } = await popup([{ url }, { id: 2, url: url + '#other' }, { id: 3, url }])
  assert.deepEqual(calls, [['update', 3, { active: true }]])
})

test('creates Explorer when no tab matches', async () => {
  const { calls } = await popup([])
  assert.deepEqual(calls, [['create', { url }]])
})

test('reports failure and allows retry', async () => {
  const { status } = await popup([], true)
  assert.equal(status, 'Could not open Explorer. Reopen the popup and retry.')
})

test('popup exposes Open Explorer and a polite live status', () => {
  const html = readFileSync('extension/popup.html', 'utf8')
  assert.match(html, /<button type="button" id="open-explorer">Open Explorer<\/button>/)
  assert.match(html, /<div id="status" aria-live="polite">/)
})
