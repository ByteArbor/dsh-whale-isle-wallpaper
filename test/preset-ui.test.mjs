import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setupBrowser, presetIds } from './browser.mjs'

test('online wallpapers install only from the details panel before they can be applied', async (t) => {
  const { page, host, control } = await setupBrowser(t, { onDemand: presetIds, installDelay: 160 })
  const notice = (text) => control('[role=status]').filter({ hasText: text }).waitFor()
  const openGallery = async () => {
    await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
    await page.locator('.whale-gallery-launch').click()
    await control('dialog[open]').waitFor()
  }
  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await openGallery()
  await page.waitForTimeout(400)

  // Nothing is applied on first launch: the default wallpaper is not installed yet.
  assert.equal(await page.locator('.whale-gallery-wall[data-current]').count(), 0)
  assert.equal(
    await control('.wg-shell').evaluate((node) => node.classList.contains('details-open')),
    false,
  )
  await control('.vista-nav [data-route=hot]').click()
  assert.equal(await control('.grid .install').count(), 0)

  // Opening a card reveals details only. It must not start an install or apply anything.
  await control('[data-id=deepseek] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await page.waitForTimeout(220)
  assert.equal(await page.locator('.whale-gallery-wall[data-current]').count(), 0)
  assert.equal(host.requests.includes('POST /whale-gallery/presets/deepseek/install'), false)
  assert.equal(await control('#presetInstall').innerText(), '安装壁纸')
  assert.equal(await control('#downloadWall').isDisabled(), true)
  assert.equal(await control('#downloadWall span').innerText(), '下载到本地')
  assert.equal(await control('#applyWall').isDisabled(), true)
  assert.equal(await control('#presetRemove').isVisible(), false)

  // The dedicated install button downloads the static wallpaper. When it finishes,
  // its label becomes Installed and the separate download and apply actions unlock.
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '已安装' }).waitFor()
  assert.equal(await control('#presetInstall').isDisabled(), true)
  assert.match(await control('.preset-summary').innerText(), /^已安装到本机/)
  assert.equal(await control('#presetRemove').isVisible(), true)
  assert.equal(await control('#downloadWall').isDisabled(), false)
  assert.equal(await control('#applyWall').isDisabled(), false)
  assert.ok(host.requests.includes('POST /whale-gallery/presets/deepseek/install'))
  // DeepSeek is the remembered current wallpaper, so it resumes once installed.
  await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"] img')
  await control('#closeDetails').click()
  assert.equal(
    await control('.wg-shell').evaluate((node) => node.classList.contains('details-open')),
    false,
  )
  await control('.vista-nav [data-route=downloaded]').click()
  await control('[data-tab=downloaded][aria-pressed=true]').waitFor()
  assert.equal(await control('article').getAttribute('data-id'), 'deepseek')

  // A live wallpaper follows the same explicit flow, but installing it alone does not
  // replace the current wallpaper. Apply remains in charge of switching backgrounds.
  await control('.vista-nav [data-route=hot]').click()
  await control('[data-id=anime-girl] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await page.waitForTimeout(220)
  assert.equal(host.requests.includes('POST /whale-gallery/presets/anime-girl/install'), false)
  assert.equal(await control('#presetInstall').innerText(), '安装壁纸')
  assert.equal(await control('#downloadWall').isDisabled(), true)
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '已安装' }).waitFor()
  assert.ok(host.requests.includes('POST /whale-gallery/presets/anime-girl/install'))
  assert.equal(await page.locator('.whale-gallery-wall[data-current="anime-girl"]').count(), 0)
  assert.equal(await page.locator('.whale-gallery-wall[data-current="deepseek"]').count(), 1)
  assert.equal(await control('#applyWall').isDisabled(), false)
  await control('#applyWall').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"] video')
  await notice('已应用「二次元少女」')
  await control('#closeDetails').click()
})

