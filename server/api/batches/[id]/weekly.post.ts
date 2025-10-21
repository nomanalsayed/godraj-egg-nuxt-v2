import { PrismaClient } from '@prisma/client'
/// <reference types="nitro/virtual/imports" />
import { createWeeklyInputSchema } from '~/server/validators'
import type { H3Event } from 'h3'
import { readBody, createError } from 'h3'

const prisma = new PrismaClient()

export default defineEventHandler(async (event: H3Event) => {
  const params = event.context.params as { id: string }
  const batchId = params?.id
  if (!batchId) throw createError({ statusCode: 400, message: 'Missing batch ID' })
  const body = await readBody(event)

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
