import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const manifest = JSON.parse(read('extension/manifest.json'))

test('removed artifacts and LICENSE are absent', () => {
  for (const path of ['backend/rabbithole.db', 'LICENSE']) {
    assert.equal(existsSync(path), false, path)
  }
})

test('Firefox identity, permission boundary and entry points', () => {
  assert.equal(manifest.manifest_version, 3)
  const gecko = manifest.browser_specific_settings.gecko
  assert.equal(gecko.id, 'rabbithole@local.dev')
  assert.deepEqual(gecko.data_collection_permissions.required, ['none'])
  assert.deepEqual(manifest.permissions, ['storage', 'tabs'])
  assert.equal(manifest.action.default_popup, 'popup.html')
  assert.deepEqual(manifest.background.scripts, ['background.js'])
  for (const path of [
    manifest.action.default_popup, ...manifest.background.scripts,
    'explorer/index.html'
  ]) {
    assert.ok(statSync('extension/' + path).isFile(), path)
  }

})
