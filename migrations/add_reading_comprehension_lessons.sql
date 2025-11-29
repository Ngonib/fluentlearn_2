
-- Add reading_comprehension_lessons table
CREATE TABLE IF NOT EXISTS "reading_comprehension_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"title" text NOT NULL,
	"objective" text NOT NULL,
	"grade_level" text NOT NULL,
	"passage" text NOT NULL,
	"comprehension_questions" jsonb DEFAULT '[]'::jsonb,
	"true_false_questions" jsonb DEFAULT '[]'::jsonb,
	"mcq_questions" jsonb DEFAULT '[]'::jsonb,
	"reading_activities" jsonb DEFAULT '[]'::jsonb,
	"instructions" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"resources" jsonb DEFAULT '[]'::jsonb
);
