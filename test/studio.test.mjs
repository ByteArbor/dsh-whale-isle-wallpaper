import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setupBrowser, setupGallery } from './browser.mjs'

test('layers, drag, undo redo, PNG export, save and reopen project', async (t) => {
  const { page, control, click, clickTool, active, oneLayer, home, capture, openGallery } =
    await setupGallery(t)
  await openGallery()
  await clickTool('studio')
  await control('.studio-selection').waitFor()
  assert.equal(await control('[data-shelf-body=元素] [data-add]').count(), 12)
  assert.equal(await control('textarea').inputValue(), '星海来信')
  const b = await control('canvas').boundingBox()
  const drag = async (x, y, dx, dy) => {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 6 })
    await page.mouse.up()
  }
  const dragCanvas = (x, y, dx, dy) =>
    drag(b.x + b.width * x, b.y + b.height * y, b.width * dx, b.height * dy)
  await page.mouse.dblclick(b.x + b.width * 0.175, b.y + b.height * 0.16)
  assert.equal(await control('textarea').evaluate((el) => el.matches(':focus')), true)
  await click('#cut')
  await control('#gradient').waitFor()
  assert.ok(await control('.photoOpts').isVisible())
  await click('#centerPhoto')
  await dragCanvas(0.7, 0.6, 0.1, -0.1)
  assert.equal(await control('[data-key=panX]').inputValue(), '10')
  assert.equal(await control('[data-key=panY]').inputValue(), '-10')
  await click('#undo')
  assert.equal(await control('[data-key=panX]').inputValue(), '0')
  await control('#bitmap').setInputFiles('test/photo.webp')
  await control('[data-key=flipX]').waitFor()
  await dragCanvas(0.5, 0.5, 0.2, 0.15)
  assert.equal(await control('[data-key=x]').inputValue(), '70')
  assert.equal(await control('[data-key=y]').inputValue(), '65')
  const corner = await control('[data-corner="2"]').boundingBox()
  const size = () => control('[data-key=size]').evaluate((el) => el.valueAsNumber)
  const original = await size()
  await drag(corner.x + corner.width / 2, corner.y + corner.height / 2, 22, 16)
  const resized = await size()
  assert.ok(resized > original)
  await click('#zoomIn')
  assert.equal(await control('#zoomValue').textContent(), '110%')
  await control('canvas').evaluate(
    (canvas, bytes) => {
      const transfer = new DataTransfer()
      transfer.items.add(new File([new Uint8Array(bytes)], 'drop.webp', { type: 'image/webp' }))
      const rect = canvas.getBoundingClientRect()
      canvas.dispatchEvent(
        new DragEvent('drop', {
          dataTransfer: transfer,
          clientX: rect.left + rect.width * 0.35,
          clientY: rect.top + rect.height * 0.4,
          bubbles: true,
          cancelable: true,
        }),
      )
    },
    Array.from(await readFile('test/photo.webp')),
  )
  await control('#layers>div').nth(2).waitFor()
  assert.equal(await control('[data-key=x]').inputValue(), '35')
  assert.equal(await control('[data-key=y]').inputValue(), '40')
  await click('#cut')
  await click('#zoomFit')
  await click('#layers>div:first-child [aria-label=锁定图层]')
  await dragCanvas(0.7, 0.65, -0.1, -0.1)
  assert.equal(await control('[data-key=x]').inputValue(), '70')
  await click('#layers>div:first-child [aria-label=解锁图层]')
  await click('[data-add=光晕]')
  await control('[data-key=x]').fill('28')
  await control('[data-key=y]').fill('43')
  await click('[data-add=文字]')
  await control('textarea').fill('星海来信\n夜航')
  await click('#fontPicker')
  await control('[data-key=font]').fill('SimSun')
  await control('[data-key=font]').press('Enter')
  await control('[data-key=weight]').fill('5')
  await click('label[title=下划线]')
  await dragCanvas(0.5, 0.5, -0.25, -0.31)
  await page.waitForTimeout(150)
  assert.equal(await control('[data-key=x]').inputValue(), '25')
  await click('#copy')
  await click('#undo')
  assert.equal(await control('#layers>div').count(), 4)
  await click('#redo')
  await click('#cut')
  await page.waitForTimeout(300)
  await control('#layers>div button').first().click()
  await capture('studio')
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 7000 }),
    control('[role=status]').filter({ hasText: '已导出 PNG' }).waitFor(),
    click('#export'),
  ])
  const bytes = await readFile(await download.path())
  assert.equal(bytes.readUInt32BE(16), 2560)
  assert.equal(bytes.readUInt32BE(20), 1440)
  await click('#saveArt')
  await control('[data-tab=works][aria-pressed=true]').waitFor()
  await oneLayer()
  await control('[role=status]').filter({ hasText: '作品和图层已保存' }).waitFor()
  assert.equal(await control('article').count(), 1)
  assert.equal(await control('[data-tab=works] small').innerText(), '1')
  assert.equal(await control('[data-tab=downloaded] small').innerText(), '0')
  const chosen = await control('article').getAttribute('data-id')
  await active(chosen)
  await home()
  await active(chosen)
  await page.keyboard.press('Alt+Shift+w')
  await clickTool('studio')
  await control('textarea').waitFor()
  assert.equal(await control('textarea').inputValue(), '星海来信\n夜航')
  assert.equal(await control('[data-key=font]').inputValue(), 'SimSun')
  assert.equal(await control('[data-key=underline]').isChecked(), true)
  await control('#layers .studio-layer-name').nth(2).click()
  assert.equal(await control('[data-key=x]').inputValue(), '70')
  assert.equal(await size(), resized)
  await click('#back')
  await click('.vista-nav [data-route=downloaded]')
  await click('[data-tab=works]')
  await click('.delete')
  await click('#remove')
  await active('deepseek')
})

