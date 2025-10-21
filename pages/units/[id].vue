<template>
  <div class="p-6 space-y-8">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-semibold">Manage Unit & Houses</h1>
      <div class="flex gap-2">
        <NuxtLink to="/units" class="btn-secondary">← Back to Units</NuxtLink>
        <button class="btn" @click="onSaveUnit">Save Unit</button>
      </div>
    </div>

    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Unit Form -->
      <section class="rounded-2xl border p-5 lg:col-span-1">
        <h2 class="text-lg font-semibold mb-4">Unit Details</h2>
        <div class="space-y-3">
          <div>
            <label class="label">Unit Name</label>
            <input v-model="unitForm.name" class="input" placeholder="Dhaka Unit" />
          </div>
          <div>
            <label class="label">Code / Short ID</label>
            <input v-model="unitForm.code" class="input uppercase" placeholder="DHK-01" />
          </div>
          <div>
            <label class="label">Location</label>
            <input v-model="unitForm.location" class="input" placeholder="Dhaka / Rampura" />
          </div>
          <div>
            <label class="label">Status</label>
            <select v-model="unitForm.status" class="input">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label class="label">Default Standards Group</label>
            <select v-model="unitForm.defaultStandardsGroup" class="input">
              <option :value="undefined">— None —</option>
              <option value="A">Group A</option>
              <option value="B">Group B</option>
            </select>
          </div>
          <div>
            <label class="label">Target Cycle Weeks</label>
            <input v-model.number="unitForm.targetCycleWeeks" type="number" min="1" class="input" />
          </div>
          <div>
            <label class="label">Notes</label>
            <textarea v-model="unitForm.notes" rows="2" class="input"></textarea>
          </div>
        </div>

        <p v-if="errors.unit" class="text-red-600 text-sm mt-3">{{ errors.unit }}</p>
      </section>

      <!-- Houses Table -->
      <section class="rounded-2xl border p-5 lg:col-span-2 overflow-x-auto">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold">Houses in {{ unitForm.name || 'Unit' }}</h2>
          <div class="flex gap-2">
            <button class="btn" @click="addHouse">+ Add House</button>
            <label class="btn-secondary cursor-pointer">
              Import CSV
              <input type="file" accept=".csv" class="hidden" @change="onCsvFile" />
            </label>
          </div>
        </div>

        <table class="min-w-[1100px] w-full text-sm">
          <thead>
            <tr class="bg-gray-50 text-left">
              <th class="th">Name</th>
              <th class="th">Code</th>
              <th class="th">Capacity (birds)</th>
              <th class="th">Standards Group</th>
              <th class="th">Status</th>
              <th class="th">Notes</th>
              <th class="th w-48">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(h, i) in houses" :key="h.id" class="border-b">
              <td class="td">
                <input v-model="h.name" class="input input-sm" placeholder="House 1" />
              </td>
              <td class="td">
                <input v-model="h.code" class="input input-sm uppercase" placeholder="DHK-H01" />
              </td>
              <td class="td w-32">
                <input v-model.number="h.capacity" type="number" min="0" class="input input-sm" />
              </td>
              <td class="td w-40">
                <select v-model="h.standardsGroup" class="input input-sm">
                  <option :value="undefined">Inherit ({{ unitForm.defaultStandardsGroup || 'None' }})</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                </select>
              </td>
              <td class="td w-44">
                <select v-model="h.status" class="input input-sm">
                  <option value="Available">Available</option>
                  <option value="Running">Running</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </td>
              <td class="td">
                <input v-model="h.notes" class="input input-sm" placeholder="—" />
              </td>
              <td class="td">
                <div class="flex flex-wrap gap-2">
                  <button type="button" class="btn-secondary btn-sm" @click="goCreateBatch(h)">Create Batch</button>
                  <button type="button" class="btn-secondary btn-sm" @click="viewMetrics(h)">View Metrics</button>
                  <button type="button" class="btn-danger btn-sm" @click="removeHouse(i)" :disabled="h.status==='Running'">Delete</button>
                </div>
                <p v-if="h.status==='Running'" class="text-[11px] text-amber-600 mt-1">Cannot delete while a batch is running.</p>
              </td>
            </tr>
          </tbody>
        </table>

        <p v-if="errors.houses" class="text-red-600 text-sm mt-3">{{ errors.houses }}</p>
      </section>
    </div>

    <!-- Metrics Rollups (display-only mock) -->
    <section class="rounded-2xl border p-5">
      <h2 class="text-lg font-semibold mb-4">Current KPIs (Display Only)</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Birds Placed" :value="formatNum(unitMetrics.birdsPlaced)" />
        <KpiCard label="Current Stock" :value="formatNum(unitMetrics.currentStock)" />
        <KpiCard label="Livability %" :value="unitMetrics.livabilityPct.toFixed(2)" />
        <KpiCard label="Achievement %" :value="unitMetrics.achievementPct.toFixed(2)" />
      </div>
      <p class="text-xs text-gray-500 mt-3">Note: KPIs are mock values here and should be wired to your analytics API.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useRoute, useRouter, navigateTo } from '#imports'

