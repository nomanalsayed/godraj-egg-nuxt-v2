import { PrismaClient } from '@prisma/client'
import { createHouseSchema } from './validators'

const prisma = new PrismaClient()


export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { name, capacity, unitId } = createHouseSchema.parse(body)

  const house = await prisma.house.create({
    data: {
      name,
      capacity,
      unitId,
    },
  })

  return house
})
