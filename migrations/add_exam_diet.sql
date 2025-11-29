
-- Add exam_diet column to oral_english_bank table
ALTER TABLE oral_english_bank
ADD COLUMN exam_diet text CHECK (exam_diet IN ('May Diet', 'November Diet'));

-- Update existing records to 'May Diet' by default
UPDATE oral_english_bank 
SET exam_diet = 'May Diet' 
WHERE exam_diet IS NULL;

-- Make the column required
ALTER TABLE oral_english_bank
ALTER COLUMN exam_diet SET NOT NULL;
