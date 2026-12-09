import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'

const BASE_URL = (process.env.BASE_URL ?? 'http://127.0.0.1:4321').replace(/\/$/, '')
const OUTPUT_DIR = path.resolve(process.env.VISUAL_QA_DIR ?? 'artifacts/visual-qa')
const passed = []
const failures = []
let number = 0

await fs.rm(OUTPUT_DIR, { recursive: true, force: true })
await fs.mkdir(OUTPUT_DIR, { recursive: true })

async function check(name, task) {
  number += 1
  const id = String(number).padStart(3, '0')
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

function assertInside(box, width, height, tolerance = 2) {
  assert.ok(box, 'missing bounding box')
  assert.ok(box.x >= -tolerance, JSON.stringify(box))
  assert.ok(box.y >= -tolerance, JSON.stringify(box))
  assert.ok(box.x + box.width <= width + tolerance, JSON.stringify(box))
  assert.ok(box.y + box.height <= height + tolerance, JSON.stringify(box))
}

async function inspect(page) {
  return page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id).filter(Boolean)
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      duplicates: [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))],
    }
  })
}

async function brokenVisibleImages(page) {
  return page.locator('img:visible').evaluateAll(async (images) => {
    await Promise.all(images.map(async (image) => {
      if (image.complete) return
      await new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true })
        image.addEventListener('error', resolve, { once: true })
        setTimeout(resolve, 2500)
      })
    }))
    return images
      .filter((image) => image.naturalWidth === 0 || image.naturalHeight === 0)
      .map((image) => image.getAttribute('src') || '(missing src)')
  })
}

// Touch contexts can receive a synthetic mouse hover in Playwright. Check
// the actual visual properties rather than only the absence of the preview.
async function assertTouchCardAppearance(page, card, slug) {
  assert.equal(await page.evaluate(() => globalThis.matchMedia('(hover: none) and (pointer: coarse)').matches), true)
  const appearance = () => card.evaluate((node) => {
    const root = getComputedStyle(node)
    const overlay = getComputedStyle(node.querySelector('.cat-overlay-lux'))
    const image = getComputedStyle(node.querySelector('.cat-card-img-lux'))
    const blur = getComputedStyle(node.querySelector('.cat-card-img-wrap-lux'), '::after')
    return { border: root.borderColor, shadow: root.boxShadow, background: overlay.backgroundImage,
      opacity: image.opacity, filter: image.filter, transform: image.transform,
      blurContent: blur.content, blurFilter: blur.filter, blurWillChange: blur.willChange,
      blurBackground: blur.backgroundImage }
  })
  await page.mouse.move(5, 5)
  await card.locator('img').evaluate((image) => image.decode())
  await page.waitForTimeout(900)
  const resting = await appearance()
  assert.equal(resting.blurContent, 'none', 'Touch devices must not allocate the invisible hover duplicate')
  assert.equal(resting.blurFilter, 'none')
  assert.equal(resting.blurWillChange, 'auto')
  assert.equal(resting.blurBackground, 'none')
  await page.screenshot({ path: path.join(OUTPUT_DIR, `materials-${slug}-resting.png`), fullPage: false })
  await card.hover()
  await page.waitForTimeout(900)
  assert.deepEqual(await appearance(), resting, 'Synthetic hover must not darken or frame a coarse-pointer card')
  assert.equal(await page.locator('#gallery-preview').count(), 0)
}

const browser = await chromium.launch({ headless: true })

async function observedPage(options) {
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

const desktop = await observedPage({
  viewport: { width: 1440, height: 1000 },
  colorScheme: 'dark',
  reducedMotion: 'no-preference',
})

const routes = [
  ['home', '/'],
  ['materials', '/materials/'],
  ['article', '/articles/recipe-kouglof/'],
  ['about', '/about/'],
  ['methodology', '/methodology/'],
  ['sources', '/sources/'],
  ['corrections', '/corrections/'],
  ['editorial-policy', '/editorial-policy/'],
  ['privacy', '/privacy/'],
]

for (const [slug, route] of routes) {
  const response = await desktop.page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' })
  await desktop.page.waitForTimeout(250)

  await check(`${slug}: HTTP 200`, async () => assert.equal(response?.status(), 200))
  await check(`${slug}: document language is ru`, async () => assert.equal(await desktop.page.locator('html').getAttribute('lang'), 'ru'))
  await check(`${slug}: one visible main landmark`, async () => assert.equal(await desktop.page.locator('main:visible').count(), 1))
  await check(`${slug}: one visible non-empty h1`, async () => {
    const heading = desktop.page.locator('h1:visible')
    assert.equal(await heading.count(), 1)
    assert.ok((await heading.innerText()).trim().length > 2)
  })
  await check(`${slug}: no horizontal overflow`, async () => {
    const state = await inspect(desktop.page)
    assert.ok(state.scrollWidth <= state.clientWidth + 2, JSON.stringify(state))
  })
  await check(`${slug}: no duplicate ids`, async () => assert.deepEqual((await inspect(desktop.page)).duplicates, []))
  await check(`${slug}: visible images decode`, async () => assert.deepEqual(await brokenVisibleImages(desktop.page), []))
  await check(`${slug}: unique title and canonical`, async () => {
    assert.equal(await desktop.page.locator('head > title').count(), 1)
    assert.ok((await desktop.page.title()).trim().length > 8)
    assert.equal(await desktop.page.locator('head link[rel="canonical"]').count(), 1)
  })
}

await desktop.page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
await desktop.page.waitForTimeout(1400)
const desktopBanner = desktop.page.getByRole('banner')

await check('home desktop: decorative cursor stays hidden until first pointer input', async () => {
  const aim = desktop.page.locator('#cursorAim')
  const canvas = desktop.page.locator('#cursorCanvas')
  assert.equal(await aim.count(), 1)
  assert.equal(await aim.isVisible(), false)
  assert.equal(await canvas.isVisible(), false)
  assert.equal(await desktop.page.locator('html').evaluate((element) => element.classList.contains('cursor-effects-enabled')), false)
  await desktop.page.mouse.move(100, 100)
  await aim.waitFor({ state: 'visible', timeout: 5000 })
  const box = await aim.boundingBox()
  assert.ok(box && Math.abs(box.x + box.width / 2 - 100) <= 2 && Math.abs(box.y + box.height / 2 - 100) <= 2, JSON.stringify(box))
})

await check('home desktop: banner stays inside viewport', async () => assertInside(await desktopBanner.boundingBox(), 1440, 1000))
await check('home desktop: logo loads at declared visual size', async () => {
  const logo = desktopBanner.locator('img[alt="Patisserie Russe"]')
  const dimensions = await logo.evaluate((image) => ({
    naturalWidth: image.naturalWidth,
    naturalHeight: image.naturalHeight,
    width: image.getBoundingClientRect().width,
    height: image.getBoundingClientRect().height,
  }))
  assert.ok(dimensions.naturalWidth > 0 && dimensions.naturalHeight > 0)
  assert.ok(dimensions.width >= 40 && dimensions.height >= 40, JSON.stringify(dimensions))
})
await check('home desktop: four main navigation links are visible', async () => {
  const nav = desktopBanner.locator('nav:visible')
  for (const label of ['Главная', 'Архив', 'Галерея', 'О проекте']) {
    assert.ok(await nav.getByRole('link', { name: label, exact: true }).isVisible())
  }
})
await check('home desktop: hero title has display scale', async () => {
  const size = await desktop.page.locator('#hero h1').evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))
  assert.ok(size >= 56, `font-size=${size}`)
})
await check('home desktop: hero description is fully visible', async () => {
  const paragraph = desktop.page.locator('#hero .hero-text > div p').first()
  const state = await paragraph.evaluate((element) => ({
    opacity: Number.parseFloat(element.parentElement ? getComputedStyle(element.parentElement).opacity : '1'),
    textLength: element.textContent?.trim().length ?? 0,
  }))
  assert.ok(state.opacity >= 0.99, JSON.stringify(state))
  assert.ok(state.textLength > 80, JSON.stringify(state))
})
await check('home desktop: both hero calls to action are visible', async () => {
  assert.ok(await desktop.page.getByRole('link', { name: 'Открыть архив', exact: true }).isVisible())
  assert.ok(await desktop.page.getByRole('link', { name: /Milovi Cake/ }).last().isVisible())
})
await check('home desktop: theme toggle changes document class', async () => {
  const toggle = desktopBanner.getByRole('button', { name: /Переключить на (светлую|тёмную) тему/ })
  const before = await desktop.page.locator('html').getAttribute('class')
  const heroLetter = desktop.page.locator('#hero .hero-line-2 .luxury-letter').first()
  const beforeColor = await heroLetter.evaluate((element) => getComputedStyle(element).color)
  await toggle.click()
  assert.notEqual(await desktop.page.locator('html').getAttribute('class'), before)
  await desktop.page.waitForFunction((color) => {
    const letter = document.querySelector('#hero .hero-line-2 .luxury-letter')
    return letter && getComputedStyle(letter).color === color
  }, beforeColor, { timeout: 5000 })
})
await check('home desktop: theme toggle changes theme-color', async () => {
  const toggle = desktopBanner.getByRole('button', { name: /Переключить на (светлую|тёмную) тему/ })
  const before = await desktop.page.locator('#theme-color-meta').getAttribute('content')
  await toggle.click()
  assert.notEqual(await desktop.page.locator('#theme-color-meta').getAttribute('content'), before)
})
await check('home desktop: search opens command palette', async () => {
  await desktopBanner.getByRole('button', { name: 'Открыть поиск' }).click()
  await desktop.page.getByRole('dialog', { name: 'Поиск по материалам' }).waitFor({ state: 'visible' })
})
await check('home desktop: search input receives focus', async () => {
  const input = desktop.page.getByRole('dialog', { name: 'Поиск по материалам' }).getByRole('textbox')
  assert.equal(await input.evaluate((element) => document.activeElement === element), true)
})
await check('home desktop: real query returns relevant results', async () => {
  const dialog = desktop.page.getByRole('dialog', { name: 'Поиск по материалам' })
  await dialog.getByRole('textbox').fill('круассан')
  await desktop.page.waitForTimeout(350)
  assert.match((await dialog.innerText()).toLowerCase(), /круассан|croissant/)
})
await check('home desktop: first Escape clears populated query', async () => {
  const dialog = desktop.page.getByRole('dialog', { name: 'Поиск по материалам' })
  const input = dialog.getByRole('textbox')
  await desktop.page.keyboard.press('Escape')
  await desktop.page.waitForTimeout(100)
  assert.equal(await input.inputValue(), '')
  assert.ok(await dialog.isVisible())
})
await check('home desktop: second Escape closes empty palette', async () => {
  const dialog = desktop.page.getByRole('dialog', { name: 'Поиск по материалам' })
  await desktop.page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
})
await check('home desktop: gallery navigation reaches materials', async () => {
  await desktopBanner.locator('nav').getByRole('link', { name: 'Галерея', exact: true }).click()
  await desktop.page.waitForURL((url) => url.pathname === '/materials/')
})

await desktop.page.goto(`${BASE_URL}/materials/`, { waitUntil: 'networkidle' })
await desktop.page.waitForTimeout(350)
const desktopCards = desktop.page.locator('.cat-img-card-lux')

