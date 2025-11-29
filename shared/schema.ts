import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["teacher", "student", "master_admin"] }).notNull(),
  displayName: text("display_name").notNull(),
  email: text("email"),
  phoneNumber: text("phone_number"),
  gradeLevel: text("grade_level", { 
    enum: ["nursery", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6", 
           "jss1", "jss2", "jss3", "ss1", "ss2", "ss3"] 
  })
});

// Questions Bank table - standalone questions
export const questionsBank = pgTable("questions_bank", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  explanation: text("explanation"),
  syllabus: text("syllabus", { enum: ["WAEC", "NECO"] }).notNull(),
  subject: text("subject", {
    enum: ["Mathematics", "English Language", "Chemistry", "Physics", "Biology", "Geography", "Economics"]
  }).notNull(),
  year: integer("year").notNull(),
  resources: jsonb("resources").$type<string[]>().default([])
});

// Mock Exams table
export const mockExams = pgTable("mock_exams", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  syllabus: text("syllabus", { enum: ["WAEC", "NECO"] }).notNull(),
  subject: text("subject", {
    enum: ["Mathematics", "English Language", "Chemistry", "Physics", "Biology", "Geography", "Economics"]
  }).notNull(),
  year: integer("year").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  isActive: boolean("is_active").default(true)
});

// Exam Questions table - links questions to mock exams
export const examQuestions = pgTable("exam_questions", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull().references(() => mockExams.id),
  questionId: integer("question_id").notNull().references(() => questionsBank.id),
  orderNumber: integer("order_number").notNull(),
  marks: integer("marks").notNull().default(1)
});

// Primary/Nursery Lessons table
export const primaryLessons = pgTable("primary_lessons", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  topic: text("topic").notNull(),
  chapter: text("chapter").notNull(),
  instructions: text("instructions"),  // General instructions for the lesson
  classwork: text("classwork").notNull(),
  assignment: text("assignment"),
  gradeLevel: text("grade_level", {
    enum: ["nursery", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]
  }).notNull(),
  subject: text("subject", {
    enum: ["Mathematics", "English", "English Phonetics", "Science", "Social Studies", "Arts", "Physical Education"]
  }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  resources: jsonb("resources").$type<string[]>().default([])
});

// Secondary Lessons table
export const secondaryLessons = pgTable("secondary_lessons", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  instructions: text("instructions"),  // General instructions for the lesson
  classworkInstructions: text("classwork_instructions"),  // Specific instructions for classwork
  assignmentInstructions: text("assignment_instructions"), // Specific instructions for homework assignments
  classwork: text("classwork"),  // New field for classwork words (Oral English)
  assignment: text("assignment"), // New field for assignment words (Oral English)
  chapter: text("chapter"),       // Optional chapter field
  writtenAlphabet: text("written_alphabet"),  // New field for Written Alphabet
  soundProduced: text("sound_produced"),      // New field for Sound Produced
  gradeLevel: text("grade_level", {
    enum: ["jss1", "jss2", "jss3", "ss1", "ss2", "ss3"]
  }).notNull(),
  subject: text("subject").notNull(),
  resources: jsonb("resources").$type<string[]>().default([])
});

// Blending Lessons table - for vowel and consonant blending exercises
export const blendingLessons = pgTable("blending_lessons", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  vowelSound: text("vowel_sound").notNull(), // The main vowel focus like "a" or "e"
  vowelPhonetic: text("vowel_phonetic").notNull(), // The phonetic notation like "/æ/" or "/e/"
  gradeLevel: text("grade_level", {
    enum: ["nursery", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]
  }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  isActive: boolean("is_active").default(true)
});

// Blending Items table - individual blending exercises within a lesson
export const blendingItems = pgTable("blending_items", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").notNull().references(() => blendingLessons.id),
  firstLetter: text("first_letter").notNull(),
  secondLetter: text("second_letter").notNull(),
  blendedResult: text("blended_result").notNull(),
  phonetic: text("phonetic"), // phonetic pronunciation like /æd/
  category: text("category", { enum: ["possible", "impossible"] }).notNull().default("possible"),
  orderNumber: integer("order_number").notNull().default(1)
});

// Student Results table
export const studentResults = pgTable("student_results", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  examId: integer("exam_id").notNull(),
  score: integer("score").notNull(),
  totalMarks: integer("total_marks").notNull(),
  startedAt: timestamp("started_at").notNull(),
  completedAt: timestamp("completed_at"),
  answers: jsonb("answers").$type<Record<string, string>>().notNull(), // Store student answers
});

