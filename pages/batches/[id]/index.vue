<template>
  <div class="p-6 space-y-8">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold">Batch Summary</h1>
        <p class="text-sm text-gray-500">Batch <span class="font-mono">{{ batch.batchCode }}</span> · {{ unit?.name }} → {{ house?.name }}</p>
      </div>
      <div class="flex gap-2">
        <NuxtLink class="btn-secondary" :to="{ path: '/units/' + (unit?.id || '') }">← Back to Unit</NuxtLink>
        <NuxtLink class="btn-secondary" :to="{ path: '/production/' + batch.id }">+ Add Weekly Data</NuxtLink>
        <button class="btn" @click="refresh">Refresh</button>
      </div>
    </div>

    <!-- Status & Quick Facts -->
    <section class="rounded-2xl border p-5">
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Status" :value="batch.status" />
        <KpiCard label="Placement Date" :value="fmtDate(batch.placementDate)" />
        <KpiCard label="Days in Cycle" :value="daysInCycle.toString()" />
        <KpiCard label="Expected End" :value="fmtDate(batch.expectedEndDate)" />
      </div>
    </section>

    <!-- KPIs -->
    <section class="rounded-2xl border p-5">
      <h2 class="text-lg font-semibold mb-4">Key Metrics</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Birds Placed" :value="formatNum(metrics.birdsPlaced)" />
        <KpiCard label="Current Stock" :value="formatNum(metrics.currentStock)" />
        <KpiCard label="Depletion %" :value="pct(metrics.depletionPct)" />
        <KpiCard label="Livability %" :value="pct(metrics.livabilityPct)" />
        <KpiCard label="Feed Consumed (kg)" :value="formatNum(metrics.feedConsumedKg)" />
        <KpiCard label="HE/W/B" :value="formatNum(metrics.hePerWeekPerBird)" />
        <KpiCard label="HHHE (Weekly)" :value="formatNum(metrics.hhheWeekly)" />
        <KpiCard label="HHHE (Cumulative)" :value="formatNum(metrics.hhheCumulative)" />
        <KpiCard label="Production % (H.House PR)" :value="pct(metrics.productionPct)" />
        <KpiCard label="Achievement %" :value="pct(metrics.achievementPct)" />
      </div>
    </section>

    <!-- Standard Link & Meta -->
    <section class="rounded-2xl border p-5">
      <div class="grid md:grid-cols-2 gap-6">
        <div>
          <h3 class="font-semibold mb-2">Linked Standard</h3>
          <div class="rounded-xl border p-4">
            <p class="text-sm"><span class="text-gray-500">Group:</span> <span class="font-medium">{{ batch.standardGroupId || '—' }}</span></p>
            <p class="text-sm"><span class="text-gray-500">Stock Type:</span> <span class="font-medium">{{ batch.stockType }}</span></p>
            <p class="text-sm"><span class="text-gray-500">Strain:</span> <span class="font-medium">{{ batch.strain }}</span></p>
            <NuxtLink class="inline-block mt-3 btn-secondary" to="/settings/standards">View Standards</NuxtLink>
          </div>
        </div>
        <div>
          <h3 class="font-semibold mb-2">House</h3>
          <div class="rounded-xl border p-4">
            <p class="text-sm"><span class="text-gray-500">House:</span> <span class="font-medium">{{ house?.name }}</span> <span class="text-gray-400">({{ house?.code }})</span></p>
            <p class="text-sm"><span class="text-gray-500">Capacity:</span> <span class="font-medium">{{ formatNum(house?.capacity || 0) }}</span></p>
            <p class="text-sm"><span class="text-gray-500">Unit:</span> <span class="font-medium">{{ unit?.name }}</span></p>
            <NuxtLink class="inline-block mt-3 btn-secondary" :to="{ path: '/units/' + (unit?.id || '') }">Go to Unit</NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Tabs -->
    <section class="rounded-2xl border p-5">
      <div class="flex gap-2 border-b mb-4">
        <button class="tab" :class="{ 'tab--active': tab==='overview' }" @click="tab='overview'">Overview</button>
        <button class="tab" :class="{ 'tab--active': tab==='charts' }" @click="tab='charts'">Charts</button>
        <button class="tab" :class="{ 'tab--active': tab==='weekly' }" @click="tab='weekly'">Weekly Log</button>
        <button class="tab" :class="{ 'tab--active': tab==='notes' }" @click="tab='notes'">Notes</button>
      </div>

      <!-- OVERVIEW -->
      <div v-if="tab==='overview'" class="space-y-6">
        <div class="grid lg:grid-cols-3 gap-6">
          <div class="rounded-xl border p-4">
            <h4 class="font-medium mb-2">Placement</h4>
            <ul class="text-sm space-y-1">
              <li><span class="text-gray-500">Date:</span> {{ fmtDate(batch.placementDate) }}</li>
              <li><span class="text-gray-500">Hatchery:</span> {{ batch.hatcherySource || '—' }}</li>
              <li><span class="text-gray-500">Males:</span> {{ formatNum(batch.malePlaced) }}</li>
              <li><span class="text-gray-500">Females:</span> {{ formatNum(batch.femalePlaced) }}</li>
              <li><span class="text-gray-500">Total:</span> {{ formatNum(batch.totalPlaced) }}</li>
            </ul>
          </div>
          <div class="rounded-xl border p-4">
            <h4 class="font-medium mb-2">Current Cycle</h4>
            <ul class="text-sm space-y-1">
              <li><span class="text-gray-500">Week:</span> {{ currentWeek }}</li>
              <li><span class="text-gray-500">Cycle Target:</span> {{ unit?.targetCycleWeeks }} weeks</li>
              <li><span class="text-gray-500">Livability:</span> {{ pct(metrics.livabilityPct) }}</li>
              <li><span class="text-gray-500">Depletion:</span> {{ pct(metrics.depletionPct) }}</li>
            </ul>
          </div>
          <div class="rounded-xl border p-4">
            <h4 class="font-medium mb-2">Actions</h4>
            <div class="flex flex-wrap gap-2">
              <NuxtLink class="btn-secondary" :to="{ path: '/production/' + batch.id }">Update Weekly Data</NuxtLink>
              <button class="btn-secondary" @click="closeBatch" :disabled="batch.status!=='Running'">Close Batch</button>
            </div>
            <p v-if="batch.status!=='Running'" class="text-xs text-gray-500 mt-2">Batch not running.</p>
          </div>
        </div>
      </div>

      <!-- CHARTS (simple SVG spark lines without external deps) -->
      <div v-else-if="tab==='charts'" class="space-y-8">
        <ChartCard title="HHHE (Cumulative): Actual vs Standard">
          <Sparkline :data="chartData.hhheCum.actual" :compare="chartData.hhheCum.standard" />
        </ChartCard>
        <ChartCard title="Production % (H.House PR): Actual vs Standard">
          <Sparkline :data="chartData.productionPct.actual" :compare="chartData.productionPct.standard" pct />
        </ChartCard>
        <ChartCard title="Depletion % (Cumulative)">
          <Sparkline :data="chartData.depletionCum.actual" pct />
        </ChartCard>
      </div>

      <!-- WEEKLY LOG -->
      <div v-else-if="tab==='weekly'" class="overflow-x-auto">
        <table class="min-w-[1100px] w-full text-sm">
          <thead>
            <tr class="bg-gray-50 text-left">
              <th class="th">Week</th>
              <th class="th">Male Feed</th>
              <th class="th">Female Feed</th>
              <th class="th">HHHE (wk)</th>
              <th class="th">HHHE (cum)</th>
              <th class="th">HE/W/B</th>
              <th class="th">Depletion %</th>
              <th class="th">Cumm Depl %</th>
              <th class="th">Livability %</th>
              <th class="th">Production %</th>
              <th class="th">Note</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in weekly" :key="row.week" class="border-b">
              <td class="td">{{ row.week }}</td>
              <td class="td">{{ formatNum(row.maleFeed) }}</td>
              <td class="td">{{ formatNum(row.femaleFeed) }}</td>
              <td class="td">{{ formatNum(row.hhheWeekly) }}</td>
              <td class="td">{{ formatNum(row.hhheCumulative) }}</td>
              <td class="td">{{ formatNum(row.hePerWeekPerBird) }}</td>
              <td class="td">{{ pct(row.depletionPct) }}</td>
              <td class="td">{{ pct(row.cumulativeDepletionPct) }}</td>
              <td class="td">{{ pct(row.livabilityPct) }}</td>
              <td class="td">{{ pct(row.productionPct) }}</td>
              <td class="td">{{ row.note || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- NOTES -->
      <div v-else-if="tab==='notes'" class="space-y-3">
        <div class="rounded-xl border p-4">
          <label class="block text-sm font-medium mb-2">Add Note</label>
          <div class="flex gap-2">
            <input v-model="note" class="input flex-1" placeholder="Observation, vaccination, maintenance, etc." />
            <button class="btn" @click="addNote">Add</button>
          </div>
        </div>
        <div class="space-y-2">
          <div v-for="n in notes" :key="n.id" class="rounded-xl border p-4">
            <p class="text-sm">{{ n.text }}</p>
            <p class="text-xs text-gray-500 mt-1">{{ fmtDateTime(n.createdAt) }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, navigateTo } from '#imports'

// ---- Types ----
interface Batch {
  id: string
  batchCode: string
  unitId: string
  houseId: string
  standardGroupId?: 'A' | 'B'
  stockType: 'Parent' | 'GrandParent' | 'PS'
  strain: string
  placementDate: string // ISO
  expectedEndDate: string // ISO
  hatcherySource?: string
  malePlaced: number
  femalePlaced: number
  totalPlaced: number
  status: 'Running' | 'Completed' | 'Closed' | 'Archived'
}
interface Unit { id: string; name: string; targetCycleWeeks: number }
interface House { id: string; name: string; code: string; capacity: number }

interface WeeklyRow {
  week: number
  maleFeed: number
  femaleFeed: number
  hhheWeekly: number
  hhheCumulative: number
  hePerWeekPerBird: number
  depletionPct: number
  cumulativeDepletionPct: number
  livabilityPct: number
  productionPct: number
  note?: string
}

interface Metrics {
  birdsPlaced: number
  currentStock: number
  depletionPct: number
  livabilityPct: number
  feedConsumedKg: number
  hePerWeekPerBird: number
  hhheWeekly: number
  hhheCumulative: number
  productionPct: number
  achievementPct: number
}

// ---- State ----
const route = useRoute()
const id = String(route.params.id)

const unit = ref<Unit | null>(null)
const house = ref<House | null>(null)

const batch = reactive<Batch>({
  id,
  batchCode: 'DHK-H01-2510',
  unitId: 'unit-1',
  houseId: 'house-1',
  standardGroupId: 'A',
  stockType: 'PS',
  strain: 'Hubbard EP Parent Stock',
  placementDate: new Date(Date.now() - 56 * 24 * 3600 * 1000).toISOString(), // 8 weeks ago
  expectedEndDate: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString(),
  hatcherySource: 'XYZ Hatchery',
  malePlaced: 1000,
  femalePlaced: 8000,
  totalPlaced: 9000,
  status: 'Running'
})

const weekly = reactive<WeeklyRow[]>(mkMockWeeklyData(12))

const metrics = reactive<Metrics>({
  birdsPlaced: batch.totalPlaced,
  currentStock: Math.round(batch.totalPlaced * 0.96),
  depletionPct: 4,
  livabilityPct: 96,
  feedConsumedKg: 125000,
  hePerWeekPerBird: 6.02,
  hhheWeekly: 5.7,
  hhheCumulative: weekly.reduce((a, b) => a + b.hhheWeekly, 0),
  productionPct: 86.5,
  achievementPct: 92.1
})

const tab = ref<'overview' | 'charts' | 'weekly' | 'notes'>('overview')

const notes = reactive<{ id: string; text: string; createdAt: string }[]>([])
const note = ref('')

// ---- Computed ----
const daysInCycle = computed(() => {
  const start = new Date(batch.placementDate).getTime()
  const now = Date.now()
  return Math.max(0, Math.ceil((now - start) / (24 * 3600 * 1000)))
})

const currentWeek = computed(() => Math.max(1, Math.ceil(daysInCycle.value / 7)))

const chartData = computed(() => ({
  hhheCum: {
    actual: weekly.map((w) => w.hhheCumulative),
    standard: weekly.map((_, i) => (i + 1) * 5.5) // mock standard line
  },
  productionPct: {
    actual: weekly.map((w) => w.productionPct),
    standard: weekly.map((_, i) => Math.min(100, 60 + i * 3))
  },
  depletionCum: {
    actual: weekly.map((w) => w.cumulativeDepletionPct)
  }
}))

// ---- Lifecycle / Load ----
onMounted(async () => {
  await load()
})

async function load() {
  // Replace mocks with real API calls
  // const data = await $fetch(`/api/batches/${id}`)
  // Object.assign(batch, data.batch)
  // unit.value = await $fetch(`/api/units/${batch.unitId}`)
  // house.value = await $fetch(`/api/houses/${batch.houseId}`)
  unit.value = { id: 'unit-1', name: 'Dhaka Unit', targetCycleWeeks: 65 }
  house.value = { id: 'house-1', name: 'House 01', code: 'DHK-H01', capacity: 10000 }
}

function refresh() { load() }

function closeBatch() {
  if (batch.status !== 'Running') return
  if (!confirm('Close this batch? You will not be able to add more weekly data.')) return
  batch.status = 'Closed'
  // await $fetch(`/api/batches/${id}/close`, { method: 'POST' })
}

function addNote() {
  if (!note.value.trim()) return
  notes.unshift({ id: Math.random().toString(36).slice(2, 9), text: note.value.trim(), createdAt: new Date().toISOString() })
  note.value = ''
}

// ---- Utils & Mocks ----
function mkMockWeeklyData(n: number): WeeklyRow[] {
  const rows: WeeklyRow[] = []
  let hhheCum = 0
  let deplCum = 0
  for (let i = 1; i <= n; i++) {
    const hhhe = 5 + Math.random() * 1.2
    hhheCum += hhhe
    const depl = i < 3 ? 0.1 : 0.2
    deplCum += depl
    rows.push({
      week: i,
      maleFeed: +(20 + i * 2).toFixed(2) as unknown as number,
      femaleFeed: +(18 + i * 2).toFixed(2) as unknown as number,
      hhheWeekly: +hhhe.toFixed(2) as unknown as number,
      hhheCumulative: +hhheCum.toFixed(2) as unknown as number,
      hePerWeekPerBird: +(hhhe / 7).toFixed(2) as unknown as number,
      depletionPct: +depl.toFixed(2) as unknown as number,
      cumulativeDepletionPct: +deplCum.toFixed(2) as unknown as number,
      livabilityPct: +(100 - deplCum).toFixed(2) as unknown as number,
      productionPct: +(70 + Math.min(30, i * 2)).toFixed(2) as unknown as number,
      note: i === 1 ? 'Placement week' : ''
    })
  }
  return rows
}

function formatNum(n: number | string) {
  const v = typeof n === 'string' ? Number(n) : n
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(v || 0)
}
function pct(n: number) { return `${formatNum(n)}%` }
function fmtDate(iso?: string) { return iso ? new Date(iso).toLocaleDateString() : '—' }
function fmtDateTime(iso?: string) { return iso ? new Date(iso).toLocaleString() : '—' }
</script>

<script lang="ts">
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
    },
    ChartCard: {
      props: { title: String },
      template: `
        <div class='rounded-xl border p-4'>
          <h4 class='font-medium mb-3'>{{ title }}</h4>
          <slot />
        </div>
      `
    },
    // Minimal sparkline SVG component without external libs
    Sparkline: {
      props: { data: { type: Array, required: true }, compare: { type: Array, default: null }, pct: { type: Boolean, default: false } },
      computed: {
        viewBox() { return '0 0 300 80' },
        path() { return this.makePath(this.data) },
        pathCompare() { return this.compare ? this.makePath(this.compare) : null },
        labels() { return this.data.length },
      },
      methods: {
        makePath(arr: number[]) {
          const w = 300, h = 60, ox = 0, oy = 10
          if (!arr || !arr.length) return ''
          const max = Math.max(...arr), min = Math.min(...arr)
          const range = max - min || 1
          const step = w / (arr.length - 1 || 1)
          const points = arr.map((v, i) => {
            const x = ox + i * step
            const y = oy + (1 - (v - min) / range) * h
            return `${x},${y}`
          })
          return 'M' + points[0] + ' L ' + points.slice(1).join(' ')
        }
      },
      template: `
        <div>
          <svg :viewBox="viewBox" class='w-full h-24'>
            <path :d="path" fill='none' stroke='currentColor' stroke-width='2' />
            <path v-if="pathCompare" :d="pathCompare" fill='none' stroke='gray' stroke-width='2' stroke-dasharray='4 3' />
          </svg>
          <p class='text-xs text-gray-500'>{{ pct ? 'Percent' : 'Value' }} · {{ labels }} points</p>
        </div>
      `
    }
  }
}
</script>

<style lang="postcss" scoped>
@reference "tailwindcss";
.btn { @apply rounded-xl bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 active:scale-[.99]; }
.btn-secondary { @apply rounded-xl border px-4 py-2 hover:bg-gray-50; }
.th { @apply px-3 py-2 text-xs font-semibold text-gray-700 border-b; }
.td { @apply px-3 py-2 align-top; }
.tab { @apply px-3 py-2 text-sm text-gray-600 hover:text-gray-900; }
.tab--active { @apply border-b-2 border-indigo-600 text-indigo-700; }
</style>