import { 
  users, questionsBank, examQuestions, mockExams, studentResults, primaryLessons, grammarLessons, readingComprehensionLessons,
  type User, type InsertUser, type Question, type InsertQuestion,
  type ExamQuestion, type InsertExamQuestion, type MockExam, type InsertMockExam, 
  type StudentResult, type InsertStudentResult, type PrimaryLesson, type InsertPrimaryLesson,
  type GrammarLesson, type InsertGrammarLesson, type ReadingComprehensionLesson,
  type InsertReadingComprehensionLesson,
  creativeWritingLessons,
  type InsertCreativeWritingLesson,
  type CreativeWritingLesson,
  mcqQuestions, type McqQuestion, type InsertMcqQuestion,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, asc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import createMemoryStore from "memorystore";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);
const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Questions Bank methods
  getQuestions(): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  updateQuestion(id: number, question: InsertQuestion): Promise<Question>;

  // Mock exam methods
  createMockExam(exam: InsertMockExam): Promise<MockExam>;
  getMockExams(): Promise<MockExam[]>;
  getMockExamById(id: number): Promise<MockExam | undefined>;
  getMockExamsByTeacher(teacherId: number): Promise<MockExam[]>;
  getExamQuestions(examId: number): Promise<Question[]>;
  createExamQuestion(question: InsertExamQuestion): Promise<ExamQuestion>;

  // Exam taking methods
  startExam(
    examId: number, 
    studentId: number, 
    numberOfQuestions?: number,
    duration?: string
  ): Promise<{ started: boolean }>;
  submitExam(result: InsertStudentResult): Promise<StudentResult & { score: number; totalMarks: number }>;

  sessionStore: session.Store;

  // Add new methods for primary lessons
  getPrimaryLessons(): Promise<PrimaryLesson[]>;
  getPrimaryLessonById(id: number): Promise<PrimaryLesson | undefined>;
  createPrimaryLesson(lesson: InsertPrimaryLesson): Promise<PrimaryLesson>;
  updatePrimaryLesson(id: number, lesson: InsertPrimaryLesson): Promise<PrimaryLesson>;
  deletePrimaryLesson(id: number): Promise<void>;

  // Grammar lessons methods
  getGrammarLessons(): Promise<GrammarLesson[]>;
  getGrammarLessonById(id: number): Promise<GrammarLesson | undefined>;
  createGrammarLesson(lesson: InsertGrammarLesson): Promise<GrammarLesson>;
  updateGrammarLesson(id: number, lesson: InsertGrammarLesson): Promise<GrammarLesson>;
  deleteGrammarLesson(id: number): Promise<void>;

  // Reading comprehension lessons methods
  getReadingComprehensionLessons(): Promise<ReadingComprehensionLesson[]>;
  getReadingComprehensionLessonById(id: number): Promise<ReadingComprehensionLesson | undefined>;
  createReadingComprehensionLesson(lesson: InsertReadingComprehensionLesson): Promise<ReadingComprehensionLesson>;
  updateReadingComprehensionLesson(id: number, lesson: InsertReadingComprehensionLesson): Promise<ReadingComprehensionLesson>;
  deleteReadingComprehensionLesson(id: number): Promise<void>;

  // MCQ Questions methods
  getMcqQuestions(): Promise<McqQuestion[]>;
  getMcqQuestionsBySection(section: string): Promise<McqQuestion[]>;
  getMcqQuestionById(id: number): Promise<McqQuestion | undefined>;
  createMcqQuestion(question: InsertMcqQuestion): Promise<McqQuestion>;
  updateMcqQuestion(id: number, question: InsertMcqQuestion): Promise<McqQuestion>;
  deleteMcqQuestion(id: number): Promise<void>;

    // Creative Writing lessons methods
  getCreativeWritingLessons(): Promise<CreativeWritingLesson[]>;
  getCreativeWritingLessonById(id: number): Promise<CreativeWritingLesson | undefined>;
  createCreativeWritingLesson(lesson: InsertCreativeWritingLesson): Promise<CreativeWritingLesson>;
  updateCreativeWritingLesson(id: number, lesson: InsertCreativeWritingLesson): Promise<CreativeWritingLesson>;
  deleteCreativeWritingLesson(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    // Temporarily use MemoryStore instead of PostgresSessionStore due to DB connection issues
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
  }

  // User methods implementation
  async getUser(id: number): Promise<User | undefined> {
    try {
      console.log("Getting user by ID:", id);
      const [user] = await db.select().from(users).where(eq(users.id, id));
      console.log("Found user:", user ? "yes" : "no");
      return user;
    } catch (error) {
      console.error("Error getting user by ID:", error);
      throw error;
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      console.log("Getting user by username:", username);
      console.log("- Username length:", username.length);
      console.log("- Username trimmed:", username.trim() === username ? "yes" : "no");

      const [user] = await db.select().from(users).where(eq(users.username, username));
      console.log("Found user:", user ? "yes" : "no");

      if (user) {
        console.log("- User ID:", user.id);
        console.log("- Role:", user.role);
      }

      return user;
    } catch (error) {
      console.error("Error getting user by username:", error);
      throw error;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    try {
      console.log("Creating new user:", insertUser.username);
      const [user] = await db.insert(users).values(insertUser).returning();
      console.log("User created successfully");
      return user;
    } catch (error) {
      console.error("Error creating user:", error);
      throw error;
    }
  }

  // Questions Bank methods implementation
  async getQuestions(): Promise<Question[]> {
    return await db.select().from(questionsBank);
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const [question] = await db.insert(questionsBank).values(insertQuestion).returning();
    return question;
  }

  async updateQuestion(id: number, question: InsertQuestion): Promise<Question> {
    const [updatedQuestion] = await db
      .update(questionsBank)
      .set(question)
      .where(eq(questionsBank.id, id))
      .returning();
    return updatedQuestion;
  }

  // Mock exam methods implementation
  async createMockExam(exam: InsertMockExam): Promise<MockExam> {
    const [newExam] = await db.insert(mockExams).values(exam).returning();
    return newExam;
  }

  async getMockExams(): Promise<MockExam[]> {
    return await db.select().from(mockExams);
  }

  async getMockExamById(id: number): Promise<MockExam | undefined> {
    const [exam] = await db.select().from(mockExams).where(eq(mockExams.id, id));
    return exam;
  }

  async getMockExamsByTeacher(teacherId: number): Promise<MockExam[]> {
    return await db.select().from(mockExams).where(eq(mockExams.teacherId, teacherId));
  }

  async getExamQuestions(examId: number): Promise<Question[]> {
    const questions = await db
      .select({
        id: questionsBank.id,
        teacherId: questionsBank.teacherId,
        question: questionsBank.question,
        answer: questionsBank.answer,
        explanation: questionsBank.explanation,
        syllabus: questionsBank.syllabus,
        subject: questionsBank.subject,
        year: questionsBank.year,
        resources: questionsBank.resources,
        orderNumber: examQuestions.orderNumber,
        marks: examQuestions.marks
      })
      .from(examQuestions)
      .innerJoin(questionsBank, eq(examQuestions.questionId, questionsBank.id))
      .where(eq(examQuestions.examId, examId))
      .orderBy(asc(examQuestions.orderNumber));

    return questions as any;
  }

  async createExamQuestion(question: InsertExamQuestion): Promise<ExamQuestion> {
    const [examQuestion] = await db.insert(examQuestions).values(question).returning();
    return examQuestion;
  }

  // Exam taking methods implementation
  async startExam(
    examId: number, 
    studentId: number,
    numberOfQuestions?: number,
    duration?: string
  ): Promise<{ started: boolean }> {
    // For now, just return success. In the future, we could add exam session tracking
    // with the number of questions and duration
    return { started: true };
  }

  async submitExam(result: InsertStudentResult): Promise<StudentResult & { score: number; totalMarks: number }> {
    // Insert the student result
    const [studentResult] = await db.insert(studentResults).values(result).returning();

    // Calculate score
    const examQuestionsList = await this.getExamQuestions(result.examId);
    let score = 0;
    let totalMarks = 0;

    examQuestionsList.forEach(question => {
      totalMarks += question.marks;
      // Simple exact match scoring - in a real application, you'd want more sophisticated scoring
      if (result.answers[question.id] === question.answer) {
        score += question.marks;
      }
    });

    return {
      ...studentResult,
      score,
      totalMarks
    };
  }

  // Add new methods for primary lessons
  async getPrimaryLessons(): Promise<PrimaryLesson[]> {
    try {
      console.log("Fetching primary lessons");
      const lessons = await db.select().from(primaryLessons).orderBy(primaryLessons.createdAt);
      console.log(`Found ${lessons.length} lessons`);
      return lessons;
    } catch (error) {
      console.error('Error fetching primary lessons:', error);
      throw error;
    }
  }

  async getPrimaryLessonById(id: number): Promise<PrimaryLesson | undefined> {
    try {
      console.log("Fetching primary lesson by ID:", id);
      const [lesson] = await db
        .select()
        .from(primaryLessons)
        .where(eq(primaryLessons.id, id));
      return lesson;
    } catch (error) {
      console.error('Error fetching primary lesson by ID:', error);
      throw error;
    }
  }

  async createPrimaryLesson(lesson: InsertPrimaryLesson): Promise<PrimaryLesson> {
    try {
      console.log("Creating new primary lesson");
      const [newLesson] = await db.insert(primaryLessons).values(lesson).returning();
      console.log("Primary lesson created successfully");
      return newLesson;
    } catch (error) {
      console.error('Error creating primary lesson:', error);
      throw error;
    }
  }

  async updatePrimaryLesson(id: number, lesson: InsertPrimaryLesson): Promise<PrimaryLesson> {
    try {
      console.log("Updating primary lesson:", id);
      const [updatedLesson] = await db
        .update(primaryLessons)
        .set(lesson)
        .where(eq(primaryLessons.id, id))
        .returning();
      console.log("Primary lesson updated successfully");
      return updatedLesson;
    } catch (error) {
      console.error('Error updating primary lesson:', error);
      throw error;
    }
  }

  async deletePrimaryLesson(id: number): Promise<void> {
    try {
      console.log("Deleting primary lesson:", id);
      await db
        .delete(primaryLessons)
        .where(eq(primaryLessons.id, id));
      console.log("Primary lesson deleted successfully");
    } catch (error) {
      console.error('Error deleting primary lesson:', error);
      throw error;
    }
  }

  // Grammar lessons methods
  async getGrammarLessons(): Promise<GrammarLesson[]> {
    try {
      console.log("Fetching all grammar lessons");
      const lessons = await db.select().from(grammarLessons);
      console.log("Grammar lessons fetched successfully:", lessons.length);
      return lessons;
    } catch (error) {
      console.error('Error fetching grammar lessons:', error);
      throw error;
    }
  }

  async getGrammarLessonById(id: number): Promise<GrammarLesson | undefined> {
    try {
      console.log("Fetching grammar lesson by ID:", id);
      const [lesson] = await db
        .select()
        .from(grammarLessons)
        .where(eq(grammarLessons.id, id));
      console.log("Grammar lesson fetched:", lesson ? "found" : "not found");
      return lesson || undefined;
    } catch (error) {
      console.error('Error fetching grammar lesson by ID:', error);
      throw error;
    }
  }

  async createGrammarLesson(lesson: InsertGrammarLesson): Promise<GrammarLesson> {
    try {
      console.log("Creating grammar lesson:", lesson.title);
      const [newLesson] = await db
        .insert(grammarLessons)
        .values(lesson)
        .returning();
      console.log("Grammar lesson created successfully:", newLesson.id);
      return newLesson;
    } catch (error) {
      console.error('Error creating grammar lesson:', error);
      throw error;
    }
  }

  async updateGrammarLesson(id: number, lesson: InsertGrammarLesson): Promise<GrammarLesson> {
    try {
      console.log("Updating grammar lesson:", id);
      const [updatedLesson] = await db
        .update(grammarLessons)
        .set(lesson)
        .where(eq(grammarLessons.id, id))
        .returning();
      console.log("Grammar lesson updated successfully");
      return updatedLesson;
    } catch (error) {
      console.error('Error updating grammar lesson:', error);
      throw error;
    }
  }

  async deleteGrammarLesson(id: number): Promise<void> {
    try {
      console.log("Deleting grammar lesson:", id);
      await db
        .delete(grammarLessons)
        .where(eq(grammarLessons.id, id));
      console.log("Grammar lesson deleted successfully");
    } catch (error) {
      console.error('Error deleting grammar lesson:', error);
      throw error;
    }
  }

  // Reading comprehension lessons methods implementation
  async getReadingComprehensionLessons(): Promise<ReadingComprehensionLesson[]> {
    try {
      console.log("Fetching all reading comprehension lessons");
      const lessons = await db.select().from(readingComprehensionLessons);
      console.log("Reading comprehension lessons fetched successfully:", lessons.length);
      return lessons;
    } catch (error) {
      console.error('Error fetching reading comprehension lessons:', error);
      throw error;
    }
  }

  async getReadingComprehensionLessonById(id: number): Promise<ReadingComprehensionLesson | undefined> {
    try {
      console.log("Getting reading comprehension lesson by ID:", id);
      const [lesson] = await db
        .select()
        .from(readingComprehensionLessons)
        .where(eq(readingComprehensionLessons.id, id));
      console.log("Found reading comprehension lesson:", lesson ? "yes" : "no");
      return lesson;
    } catch (error) {
      console.error('Error getting reading comprehension lesson by ID:', error);
      throw error;
    }
  }

  async createReadingComprehensionLesson(lesson: InsertReadingComprehensionLesson): Promise<ReadingComprehensionLesson> {
    try {
      console.log("Creating new reading comprehension lesson:", lesson.title);
      const [createdLesson] = await db
        .insert(readingComprehensionLessons)
        .values(lesson)
        .returning();
      console.log("Reading comprehension lesson created successfully");
      return createdLesson;
    } catch (error) {
      console.error('Error creating reading comprehension lesson:', error);
      throw error;
    }
  }

  async updateReadingComprehensionLesson(id: number, lesson: InsertReadingComprehensionLesson): Promise<ReadingComprehensionLesson> {
    try {
      console.log("Updating reading comprehension lesson:", id);
      const [updatedLesson] = await db
        .update(readingComprehensionLessons)
        .set(lesson)
        .where(eq(readingComprehensionLessons.id, id))
        .returning();
      console.log("Reading comprehension lesson updated successfully");
      return updatedLesson;
    } catch (error) {
      console.error('Error updating reading comprehension lesson:', error);
      throw error;
    }
  }

  async deleteReadingComprehensionLesson(id: number): Promise<void> {
    try {
      console.log("Deleting reading comprehension lesson:", id);
      await db
        .delete(readingComprehensionLessons)
        .where(eq(readingComprehensionLessons.id, id));
      console.log("Reading comprehension lesson deleted successfully");
    } catch (error) {
      console.error('Error deleting reading comprehension lesson:', error);
      throw error;
    }
  }

  // MCQ Questions methods
  async getMcqQuestions(): Promise<McqQuestion[]> {
    try {
      console.log("Fetching all MCQ questions");
      const questions = await db.select().from(mcqQuestions).where(eq(mcqQuestions.isActive, true));
      console.log(`Found ${questions.length} MCQ questions`);
      return questions;
    } catch (error) {
      console.error('Error fetching MCQ questions:', error);
      throw error;
    }
  }

  async getMcqQuestionsBySection(section: string): Promise<McqQuestion[]> {
    try {
      console.log("Fetching MCQ questions for section:", section);
      const questions = await db
        .select()
        .from(mcqQuestions)
        .where(and(eq(mcqQuestions.section, section), eq(mcqQuestions.isActive, true)));
      console.log(`Found ${questions.length} questions for section: ${section}`);
      return questions;
    } catch (error) {
      console.error('Error fetching MCQ questions by section:', error);
      throw error;
    }
  }

  async getMcqQuestionById(id: number): Promise<McqQuestion | undefined> {
    try {
      console.log("Getting MCQ question by ID:", id);
      const [question] = await db
        .select()
        .from(mcqQuestions)
        .where(eq(mcqQuestions.id, id));
      console.log("Found MCQ question:", question ? "yes" : "no");
      return question;
    } catch (error) {
      console.error('Error getting MCQ question by ID:', error);
      throw error;
    }
  }

  async createMcqQuestion(question: InsertMcqQuestion): Promise<McqQuestion> {
    try {
      console.log("Creating new MCQ question for section:", question.section);
      const [createdQuestion] = await db
        .insert(mcqQuestions)
        .values(question)
        .returning();
      console.log("MCQ question created successfully");
      return createdQuestion;
    } catch (error) {
      console.error('Error creating MCQ question:', error);
      throw error;
    }
  }

  async updateMcqQuestion(id: number, question: InsertMcqQuestion): Promise<McqQuestion> {
    try {
      console.log("Updating MCQ question:", id);
      const [updatedQuestion] = await db
        .update(mcqQuestions)
        .set(question)
        .where(eq(mcqQuestions.id, id))
        .returning();
      console.log("MCQ question updated successfully");
      return updatedQuestion;
    } catch (error) {
      console.error('Error updating MCQ question:', error);
      throw error;
    }
  }

  async deleteMcqQuestion(id: number): Promise<void> {
    try {
      console.log("Deleting MCQ question:", id);
      await db
        .update(mcqQuestions)
        .set({ isActive: false })
        .where(eq(mcqQuestions.id, id));
      console.log("MCQ question deleted successfully");
    } catch (error) {
      console.error('Error deleting MCQ question:', error);
      throw error;
    }
  }

    // Creative Writing Lessons
  async getCreativeWritingLessons(): Promise<CreativeWritingLesson[]> {
    try {
      console.log("Fetching all creative writing lessons");
      const lessons = await db.select().from(creativeWritingLessons);
      console.log("Creative writing lessons fetched successfully:", lessons.length);
      return lessons;
    } catch (error) {
      console.error('Error fetching creative writing lessons:', error);
      throw error;
    }
  }

  async createCreativeWritingLesson(lesson: InsertCreativeWritingLesson): Promise<CreativeWritingLesson> {
    try {
      console.log("Creating creative writing lesson:", lesson.title);
      const [newLesson] = await db
        .insert(creativeWritingLessons)
        .values(lesson)
        .returning();
      console.log("Creative writing lesson created successfully:", newLesson.id);
      return newLesson;
    } catch (error) {
      console.error('Error creating creative writing lesson:', error);
      throw error;
    }
  }

  async updateCreativeWritingLesson(id: number, lesson: InsertCreativeWritingLesson): Promise<CreativeWritingLesson> {
    try {
      console.log("Updating creative writing lesson:", id);
      const [updatedLesson] = await db
        .update(creativeWritingLessons)
        .set(lesson)
        .where(eq(creativeWritingLessons.id, id))
        .returning();
      console.log("Creative writing lesson updated successfully");
      return updatedLesson;
    } catch (error) {
      console.error('Error updating creative writing lesson:', error);
      throw error;
    }
  }

  async getCreativeWritingLessonById(id: number): Promise<CreativeWritingLesson | undefined> {
    try {
      console.log("Getting creative writing lesson by ID:", id);
      const [lesson] = await db
        .select()
        .from(creativeWritingLessons)
        .where(eq(creativeWritingLessons.id, id));
      console.log("Found creative writing lesson:", lesson ? "yes" : "no");
      return lesson;
    } catch (error) {
      console.error('Error getting creative writing lesson by ID:', error);
      throw error;
    }
  }

  async deleteCreativeWritingLesson(id: number): Promise<void> {
    try {
      console.log("Deleting creative writing lesson:", id);
      await db
        .delete(creativeWritingLessons)
        .where(eq(creativeWritingLessons.id, id));
      console.log("Creative writing lesson deleted successfully");
    } catch (error) {
      console.error('Error deleting creative writing lesson:', error);
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();