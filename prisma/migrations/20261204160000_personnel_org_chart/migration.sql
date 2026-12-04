-- Personnel → OrgChart: the structure page that opens when a person's card is clicked
ALTER TABLE "Personnel" ADD COLUMN "orgChartId" TEXT;

-- AddForeignKey
ALTER TABLE "Personnel" ADD CONSTRAINT "Personnel_orgChartId_fkey" FOREIGN KEY ("orgChartId") REFERENCES "OrgChart"("id") ON DELETE SET NULL ON UPDATE CASCADE;
