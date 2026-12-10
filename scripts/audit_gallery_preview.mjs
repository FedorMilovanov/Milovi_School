import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const BASE_URL = (process.env.BASE_URL ?? 'http://127.0.0.1:4321').replace(/\/$/, '')
const MATERIALS_URL = `${BASE_URL}/materials/`
const failures = []
let checkNumber = 0

const logCheck = async (name, fn) => {
  checkNumber += 1
  const label = String(checkNumber).padStart(2, '0')
  try {
    await fn()
    console.log(`✓ [${label}] ${name}`)
  } catch (error) {
    const message = error instanceof Error ? error.stack ?? error.message : String(error)
    failures.push({ label, name, message })
    console.error(`✗ [${label}] ${name}\n${message}`)
  }
}

const browser = await chromium.launch({ headless: true })
const desktopContext = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  colorScheme: 'dark',
})
const page = await desktopContext.newPage()

const consoleErrors = []
const pageErrors = []
const failedSameOriginRequests = []
const navigationAbortedImages = new Set()
const badSameOriginResponses = []

page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text())
})
page.on('pageerror', (error) => pageErrors.push(error.message))
page.on('requestfailed', (request) => {
  if (!request.url().startsWith(BASE_URL)) return
  const failure = request.failure()?.errorText ?? 'unknown'
  // Chromium can intentionally cancel in-flight image loads when our test reloads
  // the document or swaps hover previews. Verify those files still return an
  // actual image below; never excuse failures of scripts, pages or other assets.
  if (request.resourceType() === 'image' && failure === 'net::ERR_ABORTED') {
    navigationAbortedImages.add(request.url())
    return
  }
  failedSameOriginRequests.push(`${request.method()} ${request.url()} :: ${failure}`)
})
page.on('response', (response) => {
  if (response.url().startsWith(BASE_URL) && response.status() >= 400) {
    badSameOriginResponses.push(`${response.status()} ${response.url()}`)
  }
})

const preview = () => page.locator('#gallery-preview')
const cards = () => page.locator('.cat-img-card-lux')
const card = (index) => cards().nth(index)

const loadDesktop = async () => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(MATERIALS_URL, { waitUntil: 'networkidle' })
  await cards().first().waitFor({ state: 'visible' })
  await page.waitForTimeout(120)
}

const visiblePointForCard = async (index) => {
  const target = card(index)
  await target.scrollIntoViewIfNeeded()
  const point = await target.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    const left = Math.max(rect.left + 10, 10)
    const right = Math.min(rect.right - 10, window.innerWidth - 10)
    const top = Math.max(rect.top + 10, 10)
    const bottom = Math.min(rect.bottom - 10, window.innerHeight - 10)
    if (left >= right || top >= bottom) return null

    const xCandidates = [
      left + (right - left) * 0.5,
      left + Math.min(26, (right - left) * 0.2),
      right - Math.min(26, (right - left) * 0.2),
    ]

    for (let y = top; y <= bottom; y += 16) {
      for (const x of xCandidates) {
        const hit = document.elementFromPoint(x, y)
        if (hit && element.contains(hit)) return { x, y }
      }
    }
    return null
  })
  assert.ok(point, `Card ${index} has no unobstructed point in the viewport`)
  return point
}

const moveToCard = async (index, steps = 5) => {
  const point = await visiblePointForCard(index)
  await page.mouse.move(point.x, point.y, { steps })
  assert.equal(await card(index).evaluate((element) => element.matches(':hover')), true, `Card ${index} did not receive hover`)
}

const openViaHover = async (index = 0) => {
  await page.mouse.move(8, 8)
  await moveToCard(index)
  await page.waitForTimeout(430)
  await preview().waitFor({ state: 'visible', timeout: 2500 })
}

const previewTitle = async () => (await preview().locator('h2').innerText()).trim()
const cardTitle = async (index) => (await card(index).locator('.cat-card-name-lux').innerText()).trim()

await logCheck('materials page renders a substantial gallery', async () => {
  await loadDesktop()
  assert.ok(await cards().count() >= 100)
})

await logCheck('preview is closed on the initial render', async () => {
  await loadDesktop()
  assert.equal(await preview().count(), 0)
})

