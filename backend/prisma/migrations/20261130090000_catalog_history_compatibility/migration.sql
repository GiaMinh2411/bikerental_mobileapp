-- Keep the rental upgrade models and the current catalog API compatible.
-- Additive only: no table rebuild, deletion, or reset of existing records.
ALTER TABLE "rentals" ADD COLUMN "discount_amount" INTEGER NOT NULL DEFAULT 0;
UPDATE "rentals" SET "discount_amount" = "estimated_discount";
ALTER TABLE "coupons" ADD COLUMN "title" TEXT NOT NULL DEFAULT '';
ALTER TABLE "coupons" ADD COLUMN "description" TEXT NOT NULL DEFAULT '';
ALTER TABLE "coupons" ADD COLUMN "min_hours" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "coupons" ADD COLUMN "electric_only" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "coupons" ADD COLUMN "created_at" DATETIME NOT NULL DEFAULT '2026-11-30 00:00:00';
UPDATE "coupons" SET "title" = "code", "description" = 'Ưu đãi mô phỏng';
