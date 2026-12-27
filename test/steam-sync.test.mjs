import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setupGallery } from './browser.mjs'

test('Steam sync dialog, linked video, matching preset, filter, deduplication and cleanup', async (t) => {
  const { page, control, click, clickTool, active, oneLayer, capture, openGallery } = await setupGallery(t)
  await openGallery()
  const names = [
    '演示项目 1',
    '演示项目 2',
    '演示项目 3',
    '演示项目 4',
    '演示项目 5',
    '演示项目 6',
    '演示项目 7',
    '演示项目 8',
  ]
  const colors = ['#56aee0', '#82b2aa', '#edaf93', '#9f75d3', '#f2b576', '#61c1db', '#fb8265', '#60e2ca']
  const wallpapers = names.map((title, i) => ({
    id: String(i + 1).repeat(32),
    title,
    category: '演示项目',
    kind: i === 0 ? '视频' : i % 2 ? '工程封面' : '图片',
    scheme: colors[i],
  }))
  await page.route('**/whale-gallery/inventory', (r) => r.fulfill({ json: { wallpapers } }))
  await page.route('**/whale-gallery/preview/*', async (r) => {
    const num = Number(r.request().url().at(-1)) - 1
    return r.fulfill({
      contentType: 'image/webp',
      body: await readFile(num % 2 ? 'test/cover.webp' : 'test/photo.webp'),
    })
  })
  await page.route('**/whale-gallery/media/*', async (r) =>
    r.request().url().endsWith('1')
      ? r.fulfill({ contentType: 'video/mp4', body: await readFile('test/clip.mp4') })
      : r.fulfill({ contentType: 'image/webp', body: await readFile('test/photo.webp') }),
  )
  await page.route('**/wallpaper-engine/glass-presets**', (r) =>
    r.fulfill({
      json: r.request().url().endsWith('/ocean')
        ? { values: { blur: 23, glassAlpha: 40, leftSidebarCornerRadius: '15' } }
        : { presets: [{ name: names[0], id: 'ocean' }] },
    }),
  )
  await clickTool('sync')
  await control('.steam label').first().waitFor()
  assert.equal(await control('.steam label').count(), 8)
  await control('.steam input').first().check()
  await control('#search').fill('演示项目 2')
  await click('#checkAll')
  await control('#search').fill('')
  await page.mouse.move(844, 208)
  await page.waitForTimeout(500)
  await capture('sync')
  assert.equal(await control('.steam input:checked').count(), 2)
  await click('#addChecked')
  await control('[data-tab=synced][aria-pressed=true]').waitFor()
  await control('.live-cover video').waitFor()
  await oneLayer()
  assert.equal(await control('article').count(), 2)
  assert.match(
    await page
      .locator('[data-composer-card]')
      .first()
      .evaluate((n) => getComputedStyle(n).backdropFilter),
    /23px/,
  )
  await clickTool('sync')
  await control('.steam input:disabled').first().waitFor()
  assert.equal(await control('.steam input:disabled').count(), 2)
  await click('#back')
  await control('article:nth-child(2) .choose').click()
  await control('article:nth-child(2) .choose[aria-pressed=true]').waitFor()
  await oneLayer()
  assert.match(
    await page
      .locator('[data-composer-card]')
      .first()
      .evaluate((n) => getComputedStyle(n).backdropFilter),
    /18px/,
  )
  await control('.delete').first().click()
  await click('#remove')
  await control('article:only-child').waitFor()
  await click('.delete')
  await click('#remove')
  await active('deepseek')
  await page.unroute('**/wallpaper-engine/glass-presets**')
  for (const part of ['inventory', 'media/*', 'preview/*']) await page.unroute('**/whale-gallery/' + part)
})
