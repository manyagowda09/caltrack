-- DropIndex
DROP INDEX IF EXISTS "meals_user_id_date_idx";

-- AlterTable
ALTER TABLE "meal_items" ADD COLUMN "serving_unit" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "meals_user_id_date_meal_type_key" ON "meals"("user_id", "date", "meal_type");
