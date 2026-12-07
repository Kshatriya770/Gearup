CREATE TABLE IF NOT EXISTS "vehicle_check" (
    "id" TEXT NOT NULL,
    "bikeId" TEXT,
    "registration" TEXT NOT NULL,
    "vin" TEXT,
    "provider" TEXT NOT NULL DEFAULT 'experian_autocheck',
    "live" BOOLEAN NOT NULL,
    "clear" BOOLEAN NOT NULL,
    "result" JSONB NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "vehicle_check_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "vehicle_check_bikeId_createdAt_idx" ON "vehicle_check"("bikeId", "createdAt");
DO $$ BEGIN
  ALTER TABLE "vehicle_check" ADD CONSTRAINT "vehicle_check_bikeId_fkey" FOREIGN KEY ("bikeId") REFERENCES "bike"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
