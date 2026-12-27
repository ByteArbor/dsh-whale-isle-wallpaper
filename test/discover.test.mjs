import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setupBrowser, presetCount } from './browser.mjs'

test('whale-isle branding, sidebar actions and full English edition', async (t) => {
  const { page, host, control } = await setupBrowser(t)
  const notice = (text) => control('[role=status]').filter({ hasText: text }).waitFor()
  const openGallery = async () => {
    await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
    await page.locator('.whale-gallery-launch').click()
    await control('dialog[open]').waitFor()
  }

  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await openGallery()
  assert.equal(await control('.identity h1').innerText(), '鲸屿壁纸')
  assert.equal(await control('.identity-kicker').innerText(), 'WHALE ISLE WALLPAPER')
  assert.ok(await control('.identity .vista-mark').isVisible())
  const launcherIcon = page.locator('.whale-gallery-mark')
  const launcherSize = await launcherIcon.boundingBox()
  assert.ok(launcherSize && launcherSize.width >= 30 && launcherSize.height >= 30)
  assert.equal(
    await launcherIcon.getAttribute('src'),
    await control('.identity .vista-mark').getAttribute('src'),
  )
  assert.equal(await control('.panel .topbar #create').count(), 0)
  assert.ok(await control('.vista-nav #create').isVisible())
  assert.equal(await control('#openSettings').count(), 0)
  assert.equal(await control('#wallSettings').count(), 0)
  assert.ok(await control('#close').isVisible())

  // International is a complete English edition, not another entry to Interface Style.
  await control('#appearance').click()
  assert.equal(await control('.wg-shell').getAttribute('lang'), 'en')
  assert.equal(await control('.panel').isVisible(), true)
  assert.equal(await control('.theme-workspace').count(), 0)
  assert.equal(await control('.tw-editor').count(), 0)
  assert.equal(await control('.vista-nav [data-route=discover]').innerText(), 'Discover')
  assert.equal(await control('.vista-nav [data-route=hot]').innerText(), 'Categories')
  assert.equal(await control('.vista-nav #create').innerText(), 'Create')
  assert.equal(await control('.vista-nav #theme').innerText(), 'Style')
  assert.equal(await control('#importMenu > summary').innerText(), 'Import')
  assert.equal(await control('#importMenu > summary').getAttribute('title'), 'Import wallpaper')
  assert.equal(await control('.section-heading h2').first().innerText(), 'Featured Wallpapers')
  assert.equal(await control('.discover h3').first().innerText(), 'Wallpaper Categories')
  assert.deepEqual(
    await control('.genres button > span > span').evaluateAll((labels) =>
      labels.map((label) => label.firstChild.textContent),
    ),
    ['People', 'Anime', 'Landscape', 'Animals', 'Minimal'],
  )
  assert.equal(await control('#searchWall').getAttribute('placeholder'), 'Search HD wallpapers')
  assert.equal(await control('.current-meta h2').innerText(), 'Sunset Coast')
  assert.match(await control('#appearance').innerText(), /Chinese/)
  assert.match(await control('#appearance').getAttribute('title'), /Switch to Chinese/)
  assert.equal(await page.locator('.whale-gallery-launch-label').innerText(), 'Whale Isle Wallpaper')
  await control('#searchWall').fill('ocean')
  await control('[data-id="vista-sea"]').waitFor()
  await control('#searchWall').fill('')
  await control('.vista-nav [data-route=hot]').click()
  await control('[data-id=anime-girl] .favorite').click()
  await notice('Saved “Anime Girl”')

  await control('#create').click()
  await control('.studio-workspace').waitFor()
  assert.equal(await control('.studio-header h1').innerText(), 'Wallpaper Studio')
  assert.equal(await control('.theme-workspace').count(), 0)
  await control('#back').click()
  await control('.panel').waitFor({ state: 'visible' })
  await control('#close').click()
  await control('.panel').waitFor({ state: 'hidden' })

  // The selected language survives a reload, and the toggle switches back cleanly.
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.locator('.whale-gallery-launch-label').waitFor({ state: 'attached' })
  assert.equal(await page.locator('.whale-gallery-launch-label').innerText(), 'Whale Isle Wallpaper')
  await openGallery()
  assert.equal(await control('.wg-shell').getAttribute('lang'), 'en')
  assert.equal(await control('.current-meta h2').innerText(), 'Sunset Coast')
  await control('#appearance').click()
  assert.equal(await control('.wg-shell').getAttribute('lang'), 'zh-CN')
  assert.equal(await control('.vista-nav [data-route=discover]').innerText(), '发现')
  assert.equal(await control('.vista-nav #create').innerText(), '制作壁纸')
  assert.equal(await control('.current-meta h2').innerText(), '日落海岸')
  await notice('已切换为中文界面')
  await control('#close').click()
  await control('.panel').waitFor({ state: 'hidden' })
})

