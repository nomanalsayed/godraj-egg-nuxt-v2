import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  const batchId = event.context.params.id

  const batch = await prisma.batch.findUnique({
    where: {
      id: batchId,
    },
    include: {
      house: {
        include: {
          unit: true,
        },
      },
      weeklyInputs: true,
      forecastEntries: true,
    },
  })

  return batch
})
