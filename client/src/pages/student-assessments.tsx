import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Brain, FileText, Volume2, PenTool, Clock, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import type { McqQuestion } from "@shared/schema";

// MCQ data structure from database
interface MCQQuestion {
  id: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  optionE?: string;
  correctAnswer: "A" | "B" | "C" | "D" | "E";
  explanation?: string;
  gradeLevel: string;
  section: string;
}

// Available sections that match the teacher's MCQ creation interface
const availableSections = [
  {
    id: "vocabulary",
    title: "Vocabulary",
    description: "Word knowledge and understanding",
    icon: BookOpen,
    color: "bg-blue-500"
  },
  {
    id: "grammar", 
    title: "Grammar",
    description: "Language rules and sentence structure",
    icon: Brain,
    color: "bg-green-500"
  },
  {
    id: "reading",
    title: "Reading Comprehension", 
    description: "Text understanding and analysis",
    icon: FileText,
    color: "bg-purple-500"
  },
  {
    id: "speaking",
    title: "Speaking & Listening",
    description: "Oral communication skills",
    icon: Volume2,
    color: "bg-orange-500"
  },
  {
    id: "writing",
    title: "Creative Writing",
    description: "Written expression and composition", 
    icon: PenTool,
    color: "bg-red-500"
  }
];

// Remove unused legacy code - now using availableSections array

