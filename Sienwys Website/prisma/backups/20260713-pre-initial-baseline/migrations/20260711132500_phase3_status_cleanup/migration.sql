-- Phase 3 status cleanup: enum fields are the single source of truth.
DO $$ BEGIN
  CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'EDITOR');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PUBLISHED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "EnquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'QUOTED', 'COMPLETED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "EnquiryType" AS ENUM ('GENERAL', 'QUOTE', 'SERVICE', 'PROJECT', 'PRINT');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TABLE "User"
  ALTER COLUMN "role" TYPE "UserRole" USING "role"::"UserRole",
  ALTER COLUMN "role" SET DEFAULT 'ADMIN';

ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT';
UPDATE "Service" SET "status" = CASE WHEN "published" = true THEN 'PUBLISHED'::"ContentStatus" ELSE 'DRAFT'::"ContentStatus" END WHERE EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='Service' AND column_name='published');
ALTER TABLE "Service" DROP COLUMN IF EXISTS "published";

ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT';
UPDATE "Project" SET "status" = CASE WHEN "published" = true THEN 'PUBLISHED'::"ContentStatus" ELSE 'DRAFT'::"ContentStatus" END WHERE EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='Project' AND column_name='published');
ALTER TABLE "Project" DROP COLUMN IF EXISTS "published";

ALTER TABLE "PrintProduct" ADD COLUMN IF NOT EXISTS "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT';
UPDATE "PrintProduct" SET "status" = CASE WHEN "published" = true THEN 'PUBLISHED'::"ContentStatus" ELSE 'DRAFT'::"ContentStatus" END WHERE EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='PrintProduct' AND column_name='published');
ALTER TABLE "PrintProduct" DROP COLUMN IF EXISTS "published";

ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "enquiryStatus" "EnquiryStatus" NOT NULL DEFAULT 'NEW';
UPDATE "Enquiry" SET "enquiryStatus" = COALESCE("status"::"EnquiryStatus", 'NEW'::"EnquiryStatus") WHERE EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='Enquiry' AND column_name='status');
ALTER TABLE "Enquiry" DROP COLUMN IF EXISTS "status";
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "enquiryType" "EnquiryType" NOT NULL DEFAULT 'QUOTE';
