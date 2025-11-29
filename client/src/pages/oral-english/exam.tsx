import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Check, X, Mic } from "lucide-react";
import { Link } from "wouter";

interface Question {
  id: number;
  questionText: string;
  optionI: string;
  optionII: string;
  optionIII: string;
  optionIV: string;
  optionV: string;
  topic: string;
  curriculum: string;
  examYear: number;
  examDiet: string;
}

interface ResultQuestion extends Question {
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  detailedAnswer: string; // Added detailedAnswer field
}

export default function OralEnglishExam() {
  const { toast } = useToast();

  // Filter state
  const [filterType, setFilterType] = useState<"topic" | "year">("topic");
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [numQuestions, setNumQuestions] = useState<number>(10);

  // Exam state
  const [examStarted, setExamStarted] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  // Results state
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<{
    score: number;
    total: number;
    percentage: number;
    results: ResultQuestion[];
  } | null>(null);

  // Fetch available filters
  const { data: filtersData } = useQuery({
    queryKey: ["/api/oral-english/questions/filters"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/oral-english/questions/filters");
      return await res.json();
    },
  });

  const topics = filtersData?.topics || [];
  const years = filtersData?.years || [];

  // Fetch questions mutation
  const fetchQuestionsMutation = useMutation({
    mutationFn: async () => {
      const filterValue = filterType === "topic" ? selectedTopic : selectedYear;
      const res = await apiRequest("POST", "/api/oral-english/questions/fetch", {
        filterType,
        filterValue,
        numQuestions,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setQuestions(data.questions);
      setExamStarted(true);
      setCurrentQuestionIndex(0);
      setAnswers({});
      toast({
        title: "Exam Started",
        description: `Loaded ${data.questions.length} questions`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Submit exam mutation
  const submitExamMutation = useMutation({
    mutationFn: async () => {
      const answersArray = questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: answers[q.id],
      }));
      const res = await apiRequest("POST", "/api/oral-english/submit", {
        answers: answersArray,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setResults(data);
      setShowResults(true);
      toast({
        title: "Exam Submitted",
        description: `You scored ${data.score} out of ${data.total} (${data.percentage}%)`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStartExam = () => {
    if (filterType === "topic" && !selectedTopic) {
      toast({
        title: "Error",
        description: "Please select a topic",
        variant: "destructive",
      });
      return;
    }
    if (filterType === "year" && !selectedYear) {
      toast({
        title: "Error",
        description: "Please select a year",
        variant: "destructive",
      });
      return;
    }
    fetchQuestionsMutation.mutate();
  };

  const handleFilterTypeChange = (type: "topic" | "year") => {
    setFilterType(type);
    // Reset the other filter
    if (type === "topic") {
      setSelectedYear("");
    } else {
      setSelectedTopic("");
    }
  };

  const handleAnswerChange = (value: string) => {
    setAnswers({ ...answers, [questions[currentQuestionIndex].id]: value });
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitExam = () => {
    const unansweredCount = questions.filter((q) => !answers[q.id]).length;
    if (unansweredCount > 0) {
      toast({
        title: "Incomplete Exam",
        description: `Please answer all questions. ${unansweredCount} question(s) remaining.`,
        variant: "destructive",
      });
      return;
    }
    submitExamMutation.mutate();
  };

  const handleRetakeExam = () => {
    setShowResults(false);
    setExamStarted(false);
    setQuestions([]);
    setAnswers({});
    setResults(null);
    setCurrentQuestionIndex(0);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const allAnswered = questions.every((q) => answers[q.id]);

  // Filter section
  if (!examStarted && !showResults) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-purple-600 text-white p-6 rounded-lg shadow-md mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-1 flex items-center gap-2">
                  <Mic className="h-8 w-8" />
                  Oral English Exam
                </h1>
                <p className="text-purple-100">Configure your exam settings</p>
              </div>
              <Link href="/oral-english/student">
                <Button variant="outline" className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700">
                  <ChevronLeft className="h-5 w-5 mr-2" />
                  Back
                </Button>
              </Link>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Exam Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium mb-2 block">Filter By</label>
                <div className="flex gap-4 mb-4">
                  <Button
                    variant={filterType === "topic" ? "default" : "outline"}
                    onClick={() => handleFilterTypeChange("topic")}
                  >
                    Topic
                  </Button>
                  <Button
                    variant={filterType === "year" ? "default" : "outline"}
                    onClick={() => handleFilterTypeChange("year")}
                  >
                    Exam Year
                  </Button>
                </div>
              </div>

              {filterType === "topic" && (
                <div>
                  <label className="text-sm font-medium mb-2 block">Select Topic</label>
                  <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a topic" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Topics</SelectItem>
                      {topics.map((topic: string) => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {filterType === "year" && (
                <div>
                  <label className="text-sm font-medium mb-2 block">Select Exam Year</label>
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Years</SelectItem>
                      {years.map((year: number) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <label className="text-sm font-medium mb-2 block">Number of Questions</label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(parseInt(e.target.value) || 1)}
                />
              </div>

              <Button
                onClick={handleStartExam}
                disabled={fetchQuestionsMutation.isPending}
                className="w-full"
                size="lg"
              >
                {fetchQuestionsMutation.isPending ? "Loading Questions..." : "Start Exam"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Results section
  if (showResults && results) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-purple-600 text-white p-6 rounded-lg shadow-md mb-6">
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Exam Results</h1>
            <p className="text-purple-100">Review your performance</p>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="text-center mb-6">
                <div className="text-5xl font-bold mb-2">
                  {results.score} / {results.total}
                </div>
                <div className="text-2xl text-muted-foreground mb-4">{results.percentage}%</div>
                <div className="flex justify-center gap-4">
                  <Button onClick={handleRetakeExam} size="lg">
                    Retake Exam
                  </Button>
                  <Button onClick={handleRetakeExam} variant="outline" size="lg">
                    Back to Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {results.results.map((result, index) => (
              <Card key={result.questionId} className={result.isCorrect ? "border-green-500" : "border-red-500"}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    {result.isCorrect ? (
                      <Check className="h-5 w-5 text-green-600" />
                    ) : (
                      <X className="h-5 w-5 text-red-600" />
                    )}
                    Question {index + 1}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="font-medium">{result.questionText}</div>

                  <div className="space-y-2">
                    <div className={result.studentAnswer === "i" ? (result.isCorrect ? "text-green-600 font-semibold" : "text-red-600 font-semibold") : ""}>
                      i. {result.optionI}
                    </div>
                    <div className={result.studentAnswer === "ii" ? (result.isCorrect ? "text-green-600 font-semibold" : "text-red-600 font-semibold") : ""}>
                      ii. {result.optionII}
                    </div>
                    <div className={result.studentAnswer === "iii" ? (result.isCorrect ? "text-green-600 font-semibold" : "text-red-600 font-semibold") : ""}>
                      iii. {result.optionIII}
                    </div>
                    <div className={result.studentAnswer === "iv" ? (result.isCorrect ? "text-green-600 font-semibold" : "text-red-600 font-semibold") : ""}>
                      iv. {result.optionIV}
                    </div>
                    <div className={result.studentAnswer === "v" ? (result.isCorrect ? "text-green-600 font-semibold" : "text-red-600 font-semibold") : ""}>
                      v. {result.optionV}
                    </div>
                  </div>

                  {!result.isCorrect && (
                    <div className="bg-green-50 border border-green-200 rounded-md p-3">
                      <div className="text-sm font-medium text-green-800 mb-1">Correct Answer:</div>
                      <div className="text-green-700 font-semibold">
                        {result.correctAnswer}. {result[`option${result.correctAnswer.toUpperCase()}` as keyof ResultQuestion]}
                      </div>
                    </div>
                  )}

                  {result.detailedAnswer && (
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-2">Detailed Explanation:</h4>
                      <p className="text-blue-800 text-sm whitespace-pre-wrap">{result.detailedAnswer}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Exam interface (one question at a time)
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-purple-600 text-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-1">Oral English Exam</h1>
              <p className="text-purple-100">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-purple-100">Answered</div>
              <div className="text-2xl font-bold">
                {Object.keys(answers).length} / {questions.length}
              </div>
            </div>
          </div>
        </div>

        {currentQuestion && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Question {currentQuestionIndex + 1}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-lg font-medium">{currentQuestion.questionText}</div>

              <RadioGroup
                value={answers[currentQuestion.id] || ""}
                onValueChange={handleAnswerChange}
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 rounded-md hover:bg-gray-50">
                    <RadioGroupItem value="i" id={`q${currentQuestion.id}-i`} />
                    <label htmlFor={`q${currentQuestion.id}-i`} className="flex-1 cursor-pointer">
                      I. {currentQuestion.optionI}
                    </label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-md hover:bg-gray-50">
                    <RadioGroupItem value="ii" id={`q${currentQuestion.id}-ii`} />
                    <label htmlFor={`q${currentQuestion.id}-ii`} className="flex-1 cursor-pointer">
                      II. {currentQuestion.optionII}
                    </label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-md hover:bg-gray-50">
                    <RadioGroupItem value="iii" id={`q${currentQuestion.id}-iii`} />
                    <label htmlFor={`q${currentQuestion.id}-iii`} className="flex-1 cursor-pointer">
                      III. {currentQuestion.optionIII}
                    </label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-md hover:bg-gray-50">
                    <RadioGroupItem value="iv" id={`q${currentQuestion.id}-iv`} />
                    <label htmlFor={`q${currentQuestion.id}-iv`} className="flex-1 cursor-pointer">
                      IV. {currentQuestion.optionIV}
                    </label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-md hover:bg-gray-50">
                    <RadioGroupItem value="v" id={`q${currentQuestion.id}-v`} />
                    <label htmlFor={`q${currentQuestion.id}-v`} className="flex-1 cursor-pointer">
                      V. {currentQuestion.optionV}
                    </label>
                  </div>
                </div>
              </RadioGroup>

              <div className="text-sm text-muted-foreground pt-4 border-t">
                {currentQuestion.curriculum} | {currentQuestion.examYear} | {currentQuestion.examDiet}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between gap-4">
          <Button
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
            variant="outline"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {currentQuestionIndex < questions.length - 1 ? (
            <Button onClick={handleNextQuestion}>
              Next
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmitExam}
              disabled={!allAnswered || submitExamMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {submitExamMutation.isPending ? "Submitting..." : "Submit Exam"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}