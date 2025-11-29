
import { Router } from "express";
import { db } from "./db";
import { oralEnglishQuestions, oralEnglishAttempts } from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import type { Request, Response } from "express";

const router = Router();

// Middleware to check if user is admin/teacher
function requireAdmin(req: Request, res: Response, next: Function) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (req.user.role !== "master_admin" && req.user.role !== "teacher") {
    return res.status(403).json({ message: "Access denied. Admin privileges required." });
  }

  next();
}

// GET all questions with pagination (admin only)
router.get("/questions", requireAdmin, async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const questions = await db
      .select()
      .from(oralEnglishQuestions)
      .orderBy(desc(oralEnglishQuestions.createdAt))
      .limit(limit)
      .offset(offset);

    const totalCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(oralEnglishQuestions);

    res.json({
      questions,
      pagination: {
        page,
        limit,
        total: Number(totalCount[0].count),
        totalPages: Math.ceil(Number(totalCount[0].count) / limit),
      },
    });
  } catch (error: any) {
    console.error("Error fetching oral english questions:", error);
    res.status(500).json({ message: "Failed to fetch questions" });
  }
});

// POST create new question (admin only)
router.post("/questions", requireAdmin, async (req: Request, res: Response) => {
  try {
    const {
      questionText,
      optionI,
      optionII,
      optionIII,
      optionIV,
      optionV,
      correctAnswer,
      topic,
      curriculum,
      examYear,
      examDiet,
      referenceWord,
      underlinedLetters,
      referenceAudioUrl,
      detailedAnswer,
    } = req.body;

    // Validation
    if (!questionText || questionText.length < 10) {
      return res.status(400).json({ message: "Question text must be at least 10 characters" });
    }

    if (!optionI || !optionII || !optionIII || !optionIV || !optionV) {
      return res.status(400).json({ message: "All options are required" });
    }

    if (!["i", "ii", "iii", "iv", "v"].includes(correctAnswer)) {
      return res.status(400).json({ message: "Invalid correct answer" });
    }

    if (!examYear || examYear < 1990 || examYear > 2030) {
      return res.status(400).json({ message: "Exam year must be between 1990 and 2030" });
    }

    const validTopics = ["Vowels", "Consonants", "Clusters", "Rhyme", "Stress", "Emphatic Stress", "Vowel and Consonant"];
    if (!validTopics.includes(topic)) {
      return res.status(400).json({ message: "Invalid topic" });
    }

    const validCurriculums = ["WAEC", "NECO"];
    if (!validCurriculums.includes(curriculum)) {
      return res.status(400).json({ message: "Invalid curriculum" });
    }

    const validDiets = ["May Diet", "November Diet"];
    if (!validDiets.includes(examDiet)) {
      return res.status(400).json({ message: "Invalid exam diet" });
    }

    const [created] = await db
      .insert(oralEnglishQuestions)
      .values({
        questionText,
        optionI,
        optionII,
        optionIII,
        optionIV,
        optionV,
        correctAnswer,
        topic,
        curriculum,
        examYear,
        examDiet,
        referenceWord: referenceWord || null,
        underlinedLetters: underlinedLetters || null,
        referenceAudioUrl: referenceAudioUrl || null,
        detailedAnswer: detailedAnswer !== undefined && detailedAnswer !== null ? detailedAnswer : "",
        createdBy: req.user!.id,
      })
      .returning();

    res.status(201).json(created);
  } catch (error: any) {
    console.error("Error creating oral english question:", error);
    res.status(500).json({ message: "Failed to create question" });
  }
});