// Create insert schemas
export const insertUserSchema = createInsertSchema(users);
export const insertQuestionSchema = createInsertSchema(questionsBank);
export const insertExamQuestionSchema = createInsertSchema(examQuestions);
export const insertPrimaryLessonSchema = createInsertSchema(primaryLessons, {
  topic: z.string().min(1, "Topic is required"),
  chapter: z.string().min(1, "Chapter is required"),
  instructions: z.string().optional(),
  classwork: z.string().min(1, "Classwork content is required"),
  assignment: z.string().optional(),
  gradeLevel: z.enum(["nursery", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  subject: z.enum(["Mathematics", "English", "English Phonetics", "Science", "Social Studies", "Arts", "Physical Education"])
});
export const insertSecondaryLessonSchema = createInsertSchema(secondaryLessons, {
  writtenAlphabet: z.string().optional(),
  soundProduced: z.string().optional()
});
export const insertMockExamSchema = createInsertSchema(mockExams);
export const insertStudentResultSchema = createInsertSchema(studentResults);
export const insertBlendingLessonSchema = createInsertSchema(blendingLessons, {
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  vowelSound: z.string().min(1, "Vowel sound is required"),
  vowelPhonetic: z.string().min(1, "Vowel phonetic notation is required"),
  gradeLevel: z.enum(["nursery", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6"])
}).omit({ teacherId: true });
export const insertBlendingItemSchema = createInsertSchema(blendingItems, {
  firstLetter: z.string().min(1, "First letter is required"),
  secondLetter: z.string().min(1, "Second letter is required"),
  blendedResult: z.string().min(1, "Blended result is required"),
  phonetic: z.string().optional(),
  category: z.enum(["possible", "impossible"]).default("possible")
});

// Export types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Question = typeof questionsBank.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;

export type ExamQuestion = typeof examQuestions.$inferSelect;
export type InsertExamQuestion = z.infer<typeof insertExamQuestionSchema>;

export type PrimaryLesson = typeof primaryLessons.$inferSelect;
export type InsertPrimaryLesson = z.infer<typeof insertPrimaryLessonSchema>;

export type SecondaryLesson = typeof secondaryLessons.$inferSelect;
export type InsertSecondaryLesson = z.infer<typeof insertSecondaryLessonSchema>;

export type MockExam = typeof mockExams.$inferSelect;
export type InsertMockExam = z.infer<typeof insertMockExamSchema>;

export type StudentResult = typeof studentResults.$inferSelect;
export type InsertStudentResult = z.infer<typeof insertStudentResultSchema>;

export type BlendingLesson = typeof blendingLessons.$inferSelect;
export type InsertBlendingLesson = z.infer<typeof insertBlendingLessonSchema>;

export type BlendingItem = typeof blendingItems.$inferSelect;
export type InsertBlendingItem = z.infer<typeof insertBlendingItemSchema>;

// Oral English Questions table - New comprehensive schema
export const oralEnglishQuestions = pgTable("oral_english_questions", {
  id: serial("id").primaryKey(),
  questionText: text("question_text").notNull(),
  optionI: text("option_i").notNull(),
  optionII: text("option_ii").notNull(),
  optionIII: text("option_iii").notNull(),
  optionIV: text("option_iv").notNull(),
  optionV: text("option_v").notNull(),
  correctAnswer: text("correct_answer", { enum: ["i", "ii", "iii", "iv", "v"] }).notNull(),
  detailedAnswer: text("detailed_answer"),
  topic: text("topic", { 
    enum: ["Vowels", "Consonants", "Clusters", "Rhyme", "Stress", "Emphatic Stress", "Vowel and Consonant"] 
  }).notNull(),
  curriculum: text("curriculum", { enum: ["WAEC", "NECO"] }).notNull(),
  examYear: integer("exam_year").notNull(),
  examDiet: text("exam_diet", { enum: ["May Diet", "November Diet"] }).notNull(),
  // Fields for Vowel questions format
  referenceWord: text("reference_word"), // e.g., "Seat"
  underlinedLetters: text("underlined_letters"), // e.g., "ea"
  referenceAudioUrl: text("reference_audio_url"), // URL to audio file
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

// Oral English Student Exam Attempts table
export const oralEnglishAttempts = pgTable("oral_english_attempts", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => users.id),
  questionsData: jsonb("questions_data").$type<Array<{
    questionId: number;
    studentAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
  }>>().notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull()
});

// Create insert schemas for Oral English
export const insertOralEnglishQuestionSchema = createInsertSchema(oralEnglishQuestions, {
  questionText: z.string().min(1, "Question text is required"),
  optionI: z.string().min(1, "Option I is required"),
  optionII: z.string().min(1, "Option II is required"),
  optionIII: z.string().min(1, "Option III is required"),
  optionIV: z.string().min(1, "Option IV is required"),
  optionV: z.string().min(1, "Option V is required"),
  correctAnswer: z.enum(["i", "ii", "iii", "iv", "v"]),
  topic: z.enum(["Vowels", "Consonants", "Clusters", "Rhyme", "Stress", "Emphatic Stress", "Vowel and Consonant"]),
  curriculum: z.enum(["WAEC", "NECO"]),
  examYear: z.number().min(2000).max(2100),
  examDiet: z.enum(["May Diet", "November Diet"]),
  referenceWord: z.string().optional(),
  underlinedLetters: z.string().optional(),
  referenceAudioUrl: z.string().optional(),
  createdBy: z.number()
});

export const insertOralEnglishAttemptSchema = createInsertSchema(oralEnglishAttempts, {
  studentId: z.number(),
  questionsData: z.array(z.object({
    questionId: z.number(),
    studentAnswer: z.string(),
    correctAnswer: z.string(),
    isCorrect: z.boolean()
  })),
  score: z.number().min(0),
  totalQuestions: z.number().min(1)
});

// Export types with mapped fields for compatibility
export type OralEnglishQuestion = typeof oralEnglishQuestions.$inferSelect & {
  syllabus?: string;
  year?: number;
};
export type InsertOralEnglishQuestion = z.infer<typeof insertOralEnglishQuestionSchema>;

export type OralEnglishAttempt = typeof oralEnglishAttempts.$inferSelect;
export type InsertOralEnglishAttempt = z.infer<typeof insertOralEnglishAttemptSchema>;

// Legacy Oral English Bank (keeping for backward compatibility)
export const oralEnglishBank = pgTable("oral_english_bank", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  syllabus: text("syllabus", { enum: ["WAEC", "NECO"] }).notNull(),
  examDiet: text("exam_diet", { enum: ["May Diet", "November Diet"] }).notNull(),
  year: integer("year").notNull(),
  subject: text("subject").notNull().default("Oral English"),
  topic: text("topic").notNull(),
  questionType: text("question_type", { enum: ["multiple-choice", "simple"] }).notNull(),
  question: text("question").notNull(),
  word: text("word"),
  pronunciation: text("pronunciation"),
  optionA: text("option_a"),
  optionB: text("option_b"),
  optionC: text("option_c"),
  optionD: text("option_d"),
  optionE: text("option_e"),
  answer: text("answer").notNull(),
  detailedSolution: text("detailed_solution"),
  resources: jsonb("resources").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow()
});

export const insertOralEnglishBankQuestionSchema = createInsertSchema(oralEnglishBank, {
  teacherId: z.number(),
  syllabus: z.enum(["WAEC", "NECO"]),
  year: z.number(),
  subject: z.string(),
  topic: z.string().min(1, "Topic is required"),
  questionType: z.enum(["multiple-choice", "simple"]),
  question: z.string().min(1, "Question is required"),
  word: z.string().optional(),
  pronunciation: z.string().optional(),
  optionA: z.string().optional(),
  optionB: z.string().optional(),
  optionC: z.string().optional(),
  optionD: z.string().optional(),
  optionE: z.string().optional(),
  answer: z.string().min(1, "Answer is required"),
  detailedSolution: z.string().optional(),
  resources: z.array(z.string()).default([])
});

export type OralEnglishBankQuestion = typeof oralEnglishBank.$inferSelect;
export type InsertOralEnglishBankQuestion = z.infer<typeof insertOralEnglishBankQuestionSchema>;

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  solution: text("solution").notNull(),
  gradeLevel: text("grade_level", {
    enum: [
      "nursery", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6",
      "jss1", "jss2", "jss3", "ss1", "ss2", "ss3"
    ]
  }).notNull(),
  resources: jsonb("resources").$type<string[]>().default([])
});

export const insertAssignmentSchema = createInsertSchema(assignments);
export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;

// Nursery Phonics table for specialized phonics exercises
export const nurseryPhonics = pgTable("nursery_phonics", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  gradeLevel: text("grade_level", {
    enum: ["nursery1", "nursery2"]
  }).notNull(),
  lessonType: text("lesson_type", {
    enum: ["six_letter_words", "word_usage", "blending", "sound_recognition"]
  }).notNull(),
  sequence: integer("sequence").notNull(), // For progression tracking
  instructions: text("instructions"),
  baseLetters: jsonb("base_letters").$type<string[]>().default([]), // e.g., ["h", "y", "arr", "ow"]
  targetWords: jsonb("target_words").$type<{
    word: string;
    phonetics: string;
    audioUrl?: string;
  }[]>().default([]), // e.g., [{ word: "harrow", phonetics: "/ˈhærəʊ/", audioUrl: "" }]
  exercises: jsonb("exercises").$type<{
    type: "fill_gap" | "spell_pronounce" | "usage_sentences";
    content: string;
    answer: string;
    example?: string;
    baseLetter?: string;
  }[]>().default([]),
  usageExamples: jsonb("usage_examples").$type<{
    sentence: string;
    highlightedWord: string;
  }[]>().default([]),
  assignmentExercises: jsonb("assignment_exercises").$type<{
    type: "fill_gap" | "spell_pronounce";
    content: string;
    answer: string;
    baseLetter?: string;
  }[]>().default([]),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  resources: jsonb("resources").$type<string[]>().default([])
});

