-- CreateTable
CREATE TABLE "solar_data" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "latitude" REAL,
    "longitude" REAL,
    "altitude" REAL,
    "azimuth" REAL,
    "efficiency" REAL,
    "temperature" REAL,
    "irradiance" REAL,
    "powerOutput" REAL,
    "accel_x" REAL,
    "accel_y" REAL,
    "accel_z" REAL,
    "humidity" REAL,
    "ldr_north" INTEGER,
    "ldr_south" INTEGER,
    "ldr_east" INTEGER,
    "ldr_west" INTEGER
);
