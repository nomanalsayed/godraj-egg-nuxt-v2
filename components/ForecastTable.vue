<template>
  <div>
    <button @click="exportCSV">Export CSV</button>
    <table>
      <thead>
        <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
          <th v-for="header in headerGroup.headers" :key="header.id">
            {{ header.isPlaceholder ? null : header.renderHeader() }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in table.getRowModel().rows" :key="row.id">
          <td v-for="cell in row.getVisibleCells()" :key="cell.id">
            {{ cell.renderCell() }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useVueTable, getCoreRowModel } from '@tanstack/vue-table'
import Papa from 'papaparse'

const data = ref([
  {
    ageWeeks: 1,
    date: '2025-10-29',
    prodRatePct: 0.5,
    eggs: 500,
  },
  {
    ageWeeks: 2,
    date: '2025-11-05',
    prodRatePct: 0.8,
    eggs: 800,
  },
])

const columns = [
  {
    accessorKey: 'ageWeeks',
    header: 'Age (Weeks)',
  },
  {
    accessorKey: 'date',
    header: 'Date',
  },
  {
    accessorKey: 'prodRatePct',
    header: 'Prod. Rate %',
  },
  {
    accessorKey: 'eggs',
    header: 'Eggs',
  },
]

const table = useVueTable({
  data: data.value,
  columns,
  getCoreRowModel: getCoreRowModel(),
})

const exportCSV = () => {
  const csv = Papa.unparse(data.value)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', 'forecast.csv')
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>