await check('materials desktop: at least 150 cards render', async () => assert.ok(await desktopCards.count() >= 150))
await check('materials desktop: first row has at least three columns', async () => {
  const columns = await desktopCards.evaluateAll((cards) => {
    const top = Math.round(cards[0].getBoundingClientRect().top)
    return cards.slice(0, 8).filter((card) => Math.abs(Math.round(card.getBoundingClientRect().top) - top) <= 2).length
  })
  assert.ok(columns >= 3, `columns=${columns}`)
})
await check('materials desktop: first-row cards have consistent width', async () => {
  const widths = await desktopCards.evaluateAll((cards) => cards.slice(0, 4).map((card) => card.getBoundingClientRect().width))
  assert.ok(Math.max(...widths) - Math.min(...widths) <= 2, JSON.stringify(widths))
})
await check('materials desktop: card article links are unique', async () => {
  const hrefs = await desktopCards.evaluateAll((cards) => cards.map((card) => card.getAttribute('href')).filter(Boolean))
  assert.equal(new Set(hrefs).size, hrefs.length)
})
await check('materials desktop: each decorative card arrow is excluded from accessibility and is not interactive', async () => {
  const states = await desktopCards.evaluateAll((cards) => cards.map((card) => {
    const arrows = card.querySelectorAll('.gallery-card-arrow')
    const arrow = arrows[0]
    return arrows.length === 1 && arrow.getAttribute('aria-hidden') === 'true' &&
      !arrow.matches('a, button, [tabindex], [role="button"]') &&
      !arrow.querySelector('a, button, [tabindex], [role="button"]')
  }))
  assert.ok(states.length > 0 && states.every(Boolean), JSON.stringify(states))
})
await check('materials desktop: first twelve card images decode', async () => {
  for (let index = 0; index < 12; index += 1) await desktopCards.nth(index).scrollIntoViewIfNeeded()
  await desktop.page.waitForTimeout(500)
  assert.equal(await desktopCards.locator('img').evaluateAll((images) => images.slice(0, 12).filter((image) => image.naturalWidth === 0).length), 0)
})
await check('materials desktop: fine-pointer hover retains the original blurred art layer', async () => {
  const state = await desktopCards.first().evaluate((node) => {
    const blur = getComputedStyle(node.querySelector('.cat-card-img-wrap-lux'), '::after')
    return { capable: window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)').matches,
      content: blur.content, filter: blur.filter, willChange: blur.willChange, background: blur.backgroundImage }
  })
  assert.equal(state.capable, true)
  assert.notEqual(state.content, 'none')
  assert.ok(state.filter.includes('blur(40px)'), JSON.stringify(state))
  assert.ok(state.willChange.includes('filter') && state.background !== 'none', JSON.stringify(state))
})
await check('materials desktop: deliberate hover opens one preview', async () => {
  await desktopCards.first().scrollIntoViewIfNeeded()
  await desktop.page.mouse.move(5, 5)
  await desktopCards.first().hover()
  await desktop.page.waitForTimeout(430)
  assert.equal(await desktop.page.locator('#gallery-preview:visible').count(), 1)
})
await check('materials desktop: preview stays inside viewport', async () => assertInside(await desktop.page.locator('#gallery-preview').boundingBox(), 1440, 1000))
await check('materials desktop: next button changes preview material', async () => {
  const preview = desktop.page.locator('#gallery-preview')
  const before = (await preview.locator('h2').innerText()).trim()
  await preview.getByRole('button', { name: 'Следующий материал' }).click()
  assert.notEqual((await preview.locator('h2').innerText()).trim(), before)
})
await check('materials desktop: read action points to an article', async () => {
  const href = await desktop.page.locator('#gallery-preview').getByRole('link', { name: /Читать материал/ }).getAttribute('href')
  assert.ok(href && /^\/articles\/[^/]+\/$/.test(href), href ?? 'missing href')
})
// Keep the immediate post-switch frame: it can expose a genuine loading flash.
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'materials-desktop-preview-transition.png'), fullPage: false })
await check('materials desktop: switched preview image decodes and transition settles', async () => {
  const preview = desktop.page.locator('#gallery-preview')
  await desktop.page.waitForFunction(() => {
    const panel = document.querySelector('#gallery-preview')
    const image = panel?.querySelector('img.gallery-preview-image')
    if (!panel || !image || !image.complete || !image.naturalWidth || !image.naturalHeight) return false
    return !panel.getAnimations({ subtree: true }).some((animation) => animation.playState === 'running' || animation.pending)
  }, null, { timeout: 5000 })
  const image = preview.locator('img.gallery-preview-image')
  await image.evaluate((element) => element.decode())
  const href = await preview.getByRole('link', { name: /Читать материал/ }).getAttribute('href')
  const matchingCard = await desktopCards.evaluateAll((cards, target) => {
    const card = cards.find((element) => element.getAttribute('href') === target)
    return card?.querySelector('img')?.getAttribute('src') ?? null
  }, href)
  assert.ok(matchingCard, 'Preview read action has no corresponding gallery card')
  assert.equal(await image.getAttribute('src'), matchingCard, 'Preview image does not match the selected article')
})
await check('materials desktop: switched full heading fits the initial preview body', async () => {
  const panel = desktop.page.locator('#gallery-preview')
  const geometry = await panel.evaluate((node) => {
    const body = node.querySelector('.gallery-preview-body')
    const heading = node.querySelector('h2')
    const rect = body.getBoundingClientRect()
    const title = heading.getBoundingClientRect()
    return { top: title.top - rect.top, bottom: rect.bottom - title.bottom, scrollTop: body.scrollTop, text: heading.textContent }
  })
  assert.ok(geometry.text.trim().length > 0)
  assert.ok(geometry.top >= -1 && geometry.bottom >= -1 && geometry.scrollTop <= 1, JSON.stringify(geometry))
})
await check('materials desktop: preview controls and metadata are legible, with reachable scroll content', async () => {
  const panel = desktop.page.locator('#gallery-preview')
  const controls = panel.locator('button, a.gallery-preview-read')
  const dimensions = await controls.evaluateAll((nodes) => nodes.map((node) => ({
    height: node.getBoundingClientRect().height,
    font: parseFloat(getComputedStyle(node).fontSize),
    radius: parseFloat(getComputedStyle(node).borderRadius),
    border: parseFloat(getComputedStyle(node).borderTopWidth)
  })))
  assert.equal(dimensions.length, 4)
  assert.ok(dimensions.every((item) => item.height >= 44 && item.font >= 12 && item.radius === 6 && item.border === 1), JSON.stringify(dimensions))
  const body = panel.locator('.gallery-preview-body')
  const before = await panel.locator('.gallery-preview-actions').boundingBox()
  await body.evaluate((node) => { node.scrollTop = node.scrollHeight })
  const bottom = await body.evaluate((node) => {
    const last = node.lastElementChild
    return { end: last.getBoundingClientRect().bottom, visibleEnd: node.getBoundingClientRect().bottom }
  })
  assert.ok(bottom.end <= bottom.visibleEnd + 1, JSON.stringify(bottom))
  const after = await panel.locator('.gallery-preview-actions').boundingBox()
  assert.ok(before && after && Math.abs(before.y - after.y) <= 1, JSON.stringify({ before, after }))
  await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'materials-desktop-preview-scroll-end.png'), fullPage: false })
  await body.evaluate((node) => { node.scrollTop = 0 })
})
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'materials-desktop-preview.png'), fullPage: false })
await check('materials desktop: decorative bow leaves read action unobstructed', async () => {
  const panel = desktop.page.locator('#gallery-preview')
  const bow = panel.locator('.gallery-preview-bow')
  const read = panel.getByRole('link', { name: /Читать материал/ })
  const arrow = read.locator('.gallery-preview-read-arrow')
  const hat = read.locator('.gallery-preview-read-hat')
  const hatBox = await hat.boundingBox()
  assert.ok(hatBox && hatBox.width >= 20 && hatBox.height >= 20, 'Chef hat must remain legible')
  assert.equal(await hat.getAttribute('aria-hidden'), 'true')
  assert.equal(await hat.getAttribute('focusable'), 'false')
  assert.ok(await hat.evaluate((svg) => {
    const bounds = svg.getBBox()
    return bounds.x >= 1 && bounds.y >= 1 && bounds.x + bounds.width <= 23 && bounds.y + bounds.height <= 23
  }), 'Chef hat contour must remain inside its viewBox')
  const [b, a, r] = await Promise.all([bow.boundingBox(), arrow.boundingBox(), read.boundingBox()])
  assert.ok(b && a && r)
  assert.ok(b.y + b.height / 2 <= r.y + 1, 'Bow must sit above the CTA top edge')
  assert.ok(b.y + b.height <= a.y + 1, 'Bow must not obscure the arrow')
  assert.ok(Math.abs(b.x + b.width / 2 - (r.x + r.width)) <= 6, 'Bow knot must sit near the right corner')
  const content = await panel.locator('.gallery-preview-content').boundingBox()
  assert.ok(content && b.x + b.width <= content.x + content.width, 'Bow must remain inside the preview')
  assert.ok(await read.evaluate((el) => {
    const rect = el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(rect.right - 4, rect.top + 4))
  }), 'Decoration must not intercept the link')
  assert.equal(await bow.evaluate((el) => getComputedStyle(el).pointerEvents), 'none')
  assert.equal(await bow.getAttribute('aria-hidden'), 'true')
  await read.hover()
  await desktop.page.waitForTimeout(250)
  await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'materials-desktop-preview-read-hover.png'), fullPage: false })
  const body = panel.locator('.gallery-preview-body')
  await body.hover()
  await panel.getByRole('button', { name: 'Следующий материал' }).focus()
  await desktop.page.keyboard.press('Tab')
  assert.ok(await read.evaluate((el) => el.matches(':focus-visible')))
  await desktop.page.waitForTimeout(250)
  await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'materials-desktop-preview-read-focus.png'), fullPage: false })
})
await check('materials desktop: Escape closes preview', async () => {
  await desktop.page.keyboard.press('Escape')
  await desktop.page.locator('#gallery-preview').waitFor({ state: 'detached' })
})

await check('materials desktop: compact preview preserves title, controls and scrolling at genuinely short heights', async () => {
  const compact = await observedPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark', reducedMotion: 'no-preference' })
  try {
    for (const [width, height] of [[1440, 1000], [1440, 460], [1024, 390]]) {
      await compact.page.setViewportSize({ width, height })
      await compact.page.mouse.move(5, 5)
      await compact.page.goto(`${BASE_URL}/materials/`, { waitUntil: 'networkidle' })
      const deny = compact.page.locator('.prs-consent__deny')
      if (await deny.isVisible()) await deny.click()
      assert.equal(await compact.page.locator('.prs-consent:visible').count(), 0)
      const target = compact.page.locator('.cat-img-card-lux').nth(1)
      await target.scrollIntoViewIfNeeded()
      await compact.page.mouse.move(5, 5)
      await target.hover()
      const panel = compact.page.locator('#gallery-preview')
      await panel.waitFor({ state: 'visible', timeout: 5000 })
      await panel.locator('.gallery-preview-image-wrap').hover({ position: { x: 12, y: 12 } })
      await panel.locator('img.gallery-preview-image').evaluate((image) => image.decode())
      await compact.page.waitForTimeout(1400)
      const box = await panel.boundingBox()
      const header = await compact.page.locator('header').first().boundingBox()
      assertInside(box, width, height)
      assert.ok(header && box.y >= header.y + header.height - 4, 'Preview must not overlap the header')
      const metrics = await panel.evaluate((node) => {
        const body = node.querySelector('.gallery-preview-body')
        const title = body.querySelector('h2')
        const bounds = body.getBoundingClientRect()
        const heading = title.getBoundingClientRect()
        const shell = node.getBoundingClientRect()
        const bow = node.querySelector('.gallery-preview-bow').getBoundingClientRect()
        const arrow = node.querySelector('.gallery-preview-read-arrow').getBoundingClientRect()
        return { bodyHeight: bounds.height, titleFits: heading.top >= bounds.top - 1 && heading.bottom <= bounds.bottom + 1,
          titleSize: parseFloat(getComputedStyle(title).fontSize),
          scrollTop: body.scrollTop, bowInside: bow.right <= shell.right,
          arrowClear: bow.bottom <= arrow.top + 1,
          controls: [...node.querySelectorAll('button, a.gallery-preview-read')].map((control) => {
            const b = control.getBoundingClientRect()
            return { height: b.height, inside: b.top >= shell.top && b.bottom <= shell.bottom }
          }) }
      })
      assert.ok(metrics.bodyHeight > 0 && metrics.titleFits && metrics.scrollTop <= 1, JSON.stringify(metrics))
      assert.ok(metrics.titleSize >= 22 && (height > 500 || metrics.titleSize <= 28), JSON.stringify(metrics))
      assert.ok(metrics.bowInside && metrics.arrowClear && metrics.controls.length === 4 && metrics.controls.every((c) => c.height >= 44 && c.inside), JSON.stringify(metrics))
      const settings = compact.page.locator('.prs-consent-settings')
      if (await settings.isVisible()) {
        const settingsBounds = await settings.boundingBox()
        assert.ok(settingsBounds && box.y + box.height <= settingsBounds.y - 7, JSON.stringify({ box, settingsBounds }))
      }
      const read = panel.getByRole('link', { name: /Читать материал/ })
      assert.ok(await read.evaluate((node) => {
        const r = node.getBoundingClientRect()
        return [[r.left + 5, r.top + 5], [r.right - 5, r.top + 5], [r.left + 5, r.bottom - 5], [r.right - 5, r.bottom - 5]]
          .every(([x, y]) => node.contains(document.elementFromPoint(x, y)))
      }), 'Every corner of the read CTA must receive pointer input')
      await compact.page.screenshot({ path: path.join(OUTPUT_DIR, `materials-desktop-preview-clean-${width}x${height}.png`), fullPage: false })
      const body = panel.locator('.gallery-preview-body')
      const footer = await panel.locator('.gallery-preview-actions').boundingBox()
      await body.evaluate((el) => { el.scrollTop = el.scrollHeight })
      assert.ok(await body.evaluate((el) => el.lastElementChild.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom + 1))
      const after = await panel.locator('.gallery-preview-actions').boundingBox()
      assert.ok(footer && after && Math.abs(footer.y - after.y) <= 1)
      await compact.page.keyboard.press('Escape')
      await panel.waitFor({ state: 'detached' })
    }
  } finally { await compact.context.close() }
})

await desktop.page.goto(`${BASE_URL}/articles/recipe-kouglof/`, { waitUntil: 'networkidle' })
await desktop.page.waitForTimeout(400)
const desktopParagraph = desktop.page.locator('.article-body .drop-cap > p:visible').first()
await check('article desktop: editorial paragraph exists', async () => assert.ok((await desktopParagraph.innerText()).trim().length > 40))
await check('article desktop: body font is at least 16px', async () => {
  const size = await desktopParagraph.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))
  assert.ok(size >= 16, `font-size=${size}`)
})
await check('article desktop: line height is comfortable', async () => {
  const metrics = await desktopParagraph.evaluate((element) => {
    const style = getComputedStyle(element)
    return { size: Number.parseFloat(style.fontSize), line: Number.parseFloat(style.lineHeight) }
  })
  assert.ok(metrics.line / metrics.size >= 1.45, JSON.stringify(metrics))
})
await check('article desktop: reading column has comfortable measure', async () => {
  const box = await desktopParagraph.boundingBox()
  assert.ok(box)
  assert.ok(box.width >= 420 && box.width <= 900, JSON.stringify(box))
})
await check('article desktop: section heading hierarchy exists', async () => assert.ok(await desktop.page.locator('.article-body h2:visible, .article-body h3:visible').count() >= 2))
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'article-desktop.png'), fullPage: false })

