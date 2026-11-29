---
type: feat
"@zooui/nuxt"
"@zooui/theme-forest"
---

ZDateField, ZMonthField and ZYearField take their placeholder ink from a new `--zoo-placeholder` token, so a product sets it once in its CSS instead of passing `ui.base` to every field.

- Unset, it is Nuxt UI's placeholder ink, so nothing changes.
- Set it after the `base.css` import: `:root { --zoo-placeholder: light-dark(var(--color-slate-600), var(--color-slate-400)); }`. Check it clears 4.5:1 on your input fill.
- Other inputs keep Nuxt UI's placeholder ink, and a field's own `ui.base` still wins.
- A placeholder color set on `ui.input` in app.config no longer reaches these three fields: set `--zoo-placeholder` instead.
- Forest sets a darker placeholder that clears 4.5:1 on its inputs in every scheme.