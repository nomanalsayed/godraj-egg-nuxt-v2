import { describe, it, expect } from 'vitest'
import { createUnitSchema, createHouseSchema, createBatchSchema, createWeeklyInputSchema } from '../server/api/validators'

describe('API Route Schema Validation', () => {
  it('should validate createUnitSchema', () => {
    expect(createUnitSchema.safeParse({ name: 'Unit 1' }).success).toBe(true)
    expect(createUnitSchema.safeParse({ name: '' }).success).toBe(false)
  })

  it('should validate createHouseSchema', () => {
    expect(createHouseSchema.safeParse({ name: 'House 1', capacity: 10000, unitId: 'clxvf330a00001234567890ab' }).success).toBe(true)
    expect(createHouseSchema.safeParse({ name: 'House 1', capacity: -100, unitId: 'clxvf330a00001234567890ab' }).success).toBe(false)
  })

  it('should validate createBatchSchema', () => {
    expect(createBatchSchema.safeParse({ code: 'B001', placementDate: new Date().toISOString(), initialFemale: 9000, initialMale: 1000, houseId: 'clxvf330a00001234567890ab' }).success).toBe(true)
    expect(createBatchSchema.safeParse({ code: '', placementDate: new Date().toISOString(), initialFemale: 9000, initialMale: 1000, houseId: 'clxvf330a00001234567890ab' }).success).toBe(false)
  })

  it('should validate createWeeklyInputSchema', () => {
    expect(createWeeklyInputSchema.safeParse({ weekNo: 1, date: new Date().toISOString(), femaleAlive: 8900, maleAlive: 990, mortalities: 10, remarks: '' }).success).toBe(true)
    expect(createWeeklyInputSchema.safeParse({ weekNo: -1, date: new Date().toISOString(), femaleAlive: 8900, maleAlive: 990, mortalities: 10, remarks: '' }).success).toBe(false)
  })
})