await desktop.page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
await desktop.page.waitForTimeout(1400)
async function checkChefStrip(theme) {
  await check(`home desktop: ${theme} chef strip is readable and matches theme surface`, async () => {
    const strip = desktop.page.locator('.hero-chef-strip')
    const state = await strip.evaluate((node) => {
      const label = node.querySelector('button.hero-chef-name')
      const root = getComputedStyle(document.documentElement)
      const foreground = getComputedStyle(label)
      const surface = getComputedStyle(node)
      const luminance = (value) => {
        const channels = value.match(/[\d.]+/g).slice(0, 3).map((part) => {
          const s = Number(part) / 255
          return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4
        })
        return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2]
      }
      const a = luminance(foreground.color)
      const b = luminance(surface.backgroundColor)
      const probe = document.createElement('span')
      probe.style.color = root.getPropertyValue('--bg-main').trim()
      node.appendChild(probe)
      const expectedSurface = getComputedStyle(probe).color
      probe.remove()
      return { contrast: (Math.max(a, b) + .05) / (Math.min(a, b) + .05), surface: surface.backgroundColor, expectedSurface, font: parseFloat(foreground.fontSize), height: label.getBoundingClientRect().height, buttons: node.querySelectorAll('button.hero-chef-name:not([tabindex="-1"])').length }
    })
    assert.ok(state.contrast >= 4.5 && state.surface === state.expectedSurface && state.font >= 11 && state.height >= 24 && state.buttons > 0, JSON.stringify(state))
  })
}
await checkChefStrip('dark')
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'home-desktop-dark.png'), fullPage: false })
await desktopBanner.getByRole('button', { name: /Переключить на (светлую|тёмную) тему/ }).click()
await desktop.page.waitForTimeout(250)
await checkChefStrip('light')
await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'home-desktop-light.png'), fullPage: false })
// Preserve the first-visit frames above; also review the settled page after a real privacy choice.
await check('home desktop: clean light and dark screenshots after consent decision', async () => {
  const deny = desktop.page.locator('.prs-consent__deny')
  if (await deny.isVisible()) await deny.click()
  assert.equal(await desktop.page.locator('.prs-consent:visible').count(), 0)
  await desktop.page.mouse.move(5, 5)
  await desktop.page.waitForTimeout(1000)
  assert.equal(await desktop.page.locator('html').evaluate((node) => node.classList.contains('dark')), false)
  const logo = desktopBanner.locator('.site-brand-emblem')
  assert.equal(await logo.evaluate((image) => getComputedStyle(image).filter), 'none')
  const originalLogo = await logo.evaluate((image) => ({ src: image.currentSrc, width: image.offsetWidth, height: image.offsetHeight }))
  await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'home-desktop-light-clean.png'), fullPage: false })
  await desktopBanner.getByRole('button', { name: /Переключить на (светлую|тёмную) тему/ }).click()
  await desktop.page.mouse.move(5, 5)
  await desktop.page.waitForTimeout(1000)
  assert.equal(await desktop.page.locator('html').evaluate((node) => node.classList.contains('dark')), true)
  assert.equal(await logo.evaluate((image) => getComputedStyle(image).filter), 'brightness(0.81) sepia(0.43)')
  assert.deepEqual(await logo.evaluate((image) => ({ src: image.currentSrc, width: image.offsetWidth, height: image.offsetHeight })), originalLogo)
  await desktop.page.screenshot({ path: path.join(OUTPUT_DIR, 'home-desktop-dark-clean.png'), fullPage: false })
})
await check('home: hero actions retain warm readable colors and distinct native destinations', async () => {
  const archive = desktop.page.locator('.hero-archive-action')
  const cake = desktop.page.locator('.hero-cake-action')
  assert.equal(await archive.getAttribute('href'), '#archive')
  assert.equal(await cake.getAttribute('href'), 'https://milovicake.ru')
  assert.equal(await archive.evaluate((node) => getComputedStyle(node).backgroundColor), 'rgb(234, 208, 170)')
  assert.equal(await archive.evaluate((node) => getComputedStyle(node).color), 'rgb(80, 37, 31)')
  assert.equal(await cake.evaluate((node) => getComputedStyle(node).borderTopColor), 'rgb(183, 155, 118)')
  for (const action of [archive, cake]) {
    const box = await action.boundingBox()
    assert.ok(box && box.height >= 44)
  }
})
// A fresh light-preference context, rather than a dark-to-light toggle,
// verifies first paint, persisted navigation and real light screenshots.
for (const [device, options] of [
  ['desktop', { viewport: { width: 1440, height: 1000 }, colorScheme: 'light' }],
  ['mobile', { viewport: { width: 390, height: 844 }, colorScheme: 'light', isMobile: true, hasTouch: true }],
]) {
  await check(`light ${device}: cold-theme gallery, reader and Canon render without overflow`, async () => {
    const light = await observedPage(options)
    try {
      for (const [slug, route] of [['materials', '/materials/'], ['reader', '/articles/recipe-kouglof/'], ['canon', '/canon/']]) {
        const response = await light.page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' })
        assert.equal(response?.status(), 200)
        const deny = light.page.locator('.prs-consent__deny')
        if (await deny.isVisible()) await deny.click()
        await light.page.evaluate(() => document.fonts.ready)
        await light.page.waitForTimeout(1400)
        assert.equal(await light.page.locator('html').evaluate((node) => node.classList.contains('dark')), false)
        const logo = light.page.locator('.site-brand-emblem')
        if (await logo.count()) {
          await logo.evaluate((image) => image.decode())
          assert.equal(await logo.evaluate((image) => getComputedStyle(image).filter), 'none')
        }
        const state = await inspect(light.page)
        assert.ok(state.scrollWidth <= state.clientWidth + 2, JSON.stringify(state))
        assert.deepEqual(state.duplicates, [])
        assert.equal(await light.page.locator('h1:visible').count(), 1)
        await light.page.screenshot({ path: path.join(OUTPUT_DIR, `light-${device}-${slug}.png`), fullPage: false })
        if (slug === 'materials' && device === 'mobile') {
          await light.page.locator('.gallery-card-cta').first().scrollIntoViewIfNeeded()
          await light.page.screenshot({ path: path.join(OUTPUT_DIR, 'light-mobile-gallery-card.png'), fullPage: false })
        }
        if (slug === 'materials' && device === 'desktop') {
          const card = light.page.locator('.cat-img-card-lux').first()
          await card.scrollIntoViewIfNeeded()
          await card.hover()
          const panel = light.page.locator('#gallery-preview')
          await panel.waitFor({ state: 'visible', timeout: 5000 })
          await panel.locator('.gallery-preview-image-wrap').hover({ position: { x: 12, y: 12 } })
          await panel.locator('img.gallery-preview-image').evaluate((image) => image.decode())
          await light.page.waitForTimeout(1400)
          await light.page.screenshot({ path: path.join(OUTPUT_DIR, 'light-desktop-gallery-preview.png'), fullPage: false })
          await light.page.keyboard.press('Escape')
          await panel.waitFor({ state: 'detached' })
        }
      }
      assert.deepEqual(light.telemetry.page, [])
      assert.deepEqual(light.telemetry.console, [])
      assert.deepEqual(light.telemetry.responses, [])
    } finally { await light.context.close() }
  })
}

const mobile = await observedPage({
  viewport: { width: 390, height: 844 },
  colorScheme: 'dark',
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 1,
})
await mobile.page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
await mobile.page.waitForTimeout(1400)
const mobileBanner = mobile.page.getByRole('banner')

await check('home mobile: first-visit consent is compact and offers equal-sized choices', async () => {
  const panel = mobile.page.locator('.prs-consent')
  if (!(await panel.count())) return // Analytics not configured in this build.
  await panel.waitFor({ state: 'visible' })
  // Keep the true untouched first-visit witness separate from responsive resize.
  const captureConsent = async (name) => {
    await mobile.page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, name), fullPage: false })
  }
  assert.equal(await mobile.page.locator('.mobile-app-bar').isVisible(), false, 'Consent must own the bottom edge without an exposed second frame')
  await captureConsent('home-mobile-consent-first-visit.png')
  const choices = panel.getByRole('button')
  const styles = await choices.evaluateAll((buttons) => buttons.map((button) => {
    const style = getComputedStyle(button)
    return { background: style.backgroundImage, color: style.color, radius: style.borderRadius, weight: style.fontWeight, shadow: style.boxShadow }
  }))
  assert.equal(styles.length, 2)
  assert.deepEqual(styles[0], styles[1], 'Both consent choices must have equal visual weight')
  await choices.first().focus()
  const focusStyle = await choices.first().evaluate((button) => {
    const style = getComputedStyle(button)
    return { width: style.outlineWidth, offset: style.outlineOffset, shadow: style.boxShadow, outline: style.outlineStyle }
  })
  assert.deepEqual(focusStyle, { width: '2px', offset: '-2px', shadow: 'none', outline: 'solid' })
  try {
    for (const [width, height] of [[390, 844], [320, 568], [844, 390]]) {
      await mobile.page.setViewportSize({ width, height })
      const bounds = await panel.boundingBox()
      assertInside(bounds, width, height)
      if (width === 390) assert.ok(bounds.height <= 230, `Consent occupies ${bounds.height}px at 390×844`)
      const buttons = panel.getByRole('button')
      assert.equal(await buttons.count(), 2)
      const boxes = await buttons.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().toJSON()))
      for (const box of boxes) {
        assert.ok(box.width >= 44 && box.height >= 44, JSON.stringify(box))
        assert.ok(box.x >= bounds.x - 1 && box.x + box.width <= bounds.x + bounds.width + 1)
        assert.ok(box.y >= bounds.y - 1 && box.y + box.height <= bounds.y + bounds.height + 1)
      }
      assert.ok(await panel.getByRole('link', { name: 'Политика конфиденциальности' }).isVisible())
      if (width <= 560) assert.ok(Math.abs(boxes[0].width - boxes[1].width) <= 1)
    }
  } finally {
    await mobile.page.setViewportSize({ width: 390, height: 844 })
  }
  await captureConsent('home-mobile-consent-after-resize.png')
  await panel.getByRole('button', { name: 'Без аналитики' }).click()
  assert.equal(await panel.isVisible(), false)
  assert.equal(await mobile.page.locator('.mobile-app-bar').isVisible(), true, 'App navigation must return after consent choice')
  assert.equal(await mobile.page.evaluate(() => window.MiloviSchoolConsent.getChoice()), 'denied')
  assert.equal(await mobile.page.locator('script[data-prs-ga], script[data-prs-ym]').count(), 0)
  await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'home-mobile-consent-denied.png'), fullPage: false })
})

