import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  const batchId = event.context.params.id

  const weeklyInputs = await prisma.weeklyInput.findMany({
    where: {
      batchId,
    },
    orderBy: {
      weekNo: 'asc',
    },
  })

  return weeklyInputs
})