// PUT update question (admin only)
router.put("/questions/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const questionId = parseInt(req.params.id);
    
    const {
      questionText,
      optionI,
      optionII,
      optionIII,
      optionIV,
      optionV,
      correctAnswer,
      topic,
      curriculum,
      examYear,
      examDiet,
      referenceWord,
      underlinedLetters,
      referenceAudioUrl,
      detailedAnswer,
    } = req.body;

    // Validation (same as POST)
    if (!questionText || questionText.length < 10) {
      return res.status(400).json({ message: "Question text must be at least 10 characters" });
    }

    if (!optionI || !optionII || !optionIII || !optionIV || !optionV) {
      return res.status(400).json({ message: "All options are required" });
    }

    if (!["i", "ii", "iii", "iv", "v"].includes(correctAnswer)) {
      return res.status(400).json({ message: "Invalid correct answer" });
    }

    if (!examYear || examYear < 1990 || examYear > 2030) {
      return res.status(400).json({ message: "Exam year must be between 1990 and 2030" });
    }

    console.log("=== BACKEND UPDATE DEBUG ===");
    console.log("Received detailedAnswer:", detailedAnswer);
    console.log("detailedAnswer type:", typeof detailedAnswer);
    console.log("detailedAnswer length:", detailedAnswer?.length);

    const updateData: any = {
      questionText,
      optionI,
      optionII,
      optionIII,
      optionIV,
      optionV,
      correctAnswer,
      topic,
      curriculum,
      examYear,
      examDiet,
      referenceWord: referenceWord || null,
      underlinedLetters: underlinedLetters || null,
      referenceAudioUrl: referenceAudioUrl || null,
      detailedAnswer: detailedAnswer || null,
      updatedAt: new Date(),
    };

    console.log("Update data detailedAnswer:", updateData.detailedAnswer);

    const [updated] = await db
      .update(oralEnglishQuestions)
      .set(updateData)
      .where(eq(oralEnglishQuestions.id, questionId))
      .returning();

    console.log("After update - returned detailedAnswer:", updated?.detailedAnswer);
    console.log("Oral English question updated successfully:", questionId);

    if (!updated) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.json(updated);
  } catch (error: any) {
    console.error("Error updating oral english question:", error);
    res.status(500).json({ message: "Failed to update question" });
  }
});

// DELETE question (admin only)
router.delete("/questions/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const questionId = parseInt(req.params.id);

    const [deleted] = await db
      .delete(oralEnglishQuestions)
      .where(eq(oralEnglishQuestions.id, questionId))
      .returning();

    if (!deleted) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.json({ message: "Question deleted successfully", deleted });
  } catch (error: any) {
    console.error("Error deleting oral english question:", error);
    res.status(500).json({ message: "Failed to delete question" });
  }
});

// GET available filters (topics and years) - accessible to all authenticated users
router.get("/questions/filters", async (req: Request, res: Response) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get unique topics
    const topics = await db
      .selectDistinct({ topic: oralEnglishQuestions.topic })
      .from(oralEnglishQuestions);

    // Get unique years
    const years = await db
      .selectDistinct({ year: oralEnglishQuestions.examYear })
      .from(oralEnglishQuestions)
      .orderBy(desc(oralEnglishQuestions.examYear));

    // Get unique curriculums
    const curriculums = await db
      .selectDistinct({ curriculum: oralEnglishQuestions.curriculum })
      .from(oralEnglishQuestions);

    res.json({
      topics: topics.map(t => t.topic),
      years: years.map(y => y.year),
      curriculums: curriculums.map(c => c.curriculum)
    });
  } catch (error: any) {
    console.error("Error fetching filters:", error);
    res.status(500).json({ message: "Failed to fetch filters" });
  }
});