test('discover defaults to the most-downloaded wallpapers, shows counts, and auto-rotates every five seconds', async (t) => {
  const { page, host, control } = await setupBrowser(t)
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
  await page.locator('.whale-gallery-launch').click()
  await control('dialog[open]').waitFor()
  await control('.hero').waitFor()

  const top = [
    ['anime', '36'],
    ['vocaloid', '36'],
    ['genshin-blade', '29'],
    ['genshin-purple', '27'],
    ['anime-girl', '23'],
    ['fat-fish', '21'],
  ]
  assert.deepEqual(
    await control('.hero .pager [data-slide]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('aria-label')),
    ),
    ['二次元', 'VOCALOID · 二次元', '原神 · 太刀 · 星空', '剑 · 原神 · 紫色', '二次元少女', '大肥鱼蓝瞳'],
  )
  assert.deepEqual(
    await control('.recent button').evaluateAll((nodes) =>
      nodes
        .slice(0, 6)
        .map((node) => [node.dataset.preview, node.querySelector('.download-count-value')?.textContent]),
    ),
    top,
  )
  assert.deepEqual(
    await control('.hero-slide').evaluateAll((nodes) =>
      nodes.map((node) => Number(node.dataset.offset)).sort((a, b) => a - b),
    ),
    [-2, -1, 0, 1, 2, 3],
  )
  await page.waitForTimeout(750)
  const activeCard = await control('.hero-slide[data-offset="0"]').boundingBox()
  const sideCard = await control('.hero-slide[data-offset="-1"]').boundingBox()
  assert.ok(activeCard && sideCard)
  assert.ok(activeCard.width > sideCard.width * 1.15)
  assert.equal(await control('.hero-slide[data-offset="0"]').count(), 1)

  const counter = () => control('#advance').innerText()
  const counterChanged = (previous) =>
    page.waitForFunction(
      (prev) =>
        document.querySelector('#whale-gallery')?.shadowRoot?.querySelector('#advance')?.textContent !==
        prev,
      previous,
      { timeout: 8000, polling: 200 },
    )
  const first = await counter()
  await counterChanged(first)
  const second = await counter()
  const firstAdvanceAt = Date.now()
  assert.notEqual(second, first)
  await counterChanged(second)
  const elapsed = Date.now() - firstAdvanceAt
  assert.ok(elapsed >= 4000 && elapsed <= 7500, 'carousel interval was ' + String(elapsed) + 'ms')

  const activeIndex = Number(await control('.hero .pager [aria-pressed=true]').getAttribute('data-slide'))
  assert.equal(
    await control('.hero-slide[data-offset="0"] .download-count-value').innerText(),
    top[activeIndex]?.[1],
  )
  assert.match(
    (await control('.hero-slide[data-offset="0"] .download-count').innerText()).replace(/\s+/g, ' ').trim(),
    /^下载量 \d+$/,
  )
  assert.equal(
    await control('.hero-slide[data-offset="0"] .download-count').getAttribute('title'),
    '下载量',
  )
  assert.equal(await control('.hero-slide[data-offset="0"] .download-label').innerText(), '下载量')
  assert.equal(await control('.recent .download-label').count(), await control('.recent button').count())
  const heroArt = control('.hero-slide[data-offset="0"] .hero-art')
  assert.doesNotMatch(await heroArt.getAttribute('src'), /-sm\./)
  assert.ok(
    (await heroArt.evaluate(async (image) => {
      await image.decode()
      return image.naturalWidth
    })) >= 700,
  )
  assert.equal(await control('.recent .download-count').count(), await control('.recent button').count())

  const side = control('.hero-slide[data-offset="1"]')
  const sideIndex = await side.getAttribute('data-hero-index')
  const sideLabel = await side.getAttribute('aria-label')
  await side.click()
  await control('.wg-shell.details-open').waitFor()
  assert.equal(await control('.hero').getAttribute('data-index'), sideIndex)
  assert.equal(await control('.current-meta h2').innerText(), /「(.+)」/.exec(sideLabel ?? '')?.[1])
  await control('#closeDetails').click()

  await control('.recent button').first().click()
  await control('.wg-shell.details-open').waitFor()
  assert.equal(await control('.related .download-count').count(), 3)
  assert.ok(
    (await control('.related .download-count-value').allInnerTexts()).every((text) => /^\d+$/.test(text)),
  )

  await control('.vista-nav [data-route=hot]').click()
  assert.equal(await control('.bar button[data-view=mine]').count(), 0)
  assert.equal(await control('.grid article .download-count').count(), presetCount)
  assert.equal(await control('[data-id=anime] .download-count-value').innerText(), '36')
  assert.equal(await control('[data-id=deepseek] .download-count-value').innerText(), '0')
})

