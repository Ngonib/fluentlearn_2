
-- Create oral_english_questions table
CREATE TABLE "oral_english_questions" (
  "id" serial PRIMARY KEY NOT NULL,
  "question_text" text NOT NULL,
  "option_i" text NOT NULL,
  "option_ii" text NOT NULL,
  "option_iii" text NOT NULL,
  "option_iv" text NOT NULL,
  "option_v" text NOT NULL,
  "correct_answer" text NOT NULL CHECK ("correct_answer" IN ('i', 'ii', 'iii', 'iv', 'v')),
  "topic" text NOT NULL CHECK ("topic" IN ('Vowels', 'Consonants', 'Clusters', 'Rhyme', 'Stress', 'Emphatic Stress', 'Vowel and Consonant')),
  "curriculum" text NOT NULL CHECK ("curriculum" IN ('WAEC', 'NECO')),
  "exam_year" integer NOT NULL,
  "exam_diet" text NOT NULL CHECK ("exam_diet" IN ('May Diet', 'November Diet')),
  "created_by" integer NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Create oral_english_attempts table
CREATE TABLE "oral_english_attempts" (
  "id" serial PRIMARY KEY NOT NULL,
  "student_id" integer NOT NULL,
  "questions_data" jsonb NOT NULL,
  "score" integer NOT NULL,
  "total_questions" integer NOT NULL,
  "completed_at" timestamp DEFAULT now() NOT NULL
);

-- Add foreign key constraints
ALTER TABLE "oral_english_questions" 
ADD CONSTRAINT "oral_english_questions_created_by_users_id_fk" 
FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;

ALTER TABLE "oral_english_attempts" 
ADD CONSTRAINT "oral_english_attempts_student_id_users_id_fk" 
FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;

-- Create indexes for better query performance
CREATE INDEX "oral_english_questions_curriculum_idx" ON "oral_english_questions"("curriculum");
CREATE INDEX "oral_english_questions_topic_idx" ON "oral_english_questions"("topic");
CREATE INDEX "oral_english_questions_exam_year_idx" ON "oral_english_questions"("exam_year");
CREATE INDEX "oral_english_questions_created_by_idx" ON "oral_english_questions"("created_by");
CREATE INDEX "oral_english_attempts_student_id_idx" ON "oral_english_attempts"("student_id");
