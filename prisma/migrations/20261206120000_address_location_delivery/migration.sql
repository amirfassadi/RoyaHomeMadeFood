-- Preserve legacy delivery zones while allowing new orders and saved addresses without one.
ALTER TABLE "Order" ALTER COLUMN "deliveryZoneId" DROP NOT NULL;
ALTER TABLE "CustomerAddress" ALTER COLUMN "zoneId" DROP NOT NULL;