await logCheck('stationary cursor over a card after reload does not auto-open preview', async () => {
  await loadDesktop()
  await moveToCard(0)
  await page.reload({ waitUntil: 'networkidle' })
  await cards().first().waitFor({ state: 'visible' })
  await page.waitForTimeout(900)
  assert.equal(await preview().count(), 0)
})

await logCheck('quick pass over one card does not open preview', async () => {
  await loadDesktop()
  await moveToCard(0)
  await page.waitForTimeout(100)
  await page.mouse.move(20, 20)
  await page.waitForTimeout(420)
  assert.equal(await preview().count(), 0)
})

await logCheck('quick pass over several cards does not leave a stale preview', async () => {
  await loadDesktop()
  for (let index = 0; index < 4; index += 1) {
    await moveToCard(index, 2)
    await page.waitForTimeout(70)
  }
  await page.mouse.move(20, 20)
  await page.waitForTimeout(420)
  assert.equal(await preview().count(), 0)
})

await logCheck('deliberate hover opens exactly one preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  assert.equal(await preview().count(), 1)
  assert.ok(await preview().isVisible())
})

await logCheck('opened preview title matches the hovered card', async () => {
  await loadDesktop()
  await openViaHover(0)
  assert.equal(await previewTitle(), await cardTitle(0))
})

await logCheck('gallery links do not misuse aria-expanded disclosure state', async () => {
  await loadDesktop()
  await openViaHover(0)
  assert.equal(await card(0).getAttribute('aria-expanded'), null)
})

await logCheck('gallery links do not control a transient hover-only region', async () => {
  await loadDesktop()
  await openViaHover(0)
  assert.equal(await card(0).getAttribute('aria-controls'), null)
})

await logCheck('preview is a named region linked to its visible heading', async () => {
  await loadDesktop()
  await openViaHover(0)
  assert.equal(await preview().getAttribute('role'), 'region')
  const labelledBy = await preview().getAttribute('aria-labelledby')
  assert.ok(labelledBy)
  assert.equal((await page.locator(`#${labelledBy}`).innerText()).trim(), await previewTitle())
})

await logCheck('preview does not announce the entire panel as a live region', async () => {
  await loadDesktop()
  await openViaHover(0)
  assert.equal(await preview().getAttribute('aria-live'), null)
  assert.equal(await preview().getAttribute('aria-atomic'), null)
})

await logCheck('moving to another visible card replaces content without a second panel', async () => {
  await loadDesktop()
  await openViaHover(0)
  const firstTitle = await previewTitle()
  await moveToCard(1)
  await page.waitForTimeout(260)
  assert.notEqual(await previewTitle(), firstTitle)
  assert.equal(await previewTitle(), await cardTitle(1))
  assert.equal(await preview().count(), 1)
})

await logCheck('continued movement inside one card does not restart hover dwell', async () => {
  await loadDesktop()
  await card(0).scrollIntoViewIfNeeded()
  const box = await card(0).boundingBox()
  assert.ok(box)
  await page.mouse.move(8, 8)
  for (let step = 0; step < 6; step += 1) {
    await page.mouse.move(box.x + 40 + step * 18, box.y + 80 + (step % 2) * 18)
    await page.waitForTimeout(70)
  }
  await preview().waitFor({ state: 'visible', timeout: 500 })
  assert.equal(await previewTitle(), await cardTitle(0))
})

await logCheck('close button closes preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await preview().getByRole('button', { name: 'Свернуть предпросмотр' }).click()
  await preview().waitFor({ state: 'detached' })
})

await logCheck('closed preview does not instantly reopen under the unchanged cursor', async () => {
  await loadDesktop()
  await openViaHover(0)
  await preview().getByRole('button', { name: 'Свернуть предпросмотр' }).click()
  await page.waitForTimeout(850)
  assert.equal(await preview().count(), 0)
})

await logCheck('leaving and deliberately hovering again re-enables the preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await preview().getByRole('button', { name: 'Свернуть предпросмотр' }).click()
  await page.mouse.move(20, 20)
  await page.waitForTimeout(520)
  await openViaHover(0)
  assert.ok(await preview().isVisible())
})

await logCheck('Escape closes preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await page.keyboard.press('Escape')
  await preview().waitFor({ state: 'detached' })
})

await logCheck('synthetic wheel input without scrolling does not close preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await page.evaluate(() => window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 })))
  await page.waitForTimeout(180)
  assert.ok(await preview().isVisible())
})

