import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  const batchId = event.context.params.id

  const batch = await prisma.batch.findUnique({
    where: { id: batchId },
    include: {
      weeklyInputs: true,
    },
  })

  if (!batch) {
    throw createError({ statusCode: 404, message: 'Batch not found' })
  }

  const standardLIRMs = await prisma.standardLIRM.findMany()

  const totalEggs = batch.weeklyInputs.reduce((acc, input) => {
    const standard = standardLIRMs.find((s) => s.ageWeeks === input.weekNo)
    const prodRatePct = standard ? standard.prodRatePct : 0
    return acc + (input.femaleAlive * (prodRatePct / 100) * 7)
  }, 0)
  const currentAge = batch.weeklyInputs.length
  const lastWeeklyInput = batch.weeklyInputs[batch.weeklyInputs.length - 1]
  const lastStandard = standardLIRMs.find((s) => s.ageWeeks === (lastWeeklyInput ? lastWeeklyInput.weekNo : -1))

  return {
    totalEggs: Math.round(totalEggs),
    currentAge,
    currentProdRatePct: lastStandard ? lastStandard.prodRatePct : 0,
    femaleAliveLastReported: lastWeeklyInput ? lastWeeklyInput.femaleAlive : 0,
  }
})
