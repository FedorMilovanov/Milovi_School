import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'

const BASE_URL = (process.env.BASE_URL ?? 'http://127.0.0.1:4321').replace(/\/$/, '')
const OUTPUT_DIR = path.resolve(process.env.VISUAL_QA_DIR ?? 'artifacts/visual-qa')
const passed = []
const failures = []
let number = 0

await fs.mkdir(OUTPUT_DIR, { recursive: true })

async function check(name, task) {
  number += 1
  const id = String(number).padStart(2, '0')
  try {
    await task()
    passed.push({ id, name })
    console.log(`✓ [${id}] ${name}`)
  } catch (error) {
    const message = error instanceof Error ? error.stack ?? error.message : String(error)
    failures.push({ id, name, message })
    console.error(`✗ [${id}] ${name}\n${message}`)
  }
}

async function observedPage(browser, options) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  const telemetry = { console: [], page: [], requests: [], responses: [] }

  page.on('console', (message) => {
    if (message.type() === 'error') telemetry.console.push(message.text())
  })
  page.on('pageerror', (error) => telemetry.page.push(error.message))
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(BASE_URL)) {
      telemetry.requests.push(`${request.method()} ${request.url()} :: ${request.failure()?.errorText ?? 'unknown'}`)
    }
  })
  page.on('response', (response) => {
    if (response.url().startsWith(BASE_URL) && response.status() >= 400) {
      telemetry.responses.push(`${response.status()} ${response.url()}`)
    }
  })

  return { context, page, telemetry }
}

function overlapArea(a, b) {
  const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x))
  const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
  return width * height
}

async function assertNoHorizontalOverflow(page) {
  const state = await page.evaluate(() => ({
    scrollWidth: globalThis.document.documentElement.scrollWidth,
    clientWidth: globalThis.document.documentElement.clientWidth,
  }))
  assert.ok(state.scrollWidth <= state.clientWidth + 2, JSON.stringify(state))
}

async function assertMediaDecode(page) {
  const images = page.locator('.canon-work-image')
  for (let index = 0; index < await images.count(); index += 1) {
    await images.nth(index).scrollIntoViewIfNeeded()
  }
  await page.waitForTimeout(500)
  const broken = await images.evaluateAll((nodes) => nodes
    .filter((image) => image.naturalWidth === 0 || image.naturalHeight === 0)
    .map((image) => image.getAttribute('src') || '(missing src)'))
  assert.deepEqual(broken, [])
}

async function prefetchCount(page, pathname) {
  return page.evaluate((expectedPath) => Array.from(globalThis.document.querySelectorAll('link[rel="prefetch"]'))
    .filter((link) => {
      try {
        return new globalThis.URL(link.href, globalThis.location.href).pathname === expectedPath
      } catch {
        return false
      }
    }).length, pathname)
}

async function assertTelemetry(name, telemetry) {
  await check(`${name}: no uncaught JavaScript errors`, async () => assert.deepEqual(telemetry.page, []))
  await check(`${name}: no browser console errors`, async () => assert.deepEqual(telemetry.console, []))
  await check(`${name}: no same-origin request failures`, async () => assert.deepEqual(telemetry.requests, []))
  await check(`${name}: no same-origin HTTP 4xx or 5xx`, async () => assert.deepEqual(telemetry.responses, []))
}

const browser = await chromium.launch({ headless: true })

const desktop = await observedPage(browser, {
  viewport: { width: 1440, height: 1000 },
  colorScheme: 'dark',
  reducedMotion: 'no-preference',
})

const desktopResponse = await desktop.page.goto(`${BASE_URL}/canon/`, { waitUntil: 'networkidle' })
await desktop.page.waitForTimeout(500)

