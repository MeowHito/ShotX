-- ADR 0034: files.source_sha256, the SHA-256 of the photographer's own file sent by folder sync,
-- so a new photo whose camera reused a name is uploaded as `name #2` instead of skipped.
ALTER TABLE "files" ADD COLUMN "source_sha256" text;--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_source_sha256_hex" CHECK ("files"."source_sha256" IS NULL OR "files"."source_sha256" ~ '^[0-9a-f]{64}$');