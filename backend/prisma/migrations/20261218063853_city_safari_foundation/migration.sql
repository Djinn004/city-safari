-- AlterTable
ALTER TABLE "Destination" ADD COLUMN     "itinerary" TEXT[];

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isEmailVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'USER',
ADD COLUMN     "verificationToken" TEXT;
