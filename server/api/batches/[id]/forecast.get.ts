import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  const batchId = event.context.params.id

  const forecast = await prisma.forecastEntry.findMany({
    where: {
      batchId,
    },
    orderBy: {
      ageWeeks: 'asc',
    },
  })

  return forecast
})
