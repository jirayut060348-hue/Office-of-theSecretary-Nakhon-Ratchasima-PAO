-- AlterTable
ALTER TABLE "Activity" ADD COLUMN     "departmentId" TEXT;

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "departmentId" TEXT;

-- AlterTable
ALTER TABLE "OnlineSystem" ADD COLUMN     "departmentId" TEXT;

-- CreateIndex
CREATE INDEX "Activity_departmentId_idx" ON "Activity"("departmentId");

-- CreateIndex
CREATE INDEX "Document_departmentId_idx" ON "Document"("departmentId");

-- CreateIndex
CREATE INDEX "OnlineSystem_departmentId_idx" ON "OnlineSystem"("departmentId");

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Personnel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnlineSystem" ADD CONSTRAINT "OnlineSystem_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Personnel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Personnel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

