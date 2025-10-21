import { z } from 'zod'

export const createWeeklyInputSchema = z.object({
  weekNo: z.number().int().positive(),
  date: z.coerce.date(),
  femaleAlive: z.number().int().min(0),
  maleAlive: z.number().int().min(0),
  mortalities: z.number().int().min(0),
  remarks: z.string().optional().default('')
})