// POST fetch questions based on filters - accessible to all authenticated users
router.post("/questions/fetch", async (req: Request, res: Response) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { filterType, filterValue, numQuestions, curriculum } = req.body;

    if (!filterType || !filterValue || !numQuestions) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (numQuestions < 1 || numQuestions > 100) {
      return res.status(400).json({ message: "Number of questions must be between 1 and 100" });
    }

    let query = db.select().from(oralEnglishQuestions);

    // Apply filters
    if (filterType === "topic") {
      query = query.where(eq(oralEnglishQuestions.topic, filterValue));
    } else if (filterType === "year") {
      query = query.where(eq(oralEnglishQuestions.examYear, parseInt(filterValue)));
    } else {
      return res.status(400).json({ message: "Invalid filter type" });
    }

    // Add curriculum filter if provided
    if (curriculum) {
      query = query.where(eq(oralEnglishQuestions.curriculum, curriculum));
    }

    const allQuestions = await query;

    if (allQuestions.length === 0) {
      return res.status(404).json({ message: "No questions found matching the criteria" });
    }

    // Randomly select the requested number of questions
    const shuffled = allQuestions.sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, Math.min(numQuestions, allQuestions.length));

    // Remove correct_answer field for students
    const questionsForStudent = selectedQuestions.map(q => ({
      id: q.id,
      questionText: q.questionText,
      optionI: q.optionI,
      optionII: q.optionII,
      optionIII: q.optionIII,
      optionIV: q.optionIV,
      optionV: q.optionV,
      topic: q.topic,
      curriculum: q.curriculum,
      examYear: q.examYear,
      examDiet: q.examDiet
      // correctAnswer is intentionally excluded
    }));

    res.json({
      questions: questionsForStudent,
      totalAvailable: allQuestions.length
    });
  } catch (error: any) {
    console.error("Error fetching questions:", error);
    res.status(500).json({ message: "Failed to fetch questions" });
  }
});

// POST submit exam answers - accessible to all authenticated users
router.post("/submit", async (req: Request, res: Response) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { answers } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: "Invalid answers format" });
    }

    // Validate answer format
    for (const answer of answers) {
      if (!answer.questionId || !answer.selectedAnswer) {
        return res.status(400).json({ message: "Each answer must have questionId and selectedAnswer" });
      }
      if (!["i", "ii", "iii", "iv", "v"].includes(answer.selectedAnswer)) {
        return res.status(400).json({ message: "Invalid answer option" });
      }
    }

    // Fetch all questions by IDs
    const questionIds = answers.map(a => a.questionId);
    const questions = await db
      .select()
      .from(oralEnglishQuestions)
      .where(sql`${oralEnglishQuestions.id} = ANY(${questionIds})`);

    if (questions.length !== questionIds.length) {
      return res.status(404).json({ message: "Some questions not found" });
    }

    // Calculate score and prepare results
    let score = 0;
    const results = answers.map(answer => {
      const question = questions.find(q => q.id === answer.questionId);
      if (!question) {
        return null;
      }

      const isCorrect = answer.selectedAnswer === question.correctAnswer;
      if (isCorrect) {
        score++;
      }

      return {
        questionId: question.id,
        questionText: question.questionText,
        optionI: question.optionI,
        optionII: question.optionII,
        optionIII: question.optionIII,
        optionIV: question.optionIV,
        optionV: question.optionV,
        studentAnswer: answer.selectedAnswer,
        correctAnswer: question.correctAnswer,
        detailedAnswer: question.detailedAnswer,
        isCorrect,
        topic: question.topic,
        curriculum: question.curriculum,
        examYear: question.examYear
      };
    }).filter(r => r !== null);

    // Save attempt to database
    const questionsData = results.map(r => ({
      questionId: r!.questionId,
      studentAnswer: r!.studentAnswer,
      correctAnswer: r!.correctAnswer,
      isCorrect: r!.isCorrect
    }));

    await db.insert(oralEnglishAttempts).values({
      studentId: req.user.id,
      questionsData,
      score,
      totalQuestions: answers.length,
      completedAt: new Date()
    });

    res.json({
      score,
      total: answers.length,
      percentage: Math.round((score / answers.length) * 100),
      results
    });
  } catch (error: any) {
    console.error("Error submitting exam:", error);
    res.status(500).json({ message: "Failed to submit exam" });
  }
});

export default router;