await check('home mobile: no horizontal overflow', async () => {
  const state = await inspect(mobile.page)
  assert.ok(state.scrollWidth <= state.clientWidth + 2, JSON.stringify(state))
})
await check('home mobile: desktop nav is hidden', async () => assert.equal(await mobileBanner.locator('nav:visible').count(), 0))
await check('home mobile: header buttons provide 44px touch targets', async () => {
  const small = await mobileBanner.locator('button:visible').evaluateAll((buttons) => buttons.filter((button) => {
    const rect = button.getBoundingClientRect()
    return rect.width < 43.5 || rect.height < 43.5
  }).length)
  assert.equal(small, 0)
})
await check('home mobile: menu opens as modal dialog', async () => {
  await mobileBanner.getByRole('button', { name: 'Открыть меню' }).click()
  const dialog = mobile.page.getByRole('dialog', { name: 'Навигационное меню' })
  await dialog.waitFor({ state: 'visible' })
  assert.equal(await dialog.getAttribute('aria-modal'), 'true')
})
await check('home mobile: open menu locks body scroll', async () => assert.equal(await mobile.page.locator('body').evaluate((body) => body.style.overflow), 'hidden'))
await check('home mobile: compact menu preserves application context and header actions', async () => {
  await mobile.page.waitForTimeout(260)
  const menu = mobile.page.getByRole('dialog', { name: 'Навигационное меню' })
  const panel = menu.locator('#mobile-navigation-menu')
  const box = await panel.boundingBox()
  const banner = await mobileBanner.boundingBox()
  assertInside(box, 390, 844)
  assert.ok(banner && Math.abs(box.y - (banner.y + banner.height)) <= 2 && box.height < 500, JSON.stringify({ box, banner }))
  assert.equal(await panel.getByRole('link').count(), 6)
  assert.equal(await menu.getByRole('button', { name: 'Открыть поиск' }).count(), 1)
  assert.equal(await menu.getByRole('button', { name: /Переключить на/ }).count(), 1)
  assert.equal(await menu.getByRole('button', { name: 'Закрыть меню' }).count(), 1)
  assert.equal(await menu.locator('[aria-current="page"]').innerText(), 'Главная')
  const bottom = mobile.page.locator('nav[aria-label="Основная навигация"]')
  assert.equal(await bottom.isVisible(), true)
  assert.equal(await bottom.evaluate((node) => Boolean(node.closest('[inert]'))), true)
  assert.equal(await mobileBanner.evaluate((node) => Boolean(node.closest('[inert]'))), false)
})
await check('home mobile: all navigation targets provide 44px touch targets', async () => {
  const menu = mobile.page.getByRole('dialog', { name: 'Навигационное меню' })
  assert.equal(await menu.locator('#mobile-navigation-menu a, header button').evaluateAll((items) => items.filter((item) => {
    const rect = item.getBoundingClientRect()
    return rect.height < 43.5 || rect.width < 43.5
  }).length), 0)
})
await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'home-mobile-menu.png'), fullPage: false })
await check('home mobile: menu traps focus and visible close works', async () => {
  const menu = mobile.page.getByRole('dialog', { name: 'Навигационное меню' })
  const close = menu.getByRole('button', { name: 'Закрыть меню' })
  const first = menu.locator('header a:visible').first()
  await first.focus()
  await mobile.page.keyboard.press('Shift+Tab')
  assert.equal(await menu.getByRole('link', { name: 'Конфиденциальность' }).evaluate((node) => node === document.activeElement), true)
  await mobile.page.keyboard.press('Tab')
  assert.equal(await first.evaluate((node) => node === document.activeElement), true)
  await close.click()
  await menu.waitFor({ state: 'detached' })
  assert.equal(await mobileBanner.getByRole('button', { name: 'Открыть меню' }).evaluate((node) => node === document.activeElement), true)
  assert.notEqual(await mobile.page.locator('body').evaluate((body) => body.style.overflow), 'hidden')
})
await check('home mobile: menu fits narrow and short viewports', async () => {
  const trigger = mobileBanner.getByRole('button', { name: 'Открыть меню' })
  await trigger.click()
  const menu = mobile.page.getByRole('dialog', { name: 'Навигационное меню' })
  await menu.waitFor({ state: 'visible' })
  try {
    for (const [width, height] of [[320, 568], [360, 640], [667, 375], [844, 390]]) {
      await mobile.page.setViewportSize({ width, height })
      await mobile.page.waitForTimeout(250)
      const panel = menu.locator('#mobile-navigation-menu')
      assertInside(await panel.boundingBox(), width, height)
      const geometry = await panel.evaluate((node) => ({ scrollWidth: node.scrollWidth, clientWidth: node.clientWidth, scrollHeight: node.scrollHeight, clientHeight: node.clientHeight }))
      assert.ok(geometry.scrollWidth <= geometry.clientWidth + 2, JSON.stringify(geometry))
      if (width >= 560) assert.ok(geometry.scrollHeight <= geometry.clientHeight + 2, JSON.stringify(geometry))
      await panel.evaluate((node) => { node.scrollTop = 0 })
      assert.equal(await mobile.page.locator('.mobile-app-bar').isVisible(), true, `App navigation remains visible behind menu at ${width}×${height}`)
      if (width <= 360) {
        const brand = await mobileBanner.locator('.logo-text-lux > span').first().evaluate((node) => ({ scrollWidth: node.scrollWidth, clientWidth: node.clientWidth }))
        assert.ok(brand.scrollWidth <= brand.clientWidth + 2, JSON.stringify(brand))
      }
      await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, `home-mobile-menu-${width}.png`), fullPage: false })
      await menu.getByRole('button', { name: 'Закрыть меню' }).scrollIntoViewIfNeeded()
    }
  } finally {
    await mobile.page.setViewportSize({ width: 390, height: 844 })
  }
  await mobile.page.keyboard.press('Escape')
  await menu.waitFor({ state: 'detached' })
  assert.notEqual(await mobile.page.locator('body').evaluate((body) => body.style.overflow), 'hidden')
})
await check('home mobile: tapping outside compact menu dismisses it without navigating', async () => {
  await mobileBanner.getByRole('button', { name: 'Открыть меню' }).click()
  const panel = mobile.page.locator('#mobile-navigation-menu')
  await panel.waitFor({ state: 'visible' })
  const box = await panel.boundingBox()
  assert.ok(box && box.y + box.height < 800)
  await mobile.page.mouse.click(195, box.y + box.height + 16)
  await panel.waitFor({ state: 'detached' })
  assert.notEqual(await mobile.page.locator('body').evaluate((body) => body.style.overflow), 'hidden')
})
await check('home mobile: theme and search remain functional from compact menu', async () => {
  await mobileBanner.getByRole('button', { name: 'Открыть меню' }).click()
  const menu = mobile.page.getByRole('dialog', { name: 'Навигационное меню' })
  await menu.waitFor({ state: 'visible' })
  const before = await mobile.page.locator('html').getAttribute('class')
  await menu.getByRole('button', { name: /Переключить на/ }).click()
  await mobile.page.waitForFunction(() => {
    const panel = document.querySelector('#mobile-navigation-menu')
    const header = document.querySelector('.site-header-shell header')
    const root = getComputedStyle(document.documentElement)
    return !document.documentElement.classList.contains('dark') && panel && header &&
      getComputedStyle(panel).opacity === '1' &&
      getComputedStyle(panel).backgroundColor === root.backgroundColor &&
      getComputedStyle(header).backgroundColor === root.backgroundColor
  })
  await mobile.page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  assert.ok(await menu.isVisible())
  await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'home-mobile-menu-light.png'), fullPage: false })
  await menu.getByRole('button', { name: /Переключить на/ }).click()
  await mobile.page.waitForFunction((previous) => document.documentElement.className === previous, before)
  await menu.getByRole('button', { name: 'Открыть поиск' }).click()
  await menu.waitFor({ state: 'detached' })
  const search = mobile.page.getByRole('dialog', { name: 'Поиск по материалам' })
  await search.waitFor({ state: 'visible' })
  assert.equal(await mobile.page.locator('body').evaluate((body) => body.style.overflow), 'hidden')
  await mobile.page.keyboard.press('Escape')
  await search.waitFor({ state: 'detached' })
  assert.notEqual(await mobile.page.locator('body').evaluate((body) => body.style.overflow), 'hidden')
})
await check('home mobile: search palette fits viewport and closes with Escape', async () => {
  await mobileBanner.getByRole('button', { name: 'Открыть поиск' }).click()
  const dialog = mobile.page.getByRole('dialog', { name: 'Поиск по материалам' })
  await dialog.waitFor({ state: 'visible' })
  await mobile.page.waitForTimeout(260)
  assertInside(await dialog.boundingBox(), 390, 844)
  await mobile.page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
})
await check('home mobile: bottom navigation has five actions', async () => {
  const nav = mobile.page.getByRole('navigation', { name: 'Основная навигация' })
  assert.ok(await nav.isVisible())
  assert.equal(await nav.locator('a, button').count(), 5)
})
await check('home mobile: bottom navigation targets are at least 44px high', async () => {
  const nav = mobile.page.getByRole('navigation', { name: 'Основная навигация' })
  assert.equal(await nav.locator('a, button').evaluateAll((items) => items.filter((item) => item.getBoundingClientRect().height < 44).length), 0)
})
await check('home mobile: bottom labels fit real cells in portrait and touch landscape', async () => {
  try {
    for (const [width, height] of [[320, 568], [360, 640], [390, 844], [667, 375], [844, 390]]) {
      await mobile.page.setViewportSize({ width, height })
      const bar = mobile.page.locator('.mobile-app-bar')
      assert.equal(await bar.isVisible(), true)
      assertInside(await bar.boundingBox(), width, height)
      const labels = await bar.locator('.mobile-app-label').evaluateAll((nodes) => nodes.map((node) => ({
        family: getComputedStyle(node).fontFamily, size: getComputedStyle(node).fontSize,
        width: node.getBoundingClientRect().width, parentWidth: node.closest('.mobile-app-tab').getBoundingClientRect().width,
        scrollWidth: node.scrollWidth, clientWidth: node.clientWidth,
        left: node.getBoundingClientRect().left, right: node.getBoundingClientRect().right,
        top: node.getBoundingClientRect().top, height: node.getBoundingClientRect().height
      })))
      assert.equal(labels.length, 5)
      assert.ok(labels.every((label) => label.family.includes('system-ui') && label.size === '11px' && label.width <= label.parentWidth - 3 && label.scrollWidth <= label.clientWidth + 1), JSON.stringify(labels))
      assert.ok(labels.slice(1).every((label, index) => label.left >= labels[index].right + 2), JSON.stringify(labels))
      assert.ok(labels.every((label) => Math.abs(label.top - labels[0].top) <= 1 && Math.abs(label.height - labels[0].height) <= 1), JSON.stringify(labels))
      if (width > height) {
        await mobile.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
        await mobile.page.evaluate(async () => {
          await document.fonts.ready
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        })
        const geometry = await mobile.page.evaluate(() => {
          const title = document.querySelector('#hero h1').getBoundingClientRect()
          const header = document.querySelector('.site-header-shell header').getBoundingClientRect()
          const bar = document.querySelector('.mobile-app-bar').getBoundingClientRect()
          const content = [...document.querySelectorAll('#hero .hero-kicker, #hero h1, #hero .hero-intro, #hero .hero-actions a')].map((node) => ({ name: node.className, ...node.getBoundingClientRect().toJSON() }))
          return { titleTop: title.top, titleBottom: title.bottom, headerBottom: header.bottom, barTop: bar.top, barBottom: bar.bottom, stripTop: document.querySelector("#hero .hero-chef-strip").getBoundingClientRect().top, titleWidth: title.width, viewportWidth: window.innerWidth, content }
        })
        assert.ok(geometry.titleTop >= geometry.headerBottom - 1 && geometry.titleBottom <= geometry.barTop - 8 && geometry.titleWidth <= geometry.viewportWidth, JSON.stringify(geometry))
        assert.equal(geometry.content.length, 5)
        assert.ok(geometry.stripTop >= geometry.barBottom + 8, JSON.stringify(geometry))
        assert.ok(geometry.content.every((item) => item.top >= geometry.headerBottom - 1 && item.bottom <= geometry.barTop - 8 && item.left >= -1 && item.right <= geometry.viewportWidth + 1), JSON.stringify(geometry))
      }
      await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, `home-mobile-appbar-${width}.png`), fullPage: false })
    }
  } finally {
    await mobile.page.setViewportSize({ width: 390, height: 844 })
  }
})
await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'home-mobile.png'), fullPage: false })
await check('home mobile: archive and about navigation agree across header and app bar', async () => {
  for (const [label, hash] of [['Архив', '#categories'], ['О проекте', '#about']]) {
    await mobileBanner.getByRole('button', { name: 'Открыть меню' }).click()
    const menu = mobile.page.getByRole('dialog', { name: 'Навигационное меню' })
    await menu.getByRole('link', { name: label, exact: true }).click()
    await menu.waitFor({ state: 'detached' })
    await mobile.page.waitForFunction((expected) => window.location.hash === expected, hash)
    const active = mobile.page.locator('.mobile-app-bar [aria-current="location"]')
    await active.waitFor({ state: 'visible', timeout: 5000 })
    assert.equal(await mobile.page.locator('.mobile-app-bar').isVisible(), true)
    assert.equal(await active.getAttribute('aria-label'), label)
    await mobileBanner.getByRole('button', { name: 'Открыть меню' }).click()
    assert.equal(await menu.locator('[aria-current="location"]').innerText(), label)
    await menu.getByRole('button', { name: 'Закрыть меню' }).click()
    await menu.waitFor({ state: 'detached' })
  }
  await mobileBanner.getByRole('button', { name: 'Открыть меню' }).click()
  const menu = mobile.page.getByRole('dialog', { name: 'Навигационное меню' })
  await menu.getByRole('link', { name: 'Главная', exact: true }).click()
  await menu.waitFor({ state: 'detached' })
  await mobile.page.waitForFunction(() => window.location.hash === '')
})

