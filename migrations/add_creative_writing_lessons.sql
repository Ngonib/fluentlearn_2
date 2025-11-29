
-- Add creative_writing_lessons table
CREATE TABLE IF NOT EXISTS "creative_writing_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"title" text NOT NULL,
	"objective" text NOT NULL,
	"grade_level" text NOT NULL,
	"writing_prompt" text NOT NULL,
	"pre_writing_mcq" jsonb DEFAULT '[]'::jsonb,
	"writing_guidelines" jsonb DEFAULT '[]'::jsonb,
	"vocabulary_support" jsonb DEFAULT '[]'::jsonb,
	"instructions" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"resources" jsonb DEFAULT '[]'::jsonb
);
