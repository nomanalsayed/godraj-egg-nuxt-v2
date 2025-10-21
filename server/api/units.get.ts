import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  const units = await prisma.unit.findMany({
    include: {
      houses: true,
    },
  })
  return units
})
