/*
  Warnings:

  - You are about to drop the column `lastVisit` on the `UserBot` table. All the data in the column will be lost.
  - You are about to drop the column `lastVisitMine` on the `UserBot` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Advertisement" ALTER COLUMN "due" SET DEFAULT (NOW() + INTERVAL '1 day');

-- AlterTable
ALTER TABLE "UserBot" DROP COLUMN "lastVisit",
DROP COLUMN "lastVisitMine",
ADD COLUMN     "lastClaim" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "startClaim" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "location" SET DEFAULT ST_SetSRID(ST_MakePoint(0, 0), 4326);
