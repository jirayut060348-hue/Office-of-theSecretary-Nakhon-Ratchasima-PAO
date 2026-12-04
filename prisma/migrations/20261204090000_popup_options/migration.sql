-- ป๊อปอัพประกาศ: ภาษาอังกฤษ / ตัวเลือกการแสดง / ลำดับ
ALTER TABLE "Popup" ADD COLUMN     "titleEn" TEXT,
ADD COLUMN     "linkNewTab" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "showOn" TEXT NOT NULL DEFAULT 'home',
ADD COLUMN     "frequency" TEXT NOT NULL DEFAULT 'daily',
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "Popup_isEnabled_sortOrder_idx" ON "Popup"("isEnabled", "sortOrder");