// ---- Types ----

type Status = 'Active' | 'Inactive'

type HouseStatus = 'Available' | 'Running' | 'Maintenance' | 'Inactive'

type StandardGroupId = 'A' | 'B' | undefined

interface Unit {
  id: string
  name: string
  code: string
  location?: string
  notes?: string
  status: Status
  defaultStandardsGroup?: StandardGroupId
  targetCycleWeeks: number
}

interface House {
  id: string
  unitId: string
  name: string
  code: string
  capacity: number
  standardsGroup?: StandardGroupId
  status: HouseStatus
  notes?: string
  currentBatchId?: string
}

interface HouseMetrics {
  birdsPlaced: number
  currentStock: number
  depletionPct: number
  livabilityPct: number
  feedConsumedKg: number
  hhheWeekly: number
  hhheCumulative: number
  productionPct: number
  achievementPct: number
}

interface UnitMetrics extends HouseMetrics {}

// ---- Mock load (replace with real API) ----

const route = useRoute()
const router = useRouter()
const unitId = String(route.params.id || 'new')

const unitForm = reactive<Unit>({
  id: unitId,
  name: '',
  code: '',
  location: '',
  notes: '',
  status: 'Active',
  defaultStandardsGroup: undefined,
  targetCycleWeeks: 65
})

const houses = reactive<House[]>([])

const unitMetrics = reactive<UnitMetrics>({
  birdsPlaced: 0,
  currentStock: 0,
  depletionPct: 0,
  livabilityPct: 100,
  feedConsumedKg: 0,
  hhheWeekly: 0,
  hhheCumulative: 0,
  productionPct: 0,
  achievementPct: 0
})

// ---- Errors ----
const errors = reactive<{ unit?: string; houses?: string }>({})

// ---- Actions ----
function addHouse() {
  const idx = houses.length + 1
  houses.push({
    id: cryptoId(),
    unitId: unitForm.id,
    name: `House ${idx}`,
    code: `${(unitForm.code || 'UNIT').toUpperCase()}-H${String(idx).padStart(2, '0')}`,
    capacity: 0,
    standardsGroup: undefined,
    status: 'Available',
    notes: ''
  })
}

function removeHouse(i: number) {
  const h = houses[i]
  if (h.status === 'Running') return
  houses.splice(i, 1)
}

function goCreateBatch(h: House) {
  // Navigate to your batch creation page with prefilled unit/house
  navigateTo({ path: '/batches/create', query: { unitId: unitForm.id, houseId: h.id }})
}

function viewMetrics(h: House) {
  // Navigate to a metrics page for this house
  navigateTo({ path: `/houses/${h.id}/metrics` })
}

function cryptoId() {
  return Math.random().toString(36).slice(2, 10)
}

function validateUnit(): boolean {
  errors.unit = undefined
  if (!unitForm.name?.trim()) {
    errors.unit = 'Unit name is required.'
    return false
  }
  if (!unitForm.code?.trim()) {
    errors.unit = 'Unit code is required.'
    return false
  }
  return true
}

function validateHouses(): boolean {
  errors.houses = undefined
  const names = new Set<string>()
  const codes = new Set<string>()
  for (const h of houses) {
    if (!h.name?.trim()) { errors.houses = 'Each house must have a name.'; return false }
    if (!h.code?.trim()) { errors.houses = 'Each house must have a code.'; return false }
    if (h.capacity < 0) { errors.houses = 'House capacity must be ≥ 0.'; return false }
    if (names.has(h.name)) { errors.houses = `Duplicate house name: ${h.name}`; return false }
    if (codes.has(h.code)) { errors.houses = `Duplicate house code: ${h.code}`; return false }
    names.add(h.name); codes.add(h.code)
  }
  return true
}

