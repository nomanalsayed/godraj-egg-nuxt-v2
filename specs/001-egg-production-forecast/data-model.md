# Data Model: EGG — Core MVP

**Date**: 2025-10-21

This document defines the data model for the EGG — Core MVP using Prisma schema syntax.

## Prisma Schema

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Unit {
  id    String  @id @default(cuid())
  name  String  @unique
  houses House[]
}

model House {
  id        String   @id @default(cuid())
  name      String
  capacity  Int
  unit      Unit     @relation(fields: [unitId], references: [id])
  unitId    String
  batches   Batch[]
}

model Batch {
  id            String   @id @default(cuid())
  code          String   @unique
  placementDate DateTime
  initialFemale Int
  initialMale   Int
  house         House    @relation(fields: [houseId], references: [id])
  houseId       String
  weeklyInputs  WeeklyInput[]
  forecastEntries ForecastEntry[]
}

model WeeklyInput {
  id          String   @id @default(cuid())
  batch       Batch    @relation(fields: [batchId], references: [id])
  batchId     String
  weekNo      Int
  date        DateTime
  femaleAlive Int
  maleAlive   Int
  mortalities Int
  remarks     String?

  @@unique([batchId, weekNo])
}

model StandardLIRM {
  id            String  @id @default(cuid())
  ageWeeks      Int     @unique
  livabilityPct Float
  prodRatePct   Float
}

model ForecastEntry {
  id          String   @id @default(cuid())
  batch       Batch    @relation(fields: [batchId], references: [id])
  batchId     String
  ageWeeks    Int
  date        DateTime
  prodRatePct Float
  eggs        Int

  @@unique([batchId, ageWeeks])
}

```

## Entity Descriptions

-   **Unit**: A production unit that contains many Houses.
-   **House**: A physical house with a defined capacity, belonging to a Unit.
-   **Batch**: A flock of birds placed in a House on a specific date.
-   **WeeklyInput**: A record of weekly production data for a Batch.
-   **StandardLIRM**: A lookup table for standard livability and production rates by age.
-   **ForecastEntry**: A calculated entry for a future week's production forecast for a Batch.
