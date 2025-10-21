import { PrismaClient } from '@prisma/client'
import { createBatchSchema } from './validators'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { code, placementDate, initialFemale, initialMale, houseId } = createBatchSchema.parse(body)

  const batch = await prisma.batch.create({
    data: {
      code,
      placementDate,
      initialFemale,
      initialMale,
      houseId,
    },
  })

  return batch
})
