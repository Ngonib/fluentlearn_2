import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Question, insertQuestionSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, Calculator, PlusCircle, Edit, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import MathSymbolToolbar from "@/components/MathSymbolToolbar";
import { Link } from "wouter";

// Constants
const years = Array.from({ length: 25 }, (_, i) => (2025 - i));
const syllabuses = ["WAEC", "NECO", "JAMB"];
const subjects = ["Mathematics", "English Language", "Chemistry", "Physics", "Biology", "Geography", "Economics"];

// Question templates definition
const questionTemplates = {
  "multiple-choice": {
    name: "Multiple Choice Question",
    template: {
      question: "Select the correct answer:\n\nA) \nB) \nC) \nD) \nE) ",
      answer: "The correct answer is option _.",
      explanation: "This is correct because..."
    }
  },
  "theory": {
    name: "Theory Question",
    template: {
      question: "Explain in detail...",
      answer: "Key points to include:\n1. \n2. \n3. ",
      explanation: "Additional notes for understanding:\n"
    }
  },
  "calculation": {
    name: "Calculation Problem",
    template: {
      question: "Solve the following problem:\n\nGiven:\n\nFind:",
      answer: "Step by step solution:\n1. \n2. \n3. \n\nFinal answer:",
      explanation: "Method explanation:\n"
    }
  },
  "matching": {
    name: "Matching Question",
    template: {
      question: "Match the following:\n\nColumn A\n1. \n2. \n3. \n\nColumn B\na) \nb) \nc) ",
      answer: "Correct matches:\n1 - \n2 - \n3 - ",
      explanation: "Relationships explained:\n"
    }
  }
};

function QuestionForm({ onSubmit, defaultValues, mode = "create" }: {
  onSubmit: (data: any) => void,
  defaultValues?: any,
  mode?: "create" | "edit"
}) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const form = useForm({
    resolver: zodResolver(insertQuestionSchema),
    defaultValues: defaultValues || {
      question: "",
      answer: "",
      explanation: "",
      syllabus: "WAEC",
      subject: "Mathematics",
      year: new Date().getFullYear(),
      resources: [],
      teacherId: user?.id
    }
  });

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = questionTemplates[templateId as keyof typeof questionTemplates].template;
    form.setValue('question', template.question);
    form.setValue('answer', template.answer);
    form.setValue('explanation', template.explanation);
  };

  const isMathematicsSubject = form.watch("subject") === "Mathematics";

  const insertSymbol = (textareaId: string, symbol: string) => {
    const textarea = document.getElementById(textareaId) as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end);

    textarea.value = before + symbol + after;
    form.setValue(textareaId as "question" | "answer" | "explanation", textarea.value);

    // Put cursor after inserted symbol
    const newCursorPos = start + symbol.length;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
    textarea.focus();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {mode === "create" && (
          <div className="space-y-2">
            <FormLabel>Question Template</FormLabel>
            <Select onValueChange={handleTemplateChange} value={selectedTemplate || undefined}>
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Select a template type" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(questionTemplates).map(([id, template]) => (
                  <SelectItem key={id} value={id}>{template.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Choose a template to auto-fill the question format
            </p>
          </div>
        )}

        <FormField
          control={form.control}
          name="question"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium mb-1">Question Text</FormLabel>
              {isMathematicsSubject && (
                <div className="mb-2">
                  <MathSymbolToolbar
                    onSymbolClick={(symbol) => insertSymbol("question-textarea", symbol)}
                  />
                </div>
              )}
              <FormControl>
                <Textarea
                  id="question-textarea"
                  className="min-h-[200px]"
                  placeholder="Enter the question text here..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="answer"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium mb-1">Correct Answer</FormLabel>
              {isMathematicsSubject && (
                <div className="mb-2">
                  <MathSymbolToolbar
                    onSymbolClick={(symbol) => insertSymbol("answer-textarea", symbol)}
                  />
                </div>
              )}
              <FormControl>
                <Textarea
                  id="answer-textarea"
                  className="min-h-[200px]"
                  placeholder="Enter the correct answer here..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="explanation"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium mb-1">Detailed Solution/Explanation (Optional)</FormLabel>
              {isMathematicsSubject && (
                <div className="mb-2">
                  <MathSymbolToolbar
                    onSymbolClick={(symbol) => insertSymbol("explanation-textarea", symbol)}
                  />
                </div>
              )}
              <FormControl>
                <Textarea
                  id="explanation-textarea"
                  className="min-h-[200px]"
                  placeholder="Enter a detailed explanation of the solution..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <FormField
            control={form.control}
            name="syllabus"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">Syllabus</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select syllabus" />
                  </SelectTrigger>
                  <SelectContent>
                    {syllabuses.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">Subject</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="year"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">Year</FormLabel>
                <Select
                  value={field.value.toString()}
                  onValueChange={(value) => field.onChange(Number(value))}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button
          type="submit"
          className="w-full h-12"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting
            ? (mode === "create" ? 'Adding Question...' : 'Updating Question...')
            : (mode === "create" ? 'Add Question' : 'Update Question')}
        </Button>
      </form>
    </Form>
  );
}

