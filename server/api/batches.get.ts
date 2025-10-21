import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  const where = {
    unitId: query.unitId ? String(query.unitId) : undefined,
    houseId: query.houseId ? String(query.houseId) : undefined,
    // status filter will be implemented later
  }

  const batches = await prisma.batch.findMany({
    where,
    include: {
      house: {
        include: {
          unit: true,
        },
      },
    },
  })

  return batches
})
