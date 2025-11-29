
-- Add vocabulary_lessons table
CREATE TABLE IF NOT EXISTS "vocabulary_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"title" text NOT NULL,
	"objective" text NOT NULL,
	"grade_level" text NOT NULL,
	"group_a_words" jsonb DEFAULT '[]'::jsonb,
	"group_b_words" jsonb DEFAULT '[]'::jsonb,
	"example_sentences" jsonb DEFAULT '[]'::jsonb,
	"mcq_questions" jsonb DEFAULT '[]'::jsonb,
	"instructions" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"resources" jsonb DEFAULT '[]'::jsonb
);
