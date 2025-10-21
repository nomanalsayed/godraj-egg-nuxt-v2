import { z } from 'zod'

export const createUnitSchema = z.object({
  name: z.string().min(1),
})

export const createHouseSchema = z.object({
  name: z.string().min(1),
  capacity: z.number().int().positive(),
  unitId: z.string().cuid(),
})

export const createBatchSchema = z.object({
  code: z.string().min(1),
  placementDate: z.string().datetime(),
  initialFemale: z.number().int().positive(),
  initialMale: z.number().int().positive(),
  houseId: z.string().cuid(),
})

export const createWeeklyInputSchema = z.object({
  weekNo: z.number().int().min(0),
  date: z.string().datetime(),
  femaleAlive: z.number().int().positive(),
  maleAlive: z.number().int().positive(),
  mortalities: z.number().int().min(0),
  remarks: z.string().optional(),
})
