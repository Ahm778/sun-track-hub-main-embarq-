-- AlterTable
ALTER TABLE "solar_data" ADD COLUMN "servo_mode" INTEGER;
ALTER TABLE "solar_data" ADD COLUMN "servo_pitch" INTEGER;
ALTER TABLE "solar_data" ADD COLUMN "servo_roll" INTEGER;

-- CreateTable
CREATE TABLE "servo_commands" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "command" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'SENT',
    "response" TEXT
);
