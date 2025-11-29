import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { Question, StudentResult } from "@shared/schema";

export default function TakeExam() {
  const { id: examId } = useParams();
  const { toast } = useToast();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [examStartTime, setExamStartTime] = useState<Date | null>(null);

  // Fetch exam questions
  const { data: examQuestions = [], isLoading: isLoadingQuestions } = useQuery<Question[]>({
    queryKey: ["/api/mock-exams", examId, "questions"],
    queryFn: async () => {
      if (!examId) return [];
      const response = await fetch(`/api/mock-exams/${examId}/questions`);
      if (!response.ok) {
        throw new Error('Failed to fetch exam questions');
      }
      const data = await response.json();
      console.log("Received questions data:", data);
      return data;
    },
    enabled: !!examId
  });

  // Initialize answers when questions are loaded
  useEffect(() => {
    if (examQuestions.length > 0 && !examStartTime) {
      setExamStartTime(new Date());
      const initialAnswers: Record<number, string> = {};
      examQuestions.forEach(q => {
        initialAnswers[q.id] = "";
      });
      setAnswers(initialAnswers);
    }
  }, [examQuestions, examStartTime]);

  const currentQuestion = examQuestions[currentQuestionIndex];

  const handleSubmitAnswer = (answer: string) => {
    if (!currentQuestion) return;
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < examQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const submitAnswerMutation = useMutation({
    mutationFn: async (result: Omit<StudentResult, "id">) => {
      if (!examId) throw new Error("No exam ID");
      const response = await fetch(`/api/mock-exams/${examId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(result),
      });

      if (!response.ok) {
        throw new Error('Failed to submit exam');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Exam Submitted",
        description: "Your answers have been submitted successfully.",
      });
      window.location.href = "/mock-exams";
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your exam. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmitExam = () => {
    if (!examId || !examStartTime) return;

    const totalMarks = examQuestions.reduce((sum, q) => sum + (q.marks || 1), 0);

    const result = {
      examId: parseInt(examId),
      startedAt: examStartTime,
      completedAt: new Date(),
      answers,
      score: 0,
      totalMarks,
    };

    submitAnswerMutation.mutate(result as any);
  };

  if (isLoadingQuestions) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading exam questions...</span>
      </div>
    );
  }

  if (!examQuestions.length) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-4">No Questions Available</h2>
          <p className="text-muted-foreground mb-4">This exam has no questions yet.</p>
          <Link href="/mock-exams">
            <Button>Return to Exams</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-4 md:p-8 pt-16 md:pt-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          {isLoadingQuestions ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading questions...</span>
            </div>
          ) : currentQuestion ? (
            <Card className="p-6 mb-6">
              <div className="mb-6">
                <h3 className="text-lg font-medium mb-4">Question:</h3>
                <div className="bg-secondary/20 p-4 rounded-md whitespace-pre-wrap">
                  {currentQuestion.question}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-2">Your Answer:</h3>
                <textarea
                  className="w-full min-h-[120px] p-3 rounded-md border focus:ring-2 focus:ring-primary"
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => setAnswers({
                    ...answers,
                    [currentQuestion.id]: e.target.value
                  })}
                  placeholder="Type your answer here..."
                />
              </div>

              <div className="flex justify-between mt-6">
                <Button
                  variant="outline"
                  onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentQuestionIndex === 0}
                >
                  Previous Question
                </Button>

                {currentQuestionIndex < examQuestions.length - 1 ? (
                  <Button
                    onClick={() => setCurrentQuestionIndex(prev => Math.min(examQuestions.length - 1, prev + 1))}
                  >
                    Next Question
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    className="bg-green-600 hover:bg-green-700"
                    onClick={handleSubmitExam}
                    disabled={submitAnswerMutation.isPending}
                  >
                    Submit Exam
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">No questions available for this exam.</p>
              <Link href="/mock-exams">
                <Button>Return to Exams</Button>
              </Link>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}