import { describe, it, expect } from 'vitest'

const calculateEggs = (femaleAlive, prodRatePct) => {
  return Math.round(femaleAlive * (prodRatePct / 100) * 7)
}

describe('Forecast Egg Calculation', () => {
  it('should calculate eggs correctly', () => {
    expect(calculateEggs(9000, 50)).toBe(31500)
  })

  it('should round correctly', () => {
    expect(calculateEggs(8500, 45.5)).toBe(27038)
  })
})
