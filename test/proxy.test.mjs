import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bypassesProxy, mirrorPrefixes, proxyAddress } from '../lib/index.js'

test('WinINET proxy overrides are matched as wildcard host patterns', () => {
  const override = 'localhost;*.local;10.*;127.*;*github.com;example.org;<local>'
  assert.equal(bypassesProxy('github.com', override), true)
  assert.equal(bypassesProxy('api.github.com', override), true)
  assert.equal(bypassesProxy('release-assets.githubusercontent.com', override), false)
  assert.equal(bypassesProxy('127.0.0.1', override), true)
  assert.equal(bypassesProxy('10.20.30.40', override), true)
  assert.equal(bypassesProxy('example.org', override), true)
  assert.equal(bypassesProxy('intranet', '<local>'), true)
  assert.equal(bypassesProxy('example.org', '<local>'), false)
  assert.equal(bypassesProxy('example.org', ''), false)
})

test('WinINET proxy server forms become curl proxy URLs', () => {
  const https = 'https://github.com/ByteArbor/dsh-whale-isle-wallpaper/releases/download/media-v1/anime.mp4'
  assert.equal(proxyAddress('127.0.0.1:7877', https), 'http://127.0.0.1:7877')
  assert.equal(proxyAddress('http://proxy.internal:8080', https), 'http://proxy.internal:8080')
  assert.equal(
    proxyAddress('http=127.0.0.1:8080;https=127.0.0.1:8443', https),
    'http://127.0.0.1:8443',
  )
  assert.equal(
    proxyAddress('http=127.0.0.1:8080;https=127.0.0.1:8443', 'http://example.org/a.mp4'),
    'http://127.0.0.1:8080',
  )
  assert.equal(proxyAddress('http=127.0.0.1:8080', https), undefined)
  assert.equal(proxyAddress('  ', https), undefined)
})

test('fallback mirror prefixes can be configured or disabled', () => {
  assert.equal(mirrorPrefixes(undefined), undefined)
  assert.deepEqual(mirrorPrefixes(''), [])
  assert.deepEqual(mirrorPrefixes('off'), [])
  assert.deepEqual(mirrorPrefixes('https://gh-proxy.com, https://mirror.example/gh'), [
    'https://gh-proxy.com/',
    'https://mirror.example/gh/',
  ])
})
