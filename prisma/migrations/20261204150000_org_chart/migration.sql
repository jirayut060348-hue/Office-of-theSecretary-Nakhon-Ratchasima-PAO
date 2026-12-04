-- OrgChart: org chart images for each department
CREATE TABLE "OrgChart" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "imageUrl" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrgChart_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OrgChart_isActive_sortOrder_idx" ON "OrgChart"("isActive", "sortOrder");