async function onSaveUnit() {
  if (!validateUnit() || !validateHouses()) return

  const payload = {
    unit: unitForm,
    houses
  }

  try {
    // Replace with your API calls
    // if (unitId === 'new') await $fetch('/api/units', { method: 'POST', body: payload.unit })
    // else await $fetch(`/api/units/${unitId}`, { method: 'PUT', body: payload.unit })
    // await $fetch(`/api/units/${unitForm.id}/houses/import`, { method: 'POST', body: houses })

    console.log('SAVE PAYLOAD', payload)
    alert('Saved Unit & Houses (mock). Wire to your API next.')
  } catch (e: any) {
    errors.unit = e?.message || 'Failed to save.'
  }
}

// ---- CSV Import (Optional) ----
/** CSV headers:
 * name,code,capacity,standardsGroup,status,notes
 * standardsGroup: A|B|empty (inherit)
 * status: Available|Running|Maintenance|Inactive
 */
function onCsvFile(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const text = String(reader.result || '')
      importHousesCsv(text)
      input.value = ''
    } catch (e: any) {
      errors.houses = 'CSV import failed: ' + (e?.message || 'Unknown error')
    }
  }
  reader.readAsText(file)
}

function importHousesCsv(text: string) {
  const lines = text.trim().split(/\r?\n/)
  if (!lines.length) throw new Error('Empty CSV')
  const header = lines[0].trim().split(',').map(h => h.trim().toLowerCase())
  const expected = ['name','code','capacity','standardsgroup','status','notes']
  const missing = expected.filter(h => !header.includes(h))
  if (missing.length) throw new Error('Missing headers: ' + missing.join(', '))
  const idx: Record<string, number> = {}
  header.forEach((h, i) => idx[h] = i)

  const imported: House[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',')
    if (!cols.length || !cols[0]) continue
    const name = cols[idx['name']]?.trim()
    const code = cols[idx['code']]?.trim()
    if (!name || !code) continue
    const capacity = Number(cols[idx['capacity']] || 0)
    const sg = (cols[idx['standardsgroup']]?.trim() || '').toUpperCase()
    const status = (cols[idx['status']]?.trim() || 'Available') as HouseStatus
    const notes = cols[idx['notes']]?.trim() || ''

    imported.push({
      id: cryptoId(),
      unitId: unitForm.id,
      name,
      code,
      capacity: Number.isFinite(capacity) ? capacity : 0,
      standardsGroup: sg === 'A' || sg === 'B' ? (sg as 'A'|'B') : undefined,
      status,
      notes
    })
  }

  // Merge by code (replace if exists)
  const byCode = new Map(houses.map(h => [h.code.toLowerCase(), h]))
  for (const h of imported) byCode.set(h.code.toLowerCase(), h)
  const merged = Array.from(byCode.values())
  houses.splice(0, houses.length, ...merged)
}

// ---- Utils ----
function formatNum(n: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n)
}
</script>

<script lang="ts">
// Register minimal components here to keep the SFC standalone
export default {
  components: {
    KpiCard: {
      props: { label: String, value: String },
      template: `
        <div class='rounded-xl border p-4'>
          <p class='text-xs text-gray-500 mb-1'>{{ label }}</p>
          <p class='text-xl font-semibold'>{{ value }}</p>
        </div>
      `
    }
  }
}
</script>

<style lang="postcss" scoped>
@reference "tailwindcss";
.label { @apply block text-sm font-medium mb-1; }
.input { @apply w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-200; }
.input-sm { @apply py-1 text-sm; }
.btn { @apply rounded-xl bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 active:scale-[.99]; }
.btn-secondary { @apply rounded-xl border px-4 py-2 hover:bg-gray-50; }
.btn-danger { @apply rounded-xl bg-rose-600 text-white px-3 py-1 hover:bg-rose-700; }
.btn-sm { @apply py-1 text-xs; }
.th { @apply px-3 py-2 text-xs font-semibold text-gray-700 border-b; }
.td { @apply px-3 py-2 align-top; }
</style>
