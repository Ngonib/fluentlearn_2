CREATE TABLE "assignments" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"solution" text NOT NULL,
	"grade_level" text NOT NULL,
	"resources" jsonb DEFAULT '[]'::jsonb
);
--> statement-breakpoint
CREATE TABLE "exam_questions" (
	"id" serial PRIMARY KEY NOT NULL,
	"exam_id" integer NOT NULL,
	"question_id" integer NOT NULL,
	"order_number" integer NOT NULL,
	"marks" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mock_exams" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"syllabus" text NOT NULL,
	"subject" text NOT NULL,
	"year" integer NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"is_active" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "nursery_phonics" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"title" text NOT NULL,
	"grade_level" text NOT NULL,
	"lesson_type" text NOT NULL,
	"sequence" integer NOT NULL,
	"instructions" text,
	"base_letters" jsonb DEFAULT '[]'::jsonb,
	"target_words" jsonb DEFAULT '[]'::jsonb,
	"exercises" jsonb DEFAULT '[]'::jsonb,
	"usage_examples" jsonb DEFAULT '[]'::jsonb,
	"assignment_exercises" jsonb DEFAULT '[]'::jsonb,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"resources" jsonb DEFAULT '[]'::jsonb
);
--> statement-breakpoint
CREATE TABLE "oral_english_bank" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"syllabus" text NOT NULL,
	"exam_diet" text NOT NULL,
	"year" integer NOT NULL,
	"subject" text DEFAULT 'Oral English' NOT NULL,
	"topic" text NOT NULL,
	"question_type" text NOT NULL,
	"question" text NOT NULL,
	"word" text,
	"pronunciation" text,
	"option_a" text,
	"option_b" text,
	"option_c" text,
	"option_d" text,
	"option_e" text,
	"answer" text NOT NULL,
	"detailed_solution" text,
	"resources" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "primary_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"topic" text NOT NULL,
	"chapter" text NOT NULL,
	"instructions" text,
	"classwork" text NOT NULL,
	"assignment" text,
	"grade_level" text NOT NULL,
	"subject" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"resources" jsonb DEFAULT '[]'::jsonb
);
--> statement-breakpoint
CREATE TABLE "questions_bank" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"explanation" text,
	"syllabus" text NOT NULL,
	"subject" text NOT NULL,
	"year" integer NOT NULL,
	"resources" jsonb DEFAULT '[]'::jsonb
);
--> statement-breakpoint
CREATE TABLE "secondary_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"teacher_id" integer NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"instructions" text,
	"classwork_instructions" text,
	"assignment_instructions" text,
	"classwork" text,
	"assignment" text,
	"chapter" text,
	"written_alphabet" text,
	"sound_produced" text,
	"grade_level" text NOT NULL,
	"subject" text NOT NULL,
	"resources" jsonb DEFAULT '[]'::jsonb
);
--> statement-breakpoint
CREATE TABLE "student_results" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_id" integer NOT NULL,
	"exam_id" integer NOT NULL,
	"score" integer NOT NULL,
	"total_marks" integer NOT NULL,
	"started_at" timestamp NOT NULL,
	"completed_at" timestamp,
	"answers" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	"role" text NOT NULL,
	"display_name" text NOT NULL,
	"email" text,
	"phone_number" text,
	"grade_level" text,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "exam_questions" ADD CONSTRAINT "exam_questions_exam_id_mock_exams_id_fk" FOREIGN KEY ("exam_id") REFERENCES "public"."mock_exams"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_questions" ADD CONSTRAINT "exam_questions_question_id_questions_bank_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions_bank"("id") ON DELETE no action ON UPDATE no action;