await check('desktop: Canon route returns HTTP 200', async () => assert.equal(desktopResponse?.status(), 200))
await check('desktop: exactly 15 Canon works render', async () => assert.equal(await desktop.page.locator('.canon-work').count(), 15))
await check('desktop: exactly three acts render', async () => assert.equal(await desktop.page.locator('.canon-act').count(), 3))
await check('desktop: every act contains five works', async () => {
  const counts = await desktop.page.locator('.canon-act').evaluateAll((acts) => acts.map((act) => act.querySelectorAll('.canon-work').length))
  assert.deepEqual(counts, [5, 5, 5])
})
await check('desktop: Canon index exposes 15 unique destinations', async () => {
  const hrefs = await desktop.page.locator('.canon-index-link').evaluateAll((links) => links.map((link) => link.getAttribute('href')).filter(Boolean))
  assert.equal(hrefs.length, 15)
  assert.equal(new Set(hrefs).size, 15)
})
await check('desktop: act rail stays hidden before exhibition acts', async () => assert.equal(await desktop.page.locator('.canon-act-rail:visible').count(), 0))
await check('desktop: page has no horizontal overflow', async () => assertNoHorizontalOverflow(desktop.page))
await check('desktop: all real Canon media decode', async () => assertMediaDecode(desktop.page))
await check('desktop: work grid resolves explicit columns and rows', async () => {
  const placements = await desktop.page.locator('.canon-work').evaluateAll((works) => works.map((work) => {
    const style = globalThis.getComputedStyle(work)
    return {
      columnStart: style.gridColumnStart,
      columnEnd: style.gridColumnEnd,
      rowStart: style.gridRowStart,
    }
  }))
  assert.equal(placements.length, 15)
  for (const placement of placements) {
    assert.match(placement.columnStart, /^\d+$/, JSON.stringify(placement))
    assert.match(placement.columnEnd, /^(?:span\s+)?\d+$/, JSON.stringify(placement))
    assert.match(placement.rowStart, /^[12]$/, JSON.stringify(placement))
  }
})
await check('desktop: works do not geometrically overlap inside an act', async () => {
  const acts = desktop.page.locator('.canon-act')
  for (let actIndex = 0; actIndex < await acts.count(); actIndex += 1) {
    const boxes = await acts.nth(actIndex).locator('.canon-work').evaluateAll((works) => works.map((work) => work.getBoundingClientRect().toJSON()))
    for (let left = 0; left < boxes.length; left += 1) {
      for (let right = left + 1; right < boxes.length; right += 1) {
        assert.ok(overlapArea(boxes[left], boxes[right]) <= 4, JSON.stringify({ actIndex, left, right, boxes: [boxes[left], boxes[right]] }))
      }
    }
  }
})
await check('desktop: work titles and supporting text share one optical axis', async () => {
  const offsets = await desktop.page.locator('.canon-work').evaluateAll((works) => works.map((work) => {
    const title = work.querySelector('.canon-work-name').getBoundingClientRect().left
    const children = [...work.querySelectorAll('.canon-work-curator, .canon-work-dossier, .canon-work-techniques, .canon-work-footer-row')]
    return children.map((child) => Math.abs(child.getBoundingClientRect().left - title))
  }))
  assert.ok(offsets.every((values) => values.length > 0 && values.every((offset) => offset <= 2)), JSON.stringify(offsets))
})
await check('desktop: equal Territoire cards share one closing baseline', async () => {
  await desktop.page.evaluate(() => globalThis.document.fonts.ready)
  const peers = desktop.page.locator('#canon-act-territoire .canon-work[data-canon-grid-row="1"]:not(.canon-work-anchor)')
  assert.equal(await peers.count(), 3)
  const geometry = await peers.evaluateAll((works) => works.map((work) => ({
    top: work.getBoundingClientRect().top,
    imageBottom: work.querySelector('.canon-work-media').getBoundingClientRect().bottom,
    footerBottom: work.querySelector('.canon-work-footer-row').getBoundingClientRect().bottom,
  })))
  for (const key of ['top', 'imageBottom', 'footerBottom']) {
    const values = geometry.map((item) => item[key])
    assert.ok(Math.max(...values) - Math.min(...values) <= 2, JSON.stringify(geometry))
  }
})
await check('desktop: all 15 works use the dedicated Canon media pack', async () => {
  const images = desktop.page.locator('.canon-work .canon-work-image')
  const catalogue = desktop.page.locator('.canon-work .canon-catalogue-plate')
  assert.equal(await images.count(), 15)
  assert.equal(await catalogue.count(), 0)
  const sources = await images.evaluateAll((nodes) => nodes.map((image) => image.getAttribute('src') || ''))
  assert.equal(new Set(sources).size, 15)
  assert.ok(sources.every((src) => src.startsWith('/images/canon-sucre/')), JSON.stringify(sources))
})
await check('desktop: dossier route prefetch appears once on hover/focus intent', async () => {
  const link = desktop.page.locator('.canon-work-link').first()
  const href = await link.getAttribute('href')
  assert.ok(href?.startsWith('/articles/'), `href=${href}`)
  const pathname = new globalThis.URL(href, BASE_URL).pathname
  assert.equal(await prefetchCount(desktop.page, pathname), 0)
  await link.hover()
  await desktop.page.waitForFunction((expectedPath) => Array.from(globalThis.document.querySelectorAll('link[rel="prefetch"]'))
    .some((node) => new globalThis.URL(node.href, globalThis.location.href).pathname === expectedPath), pathname)
  assert.equal(await prefetchCount(desktop.page, pathname), 1)
  await link.focus()
  await link.hover()
  assert.equal(await prefetchCount(desktop.page, pathname), 1)
})
await check('desktop: Technique Index has 8 rows, 15 headers and 21 active marks', async () => {
  assert.equal(await desktop.page.locator('.canon-technique-label').count(), 8)
  assert.equal(await desktop.page.locator('.canon-technique-work-head').count(), 15)
  assert.equal(await desktop.page.locator('.canon-technique-cell.is-active').count(), 21)
})
await check('desktop: Technique Index has 15 navigation links and one named keyboard scroll region', async () => {
  assert.equal(await desktop.page.locator('.canon-technique-index a').count(), 15)
  assert.equal(await desktop.page.locator('a.canon-technique-cell').count(), 0)
  assert.equal(await desktop.page.locator('.canon-technique-index [tabindex]').count(), 1)
  const region = desktop.page.getByRole('region', { name: 'Матрица техник Le Canon Sucré' })
  assert.equal(await region.getAttribute('tabindex'), '0')
  await region.focus()
  assert.equal(await region.evaluate((node) => node === globalThis.document.activeElement), true)
})
await check('desktop: Technique Index fits its own viewport without inner horizontal scrolling', async () => {
  const state = await desktop.page.locator('.canon-technique-scroll').evaluate((node) => ({
    scrollWidth: node.scrollWidth,
    clientWidth: node.clientWidth,
  }))
  assert.ok(state.scrollWidth <= state.clientWidth + 2, JSON.stringify(state))
})
await check('desktop: every Technique Index destination resolves to a Canon work', async () => {
  const result = await desktop.page.locator('.canon-technique-index a[href^="#canon-"]').evaluateAll((links) => links.map((link) => ({
    href: link.getAttribute('href'),
    exists: Boolean(globalThis.document.querySelector(link.getAttribute('href') || '__missing__')),
  })))
  assert.equal(result.length, 15)
  assert.ok(result.every((item) => item.exists), JSON.stringify(result.filter((item) => !item.exists)))
})