export const insertNurseryPhonicsSchema = createInsertSchema(nurseryPhonics, {
  title: z.string().min(1, "Title is required"),
  gradeLevel: z.enum(["nursery1", "nursery2"]),
  lessonType: z.enum(["six_letter_words", "word_usage", "blending", "sound_recognition"]),
  sequence: z.number().min(1, "Sequence must be at least 1"),
  instructions: z.string().optional(),
  baseLetters: z.array(z.string()).default([]),
  targetWords: z.array(z.object({
    word: z.string(),
    phonetics: z.string(),
    audioUrl: z.string().optional()
  })).default([]),
  exercises: z.array(z.object({
    type: z.enum(["fill_gap", "spell_pronounce", "usage_sentences"]),
    content: z.string(),
    answer: z.string(),
    example: z.string().optional(),
    baseLetter: z.string().optional()
  })).default([]),
  usageExamples: z.array(z.object({
    sentence: z.string(),
    highlightedWord: z.string()
  })).default([]),
  assignmentExercises: z.array(z.object({
    type: z.enum(["fill_gap", "spell_pronounce"]),
    content: z.string(),
    answer: z.string(),
    baseLetter: z.string().optional()
  })).default([]),
  resources: z.array(z.string()).default([])
});

export type NurseryPhonics = typeof nurseryPhonics.$inferSelect;
export type InsertNurseryPhonics = z.infer<typeof insertNurseryPhonicsSchema>;

