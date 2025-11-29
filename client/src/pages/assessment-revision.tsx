import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Brain, FileText, Volume2, PenTool, ArrowLeft } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import type { McqQuestion } from "@shared/schema";
import StudentAssessments from "./student-assessments";

const mcqSchema = z.object({
  question: z.string().min(1, "Question is required"),
  optionA: z.string().min(1, "Option A is required"),
  optionB: z.string().min(1, "Option B is required"),
  optionC: z.string().min(1, "Option C is required"),
  optionD: z.string().min(1, "Option D is required"),
  optionE: z.string().optional(),
  correctAnswer: z.enum(["A", "B", "C", "D", "E"], {
    required_error: "Please select the correct answer",
  }),
  explanation: z.string().optional(),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"], {
    required_error: "Please select a grade level",
  }),
  section: z.enum(["vocabulary", "grammar", "reading", "speaking", "writing"], {
    required_error: "Please select a section",
  }),
});

type MCQFormData = z.infer<typeof mcqSchema>;

export default function AssessmentRevision() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  // If user is a student, show the assessment interface
  if (user?.role === "student") {
    return <StudentAssessments />;
  }
  
  // If user is a teacher, show the creation interface
  const [activeSection, setActiveSection] = useState("vocabulary");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing questions for the active section
  const { data: existingQuestions, isLoading } = useQuery<McqQuestion[]>({
    queryKey: ['/api/mcq-questions', activeSection],
    queryFn: () => 
      fetch(`/api/mcq-questions?section=${activeSection}`)
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch questions');
          return res.json();
        }),
  });

  // Mutation to create new MCQ question
  const createMcqMutation = useMutation({
    mutationFn: (data: MCQFormData) =>
      fetch('/api/mcq-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(res => {
        if (!res.ok) throw new Error('Failed to create question');
        return res.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/mcq-questions'] });
      toast({
        title: "Success",
        description: "MCQ question created successfully",
      });
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create MCQ question",
        variant: "destructive",
      });
    },
  });

  const form = useForm<MCQFormData>({
    resolver: zodResolver(mcqSchema),
    defaultValues: {
      question: "",
      optionA: "",
      optionB: "",
      optionC: "",
      optionD: "",
      optionE: "",
      correctAnswer: "A",
      explanation: "",
      gradeLevel: "grade1",
      section: "vocabulary",
    },
  });

  const sections = [
    {
      id: "vocabulary",
      title: "Vocabulary",
      description: "Word knowledge and understanding",
      icon: <BookOpen className="h-5 w-5" />,
      color: "bg-blue-50 text-blue-700 border-blue-200"
    },
    {
      id: "grammar",
      title: "Grammar and Sentence Structure",
      description: "Language rules and construction",
      icon: <FileText className="h-5 w-5" />,
      color: "bg-green-50 text-green-700 border-green-200"
    },
    {
      id: "reading",
      title: "Reading Comprehension",
      description: "Text understanding and analysis",
      icon: <Brain className="h-5 w-5" />,
      color: "bg-purple-50 text-purple-700 border-purple-200"
    },
    {
      id: "speaking",
      title: "Speaking and Listening Skills",
      description: "Oral communication abilities",
      icon: <Volume2 className="h-5 w-5" />,
      color: "bg-orange-50 text-orange-700 border-orange-200"
    },
    {
      id: "writing",
      title: "Creative Writing and Composition",
      description: "Written expression and creativity",
      icon: <PenTool className="h-5 w-5" />,
      color: "bg-red-50 text-red-700 border-red-200"
    }
  ];

  const onSubmit = (data: MCQFormData) => {
    createMcqMutation.mutate({
      ...data,
      section: activeSection as any
    });
  };

  const activeQuestions = existingQuestions || [];

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 w-fit"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Assessment and Revision</h1>
        <p className="text-gray-600 text-sm md:text-base">Create Multiple Choice Questions for comprehensive assessment</p>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-4 gap-6">
        {/* Section Navigation - Stacks on mobile */}
        <div className="lg:col-span-1">
          <Card className="lg:sticky lg:top-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Sections</CardTitle>
              <CardDescription className="text-sm">Choose a section to create questions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {sections.map((section) => (
                <Button
                  key={section.id}
                  variant={activeSection === section.id ? "default" : "ghost"}
                  className={`w-full justify-start h-auto p-3 ${
                    activeSection === section.id ? "" : "hover:bg-gray-50"
                  }`}
                  onClick={() => setActiveSection(section.id)}
                >
                  <div className="flex items-start gap-3 text-left">
                    <div className="mt-0.5">{section.icon}</div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm leading-tight">{section.title}</div>
                      <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {section.description}
                      </div>
                    </div>
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Active Section Header */}
          <Card className={`border-2 ${sections.find(s => s.id === activeSection)?.color}`}>
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  {sections.find(s => s.id === activeSection)?.icon}
                  <div>
                    <CardTitle className="text-xl">
                      {sections.find(s => s.id === activeSection)?.title}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {sections.find(s => s.id === activeSection)?.description}
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="secondary" className="sm:ml-auto w-fit">
                  {activeQuestions.length} questions
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* Question Creation Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Create New Question</CardTitle>
              <CardDescription className="text-sm">
                Add a multiple choice question for {sections.find(s => s.id === activeSection)?.title.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Grade Level Selection */}
                  <FormField
                    control={form.control}
                    name="gradeLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grade Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select grade level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="grade1">Grade 1</SelectItem>
                            <SelectItem value="grade2">Grade 2</SelectItem>
                            <SelectItem value="grade3">Grade 3</SelectItem>
                            <SelectItem value="grade4">Grade 4</SelectItem>
                            <SelectItem value="grade5">Grade 5</SelectItem>
                            <SelectItem value="grade6">Grade 6</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Question Input */}
                  <FormField
                    control={form.control}
                    name="question"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Question</FormLabel>
                        <FormControl>
                          <Textarea
                            className="min-h-[100px] resize-y"
                            placeholder="Enter your question here..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Options - Stacked on mobile, side by side on larger screens */}
                  <div className="space-y-4 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4">
                    <FormField
                      control={form.control}
                      name="optionA"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Option A</FormLabel>
                          <FormControl>
                            <Input placeholder="First option" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="optionB"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Option B</FormLabel>
                          <FormControl>
                            <Input placeholder="Second option" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="optionC"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Option C</FormLabel>
                          <FormControl>
                            <Input placeholder="Third option" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="optionD"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Option D</FormLabel>
                          <FormControl>
                            <Input placeholder="Fourth option" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Correct Answer Selection */}
                  <FormField
                    control={form.control}
                    name="correctAnswer"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Correct Answer</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4"
                          >
                            {["A", "B", "C", "D"].map((option) => (
                              <div key={option} className="flex items-center space-x-2">
                                <RadioGroupItem value={option} id={option} />
                                <label
                                  htmlFor={option}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  Option {option}
                                </label>
                              </div>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Explanation */}
                  <FormField
                    control={form.control}
                    name="explanation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Explanation (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            className="min-h-[80px] resize-y"
                            placeholder="Explain why this is the correct answer..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full sm:w-auto">
                    Add Question
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Questions List */}
          {activeQuestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Created Questions</CardTitle>
                <CardDescription className="text-sm">
                  {activeQuestions.length} question{activeQuestions.length !== 1 ? 's' : ''} created for {sections.find(s => s.id === activeSection)?.title.toLowerCase()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {activeQuestions.map((question, index) => (
                  <Card key={index} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        <div className="flex flex-col xs:flex-row xs:items-center gap-2">
                          <Badge variant="outline" className="w-fit">
                            Question {index + 1}
                          </Badge>
                          <Badge variant="secondary" className="w-fit">
                            Grade {question.gradeLevel.replace('grade', '')}
                          </Badge>
                        </div>
                        <p className="font-medium text-sm">{question.question}</p>
                        <div className="space-y-2 sm:space-y-0 sm:grid sm:grid-cols-1 md:grid-cols-2 sm:gap-2 text-sm">
                          <div className={`p-2 rounded ${question.correctAnswer === 'A' ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                            <strong>A.</strong> {question.optionA}
                          </div>
                          <div className={`p-2 rounded ${question.correctAnswer === 'B' ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                            <strong>B.</strong> {question.optionB}
                          </div>
                          <div className={`p-2 rounded ${question.correctAnswer === 'C' ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                            <strong>C.</strong> {question.optionC}
                          </div>
                          <div className={`p-2 rounded ${question.correctAnswer === 'D' ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                            <strong>D.</strong> {question.optionD}
                          </div>
                        </div>
                        {question.explanation && (
                          <div className="mt-2 p-3 bg-blue-50 rounded-md">
                            <p className="text-sm"><strong>Explanation:</strong> {question.explanation}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}