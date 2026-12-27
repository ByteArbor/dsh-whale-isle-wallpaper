import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setupBrowser } from './browser.mjs'

const bundled = JSON.parse(await readFile('catalog.json', 'utf8'))
const sample = {
  ...bundled.wallpapers[0],
  id: 'spring-meadow',
  name: { zh: '春日草地', en: 'Spring Meadow' },
  category: 'scenery',
  publishedAt: '2026-12-27T15:58:36.500Z',
  downloads: 2000,
  sha256: 'a'.repeat(64),
  file: 'spring-meadow.jpg',
  release: true,
  thumbnail: 'spring-meadow-' + bundled.wallpapers[0].thumbnailSha256.slice(0, 12) + '.webp',
}
const update = {
  schemaVersion: 1,
  revision: bundled.revision + 1,
  wallpapers: [...bundled.wallpapers, sample],
}

test('gallery refresh updates discovery, search and categories without disrupting playback', async (t) => {
  let offline = false
  const { host, page, control } = await setupBrowser(t, {
    catalog: (path) => {
      if (path.endsWith('/refresh')) return offline ? { status: 503 } : { catalog: update, archived: [] }
      return { catalog: bundled, archived: [] }
    },
  })
  await page.clock.setFixedTime(new Date('2026-12-27T16:03:00Z'))
  const open = async () => {
    await page.goto(host.url, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"]', { state: 'attached' })
    await page.locator('.whale-gallery-launch').click()
    await control('#catalogRefresh').waitFor()
  }
  const auto = () => host.requests.filter((req) => req.endsWith('/catalog/refresh?auto=1')).length
  await Promise.all([page.waitForResponse((r) => r.url().endsWith('catalog/refresh?auto=1')), open()])
  assert.equal(auto(), 1)
  await control('#catalogAuto').uncheck()
  await control('#catalogRefresh').click()
  await control('.hero-slide[data-preview=spring-meadow]').waitFor()
  assert.equal(await control('.recent button').count(), update.wallpapers.length + 13)
  assert.equal(await control('.recent button').first().getAttribute('data-preview'), sample.id)
  assert.equal(await control('.recent button').first().locator('.new-badge').innerText(), 'NEW')
  assert.ok(host.requests.some((request) => request.includes('/thumbnail/spring-meadow')))
  assert.equal(await page.locator('.whale-gallery-wall').getAttribute('data-current'), 'deepseek')
  const scenery = control('.genres [data-route=scenery]')
  assert.equal(await scenery.locator('small').innerText(), '17张')
  assert.match(await scenery.locator('img').getAttribute('src'), /thumbnail\/spring-meadow/)
  await scenery.click()
  assert.equal(await control('.grid article').count(), 17)
  assert.equal(await control('[data-tab=scenery]').getAttribute('aria-pressed'), 'true')
  await control('#catalogSort').selectOption('newest')
  assert.equal(await control('.grid article').first().getAttribute('data-id'), sample.id)
  await control('#appearance').click()
  assert.equal(await control('#catalogRefresh').innerText(), 'Check for updates')
  await control('#searchWall').fill('Spring Meadow')
  assert.equal(await control('.grid article').count(), 1)
  assert.equal(await control('[data-id=spring-meadow] .name').innerText(), 'Spring Meadow')
  await control('[data-id=spring-meadow] .choose').click()
  assert.ok(await control('#applyWall').isDisabled())
  await control('#closeDetails').click()
  offline = true
  await control('#catalogRefresh').click()
  await control('[role=status]').filter({ hasText: 'Update check failed' }).waitFor()
  assert.equal(await control('.grid article').count(), 1)
  await open()
  assert.equal(await control('#catalogAuto').isChecked(), false)
  assert.equal(auto(), 1)
})

test('NEW lasts 24 hours from publication, including across midnight in an open gallery', async (t) => {
  const { page, host, control } = await setupBrowser(t, {
    catalog: () => ({ catalog: update, archived: [] }),
  })
  await page.clock.install({ time: new Date('2026-12-27T16:03:00Z') })
  await page.goto(host.url, { waitUntil: 'domcontentloaded' })
  await page.locator('.whale-gallery-launch').click()
  await control('.recent [data-preview=spring-meadow] .new-badge').waitFor()
  const badges = control('.recent .new-badge')
  assert.equal(await badges.count(), 43)

  // The 42 date-only entries from the first catalog share its publication time.
  await page.clock.pauseAt(new Date('2026-12-28T08:43:17.999Z'))
  assert.equal(await badges.count(), 43)
  await page.clock.runFor(1)
  assert.equal(await badges.count(), 1)
  await page.clock.resume()
  await control('.genres [data-route=scenery]').click()
  const badge = control('article[data-id=spring-meadow] .new-badge')
  await badge.waitFor()
  await page.clock.pauseAt(new Date(Date.parse(sample.publishedAt) + 86400000 - 1))
  assert.equal(await badge.count(), 1)
  await page.clock.runFor(1)
  assert.equal(await control('.new-badge').count(), 0)
  assert.equal(await control('article[data-id=spring-meadow]').count(), 1)
})

test('details offer pause, resume and cancel with the corresponding progress state', async (t) => {
  const { page, host, control } = await setupBrowser(t, { onDemand: ['anime-girl'], installDelay: 15000 })
  await page.goto(host.url, { waitUntil: 'domcontentloaded' })
  await page.locator('.whale-gallery-launch').click()
  await control('.vista-nav [data-route=hot]').click()
  await control('[data-id=anime-girl] .choose').click()
  await control('#presetInstall').click()
  await control('#presetPause').click()
  await control('#presetPause').filter({ hasText: '继续下载' }).waitFor()
  assert.match(await control('.preset-summary').innerText(), /下载已暂停/)
  await control('#presetPause').click()
  await control('#presetPause').filter({ hasText: '暂停下载' }).waitFor()
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '安装壁纸' }).waitFor()
  for (const verb of ['pause', 'resume', 'cancel'])
    assert.ok(host.requests.includes('POST /whale-gallery/presets/anime-girl/' + verb))
})