await mobile.page.goto(`${BASE_URL}/materials/`, { waitUntil: 'networkidle' })
await mobile.page.waitForTimeout(350)
const mobileCards = mobile.page.locator('.cat-img-card-lux')
await check('materials mobile: cards form one column', async () => {
  const first = await mobileCards.nth(0).boundingBox()
  const second = await mobileCards.nth(1).boundingBox()
  assert.ok(first && second)
  assert.ok(second.y >= first.y + first.height - 2, JSON.stringify({ first, second }))
})
await check('materials mobile: hover preview stays disabled and resting card art is preserved', async () => {
  await assertTouchCardAppearance(mobile.page, mobileCards.first(), 'mobile')
})
await check('materials mobile: gallery secondary text remains legible without clipping', async () => {
  const labels = await mobileCards.first().locator('.gallery-card-category, .gallery-card-meta').evaluateAll((nodes) => nodes.map((node) => ({
    font: parseFloat(getComputedStyle(node).fontSize), scrollWidth: node.scrollWidth, clientWidth: node.clientWidth
  })))
  assert.equal(labels.length, 2)
  assert.ok(labels.every((label) => label.font >= 11 && label.scrollWidth <= label.clientWidth + 1), JSON.stringify(labels))
})
await check('materials mobile: intrinsic card geometry never uses a deferred placeholder', async () => {
  const states = await mobileCards.evaluateAll((cards) => cards.map((card) => {
    const style = getComputedStyle(card)
    return { visibility: style.contentVisibility, intrinsic: style.containIntrinsicSize,
      loading: card.querySelector('img')?.loading }
  }))
  assert.ok(states.length > 0 && states.every((state) => state.visibility === 'visible' &&
    state.intrinsic === 'none' && state.loading === 'lazy'), JSON.stringify(states.slice(0, 3)))
})
await check('materials mobile: CTA is part of one link and long titles do not clip', async () => {
  try {
    for (const [width, height] of [[320, 568], [390, 844]]) {
      await mobile.page.setViewportSize({ width, height })
      const longestIndex = await mobileCards.evaluateAll((cards) => cards.reduce((best, card, index) => {
        const length = card.querySelector('.cat-card-name-lux')?.textContent?.length ?? 0
        return length > best.length ? { index, length } : best
      }, { index: 0, length: 0 }).index)
      for (const index of new Set([0, longestIndex])) {
        const card = mobileCards.nth(index)
        await card.scrollIntoViewIfNeeded()
        const metrics = await card.evaluate((node) => {
          const card = node.getBoundingClientRect()
          const name = node.querySelector('.cat-card-name-lux').getBoundingClientRect()
          const cta = node.querySelector('.gallery-card-cta').getBoundingClientRect()
          const arrow = node.querySelector('.gallery-card-arrow').getBoundingClientRect()
          const hat = node.querySelector('.gallery-card-cta .gallery-preview-read-hat').getBoundingClientRect()
          return { card: { top: card.top, bottom: card.bottom, left: card.left, right: card.right },
            name: { top: name.top, bottom: name.bottom }, cta: { top: cta.top, bottom: cta.bottom, left: cta.left, right: cta.right, height: cta.height },
            arrow: { top: arrow.top, left: arrow.left, right: arrow.right, width: arrow.width, height: arrow.height },
            hat: { width: hat.width, height: hat.height, top: hat.top },
            nestedControls: node.querySelectorAll('a,button,[role="button"]').length }
        })
        assert.equal(metrics.nestedControls, 0)
        assert.ok(metrics.name.top >= metrics.card.top - 1 && metrics.name.bottom <= metrics.cta.top, JSON.stringify(metrics))
        assert.ok(metrics.cta.height >= 44 && metrics.cta.bottom <= metrics.card.bottom && metrics.cta.left >= metrics.card.left && metrics.cta.right <= metrics.card.right, JSON.stringify(metrics))
        assert.ok(metrics.arrow.width >= 44 && metrics.arrow.height >= 44 && metrics.arrow.left > metrics.cta.right && Math.abs(metrics.arrow.top - metrics.cta.top) <= 1 && Math.abs(metrics.arrow.height - metrics.cta.height) <= 1, JSON.stringify(metrics))
        assert.ok(metrics.hat.width >= 20 && metrics.hat.height >= 20, JSON.stringify(metrics))
        assert.equal(await card.locator('.gallery-card-cta use, .gallery-card-bow').count(), 0, 'Portrait plaque must not have a bow')
        if (index === 0) {
          await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, `materials-mobile-card-visible-${width}.png`), fullPage: false })
        }
      }
      await mobile.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, `materials-mobile-cta-${width}.png`), fullPage: false })
    }
  } finally { await mobile.page.setViewportSize({ width: 390, height: 844 }) }
})
await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'materials-mobile.png'), fullPage: false })
await check('materials mobile: card tap opens article', async () => {
  const href = await mobileCards.first().getAttribute('href')
  assert.ok(href)
  await mobileCards.first().locator('.gallery-card-cta').tap()
  await mobile.page.waitForURL((url) => url.pathname === href)
})
const mobileParagraph = mobile.page.locator('.article-body .drop-cap > p:visible').first()
await check('article mobile: no horizontal overflow', async () => {
  const state = await inspect(mobile.page)
  assert.ok(state.scrollWidth <= state.clientWidth + 2, JSON.stringify(state))
})
await check('article mobile: body copy remains readable', async () => {
  const metrics = await mobileParagraph.evaluate((element) => {
    const style = getComputedStyle(element)
    return { size: Number.parseFloat(style.fontSize), line: Number.parseFloat(style.lineHeight) }
  })
  assert.ok(metrics.size >= 16, JSON.stringify(metrics))
  assert.ok(metrics.line / metrics.size >= 1.45, JSON.stringify(metrics))
})
await check('article mobile: byline uses readable UI typography', async () => {
  const metrics = await mobile.page.locator('.article-heading-byline').evaluate((node) => {
    const style = getComputedStyle(node)
    return { family: style.fontFamily, size: parseFloat(style.fontSize), line: parseFloat(style.lineHeight), color: style.color }
  })
  assert.ok(metrics.family.includes('system-ui') && metrics.size >= 12 && metrics.line / metrics.size >= 1.5, JSON.stringify(metrics))
})
await check('article mobile: reading bar has four adequate controls', async () => {
  const bar = mobile.page.getByRole('group', { name: 'Управление чтением' })
  assert.equal(await bar.getByRole('button').count(), 4)
  assert.equal(await bar.getByRole('button').evaluateAll((buttons) => buttons.filter((button) => button.getBoundingClientRect().height < 44).length), 0)
})
await check('article mobile: one reading progress edge, without decorative duplicate', async () => {
  const bar = mobile.page.getByRole('group', { name: 'Управление чтением' })
  const track = bar.locator('.article-reading-progress')
  assert.equal(await track.count(), 1)
  assert.equal(await bar.evaluate((node) => node.children.length), 2)
  const bounds = await track.boundingBox()
  assert.ok(bounds && Math.abs(bounds.height - 2) <= .1)
  const before = await track.locator('.article-reading-progress-fill').evaluate((node) => parseFloat(node.style.width))
  await mobile.page.evaluate(() => window.scrollBy({ top: 500, behavior: 'instant' }))
  await mobile.page.waitForTimeout(250)
  const after = await track.locator('.article-reading-progress-fill').evaluate((node) => parseFloat(node.style.width))
  assert.ok(after > before, JSON.stringify({ before, after }))
  await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'article-mobile-single-progress-scrolled.png'), fullPage: false })
  await mobile.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
})
await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'article-mobile.png'), fullPage: false })
await check('article mobile: reading controls fit narrow screens and preserve icon baselines', async () => {
  const bar = mobile.page.getByRole('group', { name: 'Управление чтением' })
  try {
    for (const [width, height] of [[320, 568], [390, 844]]) {
      await mobile.page.setViewportSize({ width, height })
      assertInside(await bar.boundingBox(), width, height)
      const metrics = await bar.getByRole('button').evaluateAll((buttons) => buttons.map((button) => {
        const label = button.querySelector('.article-reading-label')
        const icon = button.querySelector('.article-reading-icon')
        const bounds = button.getBoundingClientRect()
        const text = label.getBoundingClientRect()
        return { width: bounds.width, height: bounds.height, labelWidth: text.width, labelHeight: text.height, labelTop: text.top, iconTop: icon.getBoundingClientRect().top, font: getComputedStyle(label).fontFamily }
      }))
      assert.ok(metrics.every((item) => item.width >= 44 && item.height >= 44 && item.labelWidth <= item.width && item.font.includes('system-ui')), JSON.stringify(metrics))
      assert.ok(metrics.every((item) => Math.abs(item.iconTop - metrics[0].iconTop) <= 1 && Math.abs(item.labelTop - metrics[0].labelTop) <= 1 && Math.abs(item.labelHeight - metrics[0].labelHeight) <= 1), JSON.stringify(metrics))
      await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, `article-mobile-reading-${width}.png`), fullPage: false })
    }
  } finally { await mobile.page.setViewportSize({ width: 390, height: 844 }) }
})
await check('article mobile: bookmark, text size and focus controls remain synchronized and reversible', async () => {
  const bar = mobile.page.getByRole('group', { name: 'Управление чтением' })
  const toggles = bar.locator('button[aria-pressed]')
  assert.equal(await toggles.count(), 3)
  const initial = await toggles.evaluateAll((items) => items.map((item) => item.getAttribute('aria-pressed')))
  const initialSize = await mobileParagraph.evaluate((node) => parseFloat(getComputedStyle(node).fontSize))
  try {
    for (let index = 0; index < 3; index += 1) {
      await toggles.nth(index).click()
      assert.equal(await toggles.nth(index).getAttribute('aria-pressed'), String(initial[index] !== 'true'))
    }
    const toast = mobile.page.locator('.site-toast').filter({ hasText: /Добавлено в закладки|Убрано из закладок/ }).last()
    await toast.waitFor({ state: 'visible', timeout: 2000 })
    const toastMetrics = await toast.evaluate((node) => {
      const style = getComputedStyle(node)
      const copy = getComputedStyle(node.querySelector('.site-toast-copy'))
      return { radius: parseFloat(style.borderRadius), font: parseFloat(copy.fontSize), family: copy.fontFamily, textTransform: copy.textTransform }
    })
    assert.ok(toastMetrics.radius === 10 && toastMetrics.font >= 13 && toastMetrics.family.includes('system-ui') && toastMetrics.textTransform === 'none', JSON.stringify(toastMetrics))
    const headerBookmark = mobile.page.locator('.article-heading-actions').getByRole('button', { name: /^(Добавить в закладки|Убрать из закладок)$/ })
    assert.equal(await headerBookmark.count(), 1)
    assert.equal(await headerBookmark.getAttribute('aria-pressed'), await toggles.nth(0).getAttribute('aria-pressed'))
    assert.equal(await mobile.page.locator('html').evaluate((node) => node.classList.contains('pref-large-text')), initial[1] !== 'true')
    assert.equal(await mobile.page.locator('html').evaluate((node) => node.classList.contains('focus-mode-active')), initial[2] !== 'true')
    const changedSize = await mobileParagraph.evaluate((node) => parseFloat(getComputedStyle(node).fontSize))
    assert.ok(initial[1] === 'true' ? changedSize < initialSize : changedSize > initialSize)
    await mobile.page.screenshot({ path: path.join(OUTPUT_DIR, 'article-mobile-reading-toggles.png'), fullPage: false })
  } finally {
    for (let index = 2; index >= 0; index -= 1) {
      if (await toggles.nth(index).getAttribute('aria-pressed') !== initial[index]) await toggles.nth(index).click()
      assert.equal(await toggles.nth(index).getAttribute('aria-pressed'), initial[index])
    }
  }
})

const tablet = await observedPage({
  viewport: { width: 768, height: 1024 },
  colorScheme: 'dark',
  hasTouch: true,
})
await tablet.page.goto(`${BASE_URL}/materials/`, { waitUntil: 'networkidle' })
await tablet.page.waitForTimeout(350)
const tabletCards = tablet.page.locator('.cat-img-card-lux')
await check('materials tablet: cards form two columns', async () => {
  const boxes = await tabletCards.evaluateAll((cards) => cards.slice(0, 4).map((card) => card.getBoundingClientRect().toJSON()))
  assert.ok(Math.abs(boxes[0].top - boxes[1].top) <= 2, JSON.stringify(boxes))
  assert.ok(boxes[2].top >= boxes[0].bottom - 2, JSON.stringify(boxes))
})
await check('materials tablet: expanded preview stays disabled and resting card art is preserved', async () => {
  await assertTouchCardAppearance(tablet.page, tabletCards.first(), 'tablet')
})
await check('materials tablet: no horizontal overflow', async () => {
  const state = await inspect(tablet.page)
  assert.ok(state.scrollWidth <= state.clientWidth + 2, JSON.stringify(state))
})
await check('materials tablet: banner fits viewport', async () => assertInside(await tablet.page.getByRole('banner').boundingBox(), 768, 1024))
await tablet.page.screenshot({ path: path.join(OUTPUT_DIR, 'materials-tablet.png'), fullPage: false })
await check('materials tablet: intrinsic card geometry is available before entering the viewport', async () => {
  const states = await tabletCards.evaluateAll((cards) => cards.map((card) => {
    const style = getComputedStyle(card)
    return [style.contentVisibility, style.containIntrinsicSize]
  }))
  assert.ok(states.length > 0 && states.every(([visibility, intrinsic]) => visibility === 'visible' && intrinsic === 'none'), JSON.stringify(states.slice(0, 3)))
})
await check('materials tablet: two-column plaques and arrows remain aligned and unobstructed', async () => {
  const deny = tablet.page.locator('.prs-consent__deny')
  if (await deny.isVisible()) await deny.click()
  try {
    for (const [width, height] of [[640, 900], [768, 1024], [820, 1180], [1023, 768]]) {
      await tablet.page.setViewportSize({ width, height })
      await tabletCards.first().scrollIntoViewIfNeeded()
      const metrics = await tabletCards.evaluateAll((cards) => cards.slice(0, 2).map((card) => {
        const c = card.getBoundingClientRect()
        const image = card.querySelector('.cat-card-img-wrap-lux').getBoundingClientRect()
        const title = card.querySelector('.cat-card-name-lux').getBoundingClientRect()
        const plaque = card.querySelector('.gallery-card-cta').getBoundingClientRect()
        const arrow = card.querySelector('.gallery-card-arrow').getBoundingClientRect()
        return { x: c.x, y: c.y, height: c.height, bottom: c.bottom,
          imageBottom: image.bottom, titleTop: title.top, titleBottom: title.bottom,
          plaqueTop: plaque.top, plaqueBottom: plaque.bottom, plaqueHeight: plaque.height,
          plaqueRight: plaque.right, plaqueLeft: plaque.left, arrowLeft: arrow.left,
          arrowRight: arrow.right, arrowTop: arrow.top, arrowHeight: arrow.height, cardRight: c.right,
          nestedControls: card.querySelectorAll('a,button,[role="button"]').length,
          bow: card.querySelectorAll('.gallery-card-cta use').length }
      }))
      assert.equal(metrics.length, 2)
      assert.ok(metrics[1].x > metrics[0].x && Math.abs(metrics[0].y - metrics[1].y) <= 1 && Math.abs(metrics[0].height - metrics[1].height) <= 1, JSON.stringify(metrics))
      assert.ok(metrics.every((m) => m.nestedControls === 0 && m.bow === 0 &&
        m.titleTop >= m.y && m.titleBottom <= m.plaqueTop &&
        m.plaqueBottom <= m.bottom && m.plaqueHeight >= 44 &&
        m.plaqueLeft >= m.x && m.arrowRight <= m.cardRight && m.arrowLeft > m.plaqueRight &&
        Math.abs(m.plaqueTop - m.arrowTop) <= 1 && Math.abs(m.plaqueHeight - m.arrowHeight) <= 1 &&
        Math.abs(m.imageBottom - m.bottom) <= 2), JSON.stringify(metrics))
      await tablet.page.screenshot({ path: path.join(OUTPUT_DIR, `materials-tablet-plaque-${width}.png`), fullPage: false })
    }
  } finally { await tablet.page.setViewportSize({ width: 768, height: 1024 }) }
})

