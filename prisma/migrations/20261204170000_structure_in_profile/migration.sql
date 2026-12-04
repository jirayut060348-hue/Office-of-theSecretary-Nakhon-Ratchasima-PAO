-- Move the org chart into each person's profile (Personnel) instead of a separate OrgChart table
ALTER TABLE "Personnel" ADD COLUMN "structureTitle" TEXT,
ADD COLUMN "structureTitleEn" TEXT,
ADD COLUMN "structureImageUrl" TEXT;

-- Copy existing data: (1) people already linked to a chart
UPDATE "Personnel" p
SET "structureTitle" = o."title", "structureTitleEn" = o."titleEn", "structureImageUrl" = o."imageUrl"
FROM "OrgChart" o
WHERE p."orgChartId" = o."id";

-- (2) charts not yet linked: match a "หัวหน้า + department name" title to the person's position,
--     e.g. "โครงสร้างฝ่ายอำนวยการ" -> position "หัวหน้าฝ่ายอำนวยการ"
UPDATE "Personnel" p
SET "structureTitle" = o."title", "structureTitleEn" = o."titleEn", "structureImageUrl" = o."imageUrl"
FROM "OrgChart" o
WHERE p."structureImageUrl" IS NULL
  AND p."position" = 'หัวหน้า' || regexp_replace(o."title", '^โครงสร้าง', '');

-- Drop the old relation/table
ALTER TABLE "Personnel" DROP CONSTRAINT "Personnel_orgChartId_fkey";
ALTER TABLE "Personnel" DROP COLUMN "orgChartId";
DROP TABLE "OrgChart";
