import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setupGallery, presetIds, presetCount } from './browser.mjs'

test('gallery with Chromium', async (t) => {
  const { page, gallery, control, click, clickTool, active, oneLayer, home, capture, openGallery } =
    await setupGallery(t)
  await page.waitForTimeout(650)
  await capture('chat')
  await openGallery()
  await control('.cover img').evaluate(async (image) => {
    await image.decode()
    await Promise.all(image.getAnimations().map((animation) => animation.finished))
  })
  await page.waitForTimeout(120)
  assert.equal(
    await control('.cover img').evaluate((image) =>
      image.getAnimations().some((a) => a.playState === 'running'),
    ),
    false,
  )
  await t.test(
    'discovery previews keep the applied wallpaper and support search and favorites',
    async () => {
      assert.equal(await control('.current-meta h2').innerText(), '日落海岸')
      assert.equal(await control('.discover h3').first().innerText(), '壁纸分类')
      const cards = await control('.genres button').evaluateAll((nodes) =>
        nodes.map((node) => ({
          tab: node.dataset.route,
          title: node.querySelector('span span').firstChild.textContent,
          count: node.querySelector('small').textContent,
          cover: node.querySelector('img').getAttribute('src'),
        })),
      )
      assert.deepEqual(
        cards.map((card) => card.tab),
        ['people', 'anime', 'scenery', 'animals', 'minimal'],
      )
      assert.equal(await control('.recent button').count(), presetCount + 13)
      assert.equal(await control('.latest-heading [data-route=latest]').count(), 0)
      const discoverIds = await control('.recent button').evaluateAll((nodes) =>
        nodes.map((node) => node.dataset.preview),
      )
      for (const id of presetIds) assert.ok(discoverIds.includes(id), id)
      assert.equal(await control('.related button').count(), 3)
      assert.doesNotMatch(await control('.panel').innerText(), /VIP|会员|登录|账号/)
      await click('#advance')
      assert.equal(await control('#advance').innerText(), '2/6')
      await click('[data-slide="0"]')
      await click('.recent [data-preview=anime]')
      assert.equal(await control('.current-meta h2').innerText(), '二次元')
      await active('deepseek')
      await click('#favCurrent')
      await click('.vista-nav [data-route=saved]')
      assert.equal(await control('article').getAttribute('data-id'), 'anime')
      await click('.favorite')
      await click('[data-route=discover]')
      await control('#searchWall').fill('暮光星河')
      assert.equal(await control('article').getAttribute('data-id'), 'vista-night')
      await control('#searchWall').fill('')
      for (const card of cards) {
        await click('.genres [data-route=' + card.tab + ']')
        assert.equal(await control('#resultTitle').innerText(), card.title)
        assert.equal(await control('[data-tab=' + card.tab + ']').getAttribute('aria-pressed'), 'true')
        assert.equal((await control('article').count()) + '张', card.count)
        assert.equal(await control('.choose img').first().getAttribute('src'), card.cover)
        await click('[data-route=discover]')
      }
      assert.equal(await control('.identity h1').innerText(), '鲸屿壁纸')
      assert.match(await control('.identity-kicker').innerText(), /WHALE ISLE WALLPAPER/)
      assert.ok(await control('.identity .vista-mark').isVisible())
      assert.equal(await control('.panel .topbar #create').count(), 0)
      assert.ok(await control('.vista-nav #create').isVisible())
      assert.equal(await control('#openSettings').count(), 0)
      assert.equal(await control('#wallSettings').count(), 0)
      assert.ok(await control('#close').isVisible())
    },
  )
  await capture('discovery')
  await click('.vista-nav [data-route=hot]')
  const sizes = await control('.choose img').evaluateAll(async (images) => {
    // This check covers every bundled preview, including lazy images below the viewport.
    for (const image of images) image.loading = 'eager'
    await Promise.all(images.map((image) => image.decode()))
    return images.map((image) => image.naturalWidth)
  })
  assert.equal(sizes.length, presetCount)
  assert.ok(sizes.every((width) => width > 0))
  assert.equal(
    await control(
      '.topbar #addMenu, .topbar #toolsMenu, .topbar #import, .topbar #sync, .topbar #theme',
    ).count(),
    0,
  )
  assert.equal(await control('.topbar .appbar-actions .round').count(), 1)
  assert.equal(await control('#notices').count(), 0)
  assert.equal(await control('#notices, #lastNotice, #wallCount, #usingCount').count(), 0)
  assert.equal(await control('#importMenu').evaluate((menu) => menu.open), false)
  await control('#importMenu > summary').click()
  assert.equal(await control('#import').isVisible(), true)
  assert.equal(await control('#sync').isVisible(), true)
  assert.equal(await control('#collect').count(), 0)
  assert.equal(await control('#theme').isVisible(), true)
  assert.equal(await control('.vista-nav #theme svg').count(), 1)
  assert.equal(await control('#importMenu > summary svg').count(), 2)
  assert.equal(await control('#importMenu .menu-item svg').count(), 2)
  await page.keyboard.press('Escape')
  assert.equal(await control('#importMenu').evaluate((menu) => menu.open), false)
  assert.equal(await control('dialog[open]').isVisible(), true)
  await page.mouse.move(438, 405)
  await page.waitForTimeout(330)
  for (const mark of [page.locator('.whale-gallery-mark'), control('.identity .vista-mark')]) {
    assert.equal(
      await mark.evaluate(async (img) => {
        await img.decode()
        return img.naturalWidth
      }),
      512,
    )
    assert.match(await mark.getAttribute('src'), /whale-mark\.[a-f0-9]{12}\.webp$/)
    assert.equal(await mark.evaluate((img) => getComputedStyle(img).backgroundColor), 'rgba(0, 0, 0, 0)')
  }
  await capture('gallery')
  assert.equal(await control('.wg-shell').evaluate((el) => el.open), true)
  assert.equal(await control('.current-panel').isVisible(), true)
  assert.equal(await control('.wg-window-bg').count(), 1)
  // Card titles must keep their full line box: the cover button is anchored on aspect-ratio,
  // not on the absolute-fill 100% height that used to shrink the flex column and clip glyphs.
  const cardLine = await control('.wg-shell .grid article')
    .first()
    .evaluate((card) => {
      const name = card.querySelector('.name')
      return {
        height: name.getBoundingClientRect().height,
        line: parseFloat(getComputedStyle(name).lineHeight),
      }
    })
  assert.ok(cardLine.height + 0.5 >= cardLine.line, JSON.stringify(cardLine))
  // The normal catalog view is a larger four-column grid; compact mode remains denser.
  const catalogLayout = await control('.catalog .grid').evaluate((grid) => {
    const style = getComputedStyle(grid)
    const card = grid.querySelector('article')?.getBoundingClientRect()
    return {
      columns: style.gridTemplateColumns.split(' ').filter(Boolean).length,
      gap: parseFloat(style.columnGap),
      gridWidth: grid.getBoundingClientRect().width,
      cardWidth: card?.width ?? 0,
    }
  })
  assert.equal(catalogLayout.columns, 4, JSON.stringify(catalogLayout))
  assert.ok(catalogLayout.cardWidth >= 170, JSON.stringify(catalogLayout))
  assert.ok(
    Math.abs(catalogLayout.cardWidth - (catalogLayout.gridWidth - catalogLayout.gap * 3) / 4) < 2,
    JSON.stringify(catalogLayout),
  )
  await t.test('official categories, hot ordering, and my wallpapers', async () => {
    const categories = [
      {
        tab: 'people',
        label: '人物',
        count: 29,
        samples: [
          'city-skyline',
          'cozy-portrait',
          'lowlight-profile',
          'laptop-cat',
          'cool-ring',
          'night-dress',
          'wood-room',
          'jersey-ten',
          'nba-champions',
          'pastel-girl',
          'dark-joker',
          'gold-embroidery',
          'sunny-dog-girl',
          'home-portrait',
          'street-camera',
        ],
      },
      {
        tab: 'anime',
        label: '二次元',
        count: 42,
        samples: [
          'cartoon-3d',
          'fat-fish',
          'sakura-girl',
          'light-anime',
          'anime-basket',
          'ember-bear',
          'mecha-neon',
          'pool-friends',
          'saber-seaside',
        ],
      },
      { tab: 'scenery', label: '风景', count: 16, samples: ['arctic-sails'] },
      { tab: 'animals', label: '动物', count: 10, samples: ['yawning-kitten'] },
      { tab: 'minimal', label: '极简', count: 15, samples: ['windows-nebula', 'early-retirement'] },
    ]
    assert.deepEqual(
      await control('[data-tab]').evaluateAll((nodes) =>
        nodes.map((node) => [
          node.dataset.tab,
          node.firstChild?.textContent?.trim(),
          node.querySelector('small')?.textContent,
        ]),
      ),
      [
        ['hot', '热门', String(presetCount)],
        ...categories.map(({ tab, label, count }) => [tab, label, String(count)]),
        ['saved', '收藏', '0'],
        ['downloaded', '已下载', '0'],
        ['works', '我的作品', '0'],
        ['synced', '已同步壁纸', '0'],
      ],
    )
    for (const removed of ['all', 'local', 'collected'])
      assert.equal(await control(`[data-tab=${removed}]`).count(), 0, removed)
    assert.equal(await control('.bar button[data-view=mine]').count(), 0)
    assert.equal((await control('.vista-nav [data-route=downloaded]').innerText()).trim(), '我的壁纸')
    assert.equal(await control('.mine-bar').isVisible(), false)
    assert.deepEqual(
      await control('.grid article').evaluateAll((nodes) =>
        nodes.slice(0, 6).map((node) => node.dataset.id),
      ),
      ['anime', 'vocaloid', 'genshin-blade', 'genshin-purple', 'anime-girl', 'fat-fish'],
    )
    const classified = []
    for (const { tab, count, samples } of categories) {
      await click('[data-tab=' + tab + ']')
      const ids = await control('.grid article').evaluateAll((nodes) =>
        nodes.map((node) => node.dataset.id),
      )
      assert.equal(ids.length, count, tab)
      for (const id of samples) assert.ok(ids.includes(id), id)
      classified.push(...ids)
    }
    assert.deepEqual(classified.sort(), [...presetIds].sort())
    await click('.vista-nav [data-route=downloaded]')
    await control('.mine-bar').waitFor()
    assert.equal(await control('#categoryBar').isVisible(), false)
    assert.equal(await control('.vista-nav [data-route=downloaded]').getAttribute('aria-current'), 'page')
    assert.equal(await control('[data-tab=people]').getAttribute('aria-pressed'), 'false')
    assert.equal(await control('[data-tab=downloaded]').getAttribute('aria-pressed'), 'true')
    assert.equal(await control('article').count(), 0)
    assert.match(await control('.empty').textContent(), /已下载的动态壁纸/)
    await click('[data-tab=works]')
    assert.equal(await control('[data-tab=works]').getAttribute('aria-pressed'), 'true')
    assert.equal(await control('.mine-bar-label').innerText(), '我的壁纸')
    assert.equal(await control('article').count(), 0)
    assert.match(await control('.empty').textContent(), /在工作台保存的作品/)
    await capture('my-works')
    await click('[data-tab=synced]')
    assert.equal(await control('[data-tab=synced]').getAttribute('aria-pressed'), 'true')
    assert.match(await control('.empty').textContent(), /Wallpaper Engine/)
    await click('.vista-nav [data-route=hot]')
    await control('.mine-bar').waitFor({ state: 'hidden' })
    assert.equal(await control('#categoryBar').isVisible(), true)
    assert.equal(await control('.vista-nav [data-route=hot]').getAttribute('aria-current'), 'page')
    assert.equal(await control('article').count(), presetCount)
  })
  await t.test('full-window wallpaper keeps the Windows caption tint in sync', async () => {
    const fill = () =>
      page.evaluate(() => document.body.style.getPropertyValue('--dsw-specific-sidebar-fill'))
    await page.evaluate(() => {
      const probe = document.createElement('span')
      probe.id = 'caption-probe'
      probe.style.cssText =
        'position:fixed;visibility:hidden;pointer-events:none;background-color:var(--dsw-specific-sidebar-fill,#222);color:var(--dsw-alias-label-primary)'
      document.body.append(probe)
    })
    const probe = (value) =>
      page.waitForFunction(
        (expected) =>
          getComputedStyle(document.querySelector('#caption-probe')).backgroundColor === expected,
        value,
      )
    const tinted = async (value) =>
      await page.waitForFunction(
        (expected) => document.body.style.getPropertyValue('--dsw-specific-sidebar-fill') === expected,
        value,
      )
    assert.match(await fill(), /^rgba\(/)
    // The native Windows caption overlay must not add a second tint over the translucent strip.
    // It must also not forward an all-zero colour, which Windows treats as an unset overlay and
    // paints with the opaque frame fallback (the dark block beside the caption buttons).
    await probe('rgba(0, 0, 0, 0.01)')
    const captionAlpha = await page.locator('#caption-probe').evaluate((node) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const context = canvas.getContext('2d', { willReadFrequently: true })
      context.fillStyle = getComputedStyle(node).backgroundColor
      context.fillRect(0, 0, 1, 1)
      return context.getImageData(0, 0, 1, 1).data[3]
    })
    assert.ok(captionAlpha > 0, 'caption overlay colour must survive canvas quantization')
    // The sidebar hosts the titlebar's fixed collapse button. A backdrop-filter on its ancestor
    // would make the sidebar the button's containing block and push it out of the titlebar.
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('[data-slot="sidebar"] > div')).backdropFilter,
      ),
      'none',
    )
    await probe('rgba(0, 0, 0, 0.01)')
    const light = await fill()
    await page.evaluate(() => {
      document.body.setAttribute('data-ds-dark-theme', '')
    })
    await page.waitForFunction((previous) => {
      const value = document.body.style.getPropertyValue('--dsw-specific-sidebar-fill')
      return value !== '' && value !== previous
    }, light)
    const dark = await fill()
    assert.notEqual(dark, light)
    await page.evaluate(() => {
      document.body.removeAttribute('data-ds-dark-theme')
    })
    await tinted(light)
    await probe('rgba(0, 0, 0, 0.01)')
  })
  await t.test('composer caret stays visible and follows the editable text colour', async () => {
    await page.evaluate(() => {
      const card = document.createElement('div')
      card.id = 'composer-caret-card'
      card.dataset.composerCard = ''
      card.style.color = 'rgb(235, 242, 250)'
      const input = document.createElement('div')
      input.id = 'composer-caret-probe'
      input.dataset.composerInput = ''
      input.setAttribute('contenteditable', 'true')
      // DSH's author rule uses the fixed business-blue accent for the caret.
      input.style.caretColor = 'rgb(122, 170, 255)'
      const chip = document.createElement('div')
      chip.id = 'composer-chip-probe'
      chip.dataset.composerInput = ''
      chip.setAttribute('data-composer-chip-selected', '')
      chip.setAttribute('contenteditable', 'true')
      chip.style.caretColor = 'transparent'
      card.append(input, chip)
      document.body.append(card)
    })
    const caret = (id) => page.locator('#' + id).evaluate((node) => getComputedStyle(node).caretColor)
    assert.equal(await caret('composer-caret-probe'), 'rgb(235, 242, 250)')
    // A themed text colour must carry over to the caret, not leave the hard-coded blue behind.
    await page.locator('#composer-caret-card').evaluate((card) => (card.style.color = 'rgb(20, 42, 64)'))
    assert.equal(await caret('composer-caret-probe'), 'rgb(20, 42, 64)')
    // A selected command chip intentionally hides the caret; keep that host behaviour.
    assert.equal(await caret('composer-chip-probe'), 'rgba(0, 0, 0, 0)')
    await page.evaluate(() => document.querySelector('#composer-caret-card')?.remove())
  })
  await t.test('full-window wallpaper adapts the junction, composer mask, and caption strip', async () => {
    await page.evaluate(() => {
      const parent = document.querySelector('.whale-gallery-wall')?.parentElement
      if (!parent) throw new Error('missing wallpaper host')
      const content = document.createElement('div')
      content.id = 'corner-probe'
      content.style.borderRadius = '16px 0 0 0'
      const main = document.createElement('div')
      main.dataset.slot = 'main'
      content.append(main)
      const pane = document.createElement('div')
      pane.id = 'pane-probe'
      pane.style.borderRadius = '16px 0 0 0'
      pane.dataset.dockkitColumn = '0'
      pane.dataset.dockkitPane = ''
      const right = document.createElement('div')
      right.dataset.rightbarCol = ''
      const panel = document.createElement('div')
      panel.dataset.sidebarRightPanel = 'fullscreen'
      panel.append(pane)
      right.append(panel)
      const seat = document.createElement('div')
      seat.id = 'seat-probe'
      seat.className = 'test_composerSeat'
      seat.style.background = 'linear-gradient(180deg, transparent 0px, rgb(20, 21, 23) 36px)'
      parent.append(content, right, seat)
      parent.classList.add('frame-probe')
      const style = document.createElement('style')
      style.id = 'frame-probe-style'
      style.textContent = '.frame-probe::before{content:"";display:block;height:40px}'
      document.head.append(style)
    })
    const radii = () =>
      page.evaluate(() =>
        ['#corner-probe', '#pane-probe'].map(
          (selector) => getComputedStyle(document.querySelector(selector)).borderTopLeftRadius,
        ),
      )
    assert.deepEqual(await radii(), ['0px', '0px'])
    const seatMask = () =>
      page.locator('#seat-probe').evaluate((node) => getComputedStyle(node).backgroundImage)
    assert.equal(await seatMask(), 'none')
    const strip = () =>
      page.evaluate(
        () => getComputedStyle(document.querySelector('.frame-probe'), '::before').backdropFilter,
      )
    assert.equal(await strip(), 'blur(9px)')
    await page.evaluate(() => {
      document.querySelector('#corner-probe')?.remove()
      document.querySelector('#pane-probe')?.closest('[data-rightbar-col]')?.remove()
      document.querySelector('#seat-probe')?.remove()
      document.querySelector('.frame-probe')?.classList.remove('frame-probe')
      document.querySelector('#frame-probe-style')?.remove()
    })
  })
  await t.test('actions confirm completion with notices', async () => {
    const notice = (text) => control('[role=status]').filter({ hasText: text }).waitFor()
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await notice('已应用「二次元少女」')
    await click('[data-id=anime-girl] .favorite')
    await notice('已收藏「二次元少女」')
    await click('[data-id=anime-girl] .favorite')
    await notice('已取消收藏「二次元少女」')
    await active('anime-girl')
  })
  await t.test('official wallpapers and rapid selection', async () => {
    assert.equal(await control('article').count(), presetCount)
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await control('.grid').evaluate((grid) => {
      for (const id of ['fat-fish', 'deepseek-q', 'cartoon-3d', 'anime', 'kitten']) {
        grid.querySelector(`[data-id="${id}"] .choose`)?.click()
      }
    })
    await active('kitten')
    await oneLayer()
    await click('[data-id=kitten] .favorite')
    await click('[data-tab=saved]')
    assert.equal(await control('article').count(), 1)
    await click('.choose')
    await active('kitten')
    assert.equal(await page.locator('.whale-gallery-wall video').count(), 1)
    await click('[data-tab=hot]')
    await page.keyboard.press('ArrowRight')
    await active('deepseek-chibi')
  })
  await t.test('a stalled fade never blocks later wallpaper switches', async () => {
    await control('[data-tab=hot]').click()
    await page.evaluate(() => {
      window.__galleryAnimate = Element.prototype.animate
      Element.prototype.animate = function () {
        return { finished: new Promise(() => {}), cancel() {} }
      }
    })
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await page.evaluate(() => {
      Element.prototype.animate = window.__galleryAnimate
      delete window.__galleryAnimate
    })
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    await oneLayer()
  })
  await t.test('a kept-alive hidden conversation never traps the full-window wallpaper', async () => {
    await page.evaluate(() => {
      const old = document.querySelector('[data-phase]')
      if (!(old instanceof HTMLElement)) throw new Error('missing phase root')
      const fresh = document.createElement('main')
      fresh.dataset.phase = 'active'
      fresh.dataset.slot = 'main'
      fresh.innerHTML = '<div data-composer-card>test</div>'
      old.after(fresh)
      old.style.display = 'none'
    })
    await click('[data-id=anime-girl] .choose')
    await active('anime-girl')
    await oneLayer()
    const pinned = await page.evaluate(() => {
      const wall = document.querySelector('.whale-gallery-wall[data-current]')
      const old = document.querySelector('main[data-phase][style]')
      const fresh = document.querySelector('main[data-phase]:not([style])')
      return {
        connected: !!wall && wall.isConnected,
        inHiddenOld: !!wall && !!old && old.contains(wall),
        inFresh: !!wall && !!fresh && fresh.contains(wall),
      }
    })
    assert.deepEqual(pinned, { connected: true, inHiddenOld: false, inFresh: false })
    await page.evaluate(() => {
      const old = document.querySelector('[data-phase][style]')
      document.querySelector('main[data-phase]:not([style])')?.remove()
      if (old instanceof HTMLElement) old.style.display = ''
    })
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    await oneLayer()
  })
  await t.test('new built-in wallpapers carry a tuned appearance', async () => {
    await click('[data-id=bubbly-doll] .choose')
    await active('bubbly-doll')
    await page.waitForFunction(() => {
      const card = document.querySelector('[data-composer-card]')
      return card && getComputedStyle(card).backdropFilter.includes('22px')
    })
    const look = await page
      .locator('[data-composer-card]')
      .first()
      .evaluate((node) => {
        const style = getComputedStyle(node)
        return {
          backgroundImage: style.backgroundImage,
          borderRadius: style.borderRadius,
          color: style.color,
        }
      })
    assert.match(look.backgroundImage, /linear-gradient/)
    assert.equal(look.borderRadius, '24px')
    assert.equal(look.color, 'rgb(17, 52, 77)')
    assert.equal(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('[data-slot="sidebar"] > div')).backdropFilter,
      ),
      'none',
    )
    await clickTool('theme')
    await control('.tw-editor').waitFor()
    assert.equal(await control('.tw-editor').getAttribute('data-scope'), 'one')
    await click('#back')
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    assert.doesNotMatch(
      await page
        .locator('[data-composer-card]')
        .first()
        .evaluate((node) => getComputedStyle(node).backdropFilter),
      /22px/,
    )
  })
  await t.test('every new wallpaper brings its own tuned appearance', async () => {
    const tuned = [
      ['ember-bear', '23px', 'rgb(59, 35, 24)', '26px'],
      ['mecha-neon', '22px', 'rgb(238, 248, 255)', '20px'],
      ['crossing-anime', '24px', 'rgb(35, 41, 45)', '22px'],
      ['whale-office', '24px', 'rgb(26, 42, 72)', '26px'],
      ['lowlight-profile', '22px', 'rgb(247, 235, 225)', '22px'],
      ['laptop-cat', '24px', 'rgb(50, 38, 31)', '24px'],
      ['cool-ring', '22px', 'rgb(34, 36, 41)', '20px'],
      ['night-dress', '22px', 'rgb(247, 244, 239)', '24px'],
      ['wood-room', '24px', 'rgb(53, 34, 22)', '24px'],
      ['headphone-cats', '23px', 'rgb(61, 46, 55)', '26px'],
      ['paper-bag-cat', '24px', 'rgb(58, 40, 27)', '26px'],
      ['stacked-cats', '22px', 'rgb(248, 241, 233)', '26px'],
      ['windows-nebula', '22px', 'rgb(239, 249, 255)', '22px'],
      ['alpine-mirror', '24px', 'rgb(38, 42, 66)', '24px'],
      ['summer-tree', '22px', 'rgb(23, 54, 46)', '24px'],
      ['lone-tree-night', '22px', 'rgb(250, 239, 234)', '24px'],
      ['sky-pier', '22px', 'rgb(18, 51, 78)', '24px'],
      ['orange-isle', '24px', 'rgb(61, 41, 19)', '24px'],
    ]
    const looks = new Set()
    for (const [id, blur, ink, radius] of tuned) {
      await click('[data-id=' + id + '] .choose')
      await active(id)
      await page.waitForFunction(
        ({ blur, ink }) => {
          const card = document.querySelector('[data-composer-card]')
          if (!card) return false
          const style = getComputedStyle(card)
          return style.backdropFilter.includes(blur) && style.color === ink
        },
        { blur, ink },
      )
      const look = await page
        .locator('[data-composer-card]')
        .first()
        .evaluate((node) => {
          const style = getComputedStyle(node)
          return {
            backgroundImage: style.backgroundImage,
            borderRadius: style.borderRadius,
            color: style.color,
            sidebarFilter: getComputedStyle(document.querySelector('[data-slot="sidebar"] > div'))
              .backdropFilter,
          }
        })
      assert.match(look.backgroundImage, /linear-gradient/, id)
      assert.equal(look.borderRadius, radius, id)
      assert.equal(look.color, ink, id)
      assert.equal(look.sidebarFilter, 'none', id)
      looks.add(look.backgroundImage + '|' + look.color + '|' + look.borderRadius)
    }
    assert.equal(looks.size, tuned.length)
    await click('[data-id=deepseek] .choose')
    await active('deepseek')
    await page.waitForFunction(
      () =>
        !getComputedStyle(document.querySelector('[data-composer-card]')).backdropFilter.includes('23px'),
    )
  })
  await t.test('image and invalid file in one batch, restore after reload', async () => {
    await control('#files').setInputFiles([
      { name: '<海岸>.webp', mimeType: 'image/webp', buffer: await readFile('test/photo.webp') },
      { name: 'bad.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('bad') },
    ])
    await control('[role=status]').filter({ hasText: '跳过 1' }).waitFor()
    await page.waitForSelector('.whale-gallery-wall img[src^="blob:"]')
    await oneLayer()
    assert.equal(await control('.name').textContent(), '<海岸>')
    await home()
    await page.waitForSelector('.whale-gallery-wall img[src^="blob:"]')
    await page.keyboard.press('Alt+Shift+w')
    await control('.panel').waitFor()
    await click('.vista-nav [data-route=hot]')
    assert.equal(await control('[aria-pressed=true].favorite').count(), 1)
    await click('.vista-nav [data-route=downloaded]')
    await click('.delete')
    await click('#cancel')
    assert.equal(await control('article').count(), 1)
    await click('.delete')
    await click('#remove')
    await active('deepseek')
    await control('[role=status]').filter({ hasText: '已移除「<海岸>」' }).waitFor()
    await control('.empty').waitFor()
  })
  for (const ext of ['webm', 'mp4'])
    await t.test('muted ' + ext + ' video and removal', async () => {
      const content = await readFile('test/clip.' + ext)
      await control('#files').setInputFiles({
        name: 'clip.' + ext,
        mimeType: 'video/' + ext,
        buffer: content,
      })
      await page.waitForFunction(() => {
        const v = document.querySelector('.whale-gallery-wall video')
        return v && v.loop && v.muted && !v.paused && v.readyState >= 2 && v.duration > 0
      })
      await page.waitForFunction(
        () => document.querySelector('.whale-gallery-wall video')?.currentTime > 0,
        null,
        { polling: 40 },
      )
      const playing = async (selector) => {
        const vid = control(selector)
        await vid.waitFor()
        assert.ok(
          await vid.evaluate(async (v) => {
            if (!v.muted || !v.loop) return false
            await v.play()
            const start = v.currentTime
            await new Promise((resolve) => setTimeout(resolve, 170))
            return !v.paused && start !== v.currentTime
          }),
        )
      }
      await playing('.live-cover video')
      await control('.choose').hover()
      await playing('.choose video')
      await clickTool('theme')
      await control('.tw-editor').waitFor()
      await control('#pick').waitFor()
      await click('#back')
      await click('#close')
      await control('.live-cover video').waitFor({ state: 'detached' })
      await page.keyboard.press('Alt+Shift+w')
      await playing('.live-cover video')
      await click('.vista-nav [data-route=hot]')
      await click('[data-id=deepseek] .choose')
      await active('deepseek')
      await click('.vista-nav [data-route=downloaded]')
      await click('.choose')
      await page.waitForSelector('.whale-gallery-wall video')
      await oneLayer()
      await control('.choose[aria-pressed=true]').waitFor()
      await click('.delete')
      await click('#remove')
      await active('deepseek')
      await oneLayer()
      assert.equal(await page.locator('.whale-gallery-wall video').count(), 0)
    })
  await t.test('drop and remove, compact view', async () => {
    const content = Array.from(await readFile('test/photo.webp'))
    await control('dialog[open]').evaluate((node, data) => {
      const transfer = new DataTransfer()
      transfer.items.add(new File([new Uint8Array(data)], 'drop.webp', { type: 'image/webp' }))
      node.dispatchEvent(
        new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true, composed: true }),
      )
    }, content)
    await page.waitForSelector('.whale-gallery-wall img[src^="blob:"]')
    await click('.delete')
    await click('#remove')
    await active('deepseek')
    await click('.vista-nav [data-route=hot]')
    await page.setViewportSize({ width: 385, height: 740 })
    await page.waitForTimeout(400)
    await capture('compact')
    assert.ok(await control('.panel').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    await page.setViewportSize({ width: 1440, height: 900 })
    await click('#close')
    await control('.panel').waitFor({ state: 'hidden' })
    await control('.live-cover video').waitFor({ state: 'detached' })
    assert.equal(await page.locator('.whale-gallery-wall video').count(), 0)
  })

  if (!process.env.DSH_GALLERY_URL)
    await t.test('re-applying the client replaces the old gallery and keeps one wall layer', async () => {
      assert.equal(await page.locator('.whale-gallery-wall').count(), 1)
      assert.equal(await page.locator('style[data-wg=host]').count(), 1)
      assert.equal(await page.locator('style[data-wg=appearance]').count(), 1)
      await page.evaluate(() => window.__applyGallery())
      await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"] img')
      assert.equal(await page.locator('.whale-gallery-wall').count(), 1)
      assert.equal(await control('dialog[open]').count(), 0)
      assert.equal(await page.locator('.whale-gallery-launch').count(), 1)
      assert.equal(await page.locator('style[data-wg=host]').count(), 1)
      assert.equal(await page.locator('style[data-wg=appearance]').count(), 1)
      await page.locator('.whale-gallery-launch').click()
      await control('dialog[open]').waitFor()
      await click('.vista-nav [data-route=hot]')
      await click('[data-id=anime-girl] .choose')
      await active('anime-girl')
      await oneLayer()
      assert.equal(await page.locator('.whale-gallery-wall').count(), 1)
      assert.equal(
        await page
          .locator('.whale-gallery-wall')
          .evaluate((wall) => wall instanceof HTMLElement && wall.dataset.current),
        'anime-girl',
      )
      await click('[data-id=deepseek] .choose')
      await active('deepseek')
      await oneLayer()
      await click('#close')
      await control('.panel').waitFor({ state: 'hidden' })
    })
  if (!process.env.DSH_GALLERY_URL)
    await t.test('navigation, autoplay timer, and disposal', async () => {
      await page.evaluate(() => {
        document.querySelector('main').outerHTML = '<main data-phase="active"></main>'
        const key = 'dsh-whale-gallery:v1'
        const value = JSON.parse(localStorage.getItem(key))
        value.current = 'deepseek'
        value.isEnabled = true
        value.interval = 1
        localStorage.setItem(key, JSON.stringify(value))
      })
      await page.clock.install()
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
      await page.locator('.whale-gallery-launch').click()
      await control('dialog[open]').waitFor()
      await active('deepseek')
      await click('#close')
      await control('.panel').waitFor({ state: 'hidden' })
      await page.waitForTimeout(150)
      await page.clock.fastForward(61000)
      await active('anime-girl')
      await page.evaluate(() => window.disposeGallery())
      assert.equal(await gallery.count(), 0)
      assert.equal(await page.locator('.whale-gallery-wall').count(), 0)
    })
})
