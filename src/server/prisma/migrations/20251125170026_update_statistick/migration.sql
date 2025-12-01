/*
  Warnings:

  - Changed the type of `claim` on the `Statistics` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `mine` on the `Statistics` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `reward` on the `Statistics` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Advertisement" ALTER COLUMN "due" SET DEFAULT (NOW() + INTERVAL '1 day');

-- AlterTable
ALTER TABLE "Statistics" DROP COLUMN "claim",
ADD COLUMN     "claim" INTEGER NOT NULL,
DROP COLUMN "mine",
ADD COLUMN     "mine" INTEGER NOT NULL,
DROP COLUMN "reward",
ADD COLUMN     "reward" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "UserBot" ALTER COLUMN "location" SET DEFAULT ST_SetSRID(ST_MakePoint(0, 0), 4326);
