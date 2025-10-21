<template>
  <div class="p-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-semibold">Units</h1>
      <NuxtLink to="/units/new" class="btn">+ New Unit</NuxtLink>
    </div>

    <div class="mt-8">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="unit in units" :key="unit.id" class="border rounded-2xl p-4">
          <NuxtLink :to="`/units/manage?id=${unit.id}`" class="font-semibold text-lg hover:underline">{{ unit.name }}</NuxtLink>
          <p class="text-sm text-gray-500">{{ unit.code }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'

const units = reactive([
  { id: 'u1', name: 'Dhaka Unit', code: 'DHK-01' },
  { id: 'u2', name: 'Rangpur Unit', code: 'RNG-01' },
])
</script>

<style scoped>
@reference "tailwindcss";
.btn {
  @apply rounded-xl bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 active:scale-[.99];
}
</style>