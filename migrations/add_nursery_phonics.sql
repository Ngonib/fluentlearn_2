
-- Create nursery_phonics table for specialized phonics lessons
CREATE TABLE IF NOT EXISTS nursery_phonics (
  id SERIAL PRIMARY KEY,
  teacher_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  grade_level TEXT NOT NULL CHECK (grade_level IN ('nursery1', 'nursery2')),
  lesson_type TEXT NOT NULL CHECK (lesson_type IN ('six_letter_words', 'word_usage', 'blending', 'sound_recognition')),
  sequence INTEGER NOT NULL,
  instructions TEXT,
  base_letters JSONB DEFAULT '[]'::jsonb,
  target_words JSONB DEFAULT '[]'::jsonb,
  exercises JSONB DEFAULT '[]'::jsonb,
  usage_examples JSONB DEFAULT '[]'::jsonb,
  assignment_exercises JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  resources JSONB DEFAULT '[]'::jsonb
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_nursery_phonics_grade_sequence ON nursery_phonics(grade_level, sequence);
CREATE INDEX IF NOT EXISTS idx_nursery_phonics_teacher ON nursery_phonics(teacher_id);
