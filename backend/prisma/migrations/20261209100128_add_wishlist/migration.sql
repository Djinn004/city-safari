-- AlterTable
ALTER TABLE "User" ADD COLUMN     "savedDestinations" TEXT[] DEFAULT ARRAY[]::TEXT[];
