import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const read = (path) => readFileSync(join(root, path), 'utf8')
const manifest = JSON.parse(read('package.json'))
const patch = read('cordis.patch.yml')

test('the manifest declares the bundle patch the plugin manager installs', () => {
  assert.equal(manifest.dsh?.bundle?.patch, './cordis.patch.yml')
  assert.equal(manifest.type, 'module')
  assert.ok(manifest.files.includes('cordis.patch.yml'), 'the patch must publish')
  assert.ok(manifest.files.includes('locale/*.json'), 'display metadata must publish')
  assert.match(manifest.engines?.dsh ?? '', /^>=\d+\.\d+\.\d+-rc\.\d+$/)
  assert.equal(manifest.exports?.['./cordis.patch.yml'], './cordis.patch.yml')
})

test('the patch overrides the agent-team row instead of inserting a copy', () => {
  assert.doesNotMatch(patch, /^\s*-?\s*insert:/m, 'a second agent-team row would double-mount the service')
  assert.match(patch, /^- id: agent-team$/m)
  const row = patch.slice(patch.indexOf('- id: agent-team'))
  assert.match(row, /^\s+name: '@deepseek-ai\/dsh-agent-team'$/m)
})

test('the override enables the supported default and restates the replaced config', () => {
  assert.match(patch, /^\s+defaultEnabled: true$/m)
  assert.match(patch, /^\s+maxTasks: 256$/m, 'config is replaced wholesale, so keep the base value')
})

test('locale metadata names the bundle for the Plugins page', () => {
  for (const language of ['en', 'zh']) {
    const meta = JSON.parse(read(`locale/${language}.json`)).meta
    assert.ok(meta.title?.length > 0, `${language} title`)
    assert.ok(meta.description?.length > 0, `${language} description`)
  }
})

test('the README documents the stock behavior and the uninstall path', () => {
  assert.match(read('README.md'), /defaultEnabled/)
  assert.match(read('README.md'), /cordis\.patch\.yml/)
})
