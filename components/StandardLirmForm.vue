<template>
  <form class="space-y-8" @submit.prevent="onSave">
    <!-- GROUP 1 – General Information -->
    <section class="rounded-2xl border p-5">
      <h2 class="text-lg font-semibold mb-4">General Information</h2>
      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium">Stock Level</label>
          <select v-model="form.stockLevel" class="input">
            <option value="GrandParent">Grand Parent</option>
            <option value="Parent">Parent</option>
            <option value="PS">P.S.</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium">Standard / Strain</label>
          <input v-model="form.strain" type="text" class="input" placeholder="Hubbard EP Parent Stock" />
        </div>
        <div>
          <label class="block text-sm font-medium">Effective Date</label>
          <input v-model="form.effectiveDate" type="date" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Version / Revision</label>
          <input v-model="form.version" type="text" class="input" placeholder="v1.0" />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-medium">Notes / Description</label>
          <textarea v-model="form.notes" rows="2" class="input"></textarea>
        </div>
        <div>
          <label class="block text-sm font-medium">STD (Reference Value)</label>
          <input v-model.number="form.standardRefValue" type="number" step="0.01" min="0" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Target (Reference Value)</label>
          <input v-model.number="form.targetRefValue" type="number" step="0.01" min="0" class="input" />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-medium">Achievement % (auto)</label>
          <input :value="achievementPct.toFixed(2)" type="text" class="input bg-gray-50" disabled />
        </div>
      </div>
    </section>

    <!-- GROUP 2 – Production Targets -->
    <section class="rounded-2xl border p-5">
      <h2 class="text-lg font-semibold mb-4">Production Targets</h2>
      <div class="grid md:grid-cols-4 gap-4">
        <div>
          <label class="block text-sm font-medium">Start of Lay (Week)</label>
          <input v-model.number="form.productionTargets.startOfLayWeek" type="number" min="1" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Peak Production Week</label>
          <input v-model.number="form.productionTargets.peakWeek" type="number" min="1" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Peak % Production</label>
          <input v-model.number="form.productionTargets.peakPctProduction" type="number" step="0.01" min="0" max="100" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">HHHE @ Peak</label>
          <input v-model.number="form.productionTargets.hhheAtPeak" type="number" step="0.01" min="0" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Target HHHE @ 64 Weeks</label>
          <input v-model.number="form.productionTargets.targetHhheAt64" type="number" step="0.01" min="0" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Target HHHE @ 66 Weeks</label>
          <input v-model.number="form.productionTargets.targetHhheAt66" type="number" step="0.01" min="0" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Livability Target (Grow %)</label>
          <input v-model.number="form.productionTargets.livabilityTargetGrow" type="number" step="0.01" min="0" max="100" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Livability Target (Lay %)</label>
          <input v-model.number="form.productionTargets.livabilityTargetLay" type="number" step="0.01" min="0" max="100" class="input" />
        </div>
      </div>
    </section>

    <!-- GROUP 4 – Standards Groups (A/B) -->
    <section class="rounded-2xl border p-5">
      <h2 class="text-lg font-semibold mb-4">Standards Groups (max 2)</h2>
      <div class="grid md:grid-cols-2 gap-4">
        <div v-for="(g, gi) in form.groups" :key="g.id" class="rounded-xl border p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-medium">Group {{ g.id }}</h3>
            <button type="button" class="btn-secondary" @click="removeGroup(gi)">Remove</button>
          </div>
          <label class="block text-sm font-medium">Name</label>
          <input v-model="g.name" type="text" class="input mb-2" placeholder="Group A" />
          <label class="block text-sm font-medium">Description (optional)</label>
          <textarea v-model="g.description" rows="2" class="input"></textarea>
        </div>
      </div>
      <div class="mt-3">
        <button type="button" class="btn" @click="addGroup" :disabled="form.groups.length >= 2">
          + Add Group
        </button>
      </div>
    </section>

    <!-- GROUP 3 – Weekly Standard Table -->
    <section class="rounded-2xl border p-5 overflow-x-auto">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold">Weekly Standard (Repeatable)</h2>
        <div class="flex gap-2">
          <button type="button" class="btn" @click="addWeek()">+ Add Week</button>
          <label class="btn-secondary cursor-pointer">
            Import CSV
            <input type="file" class="hidden" accept=".csv" @change="onCsvFile" />
          </label>
        </div>
      </div>

      <table class="min-w-[1200px] w-full text-sm">
        <thead>
          <tr class="bg-gray-50 text-left">
            <th class="th">Wk</th>
            <th class="th">Male Feed (kg/bird)</th>
            <th class="th">Female Feed (kg/bird)</th>
            <th class="th">AVG/FEM (auto)</th>
            <th class="th">H.House PR %</th>
            <th class="th">SELEC % of HE</th>
            <th class="th">HHHE (weekly)</th>
            <th class="th">HE/W/B</th>
            <th class="th">HHHE (cum, auto)</th>
            <th class="th">Depletion %</th>
            <th class="th">Cumm Depl % (auto)</th>
            <th class="th">Livability % (auto/manual)</th>
            <th class="th">Hand wk. HE</th>
            <th class="th">Note</th>
            <th class="th"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in form.weeklyStandards" :key="row.week" class="border-b">
            <td class="td w-16">
              <input v-model.number="row.week" type="number" min="1" class="input input-sm" />
            </td>
            <td class="td">
              <input v-model.number="row.maleFeedKgPerBird" type="number" step="0.01" min="0" class="input input-sm" />
            </td>
            <td class="td">
              <input v-model.number="row.femaleFeedKgPerBird" type="number" step="0.01" min="0" class="input input-sm" />
            </td>
            <td class="td">
              <input :value="row.avgFem?.toFixed(2) ?? ''" type="text" class="input input-sm bg-gray-50" disabled />
            </td>
            <td class="td">
              <input v-model.number="row.hhPrPct" type="number" step="0.01" min="0" max="100" class="input input-sm" />
            </td>
            <td class="td">
              <input v-model.number="row.selecPctOfHe" type="number" step="0.01" min="0" max="100" class="input input-sm" />
            </td>
            <td class="td">
              <input v-model.number="row.hhheWeekly" type="number" step="0.01" min="0" class="input input-sm" />
            </td>
            <td class="td">
              <input v-model.number="row.hePerWeekPerBird" type="number" step="0.01" min="0" class="input input-sm" />
            </td>
            <td class="td">
              <input :value="row.hhheCumulative?.toFixed(2) ?? ''" type="text" class="input input-sm bg-gray-50" disabled />
            </td>
            <td class="td">
              <input v-model.number="row.depletionPct" type="number" step="0.01" min="0" max="100" class="input input-sm" />
            </td>
            <td class="td">
              <input :value="row.cumulativeDepletionPct?.toFixed(2) ?? ''" type="text" class="input input-sm bg-gray-50" disabled />
            </td>
            <td class="td">
              <div class="flex items-center gap-2">
                <input v-model.number="row.livabilityPct" type="number" step="0.01" min="0" max="100" class="input input-sm" />
                <label class="text-xs flex items-center gap-1">
                  <input type="checkbox" v-model="row.isLivabilityOverride" />
                  override
                </label>
              </div>
            </td>
            <td class="td">
              <input v-model.number="row.handWeekHe" type="number" step="0.01" min="0" class="input input-sm" />
            </td>
            <td class="td">
              <input v-model="row.note" type="text" class="input input-sm" placeholder="Lay start / Batch-1" />
            </td>
            <td class="td w-20 text-right">
              <button type="button" class="btn-danger btn-sm" @click="removeWeek(i)">Remove</button>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="errors.weekly" class="text-red-600 text-sm mt-3">{{ errors.weekly }}</p>
    </section>

    <!-- Footer actions -->
    <div class="flex items-center justify-between">
      <p class="text-sm text-gray-500">All auto fields update live on edit.</p>
      <div class="flex gap-2">
        <button type="button" class="btn-secondary" @click="resetForm">Reset</button>
        <button type="submit" class="btn">Save Standard LIRM</button>
      </div>
    </div>

    <!-- Global form errors -->
    <div v-if="errors.global" class="mt-3 text-red-600 text-sm">{{ errors.global }}</div>
  </form>
