import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const unit1 = await prisma.unit.create({
    data: {
      name: 'Unit 1',
    },
  })

  const house1 = await prisma.house.create({
    data: {
      name: 'House 1',
      capacity: 10000,
      unitId: unit1.id,
    },
  })

  const batch1 = await prisma.batch.create({
    data: {
      code: 'B001',
      placementDate: new Date('2025-01-01'),
      initialFemale: 9000,
      initialMale: 1000,
      houseId: house1.id,
    },
  })

  await prisma.standardLIRM.createMany({
    data: [
      { ageWeeks: 1, livabilityPct: 0.99, prodRatePct: 0 },
      { ageWeeks: 2, livabilityPct: 0.98, prodRatePct: 0 },
      { ageWeeks: 3, livabilityPct: 0.97, prodRatePct: 5 },
      { ageWeeks: 4, livabilityPct: 0.96, prodRatePct: 10 },
      { ageWeeks: 5, livabilityPct: 0.95, prodRatePct: 20 },
      // ... add more standard data as needed
    ],
  })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