test('wallpaper studio exposes the new pages, AI placeholder and works header', async (t) => {
  const { page, host, control } = await setupBrowser(t)
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').click()
  await control('dialog[open]').waitFor()
  const fallback = page.locator('#whale-gallery-window-fallback')
  const galleryBox = await fallback.boundingBox()
  await control('#create').click()
  await control('.studio-selection').waitFor()

  // The workbench gets a wider window than the gallery instead of inheriting its original size.
  const studioBox = await fallback.boundingBox()
  assert.ok(studioBox.width > galleryBox.width + 200, JSON.stringify({ galleryBox, studioBox }))
  assert.ok(studioBox.x < galleryBox.x - 100, JSON.stringify({ galleryBox, studioBox }))
  assert.ok(studioBox.height >= galleryBox.height, JSON.stringify({ galleryBox, studioBox }))
  assert.ok(studioBox.x >= 8 && studioBox.x + studioBox.width <= 1432)
  assert.ok(studioBox.y >= 8 && studioBox.y + studioBox.height <= 892)

  // The left rail collapses smoothly, frees its column for the editor, and can be expanded again.
  const rail = control('#studioRail')
  const railToggle = control('#studioRailToggle')
  const pages = control('.studio-pages')
  assert.equal(
    await railToggle.evaluate(
      (element) =>
        element.closest('.studio-topbar') === null &&
        element.parentElement?.classList.contains('studio-main') === true &&
        element.previousElementSibling?.id === 'studioRail' &&
        element.nextElementSibling?.classList.contains('studio-pages') === true,
    ),
    true,
  )
  assert.equal(await railToggle.locator('svg rect').count(), 0)
  assert.equal(await railToggle.locator('svg path').count(), 1)
  const toggleOffset = await control('.studio-main').evaluate((main) => {
    const toggle = main.querySelector('#studioRailToggle')
    if (!toggle) return Number.POSITIVE_INFINITY
    const mainRect = main.getBoundingClientRect()
    const toggleRect = toggle.getBoundingClientRect()
    return Math.abs(toggleRect.top + toggleRect.height / 2 - (mainRect.top + mainRect.height / 2))
  })
  assert.ok(toggleOffset < 2, String(toggleOffset))
  const railBefore = (await rail.boundingBox()).width
  const pagesBefore = (await pages.boundingBox()).width
  const toggleWidth = (await railToggle.boundingBox()).width
  assert.equal(await railToggle.getAttribute('aria-expanded'), 'true')
  assert.equal(await rail.evaluate((element) => element.inert), false)
  const railMotion = await rail.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      durations: style.transitionDuration.split(',').map((value) => parseFloat(value)),
      properties: style.transitionProperty,
    }
  })
  assert.ok(
    railMotion.durations.some((value) => value > 0),
    JSON.stringify(railMotion),
  )
  assert.match(railMotion.properties, /width/)
  await railToggle.click()
  await page.waitForFunction(() => {
    const host = document.querySelector('#whale-gallery')?.shadowRoot
    const element = host?.querySelector('#studioRail')
    return (
      element !== null &&
      element.getBoundingClientRect().width < 1 &&
      host?.querySelector('#studioRailToggle')?.getAttribute('aria-expanded') === 'false'
    )
  })
  assert.equal(await rail.evaluate((element) => element.inert), true)
  const pagesCollapsed = (await pages.boundingBox()).width
  assert.ok(
    pagesCollapsed > pagesBefore + railBefore - toggleWidth - 2,
    JSON.stringify({ pagesBefore, pagesCollapsed, railBefore, toggleWidth }),
  )
  await railToggle.click()
  await page.waitForFunction(() => {
    const host = document.querySelector('#whale-gallery')?.shadowRoot
    const element = host?.querySelector('#studioRail')
    return (
      element !== null &&
      element.getBoundingClientRect().width > 40 &&
      host?.querySelector('#studioRailToggle')?.getAttribute('aria-expanded') === 'true'
    )
  })
  assert.equal(await rail.evaluate((element) => element.inert), false)

  assert.deepEqual(await control('.studio-rail button').allInnerTexts(), [
    '首页',
    '素材库',
    'AI生成',
    '作品',
  ])
  await control('#aiGenerate').click()
  assert.equal(await control('[role=status]').innerText(), '正在全力开发中.....')
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'home')

  await control('[data-studio-page=library]').click()
  assert.equal(await control('#studioHeading').innerText(), '素材库')
  assert.equal(await control('.studio-material').count(), 10)
  const layersBefore = await control('#layers>div').count()
  await control('.studio-material-pick').first().click()
  await page.waitForFunction(
    (before) =>
      (document.querySelector('#whale-gallery')?.shadowRoot?.querySelectorAll('#layers>div').length ?? 0) >
      before,
    layersBefore,
  )
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'home')

  // Dirty edits require confirmation before leaving the workbench.
  await control('#back').click()
  await control('#studioConfirm[open]').waitFor()
  assert.match(await control('#studioConfirmText').innerText(), /未保存/)
  await control('#studioConfirmCancel').click()
  assert.equal(await control('#studioConfirm').evaluate((dialog) => dialog.open), false)
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'home')

  await control('[data-studio-page=works]').click()
  assert.equal(await control('#studioHeading').innerText(), '我的作品')
  assert.match(await control('#studioSubline').innerText(), /^共 \d+ 件作品$/)
  assert.equal(await control('#worksSearch').isVisible(), true)
  assert.equal(await control('#worksSort').isVisible(), true)
  assert.equal(await control('[data-work-density]').count(), 2)
  assert.equal(await control('#workBatch').innerText(), '批量管理')
  assert.equal(await control('#newWork').innerText(), '新建作品')
  await control('#newWork').click()
  await control('#studioConfirm[open]').waitFor()
  assert.match(await control('#studioConfirmText').innerText(), /尚未保存/)
  await control('#studioConfirmCancel').click()
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'works')
  await control('#newWork').click()
  await control('#studioConfirmOk').click()
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'home')
  assert.equal(await control('#title').inputValue(), '新作品')
  await control('#back').click()
  await control('.workspace').waitFor()
  const restoredBox = await fallback.boundingBox()
  assert.ok(Math.abs(restoredBox.width - galleryBox.width) < 2, JSON.stringify({ galleryBox, restoredBox }))
  assert.ok(Math.abs(restoredBox.x - galleryBox.x) < 2, JSON.stringify({ galleryBox, restoredBox }))
  assert.ok(Math.abs(restoredBox.y - galleryBox.y) < 2, JSON.stringify({ galleryBox, restoredBox }))
})