</template>

<script setup lang="ts">
import { reactive, computed, watchEffect } from 'vue'

type StockLevel = 'GrandParent' | 'Parent' | 'PS'

interface StandardGroup {
  id: string // 'A' | 'B'
  name: string
  description?: string
}

interface WeeklyStandard {
  week: number
  maleFeedKgPerBird: number
  femaleFeedKgPerBird: number
  avgFem: number // auto
  hhPrPct: number // 0-100
  selecPctOfHe: number // 0-100
  hhheWeekly: number
  hePerWeekPerBird: number
  hhheCumulative: number // auto
  depletionPct: number // 0-100
  cumulativeDepletionPct: number // auto
  livabilityPct: number // auto or manual
  handWeekHe?: number
  note?: string
  isLivabilityOverride?: boolean
}

interface StandardLIRM {
  stockLevel: StockLevel
  strain: string
  effectiveDate: string // ISO
  version: string
  notes?: string
  standardRefValue: number // STD
  targetRefValue: number // Target

  productionTargets: {
    startOfLayWeek: number
    peakWeek: number
    peakPctProduction: number // 0-100
    hhheAtPeak: number
    targetHhheAt64: number
    targetHhheAt66: number
    livabilityTargetGrow: number // 0-100
    livabilityTargetLay: number // 0-100
  }