await logCheck('programmatic page scroll closes preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await page.evaluate(() => window.scrollBy(0, 80))
  await preview().waitFor({ state: 'detached' })
})

await logCheck('window blur closes preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await preview().waitFor({ state: 'detached' })
})

await logCheck('click outside gallery and preview closes preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await page.locator('h1').click({ position: { x: 5, y: 5 } })
  await preview().waitFor({ state: 'detached' })
})

await logCheck('clicking the gallery background gap closes preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await page.locator('main .grid').first().dispatchEvent('pointerdown', { pointerType: 'mouse' })
  await preview().waitFor({ state: 'detached' })
})

await logCheck('moving away from card and panel closes after the grace delay', async () => {
  await loadDesktop()
  await openViaHover(0)
  await page.mouse.move(20, 20)
  await page.waitForTimeout(360)
  assert.equal(await preview().count(), 0)
})

await logCheck('moving from card into preview keeps it open', async () => {
  await loadDesktop()
  await openViaHover(0)
  const box = await preview().boundingBox()
  assert.ok(box)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 2 })
  await page.waitForTimeout(380)
  assert.ok(await preview().isVisible())
})

await logCheck('Next button changes preview material', async () => {
  await loadDesktop()
  await openViaHover(0)
  const before = await previewTitle()
  await preview().getByRole('button', { name: 'Следующий материал' }).click()
  assert.notEqual(await previewTitle(), before)
})

await logCheck('preview navigation preserves keyboard focus across consecutive switches', async () => {
  await loadDesktop()
  await openViaHover(0)
  const next = preview().getByRole('button', { name: 'Следующий материал' })
  await next.click()
  assert.equal(await next.evaluate((element) => document.activeElement === element), true)
  assert.equal(await previewTitle(), await cardTitle(1))
  await page.keyboard.press('Enter')
  assert.equal(await previewTitle(), await cardTitle(2))
  assert.equal(await next.evaluate((element) => document.activeElement === element), true)
  await page.keyboard.press('Enter')
  assert.equal(await previewTitle(), await cardTitle(3))
  assert.equal(await next.evaluate((element) => document.activeElement === element), true)
})

await logCheck('preview navigation keeps the chosen dock stable', async () => {
  await loadDesktop()
  await openViaHover(0)
  const before = await preview().getAttribute('data-dock')
  await preview().getByRole('button', { name: 'Следующий материал' }).click()
  assert.equal(await preview().getAttribute('data-dock'), before)
})

await logCheck('Previous button reverses Next navigation', async () => {
  await loadDesktop()
  await openViaHover(0)
  const before = await previewTitle()
  await preview().getByRole('button', { name: 'Следующий материал' }).click()
  await preview().getByRole('button', { name: 'Предыдущий материал' }).click()
  assert.equal(await previewTitle(), before)
})

await logCheck('ArrowRight changes preview material', async () => {
  await loadDesktop()
  await openViaHover(0)
  const before = await previewTitle()
  await page.keyboard.press('ArrowRight')
  assert.notEqual(await previewTitle(), before)
})

await logCheck('ArrowLeft reverses ArrowRight navigation', async () => {
  await loadDesktop()
  await openViaHover(0)
  const before = await previewTitle()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await previewTitle(), before)
})

await logCheck('keyboard focus does not open a hover-only preview', async () => {
  await loadDesktop()
  await card(0).focus()
  await page.waitForTimeout(420)
  assert.equal(await preview().count(), 0)
})

await logCheck('focused gallery link still navigates with Enter', async () => {
  await loadDesktop()
  const href = await card(0).getAttribute('href')
  assert.ok(href)
  await card(0).focus()
  await page.keyboard.press('Enter')
  // The destination is a fully rendered HTML article: DOMContentLoaded proves
  // navigation without coupling the contract to slow external image loading.
  await page.waitForURL((url) => url.pathname === href, { waitUntil: 'domcontentloaded', timeout: 10000 })
  await page.locator('main h1').first().waitFor({ state: 'visible' })
})

await logCheck('all preview controls have accessible button names', async () => {
  await loadDesktop()
  await openViaHover(0)
  const names = await preview().getByRole('button').evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label') || button.textContent?.trim() || ''))
  assert.ok(names.length >= 3)
  assert.ok(names.every(Boolean))
})