await desktop.page.evaluate(() => globalThis.scrollTo({ top: 0, left: 0, behavior: 'auto' }))
await desktop.page.waitForTimeout(200)
await check('desktop: hero evidence is captured from page top', async () => {
  assert.ok(await desktop.page.evaluate(() => globalThis.scrollY <= 2))
})
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-desktop-hero.png'), fullPage: false })

await desktop.page.locator('#canon-act-forme').scrollIntoViewIfNeeded()
await desktop.page.waitForTimeout(350)
await check('desktop: act rail stays hidden at 1440 to preserve the content gutter', async () => assert.equal(await desktop.page.locator('.canon-act-rail:visible').count(), 0))
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-desktop-forme.png'), fullPage: false })

await desktop.page.locator('#canon-act-signature').scrollIntoViewIfNeeded()
await desktop.page.waitForTimeout(350)
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-desktop-signature.png'), fullPage: false })

await desktop.page.locator('#canon-act-territoire').scrollIntoViewIfNeeded()
await desktop.page.waitForTimeout(350)
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-desktop-territoire.png'), fullPage: false })

await desktop.page.locator('.canon-technique-index').scrollIntoViewIfNeeded()
await desktop.page.waitForTimeout(350)
await check('desktop: act rail remains absent when Technique Index becomes the reading context', async () => assert.equal(await desktop.page.locator('.canon-act-rail:visible').count(), 0))
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-desktop-technique.png'), fullPage: false })

await check('desktop: homepage gateway prefetches /canon/ once on user intent', async () => {
  await desktop.page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
  const gateway = desktop.page.locator('a.canon-gateway[href="/canon/"]')
  await gateway.scrollIntoViewIfNeeded()
  assert.equal(await prefetchCount(desktop.page, '/canon/'), 0)
  await gateway.hover()
  await desktop.page.waitForFunction(() => Array.from(globalThis.document.querySelectorAll('link[rel="prefetch"]'))
    .some((node) => new globalThis.URL(node.href, globalThis.location.href).pathname === '/canon/'))
  assert.equal(await prefetchCount(desktop.page, '/canon/'), 1)
  await gateway.focus()
  await gateway.hover()
  assert.equal(await prefetchCount(desktop.page, '/canon/'), 1)
  await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-home-gateway.png'), fullPage: false })
})