test('wallpaper studio guards drafts, preview state and work deletion', async (t) => {
  const { page, host, control } = await setupBrowser(t)
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').click()
  await control('dialog[open]').waitFor()
  await control('#create').click()
  await control('.studio-selection').waitFor()

  await control('[data-add="文字"]').click()
  assert.match(await control('#studioState').innerText(), /未保存/)
  // A static canvas has nothing to preview; choosing a motion restores the preview controls.
  await control('[data-side-motion="静态"]').click()
  assert.equal(await control('#previewMotion').isDisabled(), true)
  assert.equal(await control('#sidePreviewMotion').isDisabled(), true)
  await control('[data-side-motion="漂浮"]').click()
  assert.equal(await control('#previewMotion').isDisabled(), false)
  assert.equal(await control('#sidePreviewMotion').isDisabled(), false)

  await control('#saveArt').click()
  await control('.workspace').waitFor()
  await control('[role=status]').filter({ hasText: '作品和图层已保存' }).waitFor()
  await control('#create').click()
  await control('.studio-selection').waitFor()
  await control('[data-studio-page=works]').click()
  const card = control('.studio-work-card').first()
  await card.waitFor()
  const before = await control('.studio-work-card').count()
  assert.ok(before >= 1)

  await card.locator('[data-work-delete]').click()
  await control('#studioConfirm[open]').waitFor()
  assert.match(await control('#studioConfirmTitle').innerText(), /移除/)
  await control('#studioConfirmCancel').click()
  assert.equal(await control('.studio-work-card').count(), before)
  await card.locator('[data-work-delete]').click()
  await control('#studioConfirmOk').click()
  await page.waitForFunction(
    (count) =>
      (document.querySelector('#whale-gallery')?.shadowRoot?.querySelectorAll('.studio-work-card').length ??
        -1) < count,
    before,
  )
  assert.equal(await control('#worksEmpty').isVisible(), true)
  await control('[data-studio-page=home]').click()
  await control('#back').click()
  await control('.workspace').waitFor()
})