await logCheck('preview image has non-empty alternative text', async () => {
  await loadDesktop()
  await openViaHover(0)
  const alt = await preview().locator('img').getAttribute('alt')
  assert.ok(alt && alt.trim().length > 0)
})

await logCheck('all gallery card links point to unique article URLs', async () => {
  await loadDesktop()
  const hrefs = await cards().evaluateAll((elements) => elements.map((element) => element.getAttribute('href') || ''))
  assert.ok(hrefs.every((href) => /^\/articles\/[^/]+\/$/.test(href)))
  assert.equal(new Set(hrefs).size, hrefs.length)
})

await logCheck('plain card click still navigates to its article', async () => {
  await loadDesktop()
  const href = await card(0).getAttribute('href')
  assert.ok(href)
  await card(0).click()
  await page.waitForURL((url) => url.pathname === href, { waitUntil: 'domcontentloaded', timeout: 10000 })
  await page.locator('main h1').first().waitFor({ state: 'visible' })
})

await logCheck('Read material button navigates to the previewed article', async () => {
  await loadDesktop()
  await openViaHover(0)
  const href = await card(0).getAttribute('href')
  assert.ok(href)
  await preview().getByRole('link', { name: /Читать материал/ }).click()
  await page.waitForURL((url) => url.pathname === href, { waitUntil: 'domcontentloaded', timeout: 10000 })
  await page.locator('main h1').first().waitFor({ state: 'visible' })
})

await logCheck('preview stays fully inside desktop viewport', async () => {
  await loadDesktop()
  await openViaHover(0)
  const box = await preview().boundingBox()
  assert.ok(box)
  const viewport = page.viewportSize()
  assert.ok(viewport)
  assert.ok(box.x >= 0 && box.y >= 0)
  assert.ok(box.x + box.width <= viewport.width + 1)
  assert.ok(box.y + box.height <= viewport.height + 1)
})

await logCheck('materials page has no horizontal overflow', async () => {
  await loadDesktop()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  assert.ok(overflow <= 1, `Horizontal overflow: ${overflow}px`)
})

await logCheck('document contains no duplicate element IDs', async () => {
  await loadDesktop()
  const duplicates = await page.evaluate(() => {
    const counts = new Map()
    for (const element of document.querySelectorAll('[id]')) {
      const id = element.id
      counts.set(id, (counts.get(id) ?? 0) + 1)
    }
    return [...counts.entries()].filter(([, count]) => count > 1)
  })
  assert.deepEqual(duplicates, [])
})

await logCheck('narrow desktop viewport disables expanded preview', async () => {
  await page.setViewportSize({ width: 700, height: 900 })
  await page.goto(MATERIALS_URL, { waitUntil: 'networkidle' })
  await cards().first().waitFor({ state: 'visible' })
  await moveToCard(0)
  await page.waitForTimeout(500)
  assert.equal(await preview().count(), 0)
  assert.equal(await card(0).getAttribute('aria-controls'), null)
})

await logCheck('resizing below preview breakpoint closes an open preview', async () => {
  await loadDesktop()
  await openViaHover(0)
  await page.setViewportSize({ width: 700, height: 900 })
  await preview().waitFor({ state: 'detached' })
})

await logCheck('touch/coarse-pointer context never opens expanded preview', async () => {
  const touchContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const touchPage = await touchContext.newPage()
  await touchPage.goto(MATERIALS_URL, { waitUntil: 'networkidle' })
  const first = touchPage.locator('.cat-img-card-lux').first()
  await first.waitFor({ state: 'visible' })
  await first.dispatchEvent('pointerenter', { pointerType: 'touch' })
  await first.dispatchEvent('pointermove', { pointerType: 'touch' })
  await touchPage.waitForTimeout(500)
  assert.equal(await touchPage.locator('#gallery-preview').count(), 0)
  await touchContext.close()
})

