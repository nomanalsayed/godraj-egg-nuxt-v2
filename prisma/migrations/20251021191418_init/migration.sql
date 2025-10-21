-- CreateTable
CREATE TABLE "Unit" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Unit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "House" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "unitId" TEXT NOT NULL,

    CONSTRAINT "House_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Batch" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "placementDate" TIMESTAMP(3) NOT NULL,
    "initialFemale" INTEGER NOT NULL,
    "initialMale" INTEGER NOT NULL,
    "houseId" TEXT NOT NULL,

    CONSTRAINT "Batch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeeklyInput" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "weekNo" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "femaleAlive" INTEGER NOT NULL,
    "maleAlive" INTEGER NOT NULL,
    "mortalities" INTEGER NOT NULL,
    "remarks" TEXT,

    CONSTRAINT "WeeklyInput_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StandardLIRM" (
    "id" TEXT NOT NULL,
    "ageWeeks" INTEGER NOT NULL,
    "livabilityPct" DOUBLE PRECISION NOT NULL,
    "prodRatePct" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "StandardLIRM_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ForecastEntry" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "ageWeeks" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "prodRatePct" DOUBLE PRECISION NOT NULL,
    "eggs" INTEGER NOT NULL,

    CONSTRAINT "ForecastEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Unit_name_key" ON "Unit"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Batch_code_key" ON "Batch"("code");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyInput_batchId_weekNo_key" ON "WeeklyInput"("batchId", "weekNo");

-- CreateIndex
CREATE UNIQUE INDEX "StandardLIRM_ageWeeks_key" ON "StandardLIRM"("ageWeeks");

-- CreateIndex
CREATE UNIQUE INDEX "ForecastEntry_batchId_ageWeeks_key" ON "ForecastEntry"("batchId", "ageWeeks");

-- AddForeignKey
ALTER TABLE "House" ADD CONSTRAINT "House_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "Unit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Batch" ADD CONSTRAINT "Batch_houseId_fkey" FOREIGN KEY ("houseId") REFERENCES "House"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyInput" ADD CONSTRAINT "WeeklyInput_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForecastEntry" ADD CONSTRAINT "ForecastEntry_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
