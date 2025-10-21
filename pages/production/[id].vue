<template>
  <div class="p-6">
    <h1 class="text-2xl font-semibold">Add Weekly Data</h1>
    <p class="text-sm text-gray-500">Batch {{ $route.params.id }}</p>

    <form class="space-y-8 mt-8" @submit.prevent="onSave">
      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium">Week</label>
          <input v-model.number="form.week" type="number" min="1" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Date</label>
          <input v-model="form.date" type="date" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Female Alive</label>
          <input v-model.number="form.femaleAlive" type="number" min="0" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Male Alive</label>
          <input v-model.number="form.maleAlive" type="number" min="0" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium">Mortalities</label>
          <input v-model.number="form.mortalities" type="number" min="0" class="input" />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-medium">Remarks</label>
          <textarea v-model="form.remarks" rows="2" class="input"></textarea>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <p class="text-sm text-gray-500">All fields are required.</p>
        <div class="flex gap-2">
          <button type="button" class="btn-secondary" @click="resetForm">Reset</button>
          <button type="submit" class="btn">Save Weekly Data</button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRoute } from '#imports'

const route = useRoute()
const batchId = String(route.params.id)

const form = reactive({
  week: 1,
  date: new Date().toISOString().slice(0, 10),
  femaleAlive: 0,
  maleAlive: 0,
  mortalities: 0,
  remarks: ''
})

function resetForm() {
  form.week = 1
  form.date = new Date().toISOString().slice(0, 10)
  form.femaleAlive = 0
  form.maleAlive = 0
  form.mortalities = 0
  form.remarks = ''
}

async function onSave() {
  try {
    // await $fetch(`/api/batches/${batchId}/weekly`, { method: 'POST', body: form })
    console.log('SAVE PAYLOAD', form)
    alert('Saved Weekly Data (mock). Wire to your API next.')
  } catch (e: any) {
    alert('Failed to save: ' + e.message)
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