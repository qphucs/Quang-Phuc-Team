CREATE TYPE "public"."video_task_status" AS ENUM('assigned', 'in_progress', 'submitted', 'approved', 'rejected', 'cancelled');--> statement-breakpoint
CREATE TABLE "video_tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"brief" text DEFAULT '' NOT NULL,
	"assignee_id" uuid NOT NULL,
	"assigned_by" uuid,
	"trend_id" uuid,
	"reference_url" text,
	"due_at" timestamp with time zone,
	"status" "video_task_status" DEFAULT 'assigned' NOT NULL,
	"submission_url" text,
	"submission_note" text DEFAULT '' NOT NULL,
	"submitted_at" timestamp with time zone,
	"review_note" text DEFAULT '' NOT NULL,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "video_tasks" ADD CONSTRAINT "video_tasks_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_tasks" ADD CONSTRAINT "video_tasks_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_tasks" ADD CONSTRAINT "video_tasks_trend_id_trend_items_id_fk" FOREIGN KEY ("trend_id") REFERENCES "public"."trend_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_tasks" ADD CONSTRAINT "video_tasks_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "video_tasks_assignee_status_idx" ON "video_tasks" USING btree ("assignee_id","status","created_at");--> statement-breakpoint
CREATE INDEX "video_tasks_status_submitted_idx" ON "video_tasks" USING btree ("status","submitted_at");