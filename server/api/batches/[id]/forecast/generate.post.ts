import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

const schema = z.object({
  weeks: z.number().int().positive().optional().default(52),
})

export default defineEventHandler(async (event) => {
  const batchId = event.context.params.id
  const body = await readBody(event)
  const { weeks } = schema.parse(body)

  const batch = await prisma.batch.findUnique({ where: { id: batchId } })
  if (!batch) {
    throw createError({ statusCode: 404, message: 'Batch not found' })
  }

  const standardLIRMs = await prisma.standardLIRM.findMany()
  const weeklyInputs = await prisma.weeklyInput.findMany({ where: { batchId } })

  const forecastEntries = []

  for (let i = 0; i < weeks; i++) {
    const date = new Date(batch.placementDate)
    date.setDate(date.getDate() + i * 7)

    const standard = standardLIRMs.find((s) => s.ageWeeks === i)
    const weeklyInput = weeklyInputs.find((w) => w.weekNo === i)

    let femaleAlive = 0
    if (weeklyInput) {
      femaleAlive = weeklyInput.femaleAlive
    } else if (standard) {
      femaleAlive = Math.round(batch.initialFemale * standard.livabilityPct)
    } else {
      // As per clarification, fail the forecast generation
      throw createError({ statusCode: 400, message: `Standard LIRM not found for week ${i}` })
    }

    const prodRatePct = standard ? standard.prodRatePct : 0
    const eggs = Math.round(femaleAlive * (prodRatePct / 100) * 7)

    forecastEntries.push({
      batchId,
      ageWeeks: i,
      date,
      prodRatePct,
      eggs,
    })
  }

  await prisma.forecastEntry.deleteMany({ where: { batchId } })
  await prisma.forecastEntry.createMany({ data: forecastEntries })

  return { success: true }
})
