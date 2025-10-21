<template>
  <div class="p-6 space-y-8">
    <!-- Header & Filters -->
    <div class="rounded-2xl border p-5">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-2xl font-semibold">Batch Performance Report</h1>
        <div class="flex gap-2">
          <button class="btn-secondary" @click="exportCsv">Export CSV</button>
          <button class="btn-secondary" @click="exportPdf">Export PDF</button>
        </div>
      </div>

      <div class="grid lg:grid-cols-6 md:grid-cols-3 grid-cols-1 gap-4">
        <div>
          <label class="label">Unit</label>
          <select v-model="filters.unitId" class="input">
            <option :value="''">All Units</option>
            <option v-for="u in units" :key="u.id" :value="u.id">{{ u.name }}</option>
          </select>
        </div>
        <div>
          <label class="label">House</label>
          <select v-model="filters.houseId" class="input">
            <option :value="''">All Houses</option>
            <option v-for="h in housesForUnit" :key="h.id" :value="h.id">{{ h.name }}</option>
          </select>
        </div>
        <div>
          <label class="label">Status</label>
          <select v-model="filters.status" class="input">
            <option value="">All</option>
            <option value="Running">Running</option>
            <option value="Completed">Completed</option>
            <option value="Closed">Closed</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
        <div>
          <label class="label">Standard Group</label>
          <select v-model="filters.standardGroup" class="input">
            <option value="">All</option>
            <option value="A">A</option>
            <option value="B">B</option>
          </select>
        </div>
        <div>
          <label class="label">Placement From</label>
          <input v-model="filters.from" type="date" class="input" />
        </div>
        <div>
          <label class="label">Placement To</label>
          <input v-model="filters.to" type="date" class="input" />
        </div>
        <div class="lg:col-span-2">
          <label class="label">Search (Batch Code)</label>
          <input v-model="filters.search" class="input" placeholder="e.g., DHK-H01-2503" />
        </div>
        <div class="lg:col-span-2">
          <label class="label">Sort By</label>
          <select v-model="filters.sortBy" class="input">
            <option value="placementDate">Placement Date</option>
            <option value="achievementPct">Achievement %</option>
            <option value="livabilityPct">Livability %</option>
          </select>
        </div>
        <div>
          <label class="label">Order</label>
          <select v-model="filters.sortDir" class="input">
            <option value="desc">Desc</option>
            <option value="asc">Asc</option>
          </select>
        </div>
        <div class="flex items-end">
          <button class="btn w-full" @click="resetFilters">Reset</button>
        </div>
      </div>
    </div>

    <!-- KPI Summary -->
    <section class="rounded-2xl border p-5">
      <h2 class="text-lg font-semibold mb-4">Summary</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Houses Reporting" :value="formatNum(summary.houses)" />
        <KpiCard label="Birds Placed" :value="formatNum(summary.birdsPlaced)" />
        <KpiCard label="Avg Achievement %" :value="summary.avgAchievement.toFixed(2) + '%'" />
        <KpiCard label="Avg Livability %" :value="summary.avgLivability.toFixed(2) + '%'" />
        <KpiCard label="Active Batches" :value="formatNum(summary.activeBatches)" />
      </div>
      <p class="text-xs text-gray-500 mt-3">Summary reflects current filters.</p>
    </section>

    <!-- Table -->
    <section class="rounded-2xl border p-5 overflow-x-auto">
      <table class="min-w-[1200px] w-full text-sm">
        <thead>
          <tr class="bg-gray-50 text-left">
            <th class="th">Batch Code</th>
            <th class="th">Unit</th>
            <th class="th">House</th>
            <th class="th">Std Group</th>
            <th class="th">Placement</th>
            <th class="th">End Date</th>
            <th class="th">Cycle Weeks</th>
            <th class="th">Birds Placed</th>
            <th class="th">Livability %</th>
            <th class="th">HHHE (Cum)</th>
            <th class="th">Target HHHE</th>
            <th class="th">Achievement %</th>
            <th class="th">Status</th>
            <th class="th w-40">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in paged" :key="b.id" class="border-b hover:bg-gray-50">
            <td class="td font-mono">
              <NuxtLink class="text-indigo-700 hover:underline" :to="{ path: '/batches/' + b.id }">{{ b.batchCode }}</NuxtLink>
            </td>
            <td class="td">{{ b.unit }}</td>
            <td class="td">{{ b.house }}</td>
            <td class="td">{{ b.standardGroup }}</td>
            <td class="td">{{ fmtDate(b.placementDate) }}</td>
            <td class="td">{{ fmtDate(b.endDate) }}</td>
            <td class="td">{{ b.cycleWeeks }}</td>
            <td class="td">{{ formatNum(b.birdsPlaced) }}</td>
            <td class="td">{{ b.livabilityPct.toFixed(2) }}%</td>
            <td class="td">{{ formatNum(b.hhheCumulative) }}</td>
            <td class="td">{{ formatNum(b.targetHhhe) }}</td>
            <td class="td">
              <span :class="achClass(b.achievementPct)">{{ b.achievementPct.toFixed(2) }}%</span>
            </td>
            <td class="td">
              <StatusBadge :status="b.status" />
            </td>
            <td class="td">
              <div class="flex flex-wrap gap-2">
                <NuxtLink class="btn-secondary btn-sm" :to="{ path: '/batches/' + b.id }">View</NuxtLink>
                <button class="btn-secondary btn-sm" @click="openCompare(b)">Compare</button>
                <button class="btn-secondary btn-sm" @click="exportRowCsv(b)">Export</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div class="flex items-center justify-between mt-4">
        <p class="text-xs text-gray-500">Showing {{ startIdx + 1 }}–{{ Math.min(startIdx + pageSize, filtered.length) }} of {{ filtered.length }}</p>
        <div class="flex items-center gap-2">
          <button class="btn-secondary" :disabled="page===1" @click="page--">Prev</button>
          <span class="text-sm">Page {{ page }} / {{ totalPages }}</span>
          <button class="btn-secondary" :disabled="page===totalPages" @click="page++">Next</button>
        </div>
      </div>
    </section>

    <!-- Compare Drawer -->
    <Transition name="slide">
      <div v-if="compareBatch" class="fixed inset-0 bg-black/30 flex justify-end">
        <div class="w-full max-w-3xl bg-white h-full p-6 space-y-6 overflow-y-auto">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold">Compare: {{ compareBatch.batchCode }}</h3>
            <button class="btn-secondary" @click="compareBatch=null">Close</button>
          </div>
          <div class="grid gap-4">
            <KpiCard label="Achievement %" :value="compareBatch.achievementPct.toFixed(2) + '%'" />
            <KpiCard label="Livability %" :value="compareBatch.livabilityPct.toFixed(2) + '%'" />
          </div>
          <ChartCard title="HHHE (Cumulative): Actual vs Target">
            <Sparkline :data="mockSeries(compareBatch, 'actual')" :compare="mockSeries(compareBatch, 'target')" />
          </ChartCard>
          <ChartCard title="Production % (H.House PR): Actual vs Standard">
            <Sparkline :data="mockSeries(compareBatch, 'prodActual')" :compare="mockSeries(compareBatch, 'prodStd')" pct />
          </ChartCard>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue'

