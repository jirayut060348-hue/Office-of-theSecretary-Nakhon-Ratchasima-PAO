-- Org chart as editable people (name + photo) instead of an uploaded image
CREATE TABLE "StructureMember" (
    "id" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "position" TEXT,
    "positionEn" TEXT,
    "photoUrl" TEXT,
    "level" INTEGER NOT NULL DEFAULT 2,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StructureMember_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StructureMember_personnelId_level_sortOrder_idx" ON "StructureMember"("personnelId", "level", "sortOrder");

ALTER TABLE "StructureMember" ADD CONSTRAINT "StructureMember_personnelId_fkey" FOREIGN KEY ("personnelId") REFERENCES "Personnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
