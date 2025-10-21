<template>
  <div class="p-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-semibold">Houses</h1>
      <NuxtLink to="/units/new" class="btn">+ New House</NuxtLink>
    </div>

    <div class="mt-8">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="house in houses" :key="house.id" class="border rounded-2xl p-4">
          <NuxtLink :to="`/houses/${house.id}`" class="font-semibold text-lg hover:underline">{{ house.name }}</NuxtLink>
          <p class="text-sm text-gray-500">{{ house.code }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'

const houses = reactive([
  { id: 'h1', name: 'House 01', code: 'DHK-H01' },
  { id: 'h2', name: 'House 02', code: 'DHK-H02' },
  { id: 'h3', name: 'House A', code: 'RNG-H01' },
])
</script>

<style scoped>
@reference "tailwindcss";
.btn {
  @apply rounded-xl bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 active:scale-[.99];
}
</style>