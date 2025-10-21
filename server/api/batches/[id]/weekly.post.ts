import { PrismaClient } from '@prisma/client'
import { createWeeklyInputSchema } from '../validators'

const prisma = new PrismaClient()

  const { weekNo, date, femaleAlive, maleAlive, mortalities, remarks } = createWeeklyInputSchema.parse(body)

  const weeklyInput = await prisma.weeklyInput.upsert({
    where: {
      batchId_weekNo: {
        batchId,
        weekNo,
      },
    },
    update: {
      date,
      femaleAlive,
      maleAlive,
      mortalities,
      remarks,
    },
    create: {
      batchId,
      weekNo,
      date,
      femaleAlive,
      maleAlive,
      mortalities,
      remarks,
    },
  })

  return weeklyInput
})
