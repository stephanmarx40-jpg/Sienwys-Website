ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "lastLoginAt" TIMESTAMP(3);

ALTER TABLE "ServiceImage" ADD COLUMN IF NOT EXISTS "mediaId" TEXT;
ALTER TABLE "ServiceImage" ADD COLUMN IF NOT EXISTS "caption" TEXT;
ALTER TABLE "ProjectImage" ADD COLUMN IF NOT EXISTS "mediaId" TEXT;
ALTER TABLE "ProjectImage" ADD COLUMN IF NOT EXISTS "caption" TEXT;
ALTER TABLE "PrintImage" ADD COLUMN IF NOT EXISTS "mediaId" TEXT;
ALTER TABLE "PrintImage" ADD COLUMN IF NOT EXISTS "caption" TEXT;

ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "sourcePage" TEXT;
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "relatedTitle" TEXT;
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "serviceId" TEXT;
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "projectId" TEXT;
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "printId" TEXT;

ALTER TABLE "EnquiryAttachment" ADD COLUMN IF NOT EXISTS "storedName" TEXT;
ALTER TABLE "EnquiryAttachment" ADD COLUMN IF NOT EXISTS "privatePath" TEXT;
ALTER TABLE "EnquiryAttachment" ALTER COLUMN "url" DROP NOT NULL;

ALTER TABLE "EnquiryStatusHistory" ADD COLUMN IF NOT EXISTS "previousStatus" "EnquiryStatus";
ALTER TABLE "EnquiryStatusHistory" ADD COLUMN IF NOT EXISTS "newStatus" "EnquiryStatus";
UPDATE "EnquiryStatusHistory" SET "newStatus" = COALESCE("newStatus", "status", 'NEW'::"EnquiryStatus");
ALTER TABLE "EnquiryStatusHistory" ALTER COLUMN "newStatus" SET NOT NULL;
ALTER TABLE "EnquiryStatusHistory" ADD COLUMN IF NOT EXISTS "changedById" TEXT;
ALTER TABLE "EnquiryStatusHistory" ADD COLUMN IF NOT EXISTS "changedByEmailSnapshot" TEXT;
CREATE INDEX IF NOT EXISTS "EnquiryStatusHistory_enquiryId_createdAt_idx" ON "EnquiryStatusHistory"("enquiryId", "createdAt");

ALTER TABLE "MediaAsset" ADD COLUMN IF NOT EXISTS "originalFilename" TEXT;
ALTER TABLE "MediaAsset" ADD COLUMN IF NOT EXISTS "storedFilename" TEXT;
ALTER TABLE "MediaAsset" ADD COLUMN IF NOT EXISTS "title" TEXT;
ALTER TABLE "MediaAsset" ADD COLUMN IF NOT EXISTS "caption" TEXT;
ALTER TABLE "MediaAsset" ADD COLUMN IF NOT EXISTS "uploadedById" TEXT;

CREATE TABLE IF NOT EXISTS "MediaUsage" (
  "id" TEXT NOT NULL,
  "mediaId" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "field" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MediaUsage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "MediaUsage_mediaId_entityType_entityId_field_key" ON "MediaUsage"("mediaId", "entityType", "entityId", "field");
CREATE INDEX IF NOT EXISTS "MediaUsage_entityType_entityId_idx" ON "MediaUsage"("entityType", "entityId");

CREATE TABLE IF NOT EXISTS "SlugRedirect" (
  "id" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "oldSlug" TEXT NOT NULL,
  "newSlug" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SlugRedirect_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "SlugRedirect_entityType_oldSlug_key" ON "SlugRedirect"("entityType", "oldSlug");
CREATE INDEX IF NOT EXISTS "SlugRedirect_entityType_oldSlug_idx" ON "SlugRedirect"("entityType", "oldSlug");

DO $$ BEGIN
  ALTER TABLE "Enquiry" ADD CONSTRAINT "Enquiry_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "Enquiry" ADD CONSTRAINT "Enquiry_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "Enquiry" ADD CONSTRAINT "Enquiry_printId_fkey" FOREIGN KEY ("printId") REFERENCES "PrintProduct"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "EnquiryStatusHistory" ADD CONSTRAINT "EnquiryStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "MediaUsage" ADD CONSTRAINT "MediaUsage_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "MediaAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