export default function StudentAssessments() {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [isActive, setIsActive] = useState(false);
  const { toast } = useToast();

  // Fetch question counts for all sections (for display)
  const sectionQueries = availableSections.map(section => 
    useQuery<McqQuestion[]>({
      queryKey: ['/api/mcq-questions', section.id],
      queryFn: () => {
        const url = `/api/mcq-questions?section=${section.id}`;
        return fetch(url).then(res => {
          if (!res.ok) throw new Error('Failed to fetch questions');
          return res.json();
        });
      },
    })
  );

  // Fetch MCQ questions from database for selected section
  const { data: mcqQuestions, isLoading, error } = useQuery<McqQuestion[]>({
    queryKey: ['/api/mcq-questions', selectedSection],
    queryFn: () => {
      if (!selectedSection) return Promise.resolve([]);
      const url = `/api/mcq-questions?section=${selectedSection}`;
      return fetch(url).then(res => {
        if (!res.ok) throw new Error('Failed to fetch questions');
        return res.json();
      });
    },
    enabled: !!selectedSection
  });

  // Convert database questions to component format
  const currentQuestions = mcqQuestions?.map(q => ({
    id: q.id,
    question: q.question,
    optionA: q.optionA,
    optionB: q.optionB,
    optionC: q.optionC,
    optionD: q.optionD,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation || "",
    gradeLevel: q.gradeLevel,
    section: q.section
  })) || [];

  const currentQuestion = currentQuestions[currentQuestionIndex];

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => {
          if (time <= 1) {
            setIsActive(false);
            handleSubmitAssessment();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const startAssessment = (section: string) => {
    setSelectedSection(section);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    setTimeLeft(600);
    setIsActive(true);
    toast({
      title: "Assessment Started",
      description: `Starting ${section} assessment. You have 10 minutes to complete.`,
    });
  };

  const handleAnswerSelect = (questionId: number, answer: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitAssessment = () => {
    setIsActive(false);
    setShowResults(true);
    
    const score = calculateScore();
    toast({
      title: "Assessment Completed",
      description: `You scored ${score}/${currentQuestions.length} questions correctly!`,
    });
  };

  const calculateScore = () => {
    return currentQuestions.reduce((score, question) => {
      return selectedAnswers[question.id] === question.correctAnswer ? score + 1 : score;
    }, 0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const goBackToSections = () => {
    setSelectedSection(null);
    setIsActive(false);
    setShowResults(false);
  };

  if (showResults) {
    const score = calculateScore();
    const percentage = Math.round((score / currentQuestions.length) * 100);
    
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl mb-4">Assessment Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${percentage >= 70 ? 'bg-green-100' : 'bg-red-100'}`}>
                  {percentage >= 70 ? (
                    <CheckCircle className={`w-12 h-12 ${percentage >= 70 ? 'text-green-600' : 'text-red-600'}`} />
                  ) : (
                    <XCircle className="w-12 h-12 text-red-600" />
                  )}
                </div>
                <h3 className="text-3xl font-bold mb-2">{percentage}%</h3>
                <p className="text-lg text-gray-600">
                  You answered {score} out of {currentQuestions.length} questions correctly
                </p>
              </div>

              <div className="space-y-4 mb-6">
                {currentQuestions.map((question, index) => {
                  const userAnswer = selectedAnswers[question.id];
                  const isCorrect = userAnswer === question.correctAnswer;
                  
                  return (
                    <div key={question.id} className="border rounded-lg p-4 text-left">
                      <div className="flex items-start gap-3">
                        <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                          {isCorrect ? (
                            <CheckCircle className="w-4 h-4 text-white" />
                          ) : (
                            <XCircle className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium mb-2">Q{index + 1}: {question.question}</p>
                          <div className="text-sm space-y-1">
                            <p>Your answer: <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>{userAnswer ? `Option ${userAnswer}` : 'Not answered'}</span></p>
                            <p>Correct answer: <span className="text-green-600">Option {question.correctAnswer}</span></p>
                            {question.explanation && (
                              <p className="text-gray-600 italic">{question.explanation}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-4 justify-center">
                <Button onClick={goBackToSections} variant="outline">
                  Try Another Section
                </Button>
                <Button onClick={() => startAssessment(selectedSection!)}>
                  Retake Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (selectedSection && currentQuestion) {
    const progress = ((currentQuestionIndex + 1) / currentQuestions.length) * 100;
    
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Button onClick={goBackToSections} variant="outline">
              ← Back to Sections
            </Button>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span className={`font-mono ${timeLeft < 60 ? 'text-red-600' : ''}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <Badge variant="secondary">
                Question {currentQuestionIndex + 1} of {currentQuestions.length}
              </Badge>
            </div>
          </div>
          <Progress value={progress} className="mb-4" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-6">
              <CardHeader>
                <CardTitle className="text-xl mb-4">{currentQuestion.question}</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={selectedAnswers[currentQuestion.id] || ""}
                  onValueChange={(value) => handleAnswerSelect(currentQuestion.id, value)}
                  className="space-y-4"
                >
                  {(['A', 'B', 'C', 'D'] as const).map((option) => (
                    <div key={option} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                      <RadioGroupItem value={option} id={option} />
                      <Label htmlFor={option} className="flex-1 cursor-pointer">
                        <span className="font-medium mr-2">{option}.</span>
                        {currentQuestion[`option${option}` as keyof typeof currentQuestion]}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>

                <div className="flex justify-between mt-6">
                  <Button
                    onClick={previousQuestion}
                    disabled={currentQuestionIndex === 0}
                    variant="outline"
                  >
                    Previous
                  </Button>
                  
                  {currentQuestionIndex === currentQuestions.length - 1 ? (
                    <Button
                      onClick={handleSubmitAssessment}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Submit Assessment
                    </Button>
                  ) : (
                    <Button
                      onClick={nextQuestion}
                      disabled={!selectedAnswers[currentQuestion.id]}
                    >
                      Next Question
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Practice Assessments</h1>
        <p className="text-gray-600 text-sm md:text-base">Test your knowledge with interactive MCQ assessments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableSections.map((section, index) => {
          const Icon = section.icon;
          const colorClass = section.color;
          const sectionData = sectionQueries[index]?.data || [];
          
          return (
            <motion.div
              key={section.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="h-full cursor-pointer hover:shadow-lg transition-shadow" onClick={() => startAssessment(section.id)}>
                <CardHeader>
                  <div className={`w-12 h-12 ${colorClass} rounded-lg flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>{section.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Questions:</span>
                      <Badge variant="secondary">{sectionData.length}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Time Limit:</span>
                      <span className="text-sm font-medium">10 minutes</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Grade Level:</span>
                      <span className="text-sm font-medium">Grade 1-3</span>
                    </div>
                  </div>
                  <Button className="w-full mt-4">
                    Start Assessment
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 p-6 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">How it works:</h3>
        <ul className="text-blue-800 text-sm space-y-1">
          <li>• Choose a subject section to practice</li>
          <li>• Answer all questions within the time limit</li>
          <li>• Get instant feedback and explanations</li>
          <li>• Track your progress and improve your scores</li>
        </ul>
      </div>
    </div>
  );
}