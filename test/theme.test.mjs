import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setupGallery } from './browser.mjs'

test('standalone window, workbench preview picking and style reset', async (t) => {
  const { page, control, click, clickTool, active, oneLayer, home, capture, openGallery } =
    await setupGallery(t)
  await openGallery()
  await click('.vista-nav [data-route=hot]')
  const wall = page.locator('.whale-gallery-wall')
  const pickThemeComponent = async (name) => {
    await click('#componentTrigger')
    await control('#twSearch').fill(name)
    await control(`.tw-menu-option[data-option="${name}"]`).click()
    await control('#componentMenu').waitFor({ state: 'hidden' })
  }
  const blur = () =>
    page
      .locator('[data-composer-card]')
      .first()
      .evaluate((n) => getComputedStyle(n).backdropFilter)
  assert.equal(await wall.getAttribute('data-full'), '')
  await click('[data-id=vocaloid] .choose')
  await active('vocaloid')
  await oneLayer()
  await page.evaluate(() => {
    const main = document.querySelector('[data-slot="main"]')
    if (!main) throw new Error('missing main slot')
    const bubble = document.createElement('div')
    bubble.id = 'host-bubble'
    bubble.dataset.messageBubble = ''
    bubble.textContent = '真实消息气泡'
    const note = document.createElement('div')
    note.id = 'host-note'
    note.className = 'host-custom-note'
    note.setAttribute('aria-label', '自定义元素')
    note.textContent = '自定义元素'
    const grid = document.createElement('div')
    grid.className = 'market-grid'
    grid.innerHTML =
      '<div class="market-card"><button class="market-card-title" type="button">卡片一</button><span class="market-card-meta">第一个</span></div>' +
      '<div class="market-card"><button class="market-card-title" type="button">卡片二</button><span class="market-card-meta">第二个</span></div>'
    main.append(bubble, note, grid)
  })
  await clickTool('theme')
  // 独立窗口被拦截时使用非全屏的内嵌窗口兜底，主工作台仍然完整可见。
  const fallback = await page.locator('#whale-gallery-window-fallback').boundingBox()
  assert.ok(fallback && fallback.width < 1200 && fallback.x > 0 && fallback.y > 0)
  assert.equal(await control('.wg-shell').evaluate((el) => el.open), true)
  assert.equal(await control('#componentName').textContent(), '对话输入框')
  assert.equal(await control('#pick').getAttribute('aria-pressed'), 'false')
  const preview = control('.tw-viewport iframe')
  const frame = preview.contentFrame()
  await frame.locator('[data-slot=sidebar]').waitFor()
  await frame.locator('[data-slot=main]').waitFor()
  await frame.locator('.whale-gallery-wall').waitFor()
  assert.equal(await frame.locator('#whale-gallery, #whale-gallery-window-fallback, script').count(), 0)
  const pickPreview = async (selector) => {
    const [x, y] = await preview.evaluate((iframe, selector) => {
      const node = iframe.contentDocument.querySelector(selector)
      const rect = node.getBoundingClientRect()
      const bounds = iframe.getBoundingClientRect()
      return [
        bounds.left + ((rect.left + rect.width / 2) * bounds.width) / iframe.offsetWidth,
        bounds.top + ((rect.top + rect.height / 2) * bounds.height) / iframe.offsetHeight,
      ]
    }, selector)
    await page.mouse.click(x, y)
  }
  await pickPreview('#host-bubble')
  assert.equal(await control('#componentName').textContent(), '对话输入框')
  await click('#pick')
  assert.equal(await control('#pick').getAttribute('aria-pressed'), 'true')

  // 点选只在预览内生效，外部工作台保留正常操作。
  const bubble = page.locator('#host-bubble')
  await bubble.evaluate((node) => {
    node.onclick = () => {
      node.dataset.clicked = 'yes'
    }
  })
  await bubble.click()
  assert.equal(await bubble.getAttribute('data-clicked'), 'yes')
  assert.equal(await control('#componentName').textContent(), '对话输入框')
  assert.equal(await page.locator('#whale-gallery-picker').count(), 0)
  await click('#twZoomIn')
  await pickPreview('#host-bubble')
  assert.equal(await control('#componentName').textContent(), '点选 · 用户气泡')
  assert.equal(await control('.tw-ring').textContent(), '点选 · 用户气泡')
  assert.equal(await control('.tw-picked code').textContent(), '#host-bubble')
  await click('#twZoomFit')
  await click('#tabLight')
  await pickPreview('#host-note')
  assert.equal(await control('#tabAppearance').getAttribute('aria-selected'), 'true')
  assert.match(await control('#componentName').textContent(), /^点选 · /)
  assert.equal(await control('#picked').isVisible(), true)
  assert.equal(await control('.tw-picked-name').textContent(), '自定义元素')
  await pickPreview('[data-composer-card]')
  assert.equal(await control('#componentName').textContent(), '点选 · 对话输入框')
  // Picking a card/button must style only that element, never its whole region or sibling cards.
  await pickPreview('.market-grid .market-card:first-child .market-card-title')
  assert.match(await control('#componentName').textContent(), /^点选 · .*卡片一$/)
  assert.match(await control('.tw-picked-name').textContent(), /卡片一/)
  const uniqueCode = await control('.tw-picked code').textContent()
  for (const doc of [page, frame]) {
    const selected = doc.locator(uniqueCode)
    assert.equal(await selected.count(), 1)
    assert.equal(
      await selected.evaluate((node) => node === node.ownerDocument.querySelector('.market-card-title')),
      true,
    )
  }
  assert.equal(await control('.tw-ring').isVisible(), true)
  assert.match(await control('.tw-ring').textContent(), /卡片一/)
  await click('#glass')
  await page.waitForFunction(() => {
    const node = document.querySelector('.market-card-title')
    return node && getComputedStyle(node).backgroundImage.startsWith('linear-gradient(135deg,')
  })
  const cardButtons = await page.locator('.market-card-title').evaluateAll((nodes) =>
    nodes.map((node) => {
      const style = getComputedStyle(node)
      return { background: style.backgroundImage, radius: style.borderRadius }
    }),
  )
  assert.match(cardButtons[0].background, /^linear-gradient\(135deg,/)
  assert.equal(cardButtons[1].background, 'none')
  assert.notEqual(cardButtons[1].radius, cardButtons[0].radius)
  const previewButtons = await frame
    .locator('.market-card-title')
    .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundImage))
  assert.match(previewButtons[0], /^linear-gradient\(135deg,/)
  assert.equal(previewButtons[1], 'none')
  // The sidebar's 新对话 button belongs to 「侧栏按钮」: a picked component must repaint both
  // the real page and the preview, and the 清透 preset must still be a visible change.
  await pickPreview('#fixture-new-chat')
  assert.equal(await control('#componentName').textContent(), '点选 · 侧栏按钮')
  await click('#glass')
  await page.waitForFunction(() => {
    const node = document.querySelector('#fixture-new-chat')
    return node && getComputedStyle(node).backgroundImage.startsWith('linear-gradient(135deg,')
  })
  const newChat = await frame.locator('#fixture-new-chat').evaluate((node) => {
    const style = getComputedStyle(node)
    return {
      image: style.backgroundImage,
      radius: style.borderRadius,
      color: style.color,
      size: style.fontSize,
    }
  })
  assert.match(newChat.image, /^linear-gradient\(135deg,/)
  assert.equal(newChat.radius, '24px')
  assert.equal(newChat.color, 'rgb(11, 34, 57)')
  assert.equal(newChat.size, '15px')
  await click('#plain')
  await page.waitForFunction(() => {
    const node = document.querySelector('#fixture-new-chat')
    return node && getComputedStyle(node).borderRadius === '16px'
  })
  const clearChat = await page.locator('#fixture-new-chat').evaluate((node) => {
    const style = getComputedStyle(node)
    return {
      color: style.backgroundColor,
      image: style.backgroundImage,
      backdrop: style.backdropFilter,
    }
  })
  assert.equal(clearChat.color, 'rgba(255, 255, 255, 0.1)')
  assert.equal(clearChat.image, 'none')
  assert.match(clearChat.backdrop, /blur\(6px\)/)
  // Regression: after scrolling the editor, clicking a typography switch must not pull the
  // whole theme workspace upward. The visually hidden checkbox must stay anchored to its label
  // so focusing it does not trigger scroll-into-view on the overflow-hidden workspace.
  await control('#groupType .tw-group-head').click()
  await control('.tw-scroll').evaluate((node) => {
    node.scrollTop = node.scrollHeight
  })
  const layoutBeforeToggle = await control('.tw-layout').boundingBox()
  const typeToggle = control('label[for="inHasType"]')
  assert.ok(layoutBeforeToggle && (await typeToggle.isVisible()))
  await typeToggle.click()
  assert.equal(await control('#inHasType').isChecked(), true)
  assert.equal(
    await control('#inHasType').evaluate((node) => node === node.getRootNode().activeElement),
    true,
  )
  assert.deepEqual(await control('.tw-layout').boundingBox(), layoutBeforeToggle)
  assert.equal(await control('.theme-workspace').evaluate((node) => node.scrollTop), 0)
  // The font picker is a real searchable list (not a datalist filtered to the current value),
  // backed by the installed system fonts plus a curated fallback catalogue.
  await control('#inFont').click()
  await control('#fontMenu').waitFor()
  await control('#fontStatus').filter({ hasText: '已读取' }).waitFor()
  assert.ok((await control('.tw-font-option').count()) >= 10)
  await control('#inFont').fill('Noto')
  await page.waitForFunction(() => {
    const picker = document.querySelector('#whale-gallery')?.shadowRoot
    return picker?.querySelectorAll('.tw-font-option').length === 2
  })
  assert.deepEqual(
    await control('.tw-font-option').evaluateAll((nodes) => nodes.map((node) => node.dataset.font)),
    ['Noto Sans SC', 'Noto Serif SC'],
  )
  assert.doesNotMatch(
    await page.locator('#fixture-new-chat').evaluate((node) => getComputedStyle(node).fontFamily),
    /Noto/,
  )
  await control('.tw-font-option[data-font="Noto Sans SC"]').click()
  assert.equal(await control('#fontMenu').isVisible(), false)
  assert.equal(await control('#inFont').inputValue(), 'Noto Sans SC')
  const pickedFont = await page.locator('#fixture-new-chat').evaluate((node) => {
    const style = getComputedStyle(node)
    return { family: style.fontFamily, size: style.fontSize }
  })
  assert.match(pickedFont.family, /Noto Sans SC/)
  assert.equal(pickedFont.size, '15px')
  assert.doesNotMatch(
    await page
      .locator('.market-card-title')
      .nth(1)
      .evaluate((node) => getComputedStyle(node).fontFamily),
    /Noto Sans SC/,
  )
  await typeToggle.click()
  assert.equal(await control('#inHasType').isChecked(), false)
  assert.deepEqual(await control('.tw-layout').boundingBox(), layoutBeforeToggle)
  await pickPreview('[data-composer-card]')
  assert.equal(await control('#componentName').textContent(), '点选 · 对话输入框')
  await page.keyboard.press('Escape')
  assert.equal(await control('#pick').getAttribute('aria-pressed'), 'false')
  await pickPreview('#host-bubble')
  assert.equal(await control('#componentName').textContent(), '点选 · 对话输入框')
  await click('#pick')

  // 预设和滑杆直接作用到真实页面。
  await click('#glass')
  await control('[role=status]').filter({ hasText: '已应用「深海玻璃」预设' }).waitFor()
  await page.waitForFunction(() => {
    const node = document.querySelector('[data-composer-card]')
    return node && getComputedStyle(node).backdropFilter.includes('22px')
  })
  assert.match(await blur(), /22px/)
  assert.match(
    await frame.locator('[data-composer-card]').evaluate((node) => getComputedStyle(node).backdropFilter),
    /22px/,
  )
  await page.evaluate(() => {
    const parent = document.querySelector('.whale-gallery-wall')?.parentElement
    parent?.classList.add('frame-probe')
    const style = document.createElement('style')
    style.id = 'frame-probe-style'
    style.textContent =
      '.frame-probe::before{content:"";position:absolute;inset:0 0 auto;height:40px;z-index:60}'
    document.head.append(style)
    const side = document.createElement('div')
    side.id = 'sidebar-probe'
    side.dataset.slot = 'sidebar'
    const inner = document.createElement('div')
    inner.id = 'sidebar-probe-inner'
    side.append(inner)
    document.body.append(side)
  })
  // Re-snapshot the preview so the probe strip (and its style) exists there too.
  await click('#twRefresh')
  // The caption strip is the frame's ::before, so the click lands on the frame element.
  const stripPoint = await preview.evaluate((iframe) => {
    const bounds = iframe.getBoundingClientRect()
    return [
      bounds.left + (20 * bounds.width) / iframe.offsetWidth,
      bounds.top + (12 * bounds.height) / iframe.offsetHeight,
    ]
  })
  await page.mouse.click(stripPoint[0], stripPoint[1])
  assert.equal(await control('#componentName').textContent(), '顶部操作栏')
  await pickThemeComponent('顶部操作栏')
  await click('#glass')
  assert.match(
    await page.evaluate(
      () => getComputedStyle(document.querySelector('.frame-probe'), '::before').backdropFilter,
    ),
    /blur\(22px\)/,
  )
  await pickThemeComponent('左侧边栏')
  await click('#glass')
  assert.match(
    await page.locator('#sidebar-probe-inner').evaluate((node) => getComputedStyle(node).backdropFilter),
    /blur\(22px\)/,
  )
  // The wallpaper's default tint in host.css must not swallow the component skin: the picked
  // sidebar background (and the chat background) have to repaint through !important.
  const sidebarLook = await page.evaluate(() => {
    const style = getComputedStyle(document.querySelector('[data-slot="sidebar"] > div'))
    return { image: style.backgroundImage, color: style.backgroundColor }
  })
  assert.match(sidebarLook.image, /^linear-gradient\(135deg,/)
  assert.equal(sidebarLook.color, 'rgba(0, 0, 0, 0)')
  await pickThemeComponent('聊天背景')
  await click('#glass')
  await page.waitForFunction(() => {
    const node = document.querySelector('[data-slot="main"]')
    return node && getComputedStyle(node).backgroundImage.startsWith('linear-gradient(135deg,')
  })
  assert.match(
    await page.locator('[data-slot="main"]').evaluate((node) => getComputedStyle(node).backgroundImage),
    /^linear-gradient\(135deg,/,
  )
  await click('#twRefresh')
  await pickPreview('[data-composer-card]')
  await page.evaluate(() => {
    document.querySelector('.frame-probe')?.classList.remove('frame-probe')
    document.querySelector('#frame-probe-style')?.remove()
    document.querySelector('#sidebar-probe')?.remove()
  })
  await control('[data-scope=one]').click()
  assert.equal(await control('.tw-editor').getAttribute('data-scope'), 'one')
  await control('[data-key=opacity]').fill('48')
  await click('#tabLight')
  await control('#inCount').fill('64')
  await control('.tw-kind[data-kind="星芒"]').click()
  await click('#tabAppearance')
  await control('[data-key=hasGradient]').check()
  await control('[data-key=fill2]').evaluate((node, value) => {
    node.value = value
    node.dispatchEvent(new Event('input', { bubbles: true }))
  }, '#ff3366')
  await control('#groupStroke .tw-group-head').click()
  await control('[data-key=gradientAngle]').fill('45')
  await page.waitForFunction(() => {
    const node = document.querySelector('[data-composer-card]')
    return node && getComputedStyle(node).backgroundImage.startsWith('linear-gradient(45deg,')
  })
  const gradient = await page
    .locator('[data-composer-card]')
    .first()
    .evaluate((node) => getComputedStyle(node).backgroundImage)
  assert.match(gradient, /^linear-gradient\(45deg,/)
  assert.match(gradient, /255, 51, 102/)
  await page.waitForTimeout(250)
  await capture('theme')
  await click('#saveTheme')
  await control('.panel').waitFor()
  await click('#close')
  await control('.panel').waitFor({ state: 'hidden' })
  await page.waitForTimeout(350)
  await capture('rail-library')
  assert.match(await blur(), /22px/)
  assert.equal(await wall.locator('i').count(), 64)
  assert.equal(await control('.tw-editor').count(), 0)
  await home()
  await active('vocaloid')
  assert.match(await blur(), /22px/)
  await page.keyboard.press('Alt+Shift+w')
  await control('.panel').waitFor()
  await click('#close')
  await control('.panel').waitFor({ state: 'hidden' })
  await active('vocaloid')
  await page.locator('.whale-gallery-launch').click()
  await control('.panel').waitFor()
  await click('.vista-nav [data-route=hot]')
  await click('[data-id=deepseek] .choose')
  await active('deepseek')
  assert.doesNotMatch(await blur(), /22px/)
  await click('[data-id=vocaloid] .choose')
  await active('vocaloid')
  assert.match(await blur(), /22px/)
  await clickTool('theme')
  await click('#unlink')
  await page.waitForFunction(() => {
    const node = document.querySelector('[data-composer-card]')
    return node && !getComputedStyle(node).backdropFilter.includes('22px')
  })
  assert.equal(await control('.tw-editor').getAttribute('data-scope'), 'all')
  await click('#back')
  await click('[data-id=deepseek] .choose')
  await active('deepseek')
})