  groups: StandardGroup[]
  weeklyStandards: WeeklyStandard[]
}

const form = reactive<StandardLIRM>({
  stockLevel: 'Parent',
  strain: 'Hubbard EP Parent Stock',
  effectiveDate: new Date().toISOString().slice(0, 10),
  version: 'v1.0',
  notes: '',
  standardRefValue: 181,
  targetRefValue: 210,
  productionTargets: {
    startOfLayWeek: 25,
    peakWeek: 31,
    peakPctProduction: 88.0,
    hhheAtPeak: 6.0,
    targetHhheAt64: 181,
    targetHhheAt66: 210,
    livabilityTargetGrow: 97,
    livabilityTargetLay: 90
  },
  groups: [],
  weeklyStandards: [
    mkWeek(1),
    mkWeek(2)
  ]
})

function mkWeek(week: number): WeeklyStandard {
  return {
    week,
    maleFeedKgPerBird: 0,
    femaleFeedKgPerBird: 0,
    avgFem: 0,
    hhPrPct: 0,
    selecPctOfHe: 0,
    hhheWeekly: 0,
    hePerWeekPerBird: 0,
    hhheCumulative: 0,
    depletionPct: 0,
    cumulativeDepletionPct: 0,
    livabilityPct: 100,
    handWeekHe: 0,
    note: '',
    isLivabilityOverride: false
  }
}

const achievementPct = computed(() => {
  const std = Number(form.standardRefValue || 0)
  const tgt = Number(form.targetRefValue || 0)
  return std > 0 ? (tgt / std) * 100 : 0
})

/**
 * Live recomputation for auto fields:
 * - avgFem
 * - cumulative HHHE
 * - cumulative Depletion
 * - livability (unless override)
 * Also enforces 2-decimal precision and 0–100 bounds for percentages.
 */