// Vocabulary Lessons table for primary education
export const vocabularyLessons = pgTable("vocabulary_lessons", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  objective: text("objective").notNull(),
  gradeLevel: text("grade_level", {
    enum: ["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]
  }).notNull(),
  groupAWords: jsonb("group_a_words").$type<Array<{
    word: string;
    definition: string;
    pronunciation?: string;
  }>>().default([]),
  groupBWords: jsonb("group_b_words").$type<Array<{
    word: string;
    lookupInstruction?: string;
  }>>().default([]),
  exampleSentences: jsonb("example_sentences").$type<string[]>().default([]),
  mcqQuestions: jsonb("mcq_questions").$type<Array<{
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
    explanation?: string;
  }>>().default([]),
  instructions: text("instructions"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  resources: jsonb("resources").$type<string[]>().default([])
});

export const insertVocabularyLessonSchema = createInsertSchema(vocabularyLessons, {
  title: z.string().min(1, "Title is required"),
  objective: z.string().min(1, "Objective is required"),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  groupAWords: z.array(z.object({
    word: z.string().min(1, "Word is required"),
    definition: z.string().min(1, "Definition is required"),
    pronunciation: z.string().optional()
  })).min(1, "At least one Group A word is required"),
  groupBWords: z.array(z.object({
    word: z.string().min(1, "Word is required"),
    lookupInstruction: z.string().optional()
  })).optional(),
  exampleSentences: z.array(z.string()).optional(),
  mcqQuestions: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    optionA: z.string().min(1, "Option A is required"),
    optionB: z.string().min(1, "Option B is required"),
    optionC: z.string().min(1, "Option C is required"),
    optionD: z.string().min(1, "Option D is required"),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    explanation: z.string().optional()
  })).optional(),
  instructions: z.string().optional(),
  resources: z.array(z.string()).default([])
});

