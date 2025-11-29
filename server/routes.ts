import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import {
  users, questionsBank, examQuestions, mockExams, studentResults, primaryLessons, secondaryLessons,
  insertUserSchema, insertQuestionSchema, insertExamQuestionSchema, insertMockExamSchema,
  insertPrimaryLessonSchema, insertSecondaryLessonSchema, insertStudentResultSchema,
  oralEnglishBank, insertOralEnglishQuestionSchema, oralEnglishQuestions, insertOralEnglishQuestionSchema as insertOralEnglishQuestionSchemaNew,
  assignments, insertAssignmentSchema, nurseryPhonics, insertNurseryPhonicsSchema,
  vocabularyLessons, insertVocabularyLessonSchema, grammarLessons, insertGrammarLessonSchema,
  readingComprehensionLessons, insertReadingComprehensionLessonSchema,
  insertCreativeWritingLessonSchema, mcqQuestions, insertMcqQuestionSchema,
  blendingLessons, blendingItems, insertBlendingLessonSchema, insertBlendingItemSchema
} from "@shared/schema";
import passport from "passport";
import { eq, and, inArray, asc, desc, sql } from 'drizzle-orm';
import { db } from "./db";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import oralEnglishRoutes from "./routes-oral-english";
import { z } from "zod";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Update user profile
  app.patch("/api/user/profile", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const [updatedUser] = await db
        .update(users)
        .set({
          displayName: req.body.displayName,
          email: req.body.email,
        })
        .where(eq(users.id, req.user.id))
        .returning();

      res.json(updatedUser);
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Change password
  app.post("/api/user/change-password", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const isCorrectPassword = await comparePasswords(req.body.currentPassword, user.password);
      if (!isCorrectPassword) {
        return res.status(400).json({ error: "Current password is incorrect" });
      }

      const hashedNewPassword = await hashPassword(req.body.newPassword);
      const [updatedUser] = await db
        .update(users)
        .set({ password: hashedNewPassword })
        .where(eq(users.id, req.user.id))
        .returning();

      res.json({ message: "Password updated successfully" });
    } catch (error) {
      console.error('Error changing password:', error);
      res.status(500).json({ error: "Failed to change password" });
    }
  });

  // Questions Bank routes
  app.get("/api/questions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const questions = await storage.getQuestions();
      res.json(questions);
    } catch (error) {
      console.error('Error fetching questions:', error);
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  // Get filtered questions
  app.get("/api/questions/filtered", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const { syllabus, subject } = req.query;
      console.log("Fetching filtered questions:", { syllabus, subject });

      const questions = await db
        .select()
        .from(questionsBank)
        .where(
          and(
            syllabus ? eq(questionsBank.syllabus, syllabus as string) : undefined,
            subject ? eq(questionsBank.subject, subject as string) : undefined
          )
        );

      console.log(`Found ${questions.length} questions matching filters`);
      res.json(questions);
    } catch (error) {
      console.error('Error fetching filtered questions:', error);
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  // Question Bank API - get questions by syllabus, subject and year
  app.get("/api/question-bank", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const { syllabus, subject, year, limit } = req.query;
      console.log("Fetching from question bank:", { syllabus, subject, year, limit });

      let query = db
        .select()
        .from(questionsBank)
        .where(
          and(
            syllabus ? eq(questionsBank.syllabus, syllabus as string) : undefined,
            subject ? eq(questionsBank.subject, subject as string) : undefined,
            year ? eq(questionsBank.year, parseInt(year as string)) : undefined
          )
        );

      // Add limit if provided
      if (limit) {
        query = query.limit(parseInt(limit as string));
      }

      const questions = await query;
      console.log(`Found ${questions.length} questions in question bank`);
      res.json(questions);
    } catch (error) {
      console.error('Error fetching from question bank:', error);
      res.status(500).json({ error: "Failed to fetch questions from question bank" });
    }
  });

  app.post("/api/questions", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = insertQuestionSchema.safeParse(req.body);
    if (!result.success) {
      console.error('Validation error:', result.error);
      return res.status(400).json({ error: result.error });
    }

    try {
      const question = await storage.createQuestion({
        ...result.data,
        teacherId: req.user.id
      });
      res.status(201).json(question);
    } catch (error) {
      console.error('Error creating question:', error);
      res.status(500).json({ error: "Failed to create question" });
    }
  });

  app.patch("/api/questions/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = insertQuestionSchema.safeParse(req.body);
    if (!result.success) {
      console.error('Validation error:', result.error);
      return res.status(400).json({ error: result.error });
    }

    try {
      const question = await storage.updateQuestion(parseInt(req.params.id), {
        ...result.data,
        teacherId: req.user.id
      });
      res.json(question);
    } catch (error) {
      console.error('Error updating question:', error);
      res.status(500).json({ error: "Failed to update question" });
    }
  });

  // Mock Exams routes
  app.get("/api/mock-exams", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      console.log("Fetching mock exams...");
      const exams = await storage.getMockExams();
      console.log("Retrieved exams:", exams);
      res.json(exams);
    } catch (error) {
      console.error('Error fetching mock exams:', error);
      res.status(500).json({ error: "Failed to fetch mock exams" });
    }
  });

  // Update the GET questions for exam endpoint
  app.get("/api/mock-exams/:id/questions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const examId = parseInt(req.params.id);
      console.log("Fetching questions for exam:", examId);

      const questions = await db
        .select({
          id: questionsBank.id,
          question: questionsBank.question,
          marks: examQuestions.marks,
          orderNumber: examQuestions.orderNumber,
          subject: questionsBank.subject,
          syllabus: questionsBank.syllabus,
          year: questionsBank.year
        })
        .from(questionsBank)
        .innerJoin(
          examQuestions,
          eq(examQuestions.questionId, questionsBank.id)
        )
        .where(eq(examQuestions.examId, examId))
        .orderBy(examQuestions.orderNumber);

      console.log("Found questions:", questions);

      if (questions.length === 0) {
        return res.status(404).json({ error: "No questions found for this exam" });
      }

      res.json(questions);
    } catch (error) {
      console.error('Error fetching exam questions:', error);
      res.status(500).json({ error: "Failed to fetch exam questions" });
    }
  });

  app.post("/api/mock-exams", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = insertMockExamSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    try {
      // First create the mock exam
      const exam = await storage.createMockExam({
        ...result.data,
        teacherId: req.user.id
      });

      // Then create the exam questions if provided
      if (req.body.questions && Array.isArray(req.body.questions)) {
        for (const question of req.body.questions) {
          await storage.createExamQuestion({
            examId: exam.id,
            questionId: question.questionId,
            orderNumber: question.orderNumber,
            marks: question.marks
          });
        }
      }

      res.status(201).json(exam);
    } catch (error) {
      console.error('Error creating mock exam:', error);
      res.status(500).json({ error: "Failed to create mock exam" });
    }
  });

  // Start an exam
  app.post("/api/mock-exams/:id/start", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const { numberOfQuestions, duration } = req.body;
      const result = await storage.startExam(
        parseInt(req.params.id),
        req.user.id,
        numberOfQuestions,
        duration
      );
      res.json(result);
    } catch (error) {
      console.error('Error starting exam:', error);
      res.status(500).json({ error: "Failed to start exam" });
    }
  });

  // Submit exam answers
  app.post("/api/mock-exams/:id/submit", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = insertStudentResultSchema.safeParse({
      ...req.body,
      examId: parseInt(req.params.id),
      studentId: req.user.id,
      startedAt: new Date(),
      completedAt: new Date()
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    try {
      const examResult = await storage.submitExam(result.data);
      res.json(examResult);
    } catch (error) {
      console.error('Error submitting exam:', error);
      res.status(500).json({ error: "Failed to submit exam" });
    }
  });

  // Submit practice answers
  app.post("/api/mock-exams/submit-practice", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const { answers } = req.body;
      console.log("Received practice answers submission");

      // Get the questions to grade the answers
      const questionIds = Object.keys(answers).map(Number);
      const questions = await db
        .select()
        .from(questionsBank)
        .where(inArray(questionsBank.id, questionIds));

      let score = 0;
      const totalMarks = questions.length; // Each question worth 1 mark for practice

      // Grade each answer
      questions.forEach(question => {
        if (answers[question.id]?.trim().toLowerCase() === question.answer?.trim().toLowerCase()) {
          score++;
        }
      });

      console.log(`Graded submission: ${score}/${totalMarks}`);
      res.json({ score, totalMarks });
    } catch (error) {
      console.error('Error submitting practice answers:', error);
      res.status(500).json({ error: "Failed to submit answers" });
    }
  });

  // Login endpoint
  app.post("/api/login", (req, res, next) => {
    console.log("Login request received for username:", req.body.username);

    try {
      passport.authenticate("local", (err: any, user: any, info: any) => {
        try {
          if (err) {
            console.error("Login error:", err);
            return res.status(500).json({ message: "Login failed", error: err.message });
          }
          if (!user) {
            console.log("Authentication failed:", info?.message);
            return res.status(401).json({ message: info?.message || "Invalid credentials" });
          }

          req.login(user, (loginErr) => {
            if (loginErr) {
              console.error("Session creation error:", loginErr);
              return res.status(500).json({ message: "Login failed", error: loginErr.message });
            }
            console.log("User logged in successfully:", user.id);
            res.json(user);
          });
        } catch (authError) {
          console.error("Error in authentication callback:", authError);
          res.status(500).json({ message: "Authentication error", error: authError instanceof Error ? authError.message : "Unknown error" });
        }
      })(req, res, next);
    } catch (outerError) {
      console.error("Error in login endpoint:", outerError);
      res.status(500).json({ message: "Login endpoint error", error: outerError instanceof Error ? outerError.message : "Unknown error" });
    }
  });

  // Add primary lessons routes after the mock exams routes
  // Primary Lessons routes
  app.get("/api/primary-lessons", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const lessons = await storage.getPrimaryLessons();
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching primary lessons:', error);
      res.status(500).json({ error: "Failed to fetch primary lessons" });
    }
  });

  app.post("/api/primary-lessons", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = insertPrimaryLessonSchema.safeParse({
      ...req.body,
      teacherId: req.user.id
    });

    if (!result.success) {
      console.error('Validation error:', result.error);
      return res.status(400).json({ error: result.error });
    }

    try {
      console.log('Creating primary lesson with data:', result.data);
      const lesson = await storage.createPrimaryLesson(result.data);
      console.log('Lesson created successfully:', lesson);
      res.status(201).json(lesson);
    } catch (error) {
      console.error('Error creating primary lesson:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to create primary lesson" });
    }
  });

  // Add PATCH endpoint for updating lessons
  app.patch("/api/primary-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);
    console.log('Updating lesson:', lessonId, 'with data:', req.body);

    try {
      const lesson = await storage.getPrimaryLessonById(lessonId);

      if (!lesson) {
        console.log('Lesson not found:', lessonId);
        return res.status(404).json({ error: "Lesson not found" });
      }

      // Allow any teacher to edit any lesson
      // Removed restriction: lesson.teacherId !== req.user.id

      const result = insertPrimaryLessonSchema.safeParse({
        ...req.body,
        teacherId: req.user.id
      });

      if (!result.success) {
        console.error('Validation error:', result.error);
        return res.status(400).json({ error: result.error });
      }

      console.log('Validation passed, updating lesson with data:', result.data);
      const updatedLesson = await storage.updatePrimaryLesson(lessonId, result.data);
      console.log('Lesson updated successfully:', updatedLesson);
      res.json(updatedLesson);
    } catch (error) {
      console.error('Error updating primary lesson:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to update primary lesson" });
    }
  });

  // Add DELETE endpoint for deleting lessons
  app.delete("/api/primary-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);
    const lesson = await storage.getPrimaryLessonById(lessonId);

    if (!lesson) {
      return res.status(404).json({ error: "Lesson not found" });
    }

    // Allow any teacher to delete any lesson
    // Removed restriction: lesson.teacherId !== req.user.id

    try {
      await storage.deletePrimaryLesson(lessonId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting primary lesson:', error);
      res.status(500).json({ error: "Failed to delete primary lesson" });
    }
  });

  // Secondary Lessons endpoints
  app.get("/api/secondary-lessons", async (req, res) => {
    try {
      const lessons = await db.select().from(secondaryLessons);
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching secondary lessons:', error);
      res.status(500).json({ error: "Failed to fetch secondary lessons" });
    }
  });

  app.post("/api/secondary-lessons", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      console.log('Creating secondary lesson with data:', req.body);

      // Ensure we have a proper structure for the data
      const formattedData = {
        ...req.body,
        teacherId: req.user.id,
        // Ensure these fields exist
        title: req.body.title || "Untitled Lesson",
        subject: req.body.subject || "Oral English",
        gradeLevel: req.body.gradeLevel || "ss3",
        content: req.body.content || "",
        question: req.body.question || "",
        answer: req.body.answer || "",
        instructions: req.body.instructions || "",
        classworkInstructions: req.body.classworkInstructions || "",
        assignmentInstructions: req.body.assignmentInstructions || "",
        classwork: req.body.classwork || "",
        assignment: req.body.assignment || "",
        writtenAlphabet: req.body.writtenAlphabet || "",
        soundProduced: req.body.soundProduced || "",
        resources: req.body.resources || []
      };

      console.log('Formatted data for insert:', formattedData);

      // Insert directly into database
      const [lesson] = await db
        .insert(secondaryLessons)
        .values(formattedData)
        .returning();

      console.log('Secondary lesson created successfully:', lesson);
      res.status(201).json(lesson);
    } catch (error) {
      console.error('Error creating secondary lesson:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to create secondary lesson" });
    }
  });

  // Update/edit a secondary lesson
  app.patch("/api/secondary-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);
    console.log('Updating secondary lesson:', lessonId, 'with data:', req.body);

    try {
      // Get the lesson first to check if it exists
      const [lesson] = await db
        .select()
        .from(secondaryLessons)
        .where(eq(secondaryLessons.id, lessonId));

      if (!lesson) {
        console.log('Secondary lesson not found:', lessonId);
        return res.status(404).json({ error: "Lesson not found" });
      }

      // Allow any teacher to edit any lesson (same as primary lessons)
      // Note: We could add a check here if we only want teachers to edit their own lessons
      // if (lesson.teacherId !== req.user.id) { ... }

      // Ensure we have proper structure for the data
      const formattedData = {
        ...req.body,
        // Don't change the teacher ID on update
        title: req.body.title || lesson.title,
        subject: req.body.subject || lesson.subject,
        gradeLevel: req.body.gradeLevel || lesson.gradeLevel,
        content: req.body.content || lesson.content,
        question: req.body.question || lesson.question,
        answer: req.body.answer || lesson.answer,
        instructions: req.body.instructions !== undefined ? req.body.instructions : lesson.instructions,
        classworkInstructions: req.body.classworkInstructions !== undefined ? req.body.classworkInstructions : lesson.classworkInstructions,
        assignmentInstructions: req.body.assignmentInstructions !== undefined ? req.body.assignmentInstructions : lesson.assignmentInstructions,
        classwork: req.body.classwork !== undefined ? req.body.classwork : lesson.classwork,
        assignment: req.body.assignment !== undefined ? req.body.assignment : lesson.assignment,
        writtenAlphabet: req.body.writtenAlphabet !== undefined ? req.body.writtenAlphabet : lesson.writtenAlphabet,
        soundProduced: req.body.soundProduced !== undefined ? req.body.soundProduced : lesson.soundProduced,
        resources: req.body.resources || lesson.resources || []
      };

      console.log('Formatted data for update:', formattedData);

      // Update the lesson
      const [updatedLesson] = await db
        .update(secondaryLessons)
        .set(formattedData)
        .where(eq(secondaryLessons.id, lessonId))
        .returning();

      console.log('Secondary lesson updated successfully:', updatedLesson);
      res.json(updatedLesson);
    } catch (error) {
      console.error('Error updating secondary lesson:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to update secondary lesson" });
    }
  });

  // Delete a secondary lesson
  app.delete("/api/secondary-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);
    console.log('Deleting secondary lesson:', lessonId);

    try {
      // Get the lesson first to check if it exists
      const [lesson] = await db
        .select()
        .from(secondaryLessons)
        .where(eq(secondaryLessons.id, lessonId));

      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }

      // Allow any teacher to delete any lesson (same as primary lessons)
      // Note: We could add a check here if we only want teachers to delete their own lessons
      // if (lesson.teacherId !== req.user.id) { ... }

      // Delete the lesson
      await db
        .delete(secondaryLessons)
        .where(eq(secondaryLessons.id, lessonId));

      console.log('Secondary lesson deleted successfully');
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting secondary lesson:', error);
      res.status(500).json({ error: "Failed to delete secondary lesson" });
    }
  });

  // Vocabulary Lessons routes
  app.get("/api/vocabulary-lessons", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const lessons = await db.select().from(vocabularyLessons).orderBy(vocabularyLessons.createdAt);
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching vocabulary lessons:', error);
      res.status(500).json({ error: "Failed to fetch vocabulary lessons" });
    }
  });

  app.post("/api/vocabulary-lessons", async (req, res) => {
    try {
      if (!req.isAuthenticated() || req.user.role !== "teacher") {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const result = insertVocabularyLessonSchema.safeParse({
        ...req.body,
        teacherId: req.user.id
      });

      if (!result.success) {
        console.error('Validation error:', result.error);
        return res.status(400).json({ error: result.error });
      }

      const [lesson] = await db
        .insert(vocabularyLessons)
        .values(result.data)
        .returning();
      res.status(201).json(lesson);
    } catch (error) {
      console.error('Error creating vocabulary lesson:', error);
      res.status(500).json({ error: "Failed to create vocabulary lesson" });
    }
  });

  app.patch("/api/vocabulary-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const [lesson] = await db
        .select()
        .from(vocabularyLessons)
        .where(eq(vocabularyLessons.id, lessonId));

      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }

      const result = insertVocabularyLessonSchema.safeParse({
        ...req.body,
        teacherId: req.user.id
      });

      if (!result.success) {
        console.error('Validation error:', result.error);
        return res.status(400).json({ error: result.error });
      }

      const [updatedLesson] = await db
        .update(vocabularyLessons)
        .set(result.data)
        .where(eq(vocabularyLessons.id, lessonId))
        .returning();

      res.json(updatedLesson);
    } catch (error) {
      console.error('Error updating vocabulary lesson:', error);
      res.status(500).json({ error: "Failed to update vocabulary lesson" });
    }
  });

  app.delete("/api/vocabulary-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const [lesson] = await db
        .select()
        .from(vocabularyLessons)
        .where(eq(vocabularyLessons.id, lessonId));

      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }

      await db
        .delete(vocabularyLessons)
        .where(eq(vocabularyLessons.id, lessonId));

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting vocabulary lesson:', error);
      res.status(500).json({ error: "Failed to delete vocabulary lesson" });
    }
  });

  // Oral English routes
  app.get("/api/oral-english", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      console.log('Fetching oral English questions for user:', {
        id: req.user.id,
        role: req.user.role,
        username: req.user.username
      });
      const questions = await db.select().from(oralEnglishBank);
      console.log(`Found ${questions.length} oral English questions`);
      if (questions.length > 0) {
        console.log('First question sample:', {
          id: questions[0].id,
          syllabus: questions[0].syllabus,
          year: questions[0].year,
          subject: questions[0].subject,
          topic: questions[0].topic
        });
      }
      res.json(questions);
    } catch (error) {
      console.error('Error fetching oral English questions:', error);
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  // Admin-only Oral English Question Management Routes
  // POST /api/oral-english/questions - Create new question (admin only)
  app.post("/api/oral-english/questions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Check if user is admin or master_admin
    if (req.user.role !== "master_admin" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const result = insertOralEnglishQuestionSchema.safeParse({
        questionText: req.body.questionText,
        optionI: req.body.optionI,
        optionII: req.body.optionII,
        optionIII: req.body.optionIII,
        optionIV: req.body.optionIV,
        optionV: req.body.optionV,
        correctAnswer: req.body.correctAnswer,
        topic: req.body.topic,
        curriculum: req.body.curriculum,
        examYear: req.body.examYear,
        examDiet: req.body.examDiet,
        createdBy: req.user.id
      });

      if (!result.success) {
        console.error('Validation error:', result.error);
        return res.status(400).json({
          error: "Validation failed",
          details: result.error.errors
        });
      }

      const [question] = await db
        .insert(oralEnglishQuestions)
        .values(result.data)
        .returning();

      console.log('Oral English question created successfully:', question.id);
      res.status(201).json(question);
    } catch (error) {
      console.error('Error creating Oral English question:', error);
      res.status(500).json({ error: "Failed to create question" });
    }
  });

  // GET /api/oral-english/questions - Get all questions with pagination (admin only)
  app.get("/api/oral-english/questions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Check if user is admin or master_admin
    if (req.user.role !== "master_admin" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = (page - 1) * limit;

      // Get total count
      const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(oralEnglishQuestions);
      const total = countResult[0]?.count || 0;

      // Get paginated questions
      const questions = await db
        .select()
        .from(oralEnglishQuestions)
        .limit(limit)
        .offset(offset)
        .orderBy(desc(oralEnglishQuestions.createdAt));

      // Map curriculum to syllabus and examYear to year for backward compatibility
      const mappedQuestions = questions.map(q => ({
        ...q,
        syllabus: q.curriculum,
        year: q.examYear
      }));

      res.json({
        questions: mappedQuestions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching Oral English questions:', error);
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  // GET /api/oral-english/questions/all - Get all questions for students (no pagination)
  app.get("/api/oral-english/questions/all", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      console.log('Fetching all oral English questions for student');
      const questions = await db
        .select()
        .from(oralEnglishQuestions)
        .orderBy(desc(oralEnglishQuestions.createdAt));

      console.log(`Found ${questions.length} questions from oralEnglishQuestions table`);

      // Map curriculum to syllabus and examYear to year for backward compatibility
      const mappedQuestions = questions.map(q => ({
        ...q,
        syllabus: q.curriculum,
        year: q.examYear,
        // For display purposes, also ensure these are accessible
        questionType: 'multiple-choice', // Default type for new questions
        optionA: q.optionI,
        optionB: q.optionII,
        optionC: q.optionIII,
        optionD: q.optionIV,
        optionE: q.optionV,
        question: q.questionText,
        answer: q.correctAnswer,
        detailedSolution: q.detailedAnswer || '' // Map detailedAnswer to detailedSolution for backward compatibility
      }));

      console.log('Sample mapped question:', mappedQuestions[0]);
      res.json(mappedQuestions);
    } catch (error) {
      console.error('Error fetching Oral English questions:', error);
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  // PUT /api/oral-english/questions/:id - Update question (admin only)
  app.put("/api/oral-english/questions/:id", async (req, res) => {
    if (!req.isAuthenticated() || (req.user.role !== "admin" && req.user.role !== "master_admin")) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const questionId = parseInt(req.params.id);

    // Validation schema for update - handle optional fields properly
    const updateSchema = z.object({
      questionText: z.string().min(10, "Question text must be at least 10 characters"),
      optionI: z.string().min(1, "Option I is required"),
      optionII: z.string().min(1, "Option II is required"),
      optionIII: z.string().min(1, "Option III is required"),
      optionIV: z.string().min(1, "Option IV is required"),
      optionV: z.string().min(1, "Option V is required"),
      correctAnswer: z.enum(["i", "ii", "iii", "iv", "v"]),
      topic: z.enum(["Vowels", "Consonants", "Clusters", "Rhyme", "Stress", "Emphatic Stress", "Vowel and Consonant"]),
      curriculum: z.enum(["WAEC", "NECO"]),
      examYear: z.number().min(1990, "Year must be at least 1990").max(2030, "Year must be at most 2030"),
      examDiet: z.enum(["May Diet", "November Diet"]),
      referenceWord: z.string().nullable().optional(),
      underlinedLetters: z.string().nullable().optional(),
      referenceAudioUrl: z.string().nullable().optional(),
    });

    const result = updateSchema.safeParse(req.body);

    if (!result.success) {
      console.error('Validation error:', result.error);
      return res.status(400).json({ error: "Validation failed", details: result.error.issues });
    }

    try {
      // Check if question exists
      const [existingQuestion] = await db
        .select()
        .from(oralEnglishQuestions)
        .where(eq(oralEnglishQuestions.id, questionId));

      if (!existingQuestion) {
        return res.status(404).json({ error: "Question not found" });
      }

      const [updatedQuestion] = await db
        .update(oralEnglishQuestions)
        .set({
          ...result.data,
          updatedAt: new Date()
        })
        .where(eq(oralEnglishQuestions.id, questionId))
        .returning();

      console.log('Oral English question updated successfully:', questionId);
      res.json(updatedQuestion);
    } catch (error) {
      console.error('Error updating Oral English question:', error);
      res.status(500).json({ error: "Failed to update question" });
    }
  });

  // DELETE /api/oral-english/questions/:id - Delete question (admin only)
  app.delete("/api/oral-english/questions/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Check if user is admin or master_admin
    if (req.user.role !== "master_admin" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const questionId = parseInt(req.params.id);

    try {
      // Check if question exists
      const [existingQuestion] = await db
        .select()
        .from(oralEnglishQuestions)
        .where(eq(oralEnglishQuestions.id, questionId));

      if (!existingQuestion) {
        return res.status(404).json({ error: "Question not found" });
      }

      await db
        .delete(oralEnglishQuestions)
        .where(eq(oralEnglishQuestions.id, questionId));

      console.log('Oral English question deleted successfully:', questionId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting Oral English question:', error);
      res.status(500).json({ error: "Failed to delete question" });
    }
  });

  app.post("/api/oral-english", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = insertOralEnglishQuestionSchema.safeParse({
      ...req.body,
      teacherId: req.user.id,
      subject: "Oral English"
    });

    if (!result.success) {
      console.error('Validation error:', result.error);
      return res.status(400).json({ error: result.error });
    }

    try {
      console.log('Creating oral English question with data:', result.data);
      const [question] = await db
        .insert(oralEnglishBank)
        .values(result.data)
        .returning();
      console.log('Question created successfully:', question);
      res.status(201).json(question);
    } catch (error) {
      console.error('Error creating oral English question:', error);
      res.status(500).json({ error: "Failed to create question" });
    }
  });

  app.patch("/api/oral-english/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      console.log('Received update request for question ID:', req.params.id);
      console.log('Request body (sanitized):', JSON.stringify({
        ...req.body,
        // Exclude long HTML content from logs
        question: req.body.question ? '(HTML content)' : undefined,
        optionA: req.body.optionA ? '(HTML content)' : undefined,
        optionB: req.body.optionB ? '(HTML content)' : undefined,
        optionC: req.body.optionC ? '(HTML content)' : undefined,
        optionD: req.body.optionD ? '(HTML content)' : undefined,
        detailedSolution: req.body.detailedSolution ? '(HTML content)' : undefined,
      }, null, 2));

      const questionId = parseInt(req.params.id);
      console.log('Parsed question ID:', questionId);

      // Get the question first to check ownership
      const [question] = await db
        .select()
        .from(oralEnglishBank)
        .where(eq(oralEnglishBank.id, questionId));

      if (!question) {
        console.error(`Question not found with ID: ${questionId}`);
        return res.status(404).json({ error: "Question not found" });
      }

      console.log('Found question:', {
        id: question.id,
        teacherId: question.teacherId,
        syllabus: question.syllabus,
        year: question.year,
        topic: question.topic
      });

      if (question.teacherId !== req.user.id) {
        console.error(`Authorization error: Question belongs to teacher ID ${question.teacherId}, but request is from user ID ${req.user.id}`);
        return res.status(403).json({ error: "You can only edit your own questions" });
      }

      // Ensure resources is an array
      const requestBodyWithDefaults = {
        ...req.body,
        resources: Array.isArray(req.body.resources) ? req.body.resources : [],
        teacherId: req.user.id,
        subject: "Oral English"
      };

      console.log('Validating with data (key fields):', JSON.stringify({
        id: requestBodyWithDefaults.id,
        syllabus: requestBodyWithDefaults.syllabus,
        year: requestBodyWithDefaults.year,
        topic: requestBodyWithDefaults.topic,
        teacherId: requestBodyWithDefaults.teacherId,
        subject: requestBodyWithDefaults.subject,
      }, null, 2));

      const result = insertOralEnglishQuestionSchema.safeParse(requestBodyWithDefaults);

      if (!result.success) {
        console.error('Validation error details:', JSON.stringify(result.error.format(), null, 2));
        return res.status(400).json({ error: result.error.format() });
      }

      // Explicitly specify each field to update
      const updateData = {
        syllabus: result.data.syllabus,
        year: result.data.year,
        topic: result.data.topic,
        questionType: result.data.questionType,
        question: result.data.question,
        optionA: result.data.optionA || "",
        optionB: result.data.optionB || "",
        optionC: result.data.optionC || "",
        optionD: result.data.optionD || "",
        answer: result.data.answer,
        detailedSolution: result.data.detailedSolution || "",
        resources: result.data.resources || []
      };

      console.log(`Executing update on oralEnglishBank where id = ${questionId}`);

      const updatedRows = await db
        .update(oralEnglishBank)
        .set(updateData)
        .where(eq(oralEnglishBank.id, questionId))
        .returning();

      if (!updatedRows || updatedRows.length === 0) {
        console.error('No rows were updated');
        return res.status(500).json({ error: "Question update failed - no rows affected" });
      }

      const updatedQuestion = updatedRows[0];
      console.log('Question updated successfully, new data:', {
        id: updatedQuestion.id,
        syllabus: updatedQuestion.syllabus,
        year: updatedQuestion.year,
        topic: updatedQuestion.topic
      });

      res.json(updatedQuestion);
    } catch (error) {
      console.error('Error updating oral English question:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to update question" });
    }
  });

  app.delete("/api/oral-english/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      // Get the question first to check ownership
      const [question] = await db
        .select()
        .from(oralEnglishBank)
        .where(eq(oralEnglishBank.id, parseInt(req.params.id)));

      if (!question) {
        return res.status(404).json({ error: "Question not found" });
      }

      if (question.teacherId !== req.user.id) {
        return res.status(403).json({ error: "You can only delete your own questions" });
      }

      await db
        .delete(oralEnglishBank)
        .where(eq(oralEnglishBank.id, parseInt(req.params.id)));

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting oral English question:', error);
      res.status(500).json({ error: "Failed to delete question" });
    }
  });

  app.delete("/api/primary-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);
    const lesson = await storage.getPrimaryLessonById(lessonId);

    if (!lesson) {
      return res.status(404).json({ error: "Lesson not found" });
    }

    // Allow any teacher to delete any lesson
    // Removed restriction: lesson.teacherId !== req.user.id

    try {
      await storage.deletePrimaryLesson(lessonId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting primary lesson:', error);
      res.status(500).json({ error: "Failed to delete primary lesson" });
    }
  });

  // Nursery Phonics routes
  app.get("/api/nursery-phonics", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const { gradeLevel } = req.query;
      let query = db.select().from(nurseryPhonics);

      if (gradeLevel) {
        query = query.where(eq(nurseryPhonics.gradeLevel, gradeLevel as string));
      }

      const lessons = await query.orderBy(asc(nurseryPhonics.sequence));
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching nursery phonics lessons:', error);
      res.status(500).json({ error: "Failed to fetch lessons" });
    }
  });

  app.post("/api/nursery-phonics", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = insertNurseryPhonicsSchema.safeParse({
      ...req.body,
      teacherId: req.user.id
    });

    if (!result.success) {
      console.error('Validation error:', result.error);
      return res.status(400).json({ error: result.error });
    }

    try {
      const [lesson] = await db
        .insert(nurseryPhonics)
        .values(result.data)
        .returning();
      res.status(201).json(lesson);
    } catch (error) {
      console.error('Error creating nursery phonics lesson:', error);
      res.status(500).json({ error: "Failed to create lesson" });
    }
  });

  app.patch("/api/nursery-phonics/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const [lesson] = await db
        .select()
        .from(nurseryPhonics)
        .where(eq(nurseryPhonics.id, lessonId));

      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }

      const result = insertNurseryPhonicsSchema.safeParse({
        ...req.body,
        teacherId: req.user.id
      });

      if (!result.success) {
        console.error('Validation error:', result.error);
        return res.status(400).json({ error: result.error });
      }

      const [updatedLesson] = await db
        .update(nurseryPhonics)
        .set(result.data)
        .where(eq(nurseryPhonics.id, lessonId))
        .returning();

      res.json(updatedLesson);
    } catch (error) {
      console.error('Error updating nursery phonics lesson:', error);
      res.status(500).json({ error: "Failed to update lesson" });
    }
  });

  app.delete("/api/nursery-phonics/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const [lesson] = await db
        .select()
        .from(nurseryPhonics)
        .where(eq(nurseryPhonics.id, lessonId));

      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }

      await db
        .delete(nurseryPhonics)
        .where(eq(nurseryPhonics.id, lessonId));

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting nursery phonics lesson:', error);
      res.status(500).json({ error: "Failed to delete lesson" });
    }
  });

  // Grammar Lessons API routes
  app.get("/api/grammar-lessons", async (req, res) => {
    try {
      const lessons = await storage.getGrammarLessons();
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching grammar lessons:', error);
      res.status(500).json({ error: "Failed to fetch grammar lessons" });
    }
  });

  app.get("/api/grammar-lessons/:id", async (req, res) => {
    const lessonId = parseInt(req.params.id);

    try {
      const lesson = await storage.getGrammarLessonById(lessonId);
      if (!lesson) {
        return res.status(404).json({ error: "Grammar lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error('Error fetching grammar lesson:', error);
      res.status(500).json({ error: "Failed to fetch grammar lesson" });
    }
  });

  app.post("/api/grammar-lessons", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const validatedData = insertGrammarLessonSchema.parse({
        ...req.body,
        teacherId: req.user.id
      });

      const lesson = await storage.createGrammarLesson(validatedData);
      res.status(201).json(lesson);
    } catch (error: any) {
      console.error('Error creating grammar lesson:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid lesson data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create grammar lesson" });
    }
  });

  app.put("/api/grammar-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const existingLesson = await storage.getGrammarLessonById(lessonId);
      if (!existingLesson) {
        return res.status(404).json({ error: "Grammar lesson not found" });
      }

      if (existingLesson.teacherId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized to edit this lesson" });
      }

      const validatedData = insertGrammarLessonSchema.parse({
        ...req.body,
        teacherId: req.user.id
      });

      const updatedLesson = await storage.updateGrammarLesson(lessonId, validatedData);
      res.json(updatedLesson);
    } catch (error: any) {
      console.error('Error updating grammar lesson:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid lesson data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update grammar lesson" });
    }
  });

  app.delete("/api/grammar-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const lesson = await storage.getGrammarLessonById(lessonId);
      if (!lesson) {
        return res.status(404).json({ error: "Grammar lesson not found" });
      }

      if (lesson.teacherId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized to delete this lesson" });
      }

      await storage.deleteGrammarLesson(lessonId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting grammar lesson:', error);
      res.status(500).json({ error: "Failed to delete grammar lesson" });
    }
  });

  // Reading Comprehension Lessons API routes
  app.get("/api/reading-comprehension-lessons", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const lessons = await storage.getReadingComprehensionLessons();
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching reading comprehension lessons:', error);
      res.status(500).json({ error: "Failed to fetch reading comprehension lessons" });
    }
  });

  app.get("/api/reading-comprehension-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const lesson = await storage.getReadingComprehensionLessonById(lessonId);
      if (!lesson) {
        return res.status(404).json({ error: "Reading comprehension lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error('Error fetching reading comprehension lesson:', error);
      res.status(500).json({ error: "Failed to fetch reading comprehension lesson" });
    }
  });

  app.post("/api/reading-comprehension-lessons", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const validatedData = insertReadingComprehensionLessonSchema.parse({
        ...req.body,
        teacherId: req.user.id
      });

      const lesson = await storage.createReadingComprehensionLesson(validatedData);
      res.status(201).json(lesson);
    } catch (error) {
      console.error('Error creating reading comprehension lesson:', error);
      res.status(500).json({ error: "Failed to create reading comprehension lesson" });
    }
  });

  app.put("/api/reading-comprehension-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const existingLesson = await storage.getReadingComprehensionLessonById(lessonId);
      if (!existingLesson) {
        return res.status(404).json({ error: "Reading comprehension lesson not found" });
      }

      if (existingLesson.teacherId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized to update this lesson" });
      }

      const validatedData = insertReadingComprehensionLessonSchema.parse({
        ...req.body,
        teacherId: req.user.id
      });

      const lesson = await storage.updateReadingComprehensionLesson(lessonId, validatedData);
      res.json(lesson);
    } catch (error) {
      console.error('Error updating reading comprehension lesson:', error);
      res.status(500).json({ error: "Failed to update reading comprehension lesson" });
    }
  });

  app.delete("/api/reading-comprehension-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const lesson = await storage.getReadingComprehensionLessonById(lessonId);
      if (!lesson) {
        return res.status(404).json({ error: "Reading comprehension lesson not found" });
      }

      if (lesson.teacherId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized to delete this lesson" });
      }

      await storage.deleteReadingComprehensionLesson(lessonId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting reading comprehension lesson:', error);
      res.status(500).json({ error: "Failed to delete reading comprehension lesson" });
    }
  });

  // Creative Writing Lessons routes
  app.get("/api/creative-writing-lessons", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const lessons = await storage.getCreativeWritingLessons();
      res.json(lessons);
    } catch (error) {
      console.error('Error fetching creative writing lessons:', error);
      res.status(500).json({ error: "Failed to fetch creative writing lessons" });
    }
  });

  app.get("/api/creative-writing-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const lesson = await storage.getCreativeWritingLessonById(lessonId);
      if (!lesson) {
        return res.status(404).json({ error: "Creative writing lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error('Error fetching creative writing lesson:', error);
      res.status(500).json({ error: "Failed to fetch creative writing lesson" });
    }
  });

  app.post("/api/creative-writing-lessons", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const validatedData = insertCreativeWritingLessonSchema.parse({
        ...req.body,
        teacherId: req.user.id
      });

      const lesson = await storage.createCreativeWritingLesson(validatedData);
      res.status(201).json(lesson);
    } catch (error) {
      console.error('Error creating creative writing lesson:', error);
      res.status(500).json({ error: "Failed to create creative writing lesson" });
    }
  });

  app.put("/api/creative-writing-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const existingLesson = await storage.getCreativeWritingLessonById(lessonId);
      if (!existingLesson) {
        return res.status(404).json({ error: "Creative writing lesson not found" });
      }

      if (existingLesson.teacherId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized to update this lesson" });
      }

      const validatedData = insertCreativeWritingLessonSchema.parse({
        ...req.body,
        teacherId: req.user.id
      });

      const lesson = await storage.updateCreativeWritingLesson(lessonId, validatedData);
      res.json(lesson);
    } catch (error) {
      console.error('Error updating creative writing lesson:', error);
      res.status(500).json({ error: "Failed to update creative writing lesson" });
    }
  });

  app.delete("/api/creative-writing-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      const lesson = await storage.getCreativeWritingLessonById(lessonId);
      if (!lesson) {
        return res.status(404).json({ error: "Creative writing lesson not found" });
      }

      if (lesson.teacherId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized to delete this lesson" });
      }

      await storage.deleteCreativeWritingLesson(lessonId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting creative writing lesson:', error);
      res.status(500).json({ error: "Failed to delete creative writing lesson" });
    }
  });

  // MCQ Questions routes
  app.get("/api/mcq-questions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const { section } = req.query;
      let questions;

      if (section) {
        questions = await storage.getMcqQuestionsBySection(section as string);
      } else {
        questions = await storage.getMcqQuestions();
      }

      res.json(questions);
    } catch (error) {
      console.error('Error fetching MCQ questions:', error);
      res.status(500).json({ error: "Failed to fetch MCQ questions" });
    }
  });

  app.post("/api/mcq-questions", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const validatedData = insertMcqQuestionSchema.parse({
        ...req.body,
        teacherId: req.user.id
      });

      const question = await storage.createMcqQuestion(validatedData);
      res.status(201).json(question);
    } catch (error) {
      console.error('Error creating MCQ question:', error);
      res.status(500).json({ error: "Failed to create MCQ question" });
    }
  });

  app.delete("/api/mcq-questions/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const questionId = parseInt(req.params.id);

    try {
      const question = await storage.getMcqQuestionById(questionId);
      if (!question) {
        return res.status(404).json({ error: "MCQ question not found" });
      }

      if (question.teacherId !== req.user.id) {
        return res.status(403).json({ error: "Not authorized to delete this question" });
      }

      await storage.deleteMcqQuestion(questionId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting MCQ question:', error);
      res.status(500).json({ error: "Failed to delete MCQ question" });
    }
  });

  // Blending Lessons routes
  app.get("/api/blending-lessons", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const lessons = await db
        .select()
        .from(blendingLessons)
        .where(eq(blendingLessons.isActive, true))
        .orderBy(blendingLessons.createdAt);

      res.json(lessons);
    } catch (error) {
      console.error('Error fetching blending lessons:', error);
      res.status(500).json({ error: "Failed to fetch blending lessons" });
    }
  });

  app.post("/api/blending-lessons", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      console.log('Creating blending lesson with data:', req.body);
      console.log('Current user:', req.user);
      console.log('User ID:', req.user.id);

      const validatedData = insertBlendingLessonSchema.parse(req.body);
      console.log('After validation:', validatedData);

      const dataWithTeacherId = {
        ...validatedData,
        teacherId: req.user.id
      };

      console.log('Final data with teacherId:', dataWithTeacherId);

      const [lesson] = await db
        .insert(blendingLessons)
        .values(dataWithTeacherId)
        .returning();

      console.log('Created lesson:', lesson);
      res.status(201).json(lesson);
    } catch (error) {
      console.error('Error creating blending lesson:', error);
      if (error instanceof Error) {
        console.error('Error details:', error.message);
      }
      res.status(500).json({ error: "Failed to create blending lesson", details: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.delete("/api/blending-lessons/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.id);

    try {
      // First delete all blending items for this lesson
      await db
        .delete(blendingItems)
        .where(eq(blendingItems.lessonId, lessonId));

      // Then delete the lesson
      await db
        .delete(blendingLessons)
        .where(eq(blendingLessons.id, lessonId));

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting blending lesson:', error);
      res.status(500).json({ error: "Failed to delete blending lesson" });
    }
  });

  // Blending Items routes
  app.get("/api/blending-lessons/:lessonId/items", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const lessonId = parseInt(req.params.lessonId);

    try {
      const items = await db
        .select()
        .from(blendingItems)
        .where(eq(blendingItems.lessonId, lessonId))
        .orderBy(blendingItems.orderNumber);

      res.json(items);
    } catch (error) {
      console.error('Error fetching blending items:', error);
      res.status(500).json({ error: "Failed to fetch blending items" });
    }
  });

  app.post("/api/blending-items", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      console.log('Creating blending item with data:', req.body);

      const validatedData = insertBlendingItemSchema.parse(req.body);
      console.log('Validated blending item data:', validatedData);

      const [item] = await db
        .insert(blendingItems)
        .values(validatedData)
        .returning();

      console.log('Created blending item:', item);
      res.status(201).json(item);
    } catch (error) {
      console.error('Error creating blending item:', error);
      if (error instanceof Error) {
        console.error('Error details:', error.message);
      }
      res.status(500).json({ error: "Failed to create blending item", details: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.delete("/api/blending-items/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const itemId = parseInt(req.params.id);

    try {
      await db
        .delete(blendingItems)
        .where(eq(blendingItems.id, itemId));

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting blending item:', error);
      res.status(500).json({ error: "Failed to delete blending item" });
    }
  });

  // Bulk create blending items
  app.post("/api/blending-items/bulk", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "teacher") {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const { items } = req.body;

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Items array is required" });
      }

      // Validate each item
      const validatedItems = items.map(item => insertBlendingItemSchema.parse(item));

      // Insert all items at once
      const createdItems = await db
        .insert(blendingItems)
        .values(validatedItems)
        .returning();

      res.status(201).json(createdItems);
    } catch (error) {
      console.error('Error bulk creating blending items:', error);
      res.status(500).json({ error: "Failed to create blending items" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}