for (const [name, observed] of [['desktop', desktop], ['mobile', mobile]]) {
  await check(`${name}: no uncaught JavaScript errors`, async () => assert.deepEqual(observed.telemetry.page, []))
  await check(`${name}: no browser console errors`, async () => assert.deepEqual(observed.telemetry.console, []))
  await check(`${name}: no same-origin request failures`, async () => assert.deepEqual(observed.telemetry.requests, []))
  await check(`${name}: no same-origin HTTP 4xx or 5xx`, async () => assert.deepEqual(observed.telemetry.responses, []))
}
await check('tablet: no browser or network errors', async () => {
  assert.deepEqual(tablet.telemetry.page, [])
  assert.deepEqual(tablet.telemetry.console, [])
  assert.deepEqual(tablet.telemetry.requests, [])
  assert.deepEqual(tablet.telemetry.responses, [])
})

// ── No-JS contract (browser companion of scripts/audit_no_js.py) ────────────
// The static audit proves the markup carries the content; this proves a real
// engine renders it when scripts never run. framer-motion `initial` styles are
// the recurring regression: they are serialized into the SSR HTML, so a hidden
// headline looks fine in CI (JS on) and invisible for no-JS readers.
{
  const noJsContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'dark',
    javaScriptEnabled: false,
  })
  const noJsRoutes = [
    ['home', '/', 400],
    ['canon', '/canon/', 1200],
    ['materials', '/materials/', 1500],
    ['history', '/history/', 600],
  ]

  for (const [slug, route, minWords] of noJsRoutes) {
    const page = await noJsContext.newPage()
    await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load' })
    const state = await page.evaluate(() => {
      const h1 = document.querySelector('main h1') ?? document.querySelector('h1')
      const style = h1 ? getComputedStyle(h1) : null
      return {
        jsMarker: document.documentElement.classList.contains('js'),
        heading: h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '',
        opacity: style ? Number.parseFloat(style.opacity) : 0,
        visibility: style ? style.visibility : 'missing',
        words: (document.body.textContent ?? '').split(/\s+/).filter(Boolean).length,
      }
    })

    await check(`no-js ${slug}: html.js marker is absent`, async () => assert.equal(state.jsMarker, false))
    await check(`no-js ${slug}: h1 is non-empty and fully opaque`, async () => {
      assert.ok(state.heading.length > 0, 'empty h1 without JS')
      assert.ok(state.opacity >= 0.99, `h1 opacity ${state.opacity} without JS`)
      assert.equal(state.visibility, 'visible')
    })
    await check(`no-js ${slug}: content text is in the document`, async () =>
      assert.ok(state.words >= minWords, `${state.words} words without JS, expected >= ${minWords}`))

    await check(`no-js ${slug}: decorative cursor never paints`, async () => {
      assert.equal(await page.locator('#cursorAim').isVisible(), false)
      assert.equal(await page.locator('#cursorCanvas').isVisible(), false)
    })

    if (slug === 'history') {
      // The former no-JS witness contained an empty feature-image region.
      // Verify the actual rendered asset rather than relying on heading/word counts.
      await check('no-js history: featured image decodes', async () => {
        const image = page.locator('main article img').first()
        await image.waitFor({ state: 'visible', timeout: 5000 })
        await page.waitForFunction(() => {
          const image = document.querySelector('main article img')
          return image?.complete && image.naturalWidth > 0 && image.naturalHeight > 0
        }, null, { timeout: 5000 })
        await image.evaluate((element) => element.decode())
      })
    }
    await page.screenshot({ path: path.join(OUTPUT_DIR, `nojs-${slug}.png`) })
    await page.close()
  }

  await noJsContext.close()
}

// ── Oversized raster guard ──────────────────────────────────────────────────
// Shipping a 512x512 / 203 KB PNG to draw a 44 px logo is invisible to every
// unit test and costs every visitor; the ratio catches that class of defect.
//
// Scope: **eagerly loaded** images only (logo, hero, above-the-fold chrome). That
// is where a wrong size is a correctness bug — it is also the LCP surface. Lazy
// content thumbnails are a different problem: the article page serves
// `recipe-tuiles-amandes.webp` at 1672 px into a 411 px related-card slot
// (4.07x), and the gallery serves 1448-1698 px originals into ~336 px cards
// (~6.8 MB on first view). Those need build-time derivatives plus `srcset`, which
// is tracked in the media issue; hiding the ratio behind a higher threshold would
// have made the gate blind to the very regression it exists for, so the claim is
// narrowed to eager images instead of the threshold being raised. Once `srcset`
// lands for cards, drop the `loading` filter and assert over every image.
// `/materials/` is asserted over *every* image, lazy included: it now ships
// 480/960 px derivatives via `srcset` (6784 KB -> 1428 KB on first view), so the
// ratio holds for cards as well and the route no longer needs the eager-only
// exemption. Other routes still assert eagerly loaded images only, because the
// article page's related cards are not wired to the manifest yet.
// The gallery is held to 3x rather than 4x on purpose: with derivatives wired,
// its cards sit at 480/336 = 1.4x, so 3x is still generous, while a card that
// silently falls back to its 1280 px original lands at 3.8x — i.e. the strict
// ratio is what actually proves the `srcset` wiring, where 4x would not notice.
// Thresholds are pinned to the *fixed* system, not to the size of the old violation:
// measured on the shipped markup (real pixels, see below), home tops out at 1.59x,
// /history/ at 1.26x, /materials/ at 1.43x and /canon/ at 2.17x. Slipping back to a
// full-size source lands at 2.12x, 3.35x, 4.98x and 2.90x respectively, so 2x / 2.5x
// catches every one of them while still leaving the fixed state a wide margin.
// The article route stays "eager only, 4x" because its related cards belong to #68.
const RASTER_ROUTES = [
  ['home', '/', true, 2],
  ['canon', '/canon/', true, 2.5],
  ['history', '/history/', true, 2],
  ['materials', '/materials/', true, 2],
  ['article', '/articles/recipe-kouglof/', false, 4],
]
for (const [slug, route, assertLazy, maxRatio] of RASTER_ROUTES) {
  await desktop.page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' })
  // Layout must be settled before the ratio is meaningful: a lazy image measured
  // mid-reflow reports a transient width and looks like a 20x violation.
  await desktop.page.waitForTimeout(400)
  // Lazy images below the fold have not been fetched yet and report no
  // `currentSrc` at all; measuring them would compare the *attribute* `src` and
  // invent violations that no browser ever performs. Sweep the page first, then
  // measure only images that actually loaded.
  await desktop.page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 60))
    }
    window.scrollTo(0, 0)
  })
  await desktop.page.waitForLoadState('networkidle')
  await desktop.page.waitForTimeout(600)
  // `naturalWidth` is density-corrected as soon as `srcSet`/`sizes` are in play: a
  // 480 px file declared as `24vw` on a 1440 viewport reports 345. Comparing that
  // number to the rendered box only tests the `sizes` declaration against the
  // layout, never the actual pixels. The bytes are read by decoding `currentSrc` in
  // a detached Image.
  const measured = await desktop.page.evaluate(async () => {
    const rows = []
    for (const image of document.images) {
      const box = image.getBoundingClientRect()
      if (!image.complete || image.naturalWidth === 0) continue
      const src = image.currentSrc || image.getAttribute('src') || ''
      if (!src || box.width < 8) continue
      const probe = new globalThis.Image()
      probe.src = src
      let decoded = true
      try {
        await probe.decode()
      } catch {
        decoded = false
      }
      rows.push({
        src,
        lazy: image.loading === 'lazy',
        rendered: Math.round(box.width),
        served: decoded ? probe.naturalWidth : 0,
      })
    }
    return rows
  })
  // This gate is about *wiring*, and only a non-derivative URL proves a miss: an
  // image that still comes straight from its 1280-1672 px original while sitting in
  // a card-sized box. Candidate granularity (a 960 file chosen for a 432 px slot)
  // is the browser's rounding, not a regression, and is left to the byte budget.
  const oversized = measured
    .filter((row) => (assertLazy || !row.lazy)
      && row.served > 0 && row.rendered > 0
      && !row.src.includes('/images/variants/')
      && row.served / row.rendered > maxRatio)
    .map((row) => `${row.src} served=${row.served} rendered=${row.rendered}`)
  await check(
    `${slug}: no ${assertLazy ? '' : 'eagerly loaded '}image is served from its original at >${maxRatio}x its rendered width`,
    async () => assert.deepEqual(oversized, []),
  )

  // The opposite failure is invisible to an oversampling ratio and costs fidelity:
  // once candidates exist, a `sizes` value that understates the slot makes the
  // browser pick a smaller file than the box (the Canon hero went to 0.63x this
  // way). Ten percent of the rendered width is the allowance; anything below is a
  // soft image that no byte budget would flag.
  if (!assertLazy) continue
  const undersized = measured
    .filter((row) => row.served > 0 && row.rendered >= 32 && row.served + 1 < row.rendered * 0.9)
    .map((row) => `${row.src} served=${row.served} rendered=${row.rendered}`)
  await check(
    `${slug}: no image is served below 90% of its rendered width`,
    async () => assert.deepEqual(undersized, []),
  )
}

// ── Search status dialog: modal contract + index validation ──────────────────
// /canon/ fetches /article-index.json the first time search opens. Two failure
// modes are invisible to unit tests and to any happy-path browser pass:
//
//   1. a failed fetch leaves a dialog that *says* `aria-modal="true"` but ignores
//      Escape, lets Tab walk out and does not lock the page behind it — an
//      announcement is not behaviour;
//   2. a partial payload (`[{id, title}]`) was accepted and rendered as a card
//      with an empty category and "· мин" instead of a recoverable error.
//
// Both are fault-injected here so the contract cannot silently rot again.
//
// Every await lives inside a `check()`, so a navigation or selector timeout
// becomes a named failure instead of an uncaught rejection that aborts the run
// without saying which assertion died.
{
  const dialogContext = await browser.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark' })

  // The site can legitimately have more than one dialog in the DOM: when
  // PUBLIC_GA_ID / PUBLIC_YANDEX_METRIKA_ID are configured (as the workflow
  // does) the analytics consent dialog mounts on load. Scope every assertion to
  // the search status dialog by its own label.
  const SEARCH_DIALOG = '[role="dialog"][aria-labelledby="canon-search-loading-title"]'
  const TRIGGER = 'button[aria-label="Открыть поиск"]'

  const openSearch = async (page) => {
    await page.locator(TRIGGER).first().click({ timeout: 15_000 })
    await page.waitForSelector(SEARCH_DIALOG, { timeout: 15_000 })
  }

  const errorPage = await dialogContext.newPage()
  await check('search 503: page loads with the index endpoint failing', async () => {
    await errorPage.route('**/article-index.json', (route) => route.fulfill({ status: 503, body: 'unavailable' }))
    await errorPage.goto(`${BASE_URL}/canon/`, { waitUntil: 'load' })
    await openSearch(errorPage)
    await errorPage.waitForSelector(`${SEARCH_DIALOG} [role="alert"]`, { timeout: 15_000 })
  })
  await check('search 503: dialog is exactly one and shows an error', async () =>
    assert.equal(await errorPage.locator(SEARCH_DIALOG).count(), 1))
  await check('search 503: focus moves inside the dialog', async () =>
    assert.equal(await errorPage.evaluate(() => document.activeElement?.closest('[role="dialog"]') !== null), true))
  await check('search 503: page behind the dialog does not scroll', async () =>
    assert.equal(await errorPage.evaluate(() => document.body.style.overflow), 'hidden'))
  await check('search 503: Tab stays inside the dialog', async () => {
    await errorPage.keyboard.press('Tab')
    assert.equal(await errorPage.evaluate(() => document.activeElement?.closest('[role="dialog"]') !== null), true)
  })
  await check('search 503: Escape closes the dialog', async () => {
    await errorPage.keyboard.press('Escape')
    await errorPage.waitForSelector(SEARCH_DIALOG, { state: 'detached', timeout: 5_000 })
    assert.equal(await errorPage.locator(SEARCH_DIALOG).count(), 0)
  })
  await check('search 503: focus returns to the trigger', async () =>
    assert.equal(await errorPage.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Открыть поиск'))
  await check('search 503: scroll lock is released', async () =>
    assert.notEqual(await errorPage.evaluate(() => document.body.style.overflow), 'hidden'))
  await errorPage.close()

  const partialPage = await dialogContext.newPage()
  await check('search partial index: page loads with a truncated payload', async () => {
    await partialPage.route('**/article-index.json', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([{ id: 'recipe-kouglof', title: 'Куглоф' }]),
    }))
    await partialPage.goto(`${BASE_URL}/canon/`, { waitUntil: 'load' })
    await openSearch(partialPage)
    await partialPage.waitForTimeout(1000)
  })
  await check('search partial index: invalid payload surfaces a recoverable error', async () =>
    assert.equal(await partialPage.locator(`${SEARCH_DIALOG} [role="alert"]`).count(), 1))
  await check('search partial index: no half-rendered result card', async () => {
    const text = await partialPage.locator(SEARCH_DIALOG).innerText()
    assert.equal(/·\s*мин/.test(text), false, text.replace(/\n+/g, ' / ').slice(0, 120))
  })
  await partialPage.close()

  const validPage = await dialogContext.newPage()
  await check('search happy path: the real index still opens a usable palette', async () => {
    await validPage.goto(`${BASE_URL}/canon/`, { waitUntil: 'load' })
    await validPage.locator(TRIGGER).first().click({ timeout: 15_000 })
    // Wait for the palette itself, not for "some dialog". The loading dialog
    // (`canon-search-loading-title`) is transient: matching it and reading text a
    // moment later raced with its unmount and made this check flaky. The palette
    // has its own stable label.
    const PALETTE = '[role="dialog"][aria-label="Поиск по материалам"]'
    await validPage.waitForSelector(PALETTE, { state: 'visible', timeout: 20_000 })
    await validPage.waitForTimeout(600)
    assert.equal(await validPage.locator(`${PALETTE} [role="alert"]`).count(), 0)
    const text = await validPage.locator(PALETTE).innerText()
    assert.ok(text.trim().length > 0, 'empty palette')
    await validPage.close()
  })
  await dialogContext.close()
}

