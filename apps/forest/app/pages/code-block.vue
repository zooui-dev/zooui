<script setup lang="ts">
/**
 * ZCodeBlock's block layout (tests/code-block.spec.ts drives it): a tall pretty-printed JSON array with a `lang`, a
 * command holding one long unbroken token, a one-line block, and a line for comparison. The spec resizes the viewport
 * to check the code keeps the block's whole width and the copy button never covers the first line. The `data-*`
 * attributes are the spec's selectors. On the Forest theme.
 */
const ROWS = Array.from({ length: 6 }, (_, i) => ({ id: i + 1, name: `runner-${i + 1}`, region: 'eu-west-1', healthy: i % 2 === 0 }))
const json = JSON.stringify(ROWS, null, 2)
const longToken = `# list the runners\ncurl -H "Authorization: Bearer ${'x7Qm2vX9kLr4TzW8nB3cYh6Jd'.repeat(4)}" https://api.example.com/v1/runners`
</script>

<template>
  <main class="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-8">
    <header class="flex flex-col gap-1">
      <h2 class="text-xl font-semibold text-highlighted">ZCodeBlock</h2>
      <p class="text-sm text-muted">
        A multi-line block gives its code the whole width; the language label and the copy button sit over its
        top-right corner. A block of one line keeps them beside it, in its row. The Playwright specs in
        tests/code-block.spec.ts drive these blocks.
      </p>
    </header>
    <ZCodeBlock variant="block" lang="json" :code="json" data-code="json" />
    <ZCodeBlock variant="block" :code="longToken" data-code="long" />
    <ZCodeBlock variant="block" lang="sh" code="export PRODUCT_TOKEN=pk_live_123" data-code="one" />
    <ZCodeBlock variant="line" code="pnpm add @zooui/theme-forest" data-code="line" />
  </main>
</template>