export type VocabularyLesson = typeof vocabularyLessons.$inferSelect;
export type InsertVocabularyLesson = z.infer<typeof insertVocabularyLessonSchema>;

// Grammar Lessons table for primary education
export const grammarLessons = pgTable("grammar_lessons", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  objective: text("objective").notNull(),
  gradeLevel: text("grade_level", {
    enum: ["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]
  }).notNull(),
  grammarRule: text("grammar_rule").notNull(),
  ruleExamples: jsonb("rule_examples").$type<string[]>().default([]),
  sentenceSorting: jsonb("sentence_sorting").$type<Array<{
    jumbledWords: string;
    correctSentence: string;
  }>>().default([]),
  fillInBlanks: jsonb("fill_in_blanks").$type<Array<{
    sentence: string;
    answer: string;
  }>>().default([]),
  errorSpotting: jsonb("error_spotting").$type<Array<{
    incorrectSentence: string;
    correctSentence: string;
  }>>().default([]),
  exampleSentences: jsonb("example_sentences").$type<string[]>().default([]),
  mcqQuestions: jsonb("mcq_questions").$type<Array<{
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
    explanation?: string;
  }>>().default([]),
  instructions: text("instructions"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  resources: jsonb("resources").$type<string[]>().default([])
});

export const insertGrammarLessonSchema = createInsertSchema(grammarLessons, {
  title: z.string().min(1, "Title is required"),
  objective: z.string().min(1, "Objective is required"),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  grammarRule: z.string().min(1, "Grammar rule is required"),
  ruleExamples: z.array(z.string()).min(1, "At least one rule example is required"),
  sentenceSorting: z.array(z.object({
    jumbledWords: z.string().min(1, "Jumbled words are required"),
    correctSentence: z.string().min(1, "Correct sentence is required")
  })).optional(),
  fillInBlanks: z.array(z.object({
    sentence: z.string().min(1, "Sentence is required"),
    answer: z.string().min(1, "Answer is required")
  })).optional(),
  errorSpotting: z.array(z.object({
    incorrectSentence: z.string().min(1, "Incorrect sentence is required"),
    correctSentence: z.string().min(1, "Correct sentence is required")
  })).optional(),
  exampleSentences: z.array(z.string()).optional(),
  mcqQuestions: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    optionA: z.string().min(1, "Option A is required"),
    optionB: z.string().min(1, "Option B is required"),
    optionC: z.string().min(1, "Option C is required"),
    optionD: z.string().min(1, "Option D is required"),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    explanation: z.string().optional()
  })).optional(),
  instructions: z.string().optional(),
  resources: z.array(z.string()).default([])
});

export type GrammarLesson = typeof grammarLessons.$inferSelect;
export type InsertGrammarLesson = z.infer<typeof insertGrammarLessonSchema>;

// Reading Comprehension Lessons table for primary education
export const readingComprehensionLessons = pgTable("reading_comprehension_lessons", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  objective: text("objective").notNull(),
  gradeLevel: text("grade_level", {
    enum: ["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]
  }).notNull(),
  passage: text("passage").notNull(),
  comprehensionQuestions: jsonb("comprehension_questions").$type<Array<{
    question: string;
    answer: string;
    type: "direct" | "inferential";
  }>>().default([]),
  trueFalseQuestions: jsonb("true_false_questions").$type<Array<{
    statement: string;
    answer: boolean;
  }>>().default([]),
  mcqQuestions: jsonb("mcq_questions").$type<Array<{
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: "A" | "B" | "C" | "D";
    explanation?: string;
  }>>().default([]),
  readingActivities: jsonb("reading_activities").$type<Array<{
    type: "read_aloud" | "echo_reading" | "pair_reading";
    instructions: string;
  }>>().default([]),
  instructions: text("instructions"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  resources: jsonb("resources").$type<string[]>().default([])
});

export const insertReadingComprehensionLessonSchema = createInsertSchema(readingComprehensionLessons, {
  title: z.string().min(1, "Title is required"),
  objective: z.string().min(1, "Objective is required"),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  passage: z.string().min(1, "Passage is required"),
  comprehensionQuestions: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    answer: z.string().min(1, "Answer is required"),
    type: z.enum(["direct", "inferential"])
  })).optional(),
  trueFalseQuestions: z.array(z.object({
    statement: z.string().min(1, "Statement is required"),
    answer: z.boolean()
  })).optional(),
  mcqQuestions: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    optionA: z.string().min(1, "Option A is required"),
    optionB: z.string().min(1, "Option B is required"),
    optionC: z.string().min(1, "Option C is required"),
    optionD: z.string().min(1, "Option D is required"),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    explanation: z.string().optional()
  })).optional(),
  readingActivities: z.array(z.object({
    type: z.enum(["read_aloud", "echo_reading", "pair_reading"]),
    instructions: z.string().min(1, "Instructions are required")
  })).optional(),
  instructions: z.string().optional(),
  resources: z.array(z.string()).default([])
});

