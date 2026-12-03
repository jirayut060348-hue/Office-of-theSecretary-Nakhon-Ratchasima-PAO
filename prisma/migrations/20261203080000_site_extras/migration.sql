-- AlterTable
ALTER TABLE "SiteSetting" ADD COLUMN     "footerCredit" TEXT,
ADD COLUMN     "officeHours" TEXT,
ADD COLUMN     "privacyPolicy" TEXT,
ADD COLUMN     "stats" JSONB,
ADD COLUMN     "termsOfService" TEXT;


-- ค่าเริ่มต้น (แก้ได้จากหลังบ้าน → ตั้งค่าเว็บ)
UPDATE "SiteSetting" SET "officeHours" = 'จันทร์ – ศุกร์ เวลา 08:30 – 16:30 น. (เว้นวันหยุดราชการ)' WHERE "officeHours" IS NULL;
UPDATE "SiteSetting" SET "stats" = '[{"value":"6","label":"ฝ่ายบริหารงาน"},{"value":"24/7","label":"บริการออนไลน์"},{"value":"32","label":"อำเภอ"},{"value":"58","label":"โรงเรียนในสังกัด"}]'::jsonb WHERE "stats" IS NULL;