const wide = await observedPage(browser, {
  viewport: { width: 1680, height: 1000 },
  colorScheme: 'dark',
  reducedMotion: 'no-preference',
})
await wide.page.goto(`${BASE_URL}/canon/`, { waitUntil: 'networkidle' })
await wide.page.locator('#canon-act-forme').scrollIntoViewIfNeeded()
await wide.page.waitForTimeout(350)
await check('wide desktop: contextual act rail appears only when a safe outer gutter exists', async () => {
  const rail = wide.page.locator('.canon-act-rail:visible')
  assert.equal(await rail.count(), 1)
  assert.equal(await rail.locator('a').count(), 3)
  assert.equal(await rail.locator('.canon-act-rail-name').count(), 0)
})
await check('wide desktop: act rail does not overlap Canon works', async () => {
  const railBox = await wide.page.locator('.canon-act-rail:visible').boundingBox()
  const workBoxes = await wide.page.locator('#canon-act-forme .canon-work').evaluateAll((works) => works.map((work) => work.getBoundingClientRect().toJSON()))
  assert.ok(railBox)
  assert.ok(workBoxes.every((box) => overlapArea(railBox, box) <= 1), JSON.stringify({ railBox, workBoxes }))
})
await check('wide desktop: page has no horizontal overflow', async () => assertNoHorizontalOverflow(wide.page))
await wide.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-wide-rail.png'), fullPage: false })

const mobile = await observedPage(browser, {
  viewport: { width: 390, height: 844 },
  colorScheme: 'dark',
  reducedMotion: 'no-preference',
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 1,
})
const mobileResponse = await mobile.page.goto(`${BASE_URL}/canon/`, { waitUntil: 'networkidle' })
await mobile.page.waitForTimeout(450)

await check('mobile: Canon route returns HTTP 200', async () => assert.equal(mobileResponse?.status(), 200))
await check('mobile: page has no horizontal overflow', async () => assertNoHorizontalOverflow(mobile.page))
await check('mobile: all 15 works remain present', async () => assert.equal(await mobile.page.locator('.canon-work').count(), 15))
await check('mobile: desktop act rail remains hidden', async () => {
  await mobile.page.locator('#canon-act-forme').scrollIntoViewIfNeeded()
  await mobile.page.waitForTimeout(250)
  assert.equal(await mobile.page.locator('.canon-act-rail:visible').count(), 0)
})
await check('mobile: work layout collapses to one column', async () => {
  const boxes = await mobile.page.locator('#canon-act-forme .canon-work').evaluateAll((works) => works.slice(0, 3).map((work) => work.getBoundingClientRect().toJSON()))
  assert.equal(boxes.length, 3)
  const widths = boxes.map((box) => box.width)
  assert.ok(Math.max(...widths) - Math.min(...widths) <= 2, JSON.stringify(boxes))
  assert.ok(boxes[1].top >= boxes[0].bottom - 2, JSON.stringify(boxes))
  assert.ok(boxes[2].top >= boxes[1].bottom - 2, JSON.stringify(boxes))
})
await check('mobile: Canon index collapses to one column', async () => {
  const boxes = await mobile.page.locator('.canon-index-link').evaluateAll((links) => links.slice(0, 3).map((link) => link.getBoundingClientRect().toJSON()))
  assert.equal(boxes.length, 3)
  assert.ok(boxes[1].top >= boxes[0].bottom - 2, JSON.stringify(boxes))
  assert.ok(boxes[2].top >= boxes[1].bottom - 2, JSON.stringify(boxes))
})
await check('mobile: all real Canon media decode', async () => assertMediaDecode(mobile.page))
await check('mobile: Technique Index uses contained horizontal scrolling', async () => {
  const state = await mobile.page.locator('.canon-technique-scroll').evaluate((node) => ({
    scrollWidth: node.scrollWidth,
    clientWidth: node.clientWidth,
    before: node.scrollLeft,
  }))
  assert.ok(state.scrollWidth > state.clientWidth + 100, JSON.stringify(state))
  await mobile.page.locator('.canon-technique-scroll').evaluate((node) => { node.scrollLeft = 180 })
  const after = await mobile.page.locator('.canon-technique-scroll').evaluate((node) => node.scrollLeft)
  assert.ok(after > 100, `scrollLeft=${after}`)
  const scroll = mobile.page.locator('.canon-technique-scroll')
  const stickyState = await scroll.evaluate((node) => {
    const left = node.getBoundingClientRect().left
    const labels = [...node.querySelectorAll('.canon-technique-corner, .canon-technique-label')]
    return labels.map((label) => ({
      offset: label.getBoundingClientRect().left - left,
      position: globalThis.getComputedStyle(label).position,
      scrollWidth: label.scrollWidth,
      clientWidth: label.clientWidth,
    }))
  })
  assert.ok(stickyState.length > 1)
  assert.ok(stickyState.every((label) => label.position === 'sticky' && Math.abs(label.offset) <= 2 && label.scrollWidth <= label.clientWidth + 2), JSON.stringify(stickyState))
  await scroll.evaluate((node) => { node.scrollLeft = node.scrollWidth })
  const endState = await scroll.evaluate((node) => {
    const bounds = node.getBoundingClientRect()
    const last = node.querySelector('.canon-technique-work-head:last-of-type')
    const label = node.querySelector('.canon-technique-label')
    return {
      lastRight: last?.getBoundingClientRect().right,
      right: bounds.right,
      labelLeft: label?.getBoundingClientRect().left,
      left: bounds.left,
    }
  })
  assert.ok(endState.lastRight !== undefined && Math.abs(endState.lastRight - endState.right) <= 2, JSON.stringify(endState))
  assert.ok(Math.abs(endState.labelLeft - endState.left) <= 2, JSON.stringify(endState))
  await scroll.evaluate((node) => { node.scrollLeft = 180 })
  await assertNoHorizontalOverflow(mobile.page)
})