// Regression: an optional search-chunk failure must never wipe out the Canon.
{
  const chunkContext = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const chunkPage = await chunkContext.newPage()
  await chunkPage.route('**/CommandPalette.*.js', route => route.abort('failed'))
  await check('canon chunk failure: normal page and search trigger load', async () => {
    await chunkPage.goto(`${BASE_URL}/canon/`, { waitUntil: 'load' })
    await chunkPage.getByRole('button', { name: 'Открыть поиск' }).first().click({ timeout: 15000 })
    await chunkPage.locator("[role=dialog][aria-labelledby=canon-search-loading-title] [role=alert]").waitFor({ timeout: 20000 })
  })
  await check('canon chunk failure: original Canon heading survives', async () => {
    const heading = chunkPage.locator('h1#canon-title')
    assert.equal(await heading.count(), 1)
    assert.equal(await heading.isVisible(), true)
    assert.equal(await chunkPage.locator('footer').count() > 0, true)
  })
  await check('canon chunk failure: Escape closes error without navigation', async () => {
    await chunkPage.keyboard.press('Escape')
    assert.equal(await chunkPage.locator("[role=dialog][aria-labelledby=canon-search-loading-title]").count(), 0)
    assert.equal(new URL(chunkPage.url()).pathname, '/canon/')
  })
  await chunkContext.close()
}
// ── Reveal fail-open ─────────────────────────────────────────────────────────
// `.reveal` starts hidden under `html.js`, and `html.js` only proves that the
// inline pre-paint script ran. If the island that owns the observer never mounts
// (blocked, failed, or throwing bundle), those sections stay `opacity: 0` while
// the marker keeps telling CSS to hide them. Blocking the bundles is the only
// honest way to test it: here the page must recover to visible within the stall
// window instead of serving an invisible section.
{
  const revealContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference' })
  const reveal = async (blockBundles) => {
    const page = await revealContext.newPage()
    await page.route('**/*', (route) => route.request().url().startsWith(BASE_URL) ? route.continue() : route.abort())
    if (blockBundles) await page.route('**/_astro/*.js', (route) => route.abort())
    await page.goto(`${BASE_URL}/`, { waitUntil: 'load' })
    await page.waitForTimeout(blockBundles ? 3600 : 1500)
    const state = await page.evaluate(() => {
      const elements = [...document.querySelectorAll('.reveal')]
      return {
        total: elements.length,
        hidden: elements.filter((element) => Number.parseFloat(getComputedStyle(element).opacity) < 0.5).length,
        marker: document.documentElement.classList.contains('js'),
      }
    })
    await page.close()
    return state
  }

  const healthy = await reveal(false)
  await check('reveal: healthy page keeps the animation marker', async () =>
    assert.equal(healthy.marker, true))
  await check('reveal: nothing stays invisible on a healthy page', async () =>
    assert.equal(healthy.hidden, 0, `${healthy.hidden}/${healthy.total} reveal blocks invisible`))

  const blocked = await reveal(true)
  await check('reveal: blocked bundles drop the marker (fail-open)', async () =>
    assert.equal(blocked.marker, false))
  await check('reveal: blocked bundles do not hide content', async () =>
    assert.equal(blocked.hidden, 0, `${blocked.hidden}/${blocked.total} reveal blocks still invisible`))

  await revealContext.close()
}

// ── A broken derivative falls back in one hop ───────────────────────────────
// With a `srcSet` still attached, assigning `src` alone leaves `currentSrc` on the
// failed candidate and every re-selection fires `error` again (retry storm). The
// components must drop the candidates, land on the placeholder, and stop retrying.
{
  const brokenContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
  const broken = await brokenContext.newPage()
  const hits = new Map()
  await broken.route('**/*', (route) => route.request().url().startsWith(BASE_URL) ? route.continue() : route.abort())
  await broken.route('**/images/variants/cat-recipes-*', (route) => {
    const url = route.request().url()
    hits.set(url, (hits.get(url) ?? 0) + 1)
    return route.fulfill({ status: 404, contentType: 'text/plain', body: 'gone' })
  })
  await broken.goto(`${BASE_URL}/`, { waitUntil: 'load' })
  const tile = broken.locator('.cat-img').first()
  await tile.scrollIntoViewIfNeeded()
  await broken.waitForTimeout(2500)
  const tiles = await broken.evaluate(() => [...document.querySelectorAll('.cat-img')].map((image) => ({
    currentSrc: image.currentSrc || '',
    hasSrcset: image.hasAttribute('srcset'),
    applied: image.dataset.fallbackApplied === '1',
  })))
  const recovered = tiles.filter((entry) => entry.applied)
  const attempts = [...hits.values()].reduce((sum, count) => sum + count, 0)

  await check('image fallback: a broken derivative lands on the placeholder', async () => {
    assert.ok(recovered.length > 0, 'no tile applied the fallback: ' + JSON.stringify(tiles.slice(0, 2)))
    assert.ok(recovered.every((entry) => entry.currentSrc.endsWith('/images/placeholder.svg')), JSON.stringify(recovered))
  })
  await check('image fallback: the failed candidate list is dropped', async () =>
    assert.ok(recovered.every((entry) => !entry.hasSrcset), 'srcset survived the fallback: ' + JSON.stringify(recovered)))
  await check('image fallback: the failure is not retried in a loop', async () =>
    assert.ok(attempts > 0 && attempts <= 4, `broken candidates requested ${attempts} times (expected 1-4)`))

  await brokenContext.close()
}

// Native touch-scroll contract. A mouse wheel, tap, locator scrollIntoView or
// script scrollTo alone cannot detect an overflow:hidden card which traps a
// finger gesture through overscroll-behavior:contain. Position the target
// programmatically only for setup; require actual CDP touch movement while
// the finger is still down, and reject accidental card navigation.
const touchScrollEvidence = []
async function assertNativeSwipe(page, session, target, label, direction, axis = 'y') {
  await target.evaluate((node) => node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }))
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const point = await target.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    const x = Math.round((Math.max(0, rect.left) + Math.min(window.innerWidth, rect.right)) / 2)
    const y = Math.round((Math.max(0, rect.top) + Math.min(window.innerHeight, rect.bottom)) / 2)
    const hit = document.elementFromPoint(x, y)
    return { x, y, width: window.innerWidth, height: window.innerHeight, hit: node.contains(hit),
      hitName: hit?.className?.baseVal ?? hit?.className ?? hit?.tagName ?? null,
      lock: document.body.style.overflow }
  })
  assert.ok(point.hit && point.lock !== 'hidden', JSON.stringify({ label, point }))
  const start = axis === 'y' ? point.y : point.x
  const limit = axis === 'y' ? point.height : point.width
  const distance = Math.min(160, direction < 0 ? start - 12 : limit - start - 12)
  assert.ok(distance >= 100, JSON.stringify({ label, point, distance }))
  const position = () => axis === 'y' ? page.evaluate(() => window.scrollY) : target.evaluate((node) => node.scrollLeft)
  const url = page.url()
  const before = await position()
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y }] })
  let after
  let frameGaps
  try {
    await page.evaluate(() => {
      const probe = { gaps: [], last: performance.now(), frame: 0 }
      window.__miloviTouchAudit = probe
      const sample = (now) => {
        probe.gaps.push(now - probe.last)
        probe.last = now
        probe.frame = requestAnimationFrame(sample)
      }
      probe.frame = requestAnimationFrame(sample)
    })
    for (let step = 1; step <= 10; step++) {
      const offset = direction * distance * step / 10
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: point.x + (axis === 'x' ? offset : 0), y: point.y + (axis === 'y' ? offset : 0) }],
      })
      await page.waitForTimeout(16)
    }
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    after = await position()
  } finally {
    try {
      frameGaps = await page.evaluate(() => {
        const probe = window.__miloviTouchAudit
        if (!probe) return []
        cancelAnimationFrame(probe.frame)
        delete window.__miloviTouchAudit
        return probe.gaps.filter((gap) => gap >= 0)
      })
    } finally { await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
  }
  // Do not let a previous fling contribute movement to the next gesture.
  // Wait for observed position stability, not an arbitrary sleep.
  await page.waitForFunction((node) => {
    const current = [window.scrollY, node.scrollLeft]
    const previous = window.__miloviTouchSettle
    const frames = previous && previous.position.every((value, i) => Math.abs(value - current[i]) < 0.5) ? previous.frames + 1 : 0
    window.__miloviTouchSettle = { position: current, frames }
    if (frames >= 5) { delete window.__miloviTouchSettle; return true }
    return false
  }, await target.elementHandle(), { timeout: 5000 })
  const moved = (after - before) * -direction
  const evidence = { label, viewport: [point.width, point.height], axis, direction, distance,
    moved, frameSamples: frameGaps.length, maxMainThreadFrameGapMs: frameGaps.length ? Math.round(Math.max(...frameGaps)) : null }
  touchScrollEvidence.push(evidence)
  console.log('[native-touch]', JSON.stringify(evidence))
  // Frame gaps are diagnostics, not physical-device FPS or a timing gate
  // on shared CI hardware. Document movement is the hard functional gate.
  assert.ok(moved >= Math.max(50, distance * 0.4), JSON.stringify(evidence))
  assert.equal(page.url(), url, 'A swipe must not activate a link or category')
}

// Measure real-build Reader scrolling under a bounded CPU stress profile.
// Timing is observational: shared CI hardware is not a physical phone.
// The hard contracts are native movement, no navigation and exact progress.
const readerScrollProfiles = []
async function profileReaderScroll(page, session, rate) {
  const fill = page.locator('.article-reading-progress-fill')
  await page.evaluate(() => {
    const body = document.querySelector('.article-body')
    const bounds = body.getBoundingClientRect()
    window.scrollTo({ top: window.scrollY + bounds.top + Math.max(0, (bounds.height - window.innerHeight) / 2), behavior: 'instant' })
  })
  await page.waitForTimeout(300)
  const metrics = async () => Object.fromEntries((await session.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]))
  await session.send('Performance.enable')
  await session.send('Emulation.setCPUThrottlingRate', { rate })
  try {
    const start = await metrics()
    const url = page.url()
    const samples = []
    const movement = []
    await page.evaluate(() => {
      const probe = { gaps: [], last: performance.now(), frame: 0 }
      window.__miloviReaderFrames = probe
      const sample = (now) => {
        probe.gaps.push(now - probe.last)
        probe.last = now
        probe.frame = requestAnimationFrame(sample)
      }
      probe.frame = requestAnimationFrame(sample)
    })
    try {
      // Two same-direction swipes then reverse; no script repositioning between
      // gestures. A brief stationary hold before release reduces fling carryover.
      for (const direction of [-1, -1, 1, 1]) {
        const point = await page.evaluate(() => {
          const x = Math.round(window.innerWidth / 2)
          const y = Math.round(window.innerHeight / 2)
          const hit = document.elementFromPoint(x, y)
          return { x, y, valid: Boolean(hit?.closest('.article-body')), before: window.scrollY }
        })
        assert.ok(point.valid, JSON.stringify(point))
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y }] })
        let moved
        try {
          for (let step = 1; step <= 16; step++) {
            await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x, y: point.y + direction * 240 * step / 16 }] })
            await page.waitForTimeout(20)
          }
          await page.waitForTimeout(180)
          moved = ((await page.evaluate(() => window.scrollY)) - point.before) * -direction
        } finally {
          await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        }
        movement.push(moved)
        await page.waitForTimeout(300)
      }
    } finally {
      samples.push(...await page.evaluate(() => {
        const probe = window.__miloviReaderFrames
        cancelAnimationFrame(probe.frame)
        delete window.__miloviReaderFrames
        return probe.gaps.filter((gap) => gap >= 0)
      }))
    }
    const finish = await metrics()
    await page.waitForFunction(() => {
      const el = document.documentElement
      const expected = Math.min(100, Math.max(0, el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight) * 100))
      const fill = document.querySelector('.article-reading-progress-fill')
      return fill && Math.abs(parseFloat(fill.style.width) - expected) < 0.5
    }, null, { timeout: 5000 })
    assert.equal(await fill.count(), 1)
    const sorted = samples.sort((a, b) => a - b)
    const evidence = { rate, movement, frameSamples: sorted.length,
      p95MainThreadGapMs: sorted.length ? sorted[Math.floor((sorted.length - 1) * 0.95)] : null,
      maxMainThreadGapMs: sorted.length ? sorted[sorted.length - 1] : null,
      metrics: Object.fromEntries(['TaskDuration', 'ScriptDuration', 'LayoutCount', 'LayoutDuration', 'RecalcStyleCount', 'RecalcStyleDuration'].map((name) => [name, start[name] == null || finish[name] == null ? null : finish[name] - start[name]])) }
    readerScrollProfiles.push(evidence)
    console.log('[reader-scroll-profile]', JSON.stringify(evidence))
    assert.ok(movement.length === 4 && movement.every((delta) => delta >= 100), JSON.stringify(evidence))
    assert.equal(page.url(), url, 'Reader swipes must not navigate')
  } finally {
    await session.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await session.send('Performance.disable')
  }
}

