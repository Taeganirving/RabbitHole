import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const manifest = JSON.parse(read('extension/manifest.json'))

test('database, legacy archive and LICENSE are absent', () => {
  for (const path of ['backend/rabbithole.db', 'RabbitHole-v0.3.1.zip', 'LICENSE']) {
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
  assert.deepEqual(Object.keys(manifest.icons), ['16', '32', '48', '96', '128'])
  assert.deepEqual(Object.keys(manifest.action.default_icon), ['16', '32', '48'])
  for (const path of [
    manifest.action.default_popup, ...manifest.background.scripts,
    'explorer/index.html', ...Object.values(manifest.icons),
    ...Object.values(manifest.action.default_icon)
  ]) {
    assert.ok(statSync('extension/' + path).isFile(), path)
  }
  assert.equal(read('assets/icon.svg'), read('extension/icons/icon.svg'))
})

test('backend fails closed before importing FastAPI', () => {
  const source = read('backend/app/main.py')
  const guard = source.search(/^raise RuntimeError\("RabbitHole experimental backend is disabled\./m)
  assert.ok(guard >= 0 && guard < source.indexOf('from fastapi import'))
})

test('popup and background diagnostics use only fixed messages', () => {
  for (const path of ['extension/background.js', 'extension/popup.js']) {
    const source = read(path)
    assert.doesNotMatch(source, /console\.log\b/)
    assert.doesNotMatch(source, /console\.\w+\s*\((?!\s*"[^"\n]*"\s*\))/)
  }
})

test('version and changelog agree', () => {
  const pkg = JSON.parse(read('frontend/package.json'))
  const lock = JSON.parse(read('frontend/package-lock.json'))
  for (const item of [manifest, pkg, lock, lock.packages['']]) {
    assert.equal(item.version, '0.4.0')
  }
  assert.match(read('backend/app/main.py'), /version="0\.4\.0"/)
  assert.match(read('CHANGELOG.md'), /^## 0\.4\.0 \(unreleased\)$/m)
})