test('invalid materials keep the library open and a new edit clears redo', async (t) => {
  const { page, host, control } = await setupBrowser(t)
  await page.goto(host.url, { waitUntil: 'domcontentloaded' })
  await page.locator('.whale-gallery-launch').click()
  await control('#create').click()
  await control('.studio-selection').waitFor()
  const layers = control('#layers>div')
  const count = await layers.count()
  await control('[data-studio-page=library]').click()
  await control('#materialUpload').setInputFiles({
    name: 'broken.png',
    mimeType: 'image/png',
    buffer: Buffer.from('invalid'),
  })
  await control('#librarySearch').fill('broken')
  await control('[data-material-add]').first().click()
  await control('[role=status]').filter({ hasText: '无法载入图片' }).waitFor()
  assert.equal(await control('.studio-app').getAttribute('data-page'), 'library')
  assert.equal(await layers.count(), count)
  await control('[data-studio-page=home]').click()
  await control('[data-add="文字"]').click()
  const canvas = control('canvas')
  await canvas.focus()
  await canvas.press('Control+z')
  assert.equal(await layers.count(), count)
  assert.equal(await control('#redo').isEnabled(), true)
  await control('[data-add="文字"]').click()
  assert.equal(await control('#redo').isEnabled(), false)
  assert.equal(await layers.count(), count + 1)
})

test('batch removal keeps failed works selected for a retry', async (t) => {
  const { page, host, control } = await setupBrowser(t)
  await page.goto(host.url, { waitUntil: 'domcontentloaded' })
  await page.locator('.whale-gallery-launch').click()
  await control('#create').click()
  await control('.studio-selection').waitFor()
  await control('#saveArt').click()
  await control('[role=status]').filter({ hasText: '作品和图层已保存' }).waitFor()
  await control('#create').click()
  await control('.studio-selection').waitFor()
  await control('[data-studio-page=works]').click()
  await control('#workBatch').click()
  await control('.studio-work-preview').first().click()
  await control('#workBatch').click()
  await control('#studioConfirm[open]').waitFor()
  // Fail only the next deletion in this fixture's disposable IndexedDB.
  await page.evaluate(() => {
    const remove = IDBObjectStore.prototype.delete
    IDBObjectStore.prototype.delete = function () {
      IDBObjectStore.prototype.delete = remove
      throw new Error('Simulated write failure')
    }
  })
  await control('#studioConfirmOk').click()
  await control('[role=status]').filter({ hasText: '移除失败' }).waitFor()
  assert.equal(await control('.studio-work-card.is-checked').count(), 1)
  await control('#workBatch').click()
  await control('#studioConfirmOk').click()
  await control('#worksEmpty').waitFor()
  assert.equal(await control('.studio-work-card').count(), 0)
})