await mobile.page.locator('#canon-act-forme').scrollIntoViewIfNeeded()
await mobile.page.waitForTimeout(250)
await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-mobile.png'), fullPage: false })
await mobile.page.locator('.canon-technique-index').scrollIntoViewIfNeeded()
await mobile.page.waitForTimeout(250)
await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-mobile-technique.png'), fullPage: false })
await check('mobile: capture clean Technique Index after actual consent choice', async () => {
  const panel = mobile.page.locator('.prs-consent:visible')
  if (await panel.count()) {
    const backToTop = mobile.page.locator('.secondary-floating-chrome')
    await backToTop.waitFor({ state: 'attached', timeout: 5000 })
    assert.equal(await backToTop.isVisible(), false, 'Pending consent must suppress competing secondary floating chrome')
    await panel.getByRole('button', { name: 'Без аналитики' }).click()
    await panel.waitFor({ state: 'hidden' })
    await backToTop.waitFor({ state: 'visible', timeout: 5000 })
  }
  const scroll = mobile.page.locator('.canon-technique-scroll')
  await scroll.evaluate((node) => {
    if (globalThis.document.activeElement instanceof globalThis.HTMLElement) globalThis.document.activeElement.blur()
    node.scrollLeft = 180
    node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  })
  await mobile.page.evaluate(() => globalThis.document.fonts.ready)
  await mobile.page.waitForTimeout(250)
  await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'canon-mobile-technique-clean.png'), fullPage: false })
})

const reduced = await observedPage(browser, {
  viewport: { width: 1024, height: 900 },
  colorScheme: 'dark',
  reducedMotion: 'reduce',
})
await reduced.page.goto(`${BASE_URL}/canon/`, { waitUntil: 'networkidle' })
await reduced.page.waitForTimeout(300)
await check('reduced motion: all Canon works remain fully visible', async () => {
  const opacity = await reduced.page.locator('.canon-work').evaluateAll((works) => works.map((work) => Number.parseFloat(globalThis.getComputedStyle(work).opacity)))
  assert.equal(opacity.length, 15)
  assert.ok(opacity.every((value) => value >= 0.99), JSON.stringify(opacity))
})
await check('reduced motion: page has no horizontal overflow', async () => assertNoHorizontalOverflow(reduced.page))

await assertTelemetry('desktop Canon + gateway', desktop.telemetry)
await assertTelemetry('wide desktop Canon', wide.telemetry)
await assertTelemetry('mobile Canon', mobile.telemetry)
await assertTelemetry('reduced-motion Canon', reduced.telemetry)

const report = {
  baseUrl: BASE_URL,
  checks: number,
  passed: passed.length,
  failed: failures.length,
  screenshots: [
    'canon-desktop-hero.png',
    'canon-desktop-forme.png',
    'canon-desktop-signature.png',
    'canon-desktop-territoire.png',
    'canon-desktop-technique.png',
    'canon-home-gateway.png',
    'canon-wide-rail.png',
    'canon-mobile.png',
    'canon-mobile-technique.png',
  ],
  failures,
}
await fs.writeFile(path.join(OUTPUT_DIR, 'canon-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8')

await Promise.all([desktop.context.close(), wide.context.close(), mobile.context.close(), reduced.context.close()])
await browser.close()

if (failures.length > 0) {
  console.error(`\nCanon visual QA failed: ${passed.length}/${number} checks passed.`)
  process.exitCode = 1
} else {
  console.log(`\nCanon visual QA completed: ${passed.length}/${number} checks passed.`)
}
