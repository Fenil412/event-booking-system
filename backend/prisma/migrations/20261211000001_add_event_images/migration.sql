-- Add optional Cloudinary cover image fields to events
ALTER TABLE "events"
ADD COLUMN IF NOT EXISTS "image_url" TEXT,
ADD COLUMN IF NOT EXISTS "image_public_id" VARCHAR(255);
