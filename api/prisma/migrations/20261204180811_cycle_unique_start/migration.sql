-- DropIndex
DROP INDEX "Cycle_userId_startDate_idx";

-- CreateIndex
CREATE UNIQUE INDEX "Cycle_userId_startDate_key" ON "Cycle"("userId", "startDate");