await logCheck('reduced-motion preference disables preview entrance animations', async () => {
  const reducedContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  })
  const reducedPage = await reducedContext.newPage()
  await reducedPage.goto(MATERIALS_URL, { waitUntil: 'networkidle' })
  const first = reducedPage.locator('.cat-img-card-lux').first()
  await first.waitFor({ state: 'visible' })
  const box = await first.boundingBox()
  assert.ok(box)
  await reducedPage.mouse.move(8, 8)
  await reducedPage.mouse.move(box.x + box.width / 2, box.y + 70, { steps: 4 })
  await reducedPage.waitForTimeout(430)
  const panel = reducedPage.locator('#gallery-preview')
  await panel.waitFor({ state: 'visible' })
  const animationNames = await panel.evaluate((element) => {
    const cardElement = element.querySelector('.gallery-preview-card')
    const imageElement = element.querySelector('.gallery-preview-image')
    return [
      cardElement ? getComputedStyle(cardElement).animationName : 'missing',
      imageElement ? getComputedStyle(imageElement).animationName : 'missing',
    ]
  })
  assert.deepEqual(animationNames, ['none', 'none'])
  const blur = await first.evaluate((node) => {
    const style = getComputedStyle(node.querySelector('.cat-card-img-wrap-lux'), '::after')
    return [style.content, style.filter, style.willChange, style.backgroundImage]
  })
  assert.deepEqual(blur, ['none', 'none', 'auto', 'none'], 'Reduced motion must not allocate a never-visible blurred duplicate')
  await reducedContext.close()
})

await logCheck('expanded preview stays inside the short desktop viewport', async () => {
  await loadDesktop()
  await page.setViewportSize({ width: 1440, height: 900 })
  await openViaHover(0)
  const panel = await preview().boundingBox()
  const header = await page.locator('header').first().boundingBox()
  assert.ok(panel && header)
  assert.ok(panel.y >= header.y + header.height - 4, 'Preview must not extend behind the header')
  assert.ok(panel.y + panel.height <= 900 - 8, 'Preview must not extend below the viewport')
  const body = preview().locator('.gallery-preview-body')
  assert.equal(await body.evaluate((el) => getComputedStyle(el).overflowY), 'auto')
  const previous = preview().getByRole('button', { name: 'Предыдущий материал' })
  const controls = await previous.boundingBox()
  assert.ok(controls && controls.y >= panel.y && controls.y + controls.height <= panel.y + panel.height)
  await previous.click()
  const after = await preview().boundingBox()
  assert.ok(after && after.y >= header.y + header.height - 4)
  assert.ok(after.y + after.height <= 900 - 8)
})

await logCheck('visible analytics consent does not block gallery preview controls', async () => {
  await loadDesktop()
  await page.setViewportSize({ width: 1440, height: 900 })
  const hasConsent = await page.evaluate(() => Boolean(window.MiloviSchoolConsent))
  if (!hasConsent) return // No analytics integration configured in this build.
  await page.evaluate(() => window.MiloviSchoolConsent.open())
  const banner = page.locator('.prs-consent')
  await banner.waitFor({ state: 'visible' })
  await openViaHover(0)
  const bannerRect = await banner.boundingBox()
  const panelRect = await preview().boundingBox()
  const headerRect = await page.locator('header').first().boundingBox()
  assert.ok(bannerRect && panelRect && headerRect)
  assert.ok(panelRect.y >= headerRect.y + headerRect.height - 4, 'Preview overlaps the header')
  assert.ok(panelRect.y + panelRect.height <= bannerRect.y - 8, 'Preview overlaps the consent banner')
  const before = await previewTitle()
  await preview().getByRole('button', { name: 'Предыдущий материал' }).click()
  assert.notEqual(await previewTitle(), before)
})

await logCheck('persistent privacy settings never cover the preview CTA in either dock', async () => {
  await loadDesktop()
  if (!(await page.evaluate(() => Boolean(window.MiloviSchoolConsent)))) return
  const deny = page.locator('.prs-consent__deny')
  if (await deny.isVisible()) await deny.click()
  for (const [index, dock] of [[0, 'right'], [3, 'left']]) {
    // Second iteration reloads the document with the persisted choice,
    // exercising the initialization path without the first-visit dialog.
    if (index !== 0) await loadDesktop()
    const settings = page.locator('.prs-consent-settings')
    await settings.waitFor({ state: 'visible' })
    await openViaHover(index)
    const panel = preview()
    await panel.locator('.gallery-preview-image-wrap').hover({ position: { x: 12, y: 12 } })
    await page.waitForTimeout(650)
    assert.equal(await panel.getAttribute('data-dock'), dock)
    const bounds = await panel.boundingBox()
    const settingsBounds = await settings.boundingBox()
    assert.ok(bounds && settingsBounds && bounds.y + bounds.height <= settingsBounds.y - 7, JSON.stringify({ bounds, settingsBounds }))
    const read = panel.getByRole('link', { name: /Читать материал/ })
    assert.ok(await read.evaluate((node) => {
      const r = node.getBoundingClientRect()
      return [[r.left + 5, r.top + 5], [r.right - 5, r.top + 5], [r.left + 5, r.bottom - 5], [r.right - 5, r.bottom - 5]]
        .every(([x, y]) => node.contains(document.elementFromPoint(x, y)))
    }), 'Settings must not intercept any CTA corner')
    assert.ok(await settings.evaluate((node) => {
      const r = node.getBoundingClientRect()
      return node.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
    }), 'Privacy settings must remain clickable')
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'detached' })
  }
})