test('preset install, cancel, uninstall and local download stay independent in the details panel', async (t) => {
  const { page, host, control } = await setupBrowser(t, {
    onDemand: ['anime-girl', 'anime', 'kitten'],
    installDelay: 900,
  })
  page.setDefaultTimeout(15000)
  const notice = (text) => control('[role=status]').filter({ hasText: text }).waitFor()
  const openGallery = async () => {
    await page.locator('.whale-gallery-launch').waitFor({ state: 'attached' })
    await page.locator('.whale-gallery-launch').click()
    await control('dialog[open]').waitFor()
    await control('.vista-nav [data-route=hot]').click()
  }

  await page.goto(host.url, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await openGallery()
  await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"]')
  assert.equal(await control('.grid .install').count(), 0)

  // Opening an uninstalled preset shows details only; no install request is sent.
  await control('[data-id=anime-girl] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await page.waitForTimeout(220)
  assert.equal(host.requests.includes('POST /whale-gallery/presets/anime-girl/install'), false)
  assert.equal(await control('#presetInstall').innerText(), '安装壁纸')
  assert.match(await control('#presetInstall').getAttribute('title'), /^安装 二次元少女（24 KB/)
  assert.equal(await control('#downloadWall').isDisabled(), true)
  assert.equal(await control('#applyWall').isDisabled(), true)
  assert.equal(await control('#presetRemove').isVisible(), false)

  // Installing flips the label to Installed, unlocks local download and Apply, and
  // reveals a red uninstall action without changing the current wallpaper.
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '已安装' }).waitFor()
  assert.equal(await control('#presetInstall').isDisabled(), true)
  assert.match(await control('.preset-summary').innerText(), /^已安装到本机/)
  assert.equal(await control('#presetRemove').isVisible(), true)
  const removeColor = await control('#presetRemove').evaluate((node) => {
    const match = getComputedStyle(node).color.match(/\d+/g) ?? []
    return match.slice(0, 3).map(Number)
  })
  assert.ok(
    removeColor[0] > removeColor[1] + 40 && removeColor[0] > removeColor[2] + 40,
    String(removeColor),
  )
  assert.equal(await control('#downloadWall').isDisabled(), false)
  assert.equal(await control('#downloadWall span').innerText(), '下载到本地')
  assert.equal(await control('#applyWall').isDisabled(), false)
  assert.equal(await page.locator('.whale-gallery-wall[data-current="anime-girl"]').count(), 0)
  assert.equal(await page.locator('.whale-gallery-wall[data-current="deepseek"]').count(), 1)

  // Download to local is its own action: it saves a file without applying the wallpaper.
  const [saved] = await Promise.all([
    page.waitForEvent('download'),
    (async () => {
      await control('#downloadWall').click()
      await notice('已发起下载「二次元少女」')
    })(),
  ])
  assert.equal(saved.suggestedFilename(), '二次元少女.mp4')
  assert.equal(await page.locator('.whale-gallery-wall[data-current="anime-girl"]').count(), 0)
  assert.equal(await control('.wg-shell').evaluate((node) => node.classList.contains('details-open')), true)
  // Apply switches the wallpaper only after installation.
  await control('#applyWall').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"] video')
  await notice('已应用「二次元少女」')

  // A completed install appears under My Wallpapers → Downloaded.
  await control('#closeDetails').click()
  await control('.vista-nav [data-route=downloaded]').click()
  await control('.mine-bar').waitFor()
  await control('[data-tab=downloaded][aria-pressed=true]').waitFor()
  assert.equal(await control('article').count(), 1)
  assert.equal(await control('article').getAttribute('data-id'), 'anime-girl')
  await control('.vista-nav [data-route=hot]').click()

  // Uninstalling the active wallpaper confirms first, frees the file, and falls back.
  await control('[data-id=anime-girl] .choose').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"]')
  await control('.preset-bar:not([hidden])').waitFor()
  assert.equal(await control('#presetInstall').innerText(), '已安装')
  assert.equal(await control('#presetRemove').isVisible(), true)
  await control('#presetRemove').click()
  await control('#confirm[open]').waitFor()
  assert.equal(await control('#confirm h3').innerText(), '卸载这张壁纸？')
  await control('#remove').click()
  await notice('已卸载「二次元少女」，释放 24 KB')
  await page.waitForSelector('.whale-gallery-wall[data-current="deepseek"]')
  assert.ok(host.requests.includes('DELETE /whale-gallery/presets/anime-girl'))
  await control('#closeDetails').click()
  await control('.vista-nav [data-route=hot]').click()
  await control('[data-id=anime-girl] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  assert.equal(await control('#presetInstall').innerText(), '安装壁纸')
  assert.equal(await control('#downloadWall').isDisabled(), true)
  await control('#closeDetails').click()

  // Installing can be cancelled while it is in progress.
  await control('[data-id=kitten] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await control('#presetInstall').click()
  await control('#presetInstall').filter({ hasText: '取消安装' }).waitFor()
  await control('#presetInstall').click()
  await notice('已取消安装「小猫」')
  await control('#presetInstall').filter({ hasText: '安装壁纸' }).waitFor()
  assert.ok(host.requests.includes('POST /whale-gallery/presets/kitten/cancel'))
  await control('#closeDetails').click()

  // A remembered current preset that is not installed still resumes after
  // installing it explicitly from the details panel.
  await page.evaluate(() => {
    const key = 'dsh-whale-gallery:v1'
    const value = JSON.parse(localStorage.getItem(key))
    value.current = 'anime-girl'
    value.isEnabled = true
    localStorage.setItem(key, JSON.stringify(value))
  })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await openGallery()
  await notice('尚未安装')
  const installsBefore = host.requests.filter(
    (line) => line === 'POST /whale-gallery/presets/anime-girl/install',
  ).length
  await control('[data-id=anime-girl] .choose').click()
  await control('.wg-shell.details-open').waitFor()
  await control('.preset-bar:not([hidden])').waitFor()
  await page.waitForTimeout(200)
  assert.equal(
    host.requests.filter((line) => line === 'POST /whale-gallery/presets/anime-girl/install').length,
    installsBefore,
  )
  await control('#presetInstall').click()
  await page.waitForSelector('.whale-gallery-wall[data-current="anime-girl"] video')
  await notice('已应用「二次元少女」')
  await control('#closeDetails').click()
})