export type ReadingComprehensionLesson = typeof readingComprehensionLessons.$inferSelect;
export type InsertReadingComprehensionLesson = z.infer<typeof insertReadingComprehensionLessonSchema>;

// MCQ Assessment Questions table
export const mcqQuestions = pgTable("mcq_questions", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  section: text("section", {
    enum: ["vocabulary", "grammar", "reading", "speaking", "writing"]
  }).notNull(),
  question: text("question").notNull(),
  optionA: text("option_a").notNull(),
  optionB: text("option_b").notNull(),
  optionC: text("option_c").notNull(),
  optionD: text("option_d").notNull(),
  correctAnswer: text("correct_answer", {
    enum: ["A", "B", "C", "D"]
  }).notNull(),
  explanation: text("explanation"),
  gradeLevel: text("grade_level", {
    enum: ["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]
  }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull()
});

export const insertMcqQuestionSchema = createInsertSchema(mcqQuestions, {
  question: z.string().min(1, "Question is required"),
  optionA: z.string().min(1, "Option A is required"),
  optionB: z.string().min(1, "Option B is required"),
  optionC: z.string().min(1, "Option C is required"),
  optionD: z.string().min(1, "Option D is required"),
  correctAnswer: z.enum(["A", "B", "C", "D"]),
  section: z.enum(["vocabulary", "grammar", "reading", "speaking", "writing"]),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  explanation: z.string().optional()
});

export type McqQuestion = typeof mcqQuestions.$inferSelect;
export type InsertMcqQuestion = z.infer<typeof insertMcqQuestionSchema>;

// Creative Writing Lessons table for primary education
export const creativeWritingLessons = pgTable("creative_writing_lessons", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  title: text("title").notNull(),
  objective: text("objective").notNull(),
  gradeLevel: text("grade_level", {
    enum: ["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]
  }).notNull(),
  writingPrompt: text("writing_prompt").notNull(),
  preWritingMcq: jsonb("pre_writing_mcq").$type<Array<{
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: "A" | "B" | "C" | "D";
    explanation?: string;
  }>>().default([]),
  writingGuidelines: jsonb("writing_guidelines").$type<string[]>().default([]),
  vocabularySupport: jsonb("vocabulary_support").$type<Array<{
    word: string;
    definition: string;
    exampleSentence?: string;
  }>>().default([]),
  instructions: text("instructions"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  resources: jsonb("resources").$type<string[]>().default([])
});

export const insertCreativeWritingLessonSchema = createInsertSchema(creativeWritingLessons, {
  title: z.string().min(1, "Title is required"),
  objective: z.string().min(1, "Objective is required"),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  writingPrompt: z.string().min(1, "Writing prompt is required"),
  preWritingMcq: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    optionA: z.string().min(1, "Option A is required"),
    optionB: z.string().min(1, "Option B is required"),
    optionC: z.string().min(1, "Option C is required"),
    optionD: z.string().min(1, "Option D is required"),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    explanation: z.string().optional()
  })).min(1, "At least one pre-writing MCQ is required"),
  writingGuidelines: z.array(z.string()).optional(),
  vocabularySupport: z.array(z.object({
    word: z.string().min(1, "Word is required"),
    definition: z.string().min(1, "Definition is required"),
    exampleSentence: z.string().optional()
  })).optional(),
  instructions: z.string().optional(),
  resources: z.array(z.string()).default([])
});

export type CreativeWritingLesson = typeof creativeWritingLessons.$inferSelect;
export type InsertCreativeWritingLesson = z.infer<typeof insertCreativeWritingLessonSchema>;