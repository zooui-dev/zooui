import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

// --zoo-placeholder (pages/placeholder.vue), against the production build: the product sets it with light-dark() in
// main.css, and the three entry fields paint their pattern with it in both modes, which only resolves in production
// because the base declares color-scheme on the root. A field's own `ui.base` still wins; a plain UInput, ZMaskedInput
// and ZNumberInput keep Nuxt UI's dimmed ink; and with the base's own default in place of the product's value the entry
// fields fall back to Nuxt UI's dimmed ink too, as in a product that never sets it.

/** The base's default, as base.css declares it. Lightning CSS merges every `:root` rule into one, so in this build the
 *  base's declaration is folded under the product's and cannot be uncovered by removing the product's: the test puts
 *  the base's value in its place, which is what a product that sets nothing compiles to. */
const BASE_DEFAULT = /^\s*:root \{ --zoo-placeholder:\s*([^;]+);/m.exec(readFileSync(new URL('../../../packages/nuxt/assets/css/base.css', import.meta.url), 'utf8'))![1]!

const toggle = (page: Page) => page.getByRole('group', { name: 'Theme' })
const hydrated = (page: Page) => expect(toggle(page).getByRole('button', { name: 'dark', exact: true })).toBeEnabled()

async function open(page: Page, mode: 'light' | 'dark') {
  await page.addInitScript((m) => localStorage.setItem('product-color-mode', m), mode)
  await page.goto('/placeholder')
  await page.waitForLoadState('networkidle')
  await hydrated(page)
  if (mode === 'dark') await expect(page.locator('html')).toHaveClass(/dark/)
  else await expect(page.locator('html')).not.toHaveClass(/dark/)
}

const FIELDS = ['date', 'month', 'year', 'overridden', 'plain', 'masked', 'number'] as const

/** Each field's ::placeholder color beside the colors it may be, all as canvas pixels (computed colors can be oklch,
 *  color-mix or a compiled light-dark()). A field with no input or no placeholder throws, so it can never pass. */
const inks = (page: Page, expected: Record<string, string>) => page.evaluate(({ fields, want }) => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const probe = document.createElement('div'); document.body.append(probe)
  const rgb = (c: string) => {
    probe.style.color = c; ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = getComputedStyle(probe).color; ctx.fillRect(0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).join()
  }
  const got = Object.fromEntries(fields.map((f) => {
    const input = document.querySelector<HTMLInputElement>(`[data-ph="${f}"] input`)
    if (!input?.placeholder) throw new Error(`no placeholder in [data-ph="${f}"]`)
    return [f, rgb(getComputedStyle(input, '::placeholder').color)]
  }))
  const wanted = Object.fromEntries(Object.entries(want).map(([k, v]) => [k, rgb(v)]))
  probe.remove()
  return { got, wanted }
}, { fields: [...FIELDS], want: expected })

for (const mode of ['light', 'dark'] as const) {
  test(`--zoo-placeholder (${mode}): the entry fields take the product's ink, everything else Nuxt UI's`, async ({ page }) => {
    await open(page, mode)
    const { got, wanted } = await inks(page, {
      product: mode === 'light' ? 'var(--color-slate-600)' : 'var(--color-slate-400)',
      dimmed: 'var(--ui-text-dimmed)',
      error: 'var(--ui-error)',
    })
    // The two inks differ in this mode, so a field on the wrong one cannot match by accident.
    expect(wanted.product).not.toBe(wanted.dimmed)
    expect(got).toEqual({
      date: wanted.product, month: wanted.product, year: wanted.product,
      overridden: wanted.error,
      plain: wanted.dimmed, masked: wanted.dimmed, number: wanted.dimmed,
    })
  })

  test(`--zoo-placeholder (${mode}): unset by the product, the entry fields keep Nuxt UI's dimmed ink`, async ({ page }) => {
    await open(page, mode)
    expect(BASE_DEFAULT).toBe('var(--ui-text-dimmed)')
    // The built stylesheet's one --zoo-placeholder, the product's, replaced by the base's default.
    const replaced = await page.evaluate((value) => {
      let n = 0
      const walk = (rules: CSSRuleList) => {
        for (const r of rules) {
          if (r instanceof CSSStyleRule && r.style.getPropertyValue('--zoo-placeholder')) { r.style.setProperty('--zoo-placeholder', value); n++ }
          if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules)
        }
      }
      for (const s of document.styleSheets) walk(s.cssRules)
      return n
    }, BASE_DEFAULT)
    expect(replaced).toBe(1)
    const { got, wanted } = await inks(page, { dimmed: 'var(--ui-text-dimmed)', error: 'var(--ui-error)' })
    expect(got).toEqual({
      date: wanted.dimmed, month: wanted.dimmed, year: wanted.dimmed,
      overridden: wanted.error,
      plain: wanted.dimmed, masked: wanted.dimmed, number: wanted.dimmed,
    })
  })
}
