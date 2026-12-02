ALTER TABLE "tiktok_channels" ADD COLUMN "display_name" text;--> statement-breakpoint
ALTER TABLE "tiktok_channels" ADD COLUMN "avatar_url" text;--> statement-breakpoint
ALTER TABLE "tiktok_channels" ADD COLUMN "bio" text;--> statement-breakpoint
ALTER TABLE "tiktok_channels" ADD COLUMN "is_verified" boolean;--> statement-breakpoint
ALTER TABLE "tiktok_channels" ADD COLUMN "follower_count" integer;--> statement-breakpoint
ALTER TABLE "tiktok_channels" ADD COLUMN "following_count" integer;--> statement-breakpoint
ALTER TABLE "tiktok_channels" ADD COLUMN "like_count" integer;--> statement-breakpoint
ALTER TABLE "tiktok_channels" ADD COLUMN "video_count" integer;--> statement-breakpoint
ALTER TABLE "tiktok_channels" ADD COLUMN "profile_synced_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "contact_email" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "facebook_url" text;