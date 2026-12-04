-- ธีม / ภาษา / รูปส่วนหัว + ข้อความภาษาอังกฤษของตั้งค่าเว็บ
ALTER TABLE "SiteSetting" ADD COLUMN     "descriptionEn" TEXT,
ADD COLUMN     "headerImageUrl" TEXT,
ADD COLUMN     "defaultLang" TEXT NOT NULL DEFAULT 'th',
ADD COLUMN     "langSwitcher" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "addressEn" TEXT,
ADD COLUMN     "officeHoursEn" TEXT,
ADD COLUMN     "footerCreditEn" TEXT,
ALTER COLUMN "theme" SET DEFAULT 'orange',
ALTER COLUMN "primaryColor" SET DEFAULT '#e06c12';

-- ค่าเดิม "blue-modern" ไม่เคยถูกใช้งานจริง (เว็บแสดงสีส้มมาตลอด) → ให้เป็นธีมส้มองค์กร
UPDATE "SiteSetting" SET "theme" = 'orange' WHERE "theme" = 'blue-modern';
UPDATE "SiteSetting" SET "primaryColor" = '#e06c12' WHERE "primaryColor" = '#1e40af';
