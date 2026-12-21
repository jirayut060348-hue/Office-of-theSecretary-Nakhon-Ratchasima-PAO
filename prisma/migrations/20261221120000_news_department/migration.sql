-- AlterTable
ALTER TABLE "News" ADD COLUMN     "departmentId" TEXT;

-- CreateIndex
CREATE INDEX "News_departmentId_idx" ON "News"("departmentId");

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Personnel"("id") ON DELETE SET NULL ON UPDATE CASCADE;