await logCheck('mobile privacy controls stay off content and remain accessible through navigation', async () => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  try {
    const mobile = await context.newPage()
    await mobile.goto(BASE_URL + '/', { waitUntil: 'networkidle' })
    const hasConsent = await mobile.evaluate(() => Boolean(window.MiloviSchoolConsent))
    if (!hasConsent) return // No analytics integration configured in this build.
    await mobile.evaluate(() => window.MiloviSchoolConsent.deny())
    const settings = mobile.locator('.prs-consent-settings')
    assert.equal(await settings.isVisible(), false, 'Privacy shortcut must not float above mobile content')
    const bottomSearch = mobile.locator('nav button[aria-label="Открыть поиск"]').last()
    await bottomSearch.waitFor({ state: 'visible' })
    await bottomSearch.click()
    const search = mobile.getByRole('dialog', { name: 'Поиск по материалам' })
    await search.waitFor({ state: 'visible' })
    const searchInput = search.getByRole('textbox', { name: 'Поиск материалов, шефов и техник' })
    await searchInput.fill('DKA')
    await search.getByText(/DKA: техническая карта/i).first().waitFor({ state: 'visible' })
    await searchInput.press('Escape')
    assert.equal(await searchInput.inputValue(), '', 'First Escape must clear the active query')
    await searchInput.press('Escape')
    await search.waitFor({ state: 'hidden' })

    const menuButton = mobile.locator('header button[aria-controls="mobile-navigation-menu"]')
    await menuButton.click()
    const privacyLink = mobile.getByRole('dialog', { name: 'Навигационное меню' })
      .getByRole('link', { name: 'Конфиденциальность' })
    await privacyLink.waitFor({ state: 'visible' })
    await privacyLink.click()
    await mobile.waitForURL((url) => url.pathname === '/privacy/', { waitUntil: 'domcontentloaded', timeout: 10000 })
    await mobile.getByRole('button', { name: 'Открыть настройки аналитики' }).click()
    await mobile.locator('.prs-consent').waitFor({ state: 'visible' })
  } finally {
    await context.close()
  }
})

await logCheck('no uncaught page errors occurred during interaction audit', async () => {
  assert.deepEqual(pageErrors, [])
})

await logCheck('no browser console errors occurred during interaction audit', async () => {
  assert.deepEqual(consoleErrors, [])
})

await logCheck('no same-origin network requests failed', async () => {
  assert.deepEqual(failedSameOriginRequests, [])
  // An aborted image is a browser cancellation, not proof the URL is broken.
  // Check every such URL independently (including its MIME type) so a missing
  // media file cannot turn into a false-green browser audit.
  for (const url of navigationAbortedImages) {
    const response = await desktopContext.request.get(url)
    assert.equal(response.status(), 200, `Cancelled image is unavailable: ${url}`)
    assert.match(response.headers()['content-type'] ?? '', /^image\//, `Cancelled URL is not image media: ${url}`)
  }
})

await logCheck('no same-origin responses returned HTTP 4xx/5xx', async () => {
  assert.deepEqual(badSameOriginResponses, [])
})

await desktopContext.close()
await browser.close()

console.log(`\nGallery browser audit completed: ${checkNumber - failures.length}/${checkNumber} checks passed.`)

if (failures.length > 0) {
  console.error('\nFailures:')
  for (const failure of failures) {
    console.error(`- [${failure.label}] ${failure.name}\n${failure.message}`)
  }
  process.exit(1)
}