function TeacherView() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [selectedSyllabus, setSelectedSyllabus] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const { user } = useAuth();

  const { data: questions = [] } = useQuery<Question[]>({
    queryKey: ["/api/questions"],
  });

  const createQuestionMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/questions", data);
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || 'Failed to create question');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setDialogOpen(false);
      toast({
        title: "Success",
        description: "Question has been successfully added to the bank.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add question. Please try again.",
        variant: "destructive"
      });
    },
  });

  const updateQuestionMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("PATCH", `/api/questions/${data.id}`, data);
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || 'Failed to update question');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setEditDialogOpen(false);
      toast({
        title: "Success",
        description: "Question has been successfully updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update question. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleEdit = (question: Question) => {
    setSelectedQuestion(question);
    setEditDialogOpen(true);
  };

  const filteredQuestions = questions.filter((q) => {
    if (selectedSyllabus !== "all" && q.syllabus !== selectedSyllabus) return false;
    if (selectedSubject !== "all" && q.subject !== selectedSubject) return false;
    if (selectedYear !== "all" && q.year !== parseInt(selectedYear)) return false;
    return true;
  });

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-0 mb-8">
        <div>
          <h1 className="text-2xl font-semibold">Manage Exam Questions</h1>
          <p className="text-muted-foreground mt-2">Create and manage questions for your exams</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 whitespace-nowrap">
              <PlusCircle className="h-4 w-4" />
              Add New Question
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl w-[92vw] md:w-[90vw] p-3 md:p-6 max-h-[90vh] overflow-y-auto">
            <DialogHeader className="mb-4">
              <DialogTitle className="text-lg md:text-xl">Create New Question</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                Add a new question to the database
              </DialogDescription>
            </DialogHeader>
            <div className="pr-1 md:pr-3"> {/* Add padding for scrollbar */}
              <QuestionForm onSubmit={(data) => createQuestionMutation.mutate(data)} />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-3xl w-[92vw] md:w-[90vw] p-3 md:p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-lg md:text-xl">Edit Question</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Update this question in the database
            </DialogDescription>
          </DialogHeader>
          <div className="pr-1 md:pr-3"> {/* Add padding for scrollbar */}
            {selectedQuestion && (
              <QuestionForm
                mode="edit"
                defaultValues={selectedQuestion}
                onSubmit={(data) => updateQuestionMutation.mutate({ ...data, id: selectedQuestion.id })}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Card className="p-4 border-primary border-3 bg-primary/5 mb-6 shadow-md">
        <h3 className="text-lg font-semibold mb-4 flex items-center text-primary">
          <Filter className="mr-2 h-5 w-5" />
          Filter Questions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Syllabus</label>
            <Select
              value={selectedSyllabus}
              onValueChange={setSelectedSyllabus}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Filter by Syllabus" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Syllabuses</SelectItem>
                {syllabuses.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Subject</label>
            <Select
              value={selectedSubject}
              onValueChange={setSelectedSubject}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Filter by Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Year</label>
            <Select
              value={selectedYear}
              onValueChange={setSelectedYear}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Filter by Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {filteredQuestions.map((question) => (
          <Card
            key={question.id}
            className="p-4 hover:shadow-md transition-shadow border-2 border-purple-300"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs bg-primary/10 text-primary py-1 px-2 rounded-full">
                    {question.syllabus}
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 py-1 px-2 rounded-full">
                    {question.subject}
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 py-1 px-2 rounded-full">
                    {question.year}
                  </span>
                </div>
                <p className="text-gray-800 whitespace-pre-wrap mb-2">{question.question}</p>
                <p className="text-sm text-gray-600 whitespace-pre-wrap mt-4">
                  <span className="font-semibold">Answer:</span> {question.answer}
                </p>
                {question.explanation && (
                  <p className="text-sm text-gray-600 whitespace-pre-wrap mt-2">
                    <span className="font-semibold">Explanation:</span> {question.explanation}
                  </p>
                )}
              </div>
              <Button 
                variant="outline" 
                size="icon" 
                className="flex-shrink-0"
                onClick={() => handleEdit(question)}
              >
                <Edit className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}

        {filteredQuestions.length === 0 && (
          <div className="text-center py-10">
            <p className="text-muted-foreground">No questions found for the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StudySelectionView({
  selectedSyllabus,
  setSelectedSyllabus,
  selectedSubject,
  setSelectedSubject,
  selectedYear, 
  setSelectedYear,
  canStartStudy,
  setIsStudying
}: {
  selectedSyllabus: string;
  setSelectedSyllabus: (syllabus: string) => void;
  selectedSubject: string;
  setSelectedSubject: (subject: string) => void;
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  canStartStudy: boolean;
  setIsStudying: (studying: boolean) => void;
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 pb-20">
      <Card className="p-6 space-y-6 shadow-md border-2 border-purple-300 bg-white">
        <div className="space-y-4">
          <div className="bg-purple-100 p-4 rounded-lg border border-purple-200 mb-6">
            <h3 className="text-lg font-medium text-purple-800 flex items-center mb-2">
              <Filter className="h-5 w-5 mr-2" />
              Exam Filters
            </h3>
            <p className="text-sm text-purple-700">
              Choose your syllabus, subject, and year to filter questions from the database.
            </p>
          </div>
        
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Test Type</label>
            <Select
              value={selectedSyllabus}
              onValueChange={setSelectedSyllabus}
            >
              <SelectTrigger className="h-12 border-2 border-purple-200 focus:border-purple-500">
                <SelectValue placeholder="Select Test Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Choose Syllabus</SelectItem>
                {syllabuses.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Subject</label>
            <Select
              value={selectedSubject}
              onValueChange={setSelectedSubject}
            >
              <SelectTrigger className="h-12 border-2 border-purple-200 focus:border-purple-500">
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Choose Subject</SelectItem>
                {subjects.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Year</label>
            <Select
              value={selectedYear}
              onValueChange={setSelectedYear}
            >
              <SelectTrigger className="h-12 border-2 border-purple-200 focus:border-purple-500">
                <SelectValue placeholder="Select Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Choose Year</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            className="w-full h-12 text-lg mt-8 bg-purple-600 hover:bg-purple-700 text-white font-medium transition-colors"
            disabled={!canStartStudy}
            onClick={() => setIsStudying(true)}
          >
            START STUDY
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function Questions() {
  const { user } = useAuth();
  const [isStudying, setIsStudying] = useState(false);
  const [selectedSyllabus, setSelectedSyllabus] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const { data: questions = [] } = useQuery<Question[]>({
    queryKey: ["/api/questions"],
  });

  const filteredQuestions = questions.filter((q) => {
    if (selectedSyllabus !== "all" && q.syllabus !== selectedSyllabus) return false;
    if (selectedSubject !== "all" && q.subject !== selectedSubject) return false;
    if (selectedYear !== "all" && q.year !== parseInt(selectedYear)) return false;
    return true;
  });

  const canStartStudy = selectedSyllabus !== "all" && selectedSubject !== "all" && selectedYear !== "all";
  const currentQuestion = filteredQuestions[currentQuestionIndex];

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setShowSolution(false);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setShowSolution(false);
    }
  };
  
  if (user?.role === "teacher") {
    return (
      <div className="flex-1 p-8 overflow-auto">
        <TeacherView />
      </div>
    );
  }

  if (!isStudying) {
    return (
      <div className="h-screen bg-gray-50">
        <div className="flex flex-col">
          {/* Header Banner */}
          <div className="bg-purple-600 text-white p-6 rounded-b-lg shadow-md mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold mb-1">Study Questions</h1>
                <p className="text-purple-100">Select options to begin studying</p>
              </div>
              <Link href="/exams">
                <Button variant="outline" className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700">
                  <ChevronLeft className="h-5 w-5 mr-2" />
                  Back to Exams
                </Button>
              </Link>
            </div>
          </div>
          
          <StudySelectionView 
            selectedSyllabus={selectedSyllabus}
            setSelectedSyllabus={setSelectedSyllabus}
            selectedSubject={selectedSubject}
            setSelectedSubject={setSelectedSubject}
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            canStartStudy={canStartStudy}
            setIsStudying={setIsStudying}
          />
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="h-screen bg-gray-50">
        <div className="flex flex-col">
          {/* Header Banner */}
          <div className="bg-purple-600 text-white p-6 rounded-b-lg shadow-md mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold mb-1">Study Questions</h1>
                <p className="text-purple-100">No questions available</p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setIsStudying(false)}
                className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700"
              >
                <ChevronLeft className="h-5 w-5 mr-2" />
                Back to Options
              </Button>
            </div>
          </div>
          
          <div className="flex-1 p-4 md:p-8 flex items-center justify-center">
            <Card className="p-6 text-center shadow-md border-2 border-purple-300">
              <h2 className="text-xl font-semibold mb-4">No Questions Available</h2>
              <p className="text-gray-600 mb-4">
                There are no questions available for the selected criteria.
              </p>
              <Button 
                onClick={() => setIsStudying(false)}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                Go Back
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50">
      <div className="flex flex-col">
        {/* Header Banner */}
        <div className="bg-purple-600 text-white p-6 rounded-b-lg shadow-md mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold mb-1">{selectedSubject}</h1>
              <p className="text-purple-100">{selectedSyllabus} Exam Questions</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700" onClick={() => setIsStudying(false)}>
                <ChevronLeft className="h-5 w-5 mr-2" />
                Back to Options
              </Button>
              <Button variant="outline" className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700">
                <Calculator className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto pb-safe">
          <div className="max-w-4xl mx-auto p-4 space-y-6">
            <div className="text-center py-2">
              <h2 className="text-lg font-medium">Question {currentQuestionIndex + 1} of {filteredQuestions.length}</h2>
            </div>

            <Card className="p-6 shadow-lg border-2 border-purple-300">
              <p className="text-gray-800 whitespace-pre-wrap text-lg">{currentQuestion.question}</p>
              <div className="mt-4 text-right">
                <Button variant="link" className="text-red-500 text-sm">
                  Report Question
                </Button>
              </div>
            </Card>

            <Card className="p-6 shadow-lg hover:shadow-xl transition-shadow border-2 border-purple-300">
              <h3 className="font-medium mb-2 text-primary">Answer:</h3>
              <p className="text-gray-800 whitespace-pre-wrap">{currentQuestion.answer}</p>
            </Card>

            {currentQuestion.explanation && (
              <Card className="p-6 shadow-lg hover:shadow-xl transition-shadow border-2 border-purple-300">
                <h3 className="font-medium mb-2 text-primary">Solution:</h3>
                <p className="text-gray-800 whitespace-pre-wrap">{currentQuestion.explanation}</p>
              </Card>
            )}

            <div className="space-y-4 sticky bottom-4">
              <div className="flex justify-between gap-4">
                <Button
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className="flex-1 h-12 bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Previous
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={currentQuestionIndex === filteredQuestions.length - 1}
                  className="flex-1 h-12 bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}