test('discover scrolls to its end message and offers a floating back-to-top button', async (t) => {
  const { page, host, control } = await setupBrowser(t)
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
  await page.locator('.whale-gallery-launch').click()
  await control('dialog[open]').waitFor()
  await control('.hero').waitFor()

  const scroller = control('.library .scroll')
  const metrics = await scroller.evaluate((node) => ({
    scrollHeight: node.scrollHeight,
    clientHeight: node.clientHeight,
    overflowY: getComputedStyle(node).overflowY,
  }))
  assert.equal(metrics.overflowY, 'auto')
  assert.ok(metrics.scrollHeight > metrics.clientHeight + 30, JSON.stringify(metrics))
  assert.equal(await control('#backToTop').isVisible(), false)

  const box = await scroller.boundingBox()
  assert.ok(box)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(0, 2000)
  await page.waitForFunction(
    () => {
      const root = document.querySelector('#whale-gallery')?.shadowRoot
      return (root?.querySelector('.library .scroll')?.scrollTop ?? 0) > 0
    },
    null,
    { timeout: 5000 },
  )
  await control('#backToTop').waitFor({ state: 'visible' })
  assert.equal(await control('#backToTop').getAttribute('title'), '回到顶部')
  await page.mouse.wheel(0, 6000)
  await page.waitForFunction(
    () => {
      const node = document.querySelector('#whale-gallery')?.shadowRoot?.querySelector('.library .scroll')
      return !!node && node.scrollTop >= node.scrollHeight - node.clientHeight - 2
    },
    null,
    { timeout: 5000 },
  )
  assert.ok(await control('.discover-end').isVisible())
  assert.equal((await control('.discover-end').innerText()).trim(), '已经到底啦~')

  await control('#backToTop').click()
  await page.waitForFunction(
    () => {
      const root = document.querySelector('#whale-gallery')?.shadowRoot
      return (root?.querySelector('.library .scroll')?.scrollTop ?? 0) === 0
    },
    null,
    { timeout: 5000 },
  )
  await control('#backToTop').waitFor({ state: 'hidden' })
})

