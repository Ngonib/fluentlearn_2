
-- Add new columns for Vowel question format
ALTER TABLE oral_english_questions 
ADD COLUMN reference_word TEXT,
ADD COLUMN underlined_letters TEXT,
ADD COLUMN reference_audio_url TEXT;
