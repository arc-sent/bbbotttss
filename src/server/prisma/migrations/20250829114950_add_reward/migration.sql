-- AlterTable
ALTER TABLE "Advertisement" ALTER COLUMN "due" SET DEFAULT (NOW() + INTERVAL '1 day');

-- AlterTable
ALTER TABLE "UserBot" ALTER COLUMN "location" SET DEFAULT ST_SetSRID(ST_MakePoint(0, 0), 4326);

-- CreateTable
CREATE TABLE "Reward" (
    "id" SERIAL NOT NULL,
    "day" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "coins" TEXT NOT NULL,
    "item" TEXT NOT NULL,

    CONSTRAINT "Reward_pkey" PRIMARY KEY ("id")
);