for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [844, 390]]) {
  const touch = await observedPage({
    viewport: { width, height }, colorScheme: 'dark', hasTouch: true, isMobile: true,
  })
  let session
  try {
    session = await touch.context.newCDPSession(touch.page)
    const load = async (route) => {
      const response = await touch.page.goto(BASE_URL + route, { waitUntil: 'networkidle' })
      assert.equal(response?.status(), 200)
      const deny = touch.page.locator('.prs-consent__deny')
      if (await deny.isVisible()) await deny.tap()
      await touch.page.evaluate(() => document.fonts.ready)
    }
    await load('/materials/')
    const card = touch.page.locator('.cat-img-card-lux').nth(4)
    for (const [name, selector] of [
      ['photo', '.cat-card-img-wrap-lux'], ['title', '.cat-card-name-lux'],
      ['read plaque', '.gallery-card-cta'], ['arrow', '.gallery-card-arrow'],
    ]) {
      for (const direction of [-1, 1]) {
        const label = `gallery ${width}×${height}: finger ${direction < 0 ? 'up' : 'down'} on ${name}`
        await check(label, () => assertNativeSwipe(touch.page, session, card.locator(selector), label, direction))
      }
    }
    if (width === 390) {
      await load('/')
      const banner = touch.page.getByRole('banner')
      await check('touch: opening/closing mobile menu preserves native page scroll', async () => {
        await banner.getByRole('button', { name: 'Открыть меню' }).tap()
        const menu = touch.page.getByRole('dialog', { name: 'Навигационное меню' })
        await menu.waitFor({ state: 'visible' })
        assert.equal(await touch.page.evaluate(() => document.body.style.overflow), 'hidden')
        await menu.getByRole('button', { name: 'Закрыть меню' }).tap()
        await menu.waitFor({ state: 'detached' })
        assert.notEqual(await touch.page.evaluate(() => document.body.style.overflow), 'hidden')
        await assertNativeSwipe(touch.page, session, touch.page.locator('#categories .cat-img-card-lux').nth(1), 'home category after menu', -1)
      })
      await check('touch: closing search restores native hero/category scrolling', async () => {
        await banner.getByRole('button', { name: 'Открыть поиск' }).tap()
        const search = touch.page.getByRole('dialog', { name: 'Поиск по материалам' })
        await search.waitFor({ state: 'visible' })
        assert.equal(await touch.page.evaluate(() => document.body.style.overflow), 'hidden')
        await touch.page.keyboard.press('Escape')
        await search.waitFor({ state: 'detached' })
        await assertNativeSwipe(touch.page, session, touch.page.locator('#categories .cat-img-card-lux').nth(1), 'home category after search', 1)
      })
      await load('/articles/recipe-kouglof/')
      for (const direction of [-1, 1]) {
        const label = `reader: finger ${direction < 0 ? 'up' : 'down'} on article text`
        await check(label, () => assertNativeSwipe(touch.page, session, touch.page.locator('.article-body .drop-cap > p:visible').first(), label, direction))
      }
      for (const rate of [1, 4]) {
        await check(`reader: continuous native swipes and progress at CPU ×${rate}`, async () => {
          await load('/articles/recipe-kouglof/')
          await profileReaderScroll(touch.page, session, rate)
        })
      }
      await load('/canon/')
      const matrix = touch.page.locator('.canon-technique-scroll')
      for (const direction of [-1, 1]) {
        const label = `Canon matrix: vertical finger ${direction < 0 ? 'up' : 'down'} chains to page`
        await check(label, () => assertNativeSwipe(touch.page, session, matrix, label, direction))
      }
      await check('Canon matrix: horizontal finger swipe still moves the matrix', async () => {
        await matrix.evaluate((node) => { node.scrollLeft = 0 })
        await assertNativeSwipe(touch.page, session, matrix, 'Canon horizontal matrix', -1, 'x')
      })
    }
    await check(`touch ${width}×${height}: no unexpected browser or network errors`, async () => {
      assert.deepEqual(touch.telemetry.page, [])
      assert.deepEqual(touch.telemetry.console, [])
      assert.deepEqual(touch.telemetry.responses, [])
    })
  } finally {
    if (session) await session.detach()
    await touch.context.close()
  }
}
await fs.writeFile(path.join(OUTPUT_DIR, 'native-touch-scroll.json'), JSON.stringify(touchScrollEvidence, null, 2) + '\n', 'utf8')
await fs.writeFile(path.join(OUTPUT_DIR, 'reader-scroll-profile.json'), JSON.stringify(readerScrollProfiles, null, 2) + '\n', 'utf8')

// W78 phase 2: paired cold-render experiment with stable intrinsic geometry
// in both variants. The route changes only in-memory test HTML, never built
// files or production assets. Test size-independent containment, not another
// guessed placeholder. Phase 1 baseline is retained in PR #89's evidence.
const coldGalleryEvidence = []
async function sampleColdGallery(width, height, rate, policy) {
  const context = await browser.newContext({
    viewport: { width, height }, colorScheme: 'dark', hasTouch: true,
    isMobile: true, serviceWorkers: 'block', reducedMotion: 'no-preference',
  })
  let session
  try {
    await context.addInitScript(() => {
      // Model a returning visitor who declined analytics, with cold HTTP cache.
      localStorage.setItem('milovi_school_analytics_consent_v1', 'denied')
      const observed = { lcp: null, shiftSum: 0, longTasks: [], supported: [] }
      window.__miloviColdGallery = observed
      const Observer = window.PerformanceObserver
      if (!Observer) return
      for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask']) {
        if (!Observer.supportedEntryTypes.includes(type)) continue
        observed.supported.push(type)
        const observer = new Observer((list) => {
          for (const entry of list.getEntries()) {
            if (type === 'largest-contentful-paint') {
              observed.lcp = { time: entry.startTime, tag: entry.element?.tagName ?? null,
                className: entry.element?.getAttribute('class') ?? null }
            } else if (type === 'layout-shift' && !entry.hadRecentInput) {
              observed.shiftSum += entry.value
            } else if (type === 'longtask') {
              observed.longTasks.push(entry.duration)
            }
          }
        })
        observer.observe({ type, buffered: true })
      }
    })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    const pageUrl = BASE_URL + '/materials/'
    const declarations = 'content-visibility:visible!important;contain-intrinsic-size:none!important;' +
      (policy === 'contained' ? 'contain:content!important' : 'contain:none!important')
    await page.route(pageUrl, async (route) => {
      const response = await route.fetch()
      const html = await response.text()
      const style = '<style id="cold-geometry-probe">@media(max-width:1023px){.gallery-materials-grid .cat-img-card-lux{' + declarations + '}}</style>'
      await route.fulfill({ response, body: html.replace('</head>', style + '</head>') })
    })
    session = await context.newCDPSession(page)
    await session.send('Performance.enable')
    await session.send('Emulation.setCPUThrottlingRate', { rate })
    const readMetrics = async () => Object.fromEntries((await session.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]))
    const before = await readMetrics()
    const response = await page.goto(pageUrl, { waitUntil: 'load', timeout: 30000 })
    assert.equal(response?.status(), 200)
    // Fixed observation window, not a purported final field LCP or CLS.
    await page.waitForTimeout(1200)
    const after = await readMetrics()
    const browserEvidence = await page.evaluate(() => {
      const perf = window.performance
      const nav = perf.getEntriesByType('navigation')[0]
      const paints = Object.fromEntries(perf.getEntriesByType('paint').map((entry) => [entry.name, entry.startTime]))
      const resources = perf.getEntriesByType('resource')
      const images = resources.filter((entry) => entry.initiatorType === 'img' || entry.initiatorType === 'image')
      const observed = window.__miloviColdGallery
      return { paints, nav: nav ? { domContentLoadedMs: nav.domContentLoadedEventEnd,
        loadMs: nav.loadEventEnd, responseEndMs: nav.responseEnd } : null,
        observed, imageRequests: images.length,
        imageTransferBytes: images.reduce((sum, entry) => sum + entry.transferSize, 0),
        resourceCount: resources.length }
    })
    // Inspect every card AFTER the timing snapshot; never force layout during
    // the cold measurement. Wait for fonts before comparing intrinsic sizes.
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const cards = page.locator('.gallery-materials-grid .cat-img-card-lux')
    const state = await cards.evaluateAll((nodes) => {
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const styles = [first, last].filter(Boolean).map((node) => {
        const css = getComputedStyle(node)
        return { visibility: css.contentVisibility, intrinsic: css.containIntrinsicSize,
          intrinsicWidth: css.containIntrinsicWidth, intrinsicHeight: css.containIntrinsicHeight,
          containment: css.contain }
      })
      const origin = first?.getBoundingClientRect()
      const geometry = nodes.map((node) => {
        const card = node.getBoundingClientRect()
        const cta = node.querySelector('.gallery-card-cta').getBoundingClientRect()
        return [card.x - origin.x, card.y - origin.y, card.width, card.height,
          cta.x - card.x, cta.y - card.y, cta.width, cta.height]
      })
      return { count: nodes.length, styles, lazy: nodes.every((node) => node.querySelector('img')?.loading === 'lazy'),
        geometry, contained: geometry.every(([, , width, height, x, y, w, h]) =>
          w > 0 && h >= 44 && x >= -1 && y >= -1 && x + w <= width + 1 && y + h <= height + 1),
        scrollHeight: document.documentElement.scrollHeight }
    })
    const evidence = { viewport: [width, height], rate, policy, browserEvidence, state, errors,
      metrics: Object.fromEntries(['TaskDuration', 'ScriptDuration', 'LayoutCount', 'LayoutDuration', 'RecalcStyleCount', 'RecalcStyleDuration'].map((name) => {
        const delta = after[name] - before[name]
        return [name, Number.isFinite(delta) && delta >= 0 ? delta : null]
      })) }
    coldGalleryEvidence.push(evidence)
    console.log('[gallery-cold-render-phase2]', JSON.stringify({ ...evidence, state: { ...state, geometry: undefined } }))
    assert.ok(state.count > 0 && state.lazy && state.styles.length === 2, JSON.stringify(state))
    assert.equal(await page.locator('#cold-geometry-probe').count(), 1)
    assert.ok(state.styles.every((item) => item.visibility === 'visible' &&
      item.intrinsicWidth === 'none' && item.intrinsicHeight === 'none' &&
      (policy === 'contained'
        ? item.containment === 'content' || ['layout', 'style', 'paint'].every((token) => item.containment.split(' ').includes(token)) &&
          !item.containment.includes('size')
        : item.containment === 'none')), JSON.stringify(state.styles))
    assert.ok(state.contained, 'Every card CTA must remain within its actual outer geometry')
    assert.equal(page.url(), pageUrl)
    assert.deepEqual(errors, [])
    return evidence
  } finally {
    try {
      if (session) {
        await session.send('Emulation.setCPUThrottlingRate', { rate: 1 })
        await session.send('Performance.disable')
        await session.detach()
      }
    } finally { await context.close() }
  }
}

for (const [width, height, rate] of [[390, 844, 1], [390, 844, 4], [768, 1024, 4]]) {
  await check(`diagnostic cold gallery ${width}×${height} CPU ×${rate}: stable geometry with/without containment`, async () => {
    const samples = []
    // Reverse the order in the second pair to reduce systematic warm-run bias.
    for (const policy of ['intrinsic', 'contained', 'contained', 'intrinsic']) {
      samples.push(await sampleColdGallery(width, height, rate, policy))
    }
    assert.equal(samples.length, 4)
    const reference = samples[0].state
    for (const sample of samples) {
      assert.equal(sample.state.count, reference.count)
      assert.ok(Math.abs(sample.state.scrollHeight - reference.scrollHeight) <= 1, 'Document height must not change')
      for (let index = 0; index < reference.geometry.length; index += 1) {
        const expected = reference.geometry[index]
        const actual = sample.state.geometry[index]
        assert.ok(actual.every((value, coordinate) => Math.abs(value - expected[coordinate]) <= 1),
          JSON.stringify({ policy: sample.policy, index, expected, actual }))
      }
    }
  })
}
await fs.writeFile(path.join(OUTPUT_DIR, 'gallery-cold-render-phase2.json'), JSON.stringify(coldGalleryEvidence, null, 2) + '\n', 'utf8')

process.on('unhandledRejection', (error) => {
  const detail = String(error instanceof Error ? error.stack ?? error.message : error)
    .split('\n').filter((line) => line.trim() && !/^\s+at\s/.test(line)).slice(0, 3).join(' | ')
    .replace(/[%\r\n]/g, ' ').replace(/::/g, ':').slice(0, 400)
  console.error(`::error title=visual-qa::${detail}`)
  process.exit(1)
})

const screenshots = (await fs.readdir(OUTPUT_DIR)).filter((name) => name.endsWith('.png')).sort()
const report = {
  baseUrl: BASE_URL,
  checks: number,
  passed: passed.length,
  failed: failures.length,
  screenshots,
  failures,
}
await fs.writeFile(path.join(OUTPUT_DIR, 'report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8')

await Promise.all([desktop.context.close(), mobile.context.close(), tablet.context.close()])
await browser.close()

if (failures.length > 0) {
  // GitHub turns `::error` workflow commands into check annotations, which are
  // readable through the checks API. Without them a red gate is only diagnosable
  // from the raw job log — and the log link expires and is not always reachable.
  for (const failure of failures) {
    const detail = (failure.message ?? '')
      .split('\n')
      .filter((line) => line.trim().length > 0 && !/^\s+at\s/.test(line))
      .slice(0, 4)
      .join(' | ')
    const clean = (value) => value.replace(/[%\r\n]/g, ' ').replace(/::/g, ':').slice(0, 400)
    console.error(`::error title=${failure.id} ${clean(failure.name)}::${clean(detail || 'failed')}`)
  }
  console.error(`\nVisual QA failed: ${passed.length}/${number} checks passed.`)
  process.exitCode = 1
} else {
  console.log(`\nVisual QA completed: ${passed.length}/${number} checks passed; ${screenshots.length} screenshots captured.`)
}
