import { expect, test, type Page } from '@playwright/test'

// ZCodeBlock's block layout (pages/code-block.vue) on the theme-free base: the code takes the block's whole inner
// width at every size, the copy button and the language label sit together over the top-right corner without
// covering the first line, a block of one line keeps them in its row, and the wrapping rule holds — a wide block wraps a long token, a narrow one (under 360px)
// scrolls rather than breaking words into stacks of a few characters.

async function open(page: Page, width: number, mode: 'light' | 'dark' = 'light') {
  await page.setViewportSize({ width, height: 900 })
  await page.addInitScript((m) => localStorage.setItem('product-color-mode', m), mode)
  await page.goto('/code-block')
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
}

/** The block's geometry, measured in one round trip: the wrap's inner (content-box) width, the pre's width and
 *  overflow, the first line's text box, the copy button's and the label's boxes, and how many line boxes each
 *  source line took. */
const measure = (page: Page, name: string) => page.locator(`[data-code="${name}"]`).evaluate((wrap) => {
  const pre = wrap.querySelector('pre')!
  const button = wrap.querySelector('button')!.getBoundingClientRect()
  const lang = wrap.querySelector('pre ~ div > span')?.getBoundingClientRect() ?? null
  const cs = getComputedStyle(wrap)
  const inner = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
  const text = pre.textContent!
  // a Range over the first source line, inside whichever text node holds it
  // (Vue's fragment leaves short text nodes around the code's own; skip the ones with nothing to show)
  const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n as Text).data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP })
  const node = walker.nextNode() as Text
  const range = document.createRange()
  range.setStart(node, node.data.search(/\S/))
  range.setEnd(node, node.data.includes('\n') ? node.data.indexOf('\n') : node.length)
  const first = [...range.getClientRects()].map((r) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom }))
  const lineHeight = parseFloat(getComputedStyle(pre).lineHeight)
  const contentHeight = pre.clientHeight - parseFloat(getComputedStyle(pre).paddingTop) - parseFloat(getComputedStyle(pre).paddingBottom)
  return {
    inner, pre: pre.getBoundingClientRect().width, top: wrap.getBoundingClientRect().top,
    scrolls: pre.scrollWidth > pre.clientWidth + 1,
    button: { left: button.left, right: button.right, top: button.top, bottom: button.bottom },
    lang: lang && { left: lang.left, right: lang.right, top: lang.top, bottom: lang.bottom },
    first, lineBoxes: Math.round(contentHeight / lineHeight), sourceLines: text.split('\n').length,
  }
})

type Box = { left: number, right: number, top: number, bottom: number }
const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

for (const width of [1280, 360, 320]) {
  for (const mode of ['light', 'dark'] as const) {
    test(`a ${width}px block (${mode}): the code takes the whole width, the toolbar sits clear of the first line`, async ({ page }) => {
      await open(page, width, mode)
      for (const name of ['json', 'long']) {
        const m = await measure(page, name)
        expect(m.pre, `${name}: the pre spans the block's inner width`).toBeGreaterThanOrEqual(m.inner - 2)
        expect(m.first.length, `${name}: the first line has text to measure`).toBeGreaterThan(0)
        for (const line of m.first) {
          expect(overlaps(line, m.button), `${name}: the copy button covers the first line`).toBe(false)
          if (m.lang) expect(overlaps(line, m.lang), `${name}: the label covers the first line`).toBe(false)
        }
        // the toolbar is at the top, inside the padding, not centered in a tall block
        expect(m.button.top - m.top).toBeLessThan(16)
      }
      const json = await measure(page, 'json')
      expect(json.lang, 'the label is shown').not.toBeNull()
      const center = (b: Box) => (b.top + b.bottom) / 2
      expect(Math.abs(center(json.lang!) - center(json.button)), 'the label sits beside the button').toBeLessThan(2)
      expect(json.lang!.right).toBeLessThanOrEqual(json.button.left)
    })
  }
}

test('a wide block wraps a long token; a narrow one scrolls instead of shredding words', async ({ page }) => {
  await open(page, 1280)
  const wide = await measure(page, 'long')
  expect(wide.scrolls).toBe(false)
  expect(wide.lineBoxes).toBeGreaterThan(wide.sourceLines)
  // the words before the token share one line and the token starts the next: only the token, which fits no line,
  // breaks mid-word (break-all would have filled the first line with the token's head)
  const split = await page.locator('[data-code="long"] pre').evaluate((pre) => {
    const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT)
    let node = walker.nextNode() as Text
    while (!node.data.includes('x7Qm')) node = walker.nextNode() as Text
    const at = node.data.indexOf('x7Qm')
    const r = document.createRange()
    r.setStart(node, node.data.indexOf('curl')); r.setEnd(node, at - 1)
    const head = [...r.getClientRects()]
    r.setStart(node, at); r.setEnd(node, at + 1)
    return { headLines: new Set(head.map((h) => Math.round(h.top))).size, headTop: head[0]!.top, tokenTop: r.getBoundingClientRect().top }
  })
  expect(split.headLines).toBe(1)
  expect(split.tokenTop).toBeGreaterThan(split.headTop)

  await open(page, 320)
  for (const name of ['json', 'long']) {
    const narrow = await measure(page, name)
    expect(narrow.lineBoxes, `${name}: one line box per source line`).toBe(narrow.sourceLines)
  }
  expect((await measure(page, 'long')).scrolls).toBe(true)
})

test('a block of one line keeps its toolbar in the row: no empty band above the code', async ({ page }) => {
  await open(page, 1280)
  const row = await page.locator('[data-code="one"]').evaluate((wrap) => {
    const [pre, lang, button] = [wrap.querySelector('pre')!, wrap.querySelector('pre ~ div > span')!, wrap.querySelector('button')!].map((e) => e.getBoundingClientRect())
    return { padTop: parseFloat(getComputedStyle(wrap.querySelector('pre')!).paddingTop), beside: pre!.right <= lang!.left && lang!.right <= button!.left }
  })
  expect(row).toEqual({ padTop: 0, beside: true })
})

test('the line variant keeps its one row: prompt, command, copy', async ({ page }) => {
  await open(page, 1280)
  const row = await page.locator('[data-code="line"]').evaluate((wrap) => {
    const [prompt, pre, button] = [wrap.querySelector('span')!, wrap.querySelector('pre')!, wrap.querySelector('button')!].map((e) => e.getBoundingClientRect())
    return { display: getComputedStyle(wrap).display, order: prompt!.right <= pre!.left && pre!.right <= button!.left }
  })
  expect(row).toEqual({ display: 'flex', order: true })
})
