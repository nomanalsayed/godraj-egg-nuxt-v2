import { PrismaClient } from '@prisma/client'
import { createUnitSchema } from './validators'

const prisma = new PrismaClient()


export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { name } = createUnitSchema.parse(body)

  const unit = await prisma.unit.create({
    data: {
      name,
    },
  })

  return unit
})