// ---- Types ----
interface Unit { id: string; name: string }
interface House { id: string; unitId: string; name: string }

type Status = 'Running' | 'Completed' | 'Closed' | 'Archived'

interface BatchRow {
  id: string
  batchCode: string
  unitId: string
  unit: string
  houseId: string
  house: string
  standardGroup: 'A' | 'B'
  placementDate: string // ISO
  endDate: string // ISO
  cycleWeeks: number
  birdsPlaced: number
  livabilityPct: number
  hhheCumulative: number
  targetHhhe: number
  achievementPct: number
  status: Status
}

// ---- Mock data (replace with API) ----
const units = reactive<Unit[]>([
  { id: 'u1', name: 'Dhaka Unit' },
  { id: 'u2', name: 'Rangpur Unit' }
])

const houses = reactive<House[]>([
  { id: 'h1', unitId: 'u1', name: 'House 01' },
  { id: 'h2', unitId: 'u1', name: 'House 02' },
  { id: 'h3', unitId: 'u2', name: 'House A' },
])

const rows = reactive<BatchRow[]>(mkMockRows(38))

// ---- Filters ----
const filters = reactive({
  unitId: '',
  houseId: '',
  status: '',
  standardGroup: '',
  from: '',
  to: '',
  search: '',
  sortBy: 'placementDate',
  sortDir: 'desc'
})

