<template>
  <div class="p-6 space-y-8">
    <h1 class="text-2xl font-semibold">Parent Stock Placement</h1>

    <form class="space-y-8" @submit.prevent="onSave">
      <!-- Selection Section -->
      <section class="rounded-2xl border p-5">
        <h2 class="text-lg font-semibold mb-4">1. Select Placement Location</h2>
        <div class="grid md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium">Unit</label>
            <select v-model="form.unitId" class="input">
              <option v-for="u in units" :key="u.id" :value="u.id">{{ u.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium">House</label>
            <select v-model="form.houseId" class="input">
              <option v-for="h in housesForUnit" :key="h.id" :value="h.id">{{ h.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium">Standards Group</label>
            <select v-model="form.standardGroupId" class="input">
              <option value="A">Group A</option>
              <option value="B">Group B</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium">Stock Type</label>
            <select v-model="form.stockType" class="input">
              <option value="Parent">Parent</option>
              <option value="GrandParent">Grand Parent</option>
              <option value="PS">P.S.</option>
            </select>
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium">Strain / Standard</label>
            <input v-model="form.strain" type="text" class="input" placeholder="Hubbard EP Parent Stock" />
          </div>
        </div>
      </section>

      <!-- Placement Details Section -->
      <section class="rounded-2xl border p-5">
        <h2 class="text-lg font-semibold mb-4">2. Placement Details</h2>
        <div class="grid md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium">Placement Date</label>
            <input v-model="form.placementDate" type="date" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium">Hatch Date</label>
            <input v-model="form.hatchDate" type="date" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium">Hatchery / Source</label>
            <input v-model="form.hatcherySource" type="text" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium">Birds Placed (Male)</label>
            <input v-model.number="form.malePlaced" type="number" min="0" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium">Birds Placed (Female)</label>
            <input v-model.number="form.femalePlaced" type="number" min="0" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium">Total Birds</label>
            <input :value="totalPlaced" type="text" class="input bg-gray-50" disabled />
          </div>
          <div>
            <label class="block text-sm font-medium">House Capacity</label>
            <input :value="houseCapacity" type="text" class="input bg-gray-50" disabled />
          </div>
          <div>
            <label class="block text-sm font-medium">Age at Placement (days)</label>
            <input v-model.number="form.ageAtPlacement" type="number" min="0" class="input" />
          </div>
          <div class="md:col-span-3">
            <label class="block text-sm font-medium">Comments</label>
            <textarea v-model="form.comments" rows="2" class="input"></textarea>
          </div>
        </div>
      </section>

      <!-- Actions -->
      <div class="flex items-center justify-end gap-2">
        <button type="button" class="btn-secondary" @click="resetForm">Reset</button>
        <button type="submit" class="btn">Save Placement</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import { navigateTo } from '#imports'

// ---- Types ----
interface Unit { id: string; name: string }
interface House { id: string; unitId: string; name: string; capacity: number; standardsGroup?: 'A' | 'B' }

// ---- Mock Data (replace with API calls) ----
const units = reactive<Unit[]>([
  { id: 'u1', name: 'Dhaka Unit' },
  { id: 'u2', name: 'Rangpur Unit' }
])

const houses = reactive<House[]>([
  { id: 'h1', unitId: 'u1', name: 'House 01', capacity: 10000, standardsGroup: 'A' },
  { id: 'h2', unitId: 'u1', name: 'House 02', capacity: 9500 },
  { id: 'h3', unitId: 'u2', name: 'House A', capacity: 12000, standardsGroup: 'B' },
])

// ---- Form State ----
const form = reactive({
  unitId: 'u1',
  houseId: 'h1',
  standardGroupId: 'A' as 'A' | 'B',
  stockType: 'Parent' as 'Parent' | 'GrandParent' | 'PS',
  strain: 'Hubbard EP Parent Stock',
  placementDate: new Date().toISOString().slice(0, 10),
  hatchDate: '' as string | undefined,
  hatcherySource: '' as string | undefined,
  malePlaced: 0,
  femalePlaced: 0,
  ageAtPlacement: undefined as number | undefined,
  comments: '' as string | undefined,
})

// ---- Computed Properties ----
const housesForUnit = computed(() => houses.filter(h => h.unitId === form.unitId))
const selectedHouse = computed(() => houses.find(h => h.id === form.houseId))
const totalPlaced = computed(() => (form.malePlaced || 0) + (form.femalePlaced || 0))
const houseCapacity = computed(() => selectedHouse.value?.capacity || 0)

// ---- Watchers ----
watch(() => form.unitId, (newUnitId) => {
  const firstHouse = housesForUnit.value[0]
  if (firstHouse) {
    form.houseId = firstHouse.id
  }
})

watch(selectedHouse, (newHouse) => {
  if (newHouse?.standardsGroup) {
    form.standardGroupId = newHouse.standardsGroup
  }
})

// ---- Actions ----
function resetForm() {
  // Reset logic here
}

async function onSave() {
  if (totalPlaced.value > houseCapacity.value) {
    if (!confirm('Total birds placed exceeds house capacity. Continue?')) {
      return
    }
  }

  const payload = {
    ...form,
    totalPlaced: totalPlaced.value,
    batchCode: `${units.find(u => u.id === form.unitId)?.name.slice(0,3).toUpperCase()}-${selectedHouse.value?.name.slice(-2)}-${new Date(form.placementDate).getFullYear().toString().slice(2)}${new Date(form.placementDate).getMonth()+1}`
  }

  try {
    // const newBatch = await $fetch('/api/batches', { method: 'POST', body: payload })
    console.log('SAVE PAYLOAD', payload)
    alert('Placement saved (mock). Redirecting...')
    // navigateTo(`/batches/${newBatch.id}`)
  } catch (e: any) {
    alert(`Error: ${e.message}`)
  }
}
</script>

<style lang="postcss" scoped>
@reference "tailwindcss";
.input {
  @apply w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-200;
}
.btn { @apply rounded-xl bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 active:scale-[.99]; }
.btn-secondary { @apply rounded-xl border px-4 py-2 hover:bg-gray-50; }
</style>