test('wallpaper details slide in on click and can be closed at any time', async (t) => {
  const { page, host, control } = await setupBrowser(t)
  const isOpen = () => control('.wg-shell').evaluate((node) => node.classList.contains('details-open'))
  const openGallery = async () => {
    await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
    await page.locator('.whale-gallery-launch').click()
    await control('dialog[open]').waitFor()
  }
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await openGallery()

  // Closed by default: the preview pane is inert, transparent and contributes no layout column.
  assert.equal(await isOpen(), false)
  assert.deepEqual(
    await control('.current-panel').evaluate((panel) => ({
      inert: panel.inert,
      hidden: panel.getAttribute('aria-hidden'),
      opacity: getComputedStyle(panel).opacity,
    })),
    { inert: true, hidden: 'true', opacity: '0' },
  )
  assert.match(
    await control('.panel > .workspace').evaluate((node) => getComputedStyle(node).transitionProperty),
    /grid-template-columns/,
  )
  assert.match(
    await control('.current-panel').evaluate((node) => getComputedStyle(node).transitionProperty),
    /opacity.*transform|transform.*opacity/,
  )
  await control('#featureHelp').click()
  assert.equal(await isOpen(), false)

  // Only clicking a wallpaper opens the pane; its close control is immediately available.
  const heroLabel = await control('.hero-slide[data-offset="0"]').getAttribute('aria-label')
  const heroName = /「(.+)」/.exec(heroLabel ?? '')?.[1]
  assert.ok(heroName)
  await control('.hero-slide[data-offset="0"]').click()
  await control('.wg-shell.details-open').waitFor()
  assert.equal(await control('.current-meta h2').innerText(), heroName)
  assert.equal(await control('.current-panel').evaluate((panel) => panel.inert), false)
  assert.equal(await control('#closeDetails').isVisible(), true)
  await control('#closeDetails').click()
  await page.waitForFunction(() => {
    const host = document.querySelector('#whale-gallery')
    const shell = host?.shadowRoot?.querySelector('.wg-shell')
    const panel = shell?.querySelector('.current-panel')
    return !!shell && !shell.classList.contains('details-open') && !!panel?.inert
  })
  assert.equal(await isOpen(), false)

  // Escape closes it, and switching sidebar tabs closes it as well.
  await control('.recent button').first().click()
  await control('.wg-shell.details-open').waitFor()
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => {
    const shell = document.querySelector('#whale-gallery')?.shadowRoot?.querySelector('.wg-shell')
    return !!shell && !shell.classList.contains('details-open')
  })
  await control('.hero-slide[data-offset="0"]').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.vista-nav [data-route=hot]').click()
  assert.equal(await isOpen(), false)
  await control('[data-id=anime-girl] .inspect').click()
  await control('.wg-shell.details-open').waitFor()
  assert.equal(await control('.current-meta h2').innerText(), '二次元少女')
  await control('#closeDetails').click()
  assert.equal(await isOpen(), false)
})

test('page switches and button presses animate smoothly, with a reduced-motion opt-out', async (t) => {
  const { page, host, gallery, browser } = await setupBrowser(t)
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.locator('.whale-gallery-launch').click()
  await gallery.locator('dialog[open]').waitFor()
  await gallery.locator('.vista-nav [data-route=hot]').click()

  // Switching a category replays a short content entrance on the result grid.
  await gallery.locator('[data-tab=anime]').click()
  assert.equal(
    await gallery
      .locator('.grid')
      .evaluate((node) => node.getAnimations().some((animation) => animation.id === 'wg-reveal')),
    true,
  )

  // Pressing any control eases its individual scale down and springs it back on release.
  const favorite = gallery.locator('[data-id=ember-bear] .favorite')
  await favorite.scrollIntoViewIfNeeded()
  const box = await favorite.boundingBox()
  assert.ok(box)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(60)
  assert.ok(
    await favorite.evaluate((node) =>
      node.getAnimations().some((animation) => animation.playState === 'running'),
    ),
  )
  assert.notEqual(await favorite.evaluate((node) => getComputedStyle(node).scale), 'none')
  await page.mouse.move(8, 8)
  await page.mouse.up()
  await page.waitForTimeout(320)
  assert.equal(await favorite.evaluate((node) => getComputedStyle(node).scale), 'none')

  // The full-page editors (Style, Studio) fade and lift in when opened.
  await gallery.locator('#theme').click()
  await gallery.locator('.lab').waitFor()
  assert.match(
    await gallery.locator('.lab').evaluate((node) => getComputedStyle(node).animationName),
    /wg-page-in/,
  )
  await page.close()

  // Reduced motion removes both CSS and scripted animation.
  const calm = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  await calm.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await calm.locator('.whale-gallery-launch').click()
  const reduced = calm.locator('#whale-gallery')
  await reduced.locator('dialog[open]').waitFor()
  await reduced.locator('.vista-nav [data-route=hot]').click()
  await reduced.locator('[data-tab=anime]').click()
  assert.equal(await reduced.locator('.grid').evaluate((node) => node.getAnimations().length), 0)
  const calmFavorite = reduced.locator('[data-id=ember-bear] .favorite')
  await calmFavorite.scrollIntoViewIfNeeded()
  const calmBox = await calmFavorite.boundingBox()
  assert.ok(calmBox)
  await calm.mouse.move(calmBox.x + calmBox.width / 2, calmBox.y + calmBox.height / 2)
  await calm.mouse.down()
  await calm.waitForTimeout(60)
  assert.equal(await calmFavorite.evaluate((node) => getComputedStyle(node).scale), 'none')
  assert.equal(await calmFavorite.evaluate((node) => node.getAnimations().length), 0)
  await calm.mouse.move(8, 8)
  await calm.mouse.up()
})