const housesForUnit = computed(() => houses.filter(h => !filters.unitId || h.unitId === filters.unitId))

const filtered = computed(() => {
  const fromTs = filters.from ? new Date(filters.from).getTime() : 0
  const toTs = filters.to ? new Date(filters.to).getTime() : Infinity

  let data = rows.filter(r => (
    (!filters.unitId || r.unitId === filters.unitId) &&
    (!filters.houseId || r.houseId === filters.houseId) &&
    (!filters.status || r.status === filters.status) &&
    (!filters.standardGroup || r.standardGroup === filters.standardGroup) &&
    (!filters.search || r.batchCode.toLowerCase().includes(filters.search.toLowerCase())) &&
    (new Date(r.placementDate).getTime() >= fromTs) &&
    (new Date(r.placementDate).getTime() <= toTs)
  ))

  data.sort((a, b) => {
    const dir = filters.sortDir === 'asc' ? 1 : -1
    const key = filters.sortBy as keyof BatchRow
    const av = a[key] as any
    const bv = b[key] as any
    if (av < bv) return -1 * dir
    if (av > bv) return 1 * dir
    return 0
  })
  return data
})

// ---- Pagination ----
const page = ref(1)
const pageSize = ref(10)
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const startIdx = computed(() => (page.value - 1) * pageSize.value)
const paged = computed(() => filtered.value.slice(startIdx.value, startIdx.value + pageSize.value))

watch(filtered, () => { page.value = 1 })

// ---- Summary KPIs ----
const summary = computed(() => {
  const set = filtered.value
  const housesSet = new Set(set.map(r => r.houseId))
  const birds = set.reduce((a, r) => a + r.birdsPlaced, 0)
  const avgAch = set.length ? set.reduce((a, r) => a + r.achievementPct, 0) / set.length : 0
  const avgLiv = set.length ? set.reduce((a, r) => a + r.livabilityPct, 0) / set.length : 0
  const active = set.filter(r => r.status === 'Running').length
  return { houses: housesSet.size, birdsPlaced: birds, avgAchievement: avgAch, avgLivability: avgLiv, activeBatches: active }
})

// ---- Compare Drawer ----
const compareBatch = ref<BatchRow | null>(null)
function openCompare(b: BatchRow) { compareBatch.value = b }

function mockSeries(b: BatchRow, type: 'actual' | 'target' | 'prodActual' | 'prodStd') {
  const n = Math.max(10, Math.min(65, b.cycleWeeks || 20))
  const base = type === 'actual' ? 5.2 : type === 'target' ? 5.5 : type === 'prodStd' ? 70 : 68
  const inc = type.includes('prod') ? 1.2 : 0.08
  return Array.from({ length: n }, (_, i) => +(base + inc * i).toFixed(2))
}