watchEffect(() => {
  // Sort by week to keep sequence
  form.weeklyStandards.sort((a, b) => a.week - b.week)

  let hhheCum = 0
  let deplCum = 0

  for (const row of form.weeklyStandards) {
    // Feed avg
    row.avgFem = round2((Number(row.maleFeedKgPerBird) + Number(row.femaleFeedKgPerBird)) / 2)

    // HHHE cumulative
    hhheCum = round2(hhheCum + Number(row.hhheWeekly || 0))
    row.hhheCumulative = hhheCum

    // Depletion cumulative (clamped 0–100)
    const depl = clampPct(row.depletionPct)
    deplCum = clampPct(round2(deplCum + depl))
    row.cumulativeDepletionPct = deplCum

    // Livability (unless override)
    if (!row.isLivabilityOverride) {
      row.livabilityPct = clampPct(round2(100 - deplCum))
    } else {
      row.livabilityPct = clampPct(row.livabilityPct)
    }

    // Clamp % fields 0–100
    row.hhPrPct = clampPct(row.hhPrPct)
    row.selecPctOfHe = clampPct(row.selecPctOfHe)
  }
})

function clampPct(v: number) {
  const n = Number(v || 0)
  return n < 0 ? 0 : n > 100 ? 100 : round2(n)
}
function round2(v: number) {
  return Math.round((Number(v || 0)) * 100) / 100
}

function addWeek() {
  const next = form.weeklyStandards.length ? Math.max(...form.weeklyStandards.map(w => w.week)) + 1 : 1
  form.weeklyStandards.push(mkWeek(next))
}
function removeWeek(i: number) {
  form.weeklyStandards.splice(i, 1)
}

function addGroup() {
  if (form.groups.length >= 2) return
  const id = form.groups.length === 0 ? 'A' : 'B'
  form.groups.push({ id, name: `Group ${id}`, description: '' })
}
function removeGroup(i: number) {
  form.groups.splice(i, 1)
}

const errors = reactive<{ global?: string; weekly?: string }>({})

function validate(): boolean {
  errors.global = undefined
  errors.weekly = undefined

  // Weeks: contiguous, unique
  const weeks = form.weeklyStandards.map(r => r.week).filter(w => w && w > 0)
  const sorted = [...weeks].sort((a, b) => a - b)
  const unique = new Set(sorted)
  if (unique.size !== sorted.length) {
    errors.weekly = 'Weeks must be unique (no duplicates).'
    return false
  }
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i] !== i + 1) {
      errors.weekly = 'Weeks must be contiguous starting at 1 (no gaps).'
      return false
    }
  }
  // Percent ranges and non-negative feeds
  for (const r of form.weeklyStandards) {
    if (r.maleFeedKgPerBird < 0 || r.femaleFeedKgPerBird < 0) {
      errors.weekly = 'Feed values must be ≥ 0.'
      return false
    }
    const pctFields = [r.hhPrPct, r.selecPctOfHe, r.depletionPct, r.livabilityPct]
    if (pctFields.some(p => p < 0 || p > 100)) {
      errors.weekly = 'All percentage fields must be between 0 and 100.'
      return false
    }
  }
  return true
}

async function onSave() {
  if (!validate()) return

  // Prepare payload with 2-dec rounding
  const payload = {
    ...form,
    achievementPct: round2(achievementPct.value),
    weeklyStandards: form.weeklyStandards.map(r => ({
      ...r,
      maleFeedKgPerBird: round2(r.maleFeedKgPerBird),
      femaleFeedKgPerBird: round2(r.femaleFeedKgPerBird),
      avgFem: round2(r.avgFem),
      hhPrPct: round2(r.hhPrPct),
      selecPctOfHe: round2(r.selecPctOfHe),
      hhheWeekly: round2(r.hhheWeekly),
      hePerWeekPerBird: round2(r.hePerWeekPerBird),
      hhheCumulative: round2(r.hhheCumulative),
      depletionPct: round2(r.depletionPct),
      cumulativeDepletionPct: round2(r.cumulativeDepletionPct),
      livabilityPct: round2(r.livabilityPct),
      handWeekHe: r.handWeekHe != null ? round2(r.handWeekHe) : undefined
    }))
  }

  try {
    // Replace with your API call
    // await $fetch('/api/standard-lirm', { method: 'PUT', body: payload })
    console.log('SAVE PAYLOAD', payload)
    alert('Saved Standard LIRM (mock). Wire to your API next.')
  } catch (e: any) {
    errors.global = e?.message || 'Failed to save.'
  }
}

