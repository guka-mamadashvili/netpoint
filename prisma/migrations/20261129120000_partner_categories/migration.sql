-- Add partner categories without changing or assigning any existing partners.
CREATE TABLE "np_partner_categories" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKa" TEXT NOT NULL,
    "nameRu" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_partner_categories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "np_partner_category_assignments" (
    "partnerId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,

    CONSTRAINT "np_partner_category_assignments_pkey" PRIMARY KEY ("partnerId", "categoryId")
);

CREATE UNIQUE INDEX "np_partner_categories_slug_key" ON "np_partner_categories"("slug");
CREATE INDEX "np_partner_categories_isActive_displayOrder_idx" ON "np_partner_categories"("isActive", "displayOrder");
CREATE INDEX "np_partner_category_assignments_categoryId_partnerId_idx" ON "np_partner_category_assignments"("categoryId", "partnerId");

ALTER TABLE "np_partner_category_assignments" ADD CONSTRAINT "np_partner_category_assignments_partnerId_fkey"
    FOREIGN KEY ("partnerId") REFERENCES "np_partners"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "np_partner_category_assignments" ADD CONSTRAINT "np_partner_category_assignments_categoryId_fkey"
    FOREIGN KEY ("categoryId") REFERENCES "np_partner_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
