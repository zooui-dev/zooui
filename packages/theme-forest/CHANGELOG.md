# @zooui/theme-forest

## 0.5.0

### 🚀 Enhancements

- [#46](https://github.com/zooui-dev/zooui/pull/46) [`6fed47a`](https://github.com/zooui-dev/zooui/commit/6fed47aab64e37bba1f17e0e4658e015f0be31ab) - ZDateField, ZMonthField and ZYearField take their placeholder ink from a new `--zoo-placeholder` token, so a product sets it once in its CSS instead of passing `ui.base` to every field.
  
  - Unset, it is Nuxt UI's placeholder ink, so nothing changes.
  - Set it after the `base.css` import: `:root { --zoo-placeholder: light-dark(var(--color-slate-600), var(--color-slate-400)); }`. Check it clears 4.5:1 on your input fill.
  - Other inputs keep Nuxt UI's placeholder ink, and a field's own `ui.base` still wins.
  - A placeholder color set on `ui.input` in app.config no longer reaches these three fields: set `--zoo-placeholder` instead.
  - Forest sets a darker placeholder that clears 4.5:1 on its inputs in every scheme.

### 🌊 Dependencies

- @zooui/nuxt@0.5.0

## 0.4.1

### Patch Changes

- Updated dependencies
  - @zooui/nuxt@0.4.1

## 0.4.0

### Patch Changes

- Updated dependencies
  - @zooui/nuxt@0.4.0

## 0.3.1

### 🩹 Fixes

- [#33](https://github.com/zooui-dev/zooui/pull/33) [`e3be7e7`](https://github.com/zooui-dev/zooui/commit/e3be7e7d9f14f532ce751110a6ea97fb968ada44) - Warning, success and info icons and text in Forest are easier to see in light mode.

### 🌊 Dependencies

- @zooui/nuxt@0.3.1

## 0.3.0

### 🩹 Fixes

- [#29](https://github.com/zooui-dev/zooui/pull/29) [`e12b661`](https://github.com/zooui-dev/zooui/commit/e12b6610a9189d7df3782f661af8f3359190de51) - Grids no longer draw over a sticky page header when the page scrolls.

### 🌊 Dependencies

- @zooui/nuxt@0.3.0

## 0.2.0

### Patch Changes

- Updated dependencies
  - @zooui/nuxt@0.2.0

## 0.1.1

### 📖 Documentation

- [#2](https://github.com/zooui-dev/zooui/pull/2) [`d278b48`](https://github.com/zooui-dev/zooui/commit/d278b481b0929fda838edee74af6b4d7291c7352) Thanks [@JohnCampionJr](https://github.com/JohnCampionJr)! - README links to the base layer's colored edges and releasing now point at their new pages in docs/.

### 🌊 Dependencies

- @zooui/nuxt@0.1.1

## 0.1.0

### Minor Changes

- Initial release