/** CSV import
 * Expected headers (lowercase, comma separated):
 * week,maleFeedKgPerBird,femaleFeedKgPerBird,hhPrPct,selecPctOfHe,hhheWeekly,hePerWeekPerBird,depletionPct,handWeekHe,note
 * Auto fields recompute after import.
 */
function onCsvFile(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const text = String(reader.result || '')
      importCsv(text)
      input.value = ''
    } catch (e: any) {
      errors.global = 'CSV import failed: ' + (e?.message || 'Unknown error')
    }
  }
  reader.readAsText(file)
}

function importCsv(text: string) {
  const lines = text.trim().split(/\r?\n/)
  if (!lines.length) throw new Error('Empty CSV')

  const header = lines[0].trim().toLowerCase().split(',')
  const expected = [
    'week','maleFeedKgPerBird','femaleFeedKgPerBird','hhPrPct','selecPctOfHe',
    'hhheWeekly','hePerWeekPerBird','depletionPct','handWeekHe','note'
  ].map(h => h.toLowerCase())

  const missing = expected.filter(h => !header.includes(h))
  if (missing.length) {
    throw new Error('Missing headers: ' + missing.join(', '))
  }

  const idx = Object.fromEntries(header.map((h, i) => [h, i]))

  const rows: WeeklyStandard[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',')
    if (!cols.length || !cols[0]) continue
    const week = Number(cols[idx['week']])
    if (!Number.isFinite(week)) continue

    const row = mkWeek(week)
    row.maleFeedKgPerBird     = num(cols[idx['malefeedkgperbird']])
    row.femaleFeedKgPerBird   = num(cols[idx['femalefeedkgperbird']])
    row.hhPrPct               = num(cols[idx['hhprpct']])
    row.selecPctOfHe          = num(cols[idx['selecpctofhe']])
    row.hhheWeekly            = num(cols[idx['hhheweekly']])
    row.hePerWeekPerBird      = num(cols[idx['heperweekperbird']])
    row.depletionPct          = num(cols[idx['depletionpct']])
    row.handWeekHe            = has(idx['handweekhe']) ? num(cols[idx['handweekhe']]) : 0
    row.note                  = has(idx['note']) ? String(cols[idx['note']]) : ''

    rows.push(row)
  }

  // Merge by week (replace if exists, else add)
  const byWeek = new Map(form.weeklyStandards.map(r => [r.week, r]))
  for (const r of rows) {
    byWeek.set(r.week, r)
  }
  form.weeklyStandards = Array.from(byWeek.values()) as any
}

function num(v: any) { const n = Number(String(v || '').trim()); return Number.isFinite(n) ? n : 0 }
function has(v: any) { return v !== undefined && v !== null }
function resetForm() {
  form.weeklyStandards = [mkWeek(1), mkWeek(2)]
  errors.global = undefined
  errors.weekly = undefined
}
</script>

<style lang="postcss" scoped>
@reference "tailwindcss";
.input {
  @apply w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-200;
}
.input-sm { @apply py-1 text-sm; }
.btn { @apply rounded-xl bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 active:scale-[.99]; }
.btn-secondary { @apply rounded-xl border px-4 py-2 hover:bg-gray-50; }
.btn-danger { @apply rounded-xl bg-rose-600 text-white px-3 py-1 hover:bg-rose-700; }
.btn-sm { @apply py-1 text-xs; }
.th { @apply px-3 py-2 text-xs font-semibold text-gray-700 border-b; }
.td { @apply px-3 py-2 align-top; }
</style>