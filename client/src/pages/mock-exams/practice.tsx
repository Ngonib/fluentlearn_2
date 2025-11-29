import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, ArrowLeft, ArrowRight, Clock, CheckCircle2, XCircle, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Question } from "@shared/schema";

const syllabuses = ["JAMB", "WAEC", "NECO"] as const;
const subjects = [
  "Mathematics",
  "English Language",
  "Chemistry",
  "Physics",
  "Biology",
  "Geography",
  "Economics"
] as const;

const years = Array.from({ length: 26 }, (_, i) => (2025 - i).toString());

export default function ExamPractice() {
  const { toast } = useToast();
  const [selectedSyllabus, setSelectedSyllabus] = useState<string>(syllabuses[0]);
  const [selectedYear, setSelectedYear] = useState<string>("2025");
  const [selectedSubject, setSelectedSubject] = useState<string>(subjects[0]);
  const [numberOfQuestions, setNumberOfQuestions] = useState("50");
  const [duration, setDuration] = useState("01:00");
  const [isTestStarted, setIsTestStarted] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [totalMarks, setTotalMarks] = useState<number>(0);

  // Timer Effect
  useEffect(() => {
    if (!isTestStarted || timeRemaining <= 0 || isReviewMode) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          submitAnswersMutation.mutate();
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTestStarted, timeRemaining, isReviewMode]);

  // Format time remaining as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Fetch questions based on filters
  const { data: questions = [], isLoading } = useQuery<Question[]>({
    queryKey: ["/api/questions/filtered", selectedSyllabus, selectedSubject, selectedYear],
    queryFn: async () => {
      const response = await fetch(`/api/questions/filtered?syllabus=${selectedSyllabus}&subject=${selectedSubject}&year=${selectedYear}`);
      if (!response.ok) {
        throw new Error('Failed to fetch questions');
      }
      return response.json();
    },
    enabled: isTestStarted
  });

  // Submit answers mutation
  const submitAnswersMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/mock-exams/submit-practice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          answers,
          syllabus: selectedSyllabus,
          subject: selectedSubject,
          year: selectedYear,
          numberOfQuestions: parseInt(numberOfQuestions),
          duration
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit answers');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setScore(data.score);
      setTotalMarks(data.totalMarks);
      setIsReviewMode(true);
      toast({
        title: "Practice Session Complete",
        description: `You scored ${data.score} out of ${data.totalMarks}. Let's review your answers.`,
        className: "bg-white border",
      });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Failed to submit your answers. Please try again.",
        variant: "destructive",
        className: "bg-white border",
      });
    }
  });

  const handleStartTest = () => {
    if (!selectedSyllabus || !selectedSubject || !numberOfQuestions || !duration) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields before starting the test.",
        variant: "destructive",
      });
      return;
    }
    // Convert duration (HH:MM) to seconds
    const [hours, minutes] = duration.split(":").map(Number);
    const durationInSeconds = (hours * 60 + minutes) * 60;
    setTimeRemaining(durationInSeconds);
    setIsTestStarted(true);
    setIsReviewMode(false);
    setAnswers({});
    setCurrentQuestionIndex(0);
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleNextQuestion = () => {
    const filteredQuestions = questions.slice(0, parseInt(numberOfQuestions));
    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const filteredQuestions = questions.slice(0, parseInt(numberOfQuestions));
  const currentQuestion = filteredQuestions[currentQuestionIndex];

  const isAnswerCorrect = (questionId: number) => {
    const question = questions.find(q => q.id === questionId);
    return question && answers[questionId]?.trim().toLowerCase() === question.answer?.trim().toLowerCase();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header Banner */}
      <div className="bg-purple-600 text-white p-6 rounded-b-lg shadow-md mb-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-1">Exam Practice</h1>
            <p className="text-purple-100">
              {!isTestStarted 
                ? "Configure your practice session" 
                : isReviewMode 
                  ? "Review your answers" 
                  : `${selectedSubject} - ${selectedSyllabus} ${selectedYear}`}
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <Link href="/exams">
              <Button variant="outline" className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700">
                <ChevronLeft className="h-5 w-5 mr-2" />
                Back to Exams
              </Button>
            </Link>
            
            {isTestStarted && !isReviewMode && (
              <div className="flex items-center bg-purple-500 px-4 py-2 rounded-lg text-white border border-purple-400">
                <Clock className="h-5 w-5 mr-2" />
                <span className="font-mono text-lg">{formatTime(timeRemaining)}</span>
              </div>
            )}
            
            {isReviewMode && (
              <div className="flex items-center bg-purple-500 px-4 py-2 rounded-lg text-white border border-purple-400">
                <CheckCircle2 className="h-5 w-5 mr-2" />
                <span className="font-mono text-lg">Score: {score}/{totalMarks}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto pb-8">
        <div className="max-w-4xl mx-auto px-4">
          {!isTestStarted ? (
            <Card className="p-6 border-2 border-purple-300 bg-white mb-6 shadow-md">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-purple-700">
                <Filter className="mr-2 h-5 w-5" />
                Configure Exam Settings
              </h3>
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">Test Type</label>
                  <Select
                    value={selectedSyllabus}
                    onValueChange={setSelectedSyllabus}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select syllabus" />
                    </SelectTrigger>
                    <SelectContent>
                      {syllabuses.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Select Year of Focus</label>
                  <Select
                    value={selectedYear}
                    onValueChange={setSelectedYear}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((year) => (
                        <SelectItem key={year} value={year}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Select Subject</label>
                  <Select
                    value={selectedSubject}
                    onValueChange={setSelectedSubject}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Number of questions</label>
                    <Input
                      type="number"
                      value={numberOfQuestions}
                      onChange={(e) => setNumberOfQuestions(e.target.value)}
                      min="1"
                      max="100"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Duration</label>
                    <Input
                      type="time"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                    />
                  </div>
                </div>

                <Button
                  className="w-full mt-6 bg-purple-600 hover:bg-purple-700"
                  size="lg"
                  onClick={handleStartTest}
                >
                  START TEST
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-6">
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-purple-500 border-t-transparent"></div>
                  <p className="mt-3 text-purple-700">Loading questions...</p>
                </div>
              ) : filteredQuestions.length === 0 ? (
                <Card className="p-8 text-center border-2 border-purple-300 shadow-md">
                  <p className="text-gray-600">
                    No questions available for the selected filters.
                  </p>
                </Card>
              ) : currentQuestion ? (
                <>
                  <Card className="p-6 border-2 border-purple-300 shadow-md">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <h3 className="font-medium text-lg text-purple-700">Question {currentQuestionIndex + 1}</h3>
                        <span className="text-sm text-gray-500">
                          {currentQuestion.year} • {currentQuestion.syllabus}
                        </span>
                      </div>

                      {isReviewMode && (
                        <div className="flex items-center px-4 py-2 rounded-md">
                          {isAnswerCorrect(currentQuestion.id) ? (
                            <div className="flex items-center text-green-600">
                              <CheckCircle2 className="h-5 w-5 mr-2" />
                              Correct
                            </div>
                          ) : (
                            <div className="flex items-center text-red-600">
                              <XCircle className="h-5 w-5 mr-2" />
                              Incorrect
                            </div>
                          )}
                        </div>
                      )}

                      <div className="p-4 bg-gray-50 rounded-md">
                        <p className="text-lg">{currentQuestion.question}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-2 block">Your Answer</label>
                        <Textarea
                          value={answers[currentQuestion.id] || ""}
                          onChange={(e) => setAnswers(prev => ({
                            ...prev,
                            [currentQuestion.id]: e.target.value
                          }))}
                          placeholder="Write your answer here..."
                          className="min-h-[200px] border-purple-200 focus:ring-purple-500"
                          disabled={isReviewMode}
                        />
                      </div>

                      {isReviewMode && (
                        <div>
                          <label className="text-sm font-medium mb-2 block text-green-600">Correct Answer</label>
                          <div className="p-4 bg-green-50 rounded-md border border-green-200">
                            {currentQuestion.answer}
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Navigation and Progress */}
                  <div className="flex flex-col items-center space-y-4">
                    <div className="flex justify-between w-full gap-4">
                      <Button
                        onClick={handlePrevQuestion}
                        disabled={currentQuestionIndex === 0}
                        variant="outline"
                        className="border-purple-300 text-purple-700"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Previous
                      </Button>

                      {!isReviewMode && currentQuestionIndex === filteredQuestions.length - 1 ? (
                        <Button
                          onClick={() => submitAnswersMutation.mutate()}
                          disabled={submitAnswersMutation.isPending}
                          className="bg-purple-600 hover:bg-purple-700"
                        >
                          {submitAnswersMutation.isPending ? "Submitting..." : "Submit Exam"}
                        </Button>
                      ) : (
                        <Button
                          onClick={handleNextQuestion}
                          disabled={currentQuestionIndex === filteredQuestions.length - 1}
                          className="bg-purple-600 hover:bg-purple-700"
                        >
                          Next
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      )}
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-wrap items-center gap-2 justify-center mt-4">
                      {filteredQuestions.map((question, index) => (
                        <Button
                          key={index}
                          variant={index === currentQuestionIndex ? "default" : "outline"}
                          size="sm"
                          className={`w-8 h-8 p-0 ${
                            index === currentQuestionIndex 
                              ? "bg-purple-600" 
                              : "border-purple-300 text-purple-700"
                          } ${
                            isReviewMode && isAnswerCorrect(question.id)
                              ? "border-green-500 text-green-500"
                              : isReviewMode
                              ? "border-red-500 text-red-500"
                              : ""
                          }`}
                          onClick={() => setCurrentQuestionIndex(index)}
                        >
                          {index + 1}
                        </Button>
                      ))}
                    </div>

                    <div className="text-sm text-gray-500 mt-2">
                      Question {currentQuestionIndex + 1} of {filteredQuestions.length}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}