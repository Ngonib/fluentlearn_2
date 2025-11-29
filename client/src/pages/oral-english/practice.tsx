import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ArrowLeft, ArrowRight, Clock, CheckCircle2, XCircle, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { OralEnglishQuestion } from "@shared/schema";
import HtmlContent from "@/components/HtmlContent";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { CardContent } from "@/components/ui/card";

const SYLLABUSES = ["WAEC", "NECO"] as const;
const years = Array.from({ length: 26 }, (_, i) => (2025 - i).toString());

export default function OralEnglishPractice() {
  const { toast } = useToast();
  const [selectedSyllabus, setSelectedSyllabus] = useState<string>(SYLLABUSES[0]);
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [numberOfQuestions, setNumberOfQuestions] = useState("20");
  const [duration, setDuration] = useState("00:30");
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

  // Fetch all oral English questions
  const { data: allQuestions = [], isLoading: isLoadingAllQuestions } = useQuery<OralEnglishQuestion[]>({
    queryKey: ["/api/oral-english/questions/all"]
  });

  // Filter questions based on syllabus, year, and topic
  const filteredQuestions = allQuestions.filter(q => {
    if (q.syllabus !== selectedSyllabus) return false;
    if (selectedYear !== "all" && q.year.toString() !== selectedYear) return false;
    if (selectedTopic !== "all" && q.topic !== selectedTopic) return false;
    return true;
  }).slice(0, parseInt(numberOfQuestions));

  // Get unique topics for the select input
  const uniqueTopics = Array.from(
    new Set(
      allQuestions
        .filter(q => {
          if (q.syllabus !== selectedSyllabus) return false;
          if (selectedYear !== "all" && q.year.toString() !== selectedYear) return false;
          return true;
        })
        .map(q => q.topic)
    )
  ).filter(Boolean);

  // Get unique years for the select input
  const uniqueYears = Array.from(
    new Set(
      allQuestions
        .filter(q => q.syllabus === selectedSyllabus)
        .map(q => q.year)
        .filter(year => year != null)
    )
  ).sort((a, b) => b - a);

  console.log('Practice page - selectedSyllabus:', selectedSyllabus);
  console.log('Practice page - allQuestions:', allQuestions);
  console.log('Practice page - uniqueYears:', uniqueYears);

  // Submit answers mutation
  const submitAnswersMutation = useMutation({
    mutationFn: async () => {
      // Calculate score
      let score = 0;
      const questionIds = Object.keys(answers).map(Number);
      const answeredQuestions = filteredQuestions.filter(q => questionIds.includes(q.id));

      for (const question of answeredQuestions) {
        if (answers[question.id]?.trim().toLowerCase() === question.answer?.trim().toLowerCase()) {
          score++;
        }
      }

      return {
        score,
        totalMarks: filteredQuestions.length
      };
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
    if (!selectedSyllabus || !numberOfQuestions || !duration) {
      toast({
        title: "Missing Information",
        description: "Please fill in syllabus, number of questions, and duration before starting the test.",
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
    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const currentQuestion = filteredQuestions[currentQuestionIndex];

  const isAnswerCorrect = (questionId: number) => {
    const question = filteredQuestions.find(q => q.id === questionId);
    return question && answers[questionId]?.trim().toLowerCase() === question.answer?.trim().toLowerCase();
  };

  return (
    <div>
      <main className="p-4 md:p-8 pt-16 md:pt-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          {isTestStarted && !isReviewMode && (
            <div className="flex justify-end mb-6">
              <div className="flex items-center bg-muted px-4 py-2 rounded-lg">
                <Clock className="h-5 w-5 mr-2 text-primary" />
                <span className="font-mono text-lg">{formatTime(timeRemaining)}</span>
              </div>
            </div>
          )}

          {isReviewMode && (
            <div className="flex justify-end mb-6">
              <div className="text-lg font-medium">
                Score: {score}/{totalMarks}
              </div>
            </div>
          )}

          {!isTestStarted ? (
            <>
              <div className="flex justify-start mb-6">
                <Link href="/oral-english/student">
                  <Button variant="ghost">
                    <ChevronLeft className="h-6 w-6 sm:h-7 sm:w-7 mr-2" />
                    Back to Oral English
                  </Button>
                </Link>
              </div>

              <Card className="p-6 border-primary border-2 bg-primary/5 mb-6 shadow-md">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-primary">
                  <Filter className="mr-2 h-5 w-5" />
                  Configure Oral English Practice Settings
                </h3>
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Syllabus</label>
                    <Select
                      value={selectedSyllabus}
                      onValueChange={setSelectedSyllabus}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select syllabus" />
                      </SelectTrigger>
                      <SelectContent>
                        {SYLLABUSES.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Select Year (Optional)</label>
                    <Select
                      value={selectedYear}
                      onValueChange={setSelectedYear}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Years</SelectItem>
                        {uniqueYears.map((year) => (
                          <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Select Topic (Optional)</label>
                    <Select
                      value={selectedTopic}
                      onValueChange={setSelectedTopic}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select topic" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Topics</SelectItem>
                        {uniqueTopics.map((topic) => (
                          <SelectItem key={topic} value={topic}>{topic}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Number of questions</label>
                      <Input
                        type="number"
                        value={numberOfQuestions}
                        onChange={(e) => setNumberOfQuestions(e.target.value)}
                        min="1"
                        max="50"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Duration (HH:MM)</label>
                      <Input
                        type="time"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full mt-6"
                    size="lg"
                    onClick={handleStartTest}
                  >
                    START PRACTICE
                  </Button>
                </div>
              </Card>
            </>
          ) : (
            <div className="space-y-6">
              {isLoadingAllQuestions ? (
                <div className="text-center py-8">Loading questions...</div>
              ) : filteredQuestions.length === 0 ? (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">
                    No questions available for the selected filters.
                  </p>
                  <Button
                    onClick={() => setIsTestStarted(false)}
                    className="mt-4"
                  >
                    Go Back
                  </Button>
                </Card>
              ) : currentQuestion ? (
                <>
                  {/* Progress indicator */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">
                        Question {currentQuestionIndex + 1} of {filteredQuestions.length}
                      </span>
                      <span className="text-sm font-medium">
                        {Object.keys(answers).length} of {filteredQuestions.length} answered
                      </span>
                    </div>
                    <Progress
                      value={(Object.keys(answers).length / filteredQuestions.length) * 100}
                      className="h-2"
                    />
                  </div>

                  <Card className="p-6 border-2 border-purple-300 shadow-md">
                    <div className="flex justify-between">
                      <span className="font-medium bg-purple-100 text-primary px-2.5 py-0.5 rounded">
                        Question {currentQuestionIndex + 1}
                      </span>
                      {currentQuestion?.topic && (
                        <span className="text-sm text-muted-foreground bg-gray-100 px-2.5 py-0.5 rounded">
                          Topics: {currentQuestion.topic}
                        </span>
                      )}
                    </div>

                    {isReviewMode && (
                      <div className="mt-4 flex items-center">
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

                    <div className="my-4">
                      <HtmlContent html={currentQuestion.question} />
                    </div>

                    {/* Multiple Choice Options */}
                    {currentQuestion.questionType === 'multiple-choice' && (
                      <RadioGroup
                        value={answers[currentQuestion.id]}
                        onValueChange={(value) =>
                          setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }))
                        }
                        className="space-y-2"
                        disabled={isReviewMode}
                      >
                        {[
                          { key: 'I', value: 'i', field: 'optionI' },
                          { key: 'II', value: 'ii', field: 'optionII' },
                          { key: 'III', value: 'iii', field: 'optionIII' },
                          { key: 'IV', value: 'iv', field: 'optionIV' },
                          { key: 'V', value: 'v', field: 'optionV' }
                        ].map(({ key, value, field }) => {
                          const optionKey = field as keyof OralEnglishQuestion;
                          const optionValue = currentQuestion[optionKey] as string | undefined;
                          if (!optionValue) return null;

                          return (
                            <div key={key} className="flex items-center space-x-2 p-2 rounded hover:bg-muted">
                              <RadioGroupItem value={value} id={`${currentQuestion.id}-${value}`} />
                              <Label htmlFor={`${currentQuestion.id}-${value}`} className="flex items-center gap-1 w-full cursor-pointer">
                                <span className="font-medium">{key}.</span>
                                <HtmlContent html={optionValue} />
                              </Label>
                            </div>
                          );
                        })}
                      </RadioGroup>
                    )}

                    {/* Simple Question Type */}
                    {currentQuestion.questionType === 'simple' && (
                      <div className="mt-4">
                        <Input
                          value={answers[currentQuestion.id] || ""}
                          onChange={(e) => setAnswers(prev => ({
                            ...prev,
                            [currentQuestion.id]: e.target.value
                          }))}
                          placeholder="Type your answer here..."
                          disabled={isReviewMode}
                          className="w-full"
                        />
                      </div>
                    )}

                    {isReviewMode && (
                      <div className="mt-6">
                        <div className="font-medium text-green-700 mb-2">Correct Answer:</div>
                        <div className="p-4 bg-green-50 rounded-md border border-green-200">
                          {currentQuestion.answer}
                        </div>

                        {currentQuestion.detailedAnswer && (
                          <div className="mt-4">
                            <div className="font-medium text-primary mb-2">Detailed Answer:</div>
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                              <HtmlContent html={currentQuestion.detailedAnswer} />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </Card>

                  {/* Navigation and Progress */}
                  <div className="flex flex-col items-center space-y-4">
                    <div className="flex justify-between w-full">
                      <Button
                        onClick={handlePrevQuestion}
                        disabled={currentQuestionIndex === 0}
                        variant="outline"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Previous
                      </Button>

                      {!isReviewMode && currentQuestionIndex === filteredQuestions.length - 1 ? (
                        <Button
                          onClick={() => submitAnswersMutation.mutate()}
                          disabled={submitAnswersMutation.isPending}
                        >
                          {submitAnswersMutation.isPending ? "Submitting..." : "Submit Answers"}
                        </Button>
                      ) : (
                        <Button
                          onClick={handleNextQuestion}
                          disabled={currentQuestionIndex === filteredQuestions.length - 1}
                        >
                          Next
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      )}
                    </div>

                    {/* Question numbers pagination */}
                    <div className="flex flex-wrap items-center gap-2 justify-center">
                      {filteredQuestions.map((question, index) => (
                        <Button
                          key={index}
                          variant={index === currentQuestionIndex ? "default" : "outline"}
                          size="sm"
                          className={`w-8 h-8 p-0 ${
                            answers[question.id]
                              ? isReviewMode && isAnswerCorrect(question.id)
                                ? "border-green-500 text-green-500"
                                : isReviewMode
                                ? "border-red-500 text-red-500"
                                : "border-primary bg-purple-50"
                              : ""
                          }`}
                          onClick={() => setCurrentQuestionIndex(index)}
                        >
                          {index + 1}
                        </Button>
                      ))}
                    </div>

                    <div className="text-sm text-muted-foreground">
                      Question {currentQuestionIndex + 1} of {filteredQuestions.length}
                    </div>
                  </div>

                  {isReviewMode && (
                    <div className="flex justify-center mt-8">
                      <Button
                        onClick={() => setIsTestStarted(false)}
                        variant="outline"
                        className="mr-4"
                      >
                        Practice Again
                      </Button>
                      <Link href="/oral-english/student">
                        <Button>
                          Return to Oral English
                        </Button>
                      </Link>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}