// ---- Export ----
function exportCsv() {
  const header = ['batchCode','unit','house','standardGroup','placementDate','endDate','cycleWeeks','birdsPlaced','livabilityPct','hhheCumulative','targetHhhe','achievementPct','status']
  const rowsCsv = filtered.value.map(r => header.map(h => (r as any)[h]))
  const csv = [header.join(','), ...rowsCsv.map(r => r.join(','))].join('\n')
  download(csv, 'batch-report.csv', 'text/csv')
}
function exportRowCsv(b: BatchRow) {
  const header = ['batchCode','unit','house','standardGroup','placementDate','endDate','cycleWeeks','birdsPlaced','livabilityPct','hhheCumulative','targetHhhe','achievementPct','status']
  const csv = [header.join(','), header.map(h => (b as any)[h]).join(',')].join('\n')
  download(csv, `${b.batchCode}.csv`, 'text/csv')
}
function exportPdf() {
  // Placeholder: integrate jsPDF or server PDF later
  alert('Export PDF: integrate jsPDF or server-side PDF generation.')
}
function download(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ---- Utils ----
function formatNum(n: number | string) {
  const v = typeof n === 'string' ? Number(n) : n
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(v || 0)
}
function fmtDate(iso?: string) { return iso ? new Date(iso).toLocaleDateString() : '—' }
function achClass(v: number) {
  return v >= 95 ? 'text-green-700 font-medium' : v >= 90 ? 'text-amber-700 font-medium' : 'text-rose-700 font-medium'
}
function resetFilters() {
  filters.unitId = ''
  filters.houseId = ''
  filters.status = ''
  filters.standardGroup = ''
  filters.from = ''
  filters.to = ''
  filters.search = ''
  filters.sortBy = 'placementDate'
  filters.sortDir = 'desc'
}

// ---- Mock helper ----
function mkMockRows(n: number): BatchRow[] {
  const arr: BatchRow[] = []
  for (let i = 0; i < n; i++) {
    const unitId = i % 2 === 0 ? 'u1' : 'u2'
    const houseId = unitId === 'u1' ? (i % 3 === 0 ? 'h1' : 'h2') : 'h3'
    const placement = new Date(Date.now() - (i + 4) * 7 * 24 * 3600 * 1000)
    const end = new Date(placement.getTime() + (12 + (i % 10)) * 7 * 24 * 3600 * 1000)
    const birds = 8000 + (i % 5) * 500
    const target = 185 + (i % 6)
    const actual = target * (0.88 + (i % 10) / 100)
    const liv = 92 + (i % 7)
    arr.push({
      id: 'b' + (1000 + i),
      batchCode: `${unitId === 'u1' ? 'DHK' : 'RNG'}-${houseId.toUpperCase()}-25${String(i).padStart(2, '0')}`,
      unitId,
      unit: unitId === 'u1' ? 'Dhaka Unit' : 'Rangpur Unit',
      houseId,
      house: houseId === 'h1' ? 'House 01' : houseId === 'h2' ? 'House 02' : 'House A',
      standardGroup: i % 2 === 0 ? 'A' : 'B',
      placementDate: placement.toISOString(),
      endDate: end.toISOString(),
      cycleWeeks: Math.round((end.getTime() - placement.getTime()) / (7 * 24 * 3600 * 1000)),
      birdsPlaced: birds,
      livabilityPct: Number(liv.toFixed(2)),
      hhheCumulative: Number(actual.toFixed(2)),
      targetHhhe: Number(target.toFixed(2)),
      achievementPct: Number(((actual / target) * 100).toFixed(2)),
      status: (i % 4 === 0 ? 'Running' : i % 3 === 0 ? 'Closed' : 'Completed') as Status
    })
  }
  return arr
}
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
    StatusBadge: {
      props: { status: String },
      computed: {
        klass(): string {
          switch (this.status) {
            case 'Running': return 'bg-green-100 text-green-700'
            case 'Completed': return 'bg-blue-100 text-blue-700'
            case 'Closed': return 'bg-gray-100 text-gray-700'
            case 'Archived': return 'bg-amber-100 text-amber-700'
            default: return 'bg-gray-100 text-gray-700'
          }
        }
      },
      template: `<span :class="'px-2 py-1 rounded-lg text-xs ' + klass">{{ status }}</span>`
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
.label { @apply block text-sm font-medium mb-1; }
.input { @apply w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-200; }
.btn { @apply rounded-xl bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 active:scale-[.99]; }
.btn-secondary { @apply rounded-xl border px-4 py-2 hover:bg-gray-50; }
.th { @apply px-3 py-2 text-xs font-semibold text-gray-700 border-b; }
.td { @apply px-3 py-2 align-top; }
.slide-enter-from { transform: translateX(100%); opacity: 0; }
.slide-enter-active { transition: all 200ms; }
.slide-enter-to { transform: translateX(0); opacity: 1; }
.slide-leave-active { transition: all 200ms; }
.slide-leave-to { transform: translateX(100%); opacity: 0; }
</style>