-- AlterTable
ALTER TABLE "User" ADD COLUMN     "username" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");


-- ตั้งชื่อผู้ใช้ให้บัญชีตัวอย่างเดิม (ล็อกอินด้วย admin / member ได้ทันที)
UPDATE "User" SET "username" = 'admin'  WHERE "email" = 'admin@sp.koratpao.local'  AND "username" IS NULL;
UPDATE "User" SET "username" = 'member' WHERE "email" = 'member@sp.koratpao.local' AND "username" IS NULL;