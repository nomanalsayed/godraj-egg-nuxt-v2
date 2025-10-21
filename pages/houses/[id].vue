<template>
  <div class="p-6">
    <div v-if="house">
      <h1 class="text-2xl font-semibold">{{ house.name }}</h1>
      <p class="text-sm text-gray-500">{{ house.code }}</p>
      <p class="mt-4">Capacity: {{ house.capacity }}</p>
    </div>
    <div v-else>
      <p>House not found.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useRoute } from '#imports'

const route = useRoute()
const houseId = String(route.params.id)

const houses = reactive([
  { id: 'h1', name: 'House 01', code: 'DHK-H01', capacity: 10000 },
  { id: 'h2', name: 'House 02', code: 'DHK-H02', capacity: 9500 },
  { id: 'h3', name: 'House A', code: 'RNG-H01', capacity: 12000 },
])

const house = computed(() => houses.find(h => h.id === houseId))
</script>