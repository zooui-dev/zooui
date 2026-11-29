<script setup lang="ts">
/**
 * The product's placeholder ink, --zoo-placeholder (main.css), and where it reaches (tests/placeholder.spec.ts): the
 * three entry fields, whose placeholder is their pattern, and one that overrides it through `ui.base`; and the inputs
 * that keep Nuxt UI's own placeholder ink, a plain UInput, ZMaskedInput and ZNumberInput. Every field is empty, so its
 * placeholder shows. The `data-ph` attributes are the spec's selectors.
 */
import { Temporal } from 'temporal-polyfill/implementation'

const day = ref<Temporal.PlainDate | null>(null)
const overridden = ref<Temporal.PlainDate | null>(null)
const month = ref<Temporal.PlainYearMonth | null>(null)
const year = ref<number | null>(null)
const masked = ref<string | null>(null)
const amount = ref<number | null>(null)
</script>

<template>
  <main class="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8">
    <h1 class="text-2xl font-semibold text-highlighted">Placeholder ink</h1>
    <div class="grid gap-4 sm:grid-cols-3">
      <UFormField data-ph="date" label="Day"><ZDateField v-model="day" /></UFormField>
      <UFormField data-ph="month" label="Month"><ZMonthField v-model="month" /></UFormField>
      <UFormField data-ph="year" label="Year"><ZYearField v-model="year" /></UFormField>
      <UFormField data-ph="overridden" label="Its own ink">
        <ZDateField v-model="overridden" :ui="{ base: 'placeholder:text-error' }" />
      </UFormField>
      <UFormField data-ph="plain" label="Note"><UInput placeholder="Anything" /></UFormField>
      <UFormField data-ph="masked" label="Code"><ZMaskedInput v-model="masked" mask="AA-####" placeholder="AB-1234" /></UFormField>
      <UFormField data-ph="number" label="Amount"><ZNumberInput v-model="amount" placeholder="0" /></UFormField>
    </div>
  </main>
</template>
