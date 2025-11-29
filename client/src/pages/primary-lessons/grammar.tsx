import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
  DialogFooter, DialogDescription 
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  PlusCircle, Loader2, BookOpen, Volume2, 
  Filter, FileText, Pencil, Trash2, X, Plus, Search,
  ArrowLeft, CheckCircle, AlertCircle, Shuffle, Target, Edit3
} from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { z } from "zod";

// Text-to-speech function
function speakText(text: string) {
  console.log('Speaking text:', text);
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.8;
    utterance.pitch = 1;
    
    utterance.onstart = () => {
      console.log('Speech started for:', text);
    };
    
    utterance.onend = () => {
      console.log('Speech ended for:', text);
    };
    
    utterance.onerror = (event) => {
      console.error('Speech error:', event.error);
    };
    
    speechSynthesis.speak(utterance);
  } else {
    console.warn('Speech synthesis not supported in this browser');
  }
}

// Schema for grammar lessons
const grammarLessonSchema = z.object({
  title: z.string().min(1, "Title is required"),
  objective: z.string().min(1, "Objective is required"),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  grammarRule: z.string().min(1, "Grammar rule is required"),
  ruleExamples: z.array(z.string()).min(1, "At least one rule example is required"),
  sentenceSorting: z.array(z.object({
    jumbledWords: z.string().min(1, "Jumbled words are required"),
    correctSentence: z.string().min(1, "Correct sentence is required")
  })).optional(),
  fillInBlanks: z.array(z.object({
    sentence: z.string().min(1, "Sentence is required"),
    answer: z.string().min(1, "Answer is required")
  })).optional(),
  errorSpotting: z.array(z.object({
    incorrectSentence: z.string().min(1, "Incorrect sentence is required"),
    correctSentence: z.string().min(1, "Correct sentence is required")
  })).optional(),
  exampleSentences: z.array(z.string()).optional(),
  mcqQuestions: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    optionA: z.string().min(1, "Option A is required"),
    optionB: z.string().min(1, "Option B is required"),
    optionC: z.string().min(1, "Option C is required"),
    optionD: z.string().min(1, "Option D is required"),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    explanation: z.string().optional()
  })).optional(),
  instructions: z.string().optional()
});

type GrammarLessonForm = z.infer<typeof grammarLessonSchema>;

interface GrammarLesson {
  id: number;
  teacherId: number;
  title: string;
  objective: string;
  gradeLevel: string;
  grammarRule: string;
  ruleExamples: string[];
  sentenceSorting?: Array<{
    jumbledWords: string;
    correctSentence: string;
  }>;
  fillInBlanks?: Array<{
    sentence: string;
    answer: string;
  }>;
  errorSpotting?: Array<{
    incorrectSentence: string;
    correctSentence: string;
  }>;
  exampleSentences?: string[];
  mcqQuestions?: Array<{
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
    explanation?: string;
  }>;
  instructions?: string;
  createdAt: string;
}

export default function GrammarAndSentenceStructure() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<GrammarLesson | null>(null);
  const [editingLesson, setEditingLesson] = useState<GrammarLesson | null>(null);
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, string>>({});
  const [mcqResults, setMcqResults] = useState<Record<number, boolean>>({});

  const form = useForm<GrammarLessonForm>({
    resolver: zodResolver(grammarLessonSchema),
    defaultValues: {
      title: "",
      objective: "",
      gradeLevel: "grade1",
      grammarRule: "",
      ruleExamples: [""],
      sentenceSorting: [{ jumbledWords: "", correctSentence: "" }],
      fillInBlanks: [{ sentence: "", answer: "" }],
      errorSpotting: [{ incorrectSentence: "", correctSentence: "" }],
      exampleSentences: [""],
      mcqQuestions: [{
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctAnswer: "A",
        explanation: ""
      }],
      instructions: ""
    }
  });

  // Fetch grammar lessons
  const { data: lessons = [], isLoading } = useQuery<GrammarLesson[]>({
    queryKey: ["/api/grammar-lessons"],
  });

  // Create lesson mutation
  const createLessonMutation = useMutation({
    mutationFn: async (lessonData: GrammarLessonForm) => {
      console.log("Creating lesson with data:", lessonData);
      const res = await apiRequest("POST", "/api/grammar-lessons", lessonData);
      return await res.json();
    },
    onSuccess: (newLesson: GrammarLesson) => {
      console.log("Lesson created successfully:", newLesson);
      queryClient.invalidateQueries({ queryKey: ["/api/grammar-lessons"] });
      setIsCreateDialogOpen(false);
      form.reset();
      setEditingLesson(null);
    },
    onError: (error: Error) => {
      console.error("Failed to create lesson:", error);
    },
  });

  // Update lesson mutation
  const updateLessonMutation = useMutation({
    mutationFn: async (lessonData: GrammarLessonForm) => {
      if (!editingLesson) throw new Error("No lesson selected for editing");
      console.log("Updating lesson with data:", lessonData);
      const res = await apiRequest("PUT", `/api/grammar-lessons/${editingLesson.id}`, lessonData);
      return await res.json();
    },
    onSuccess: (updatedLesson: GrammarLesson) => {
      console.log("Lesson updated successfully:", updatedLesson);
      queryClient.invalidateQueries({ queryKey: ["/api/grammar-lessons"] });
      setIsCreateDialogOpen(false);
      form.reset();
      setEditingLesson(null);
    },
    onError: (error: Error) => {
      console.error("Failed to update lesson:", error);
    },
  });

  const handleSubmit = (data: GrammarLessonForm) => {
    console.log("Form submitted with data:", data);
    
    // Clean empty entries
    const cleanedData = {
      ...data,
      ruleExamples: data.ruleExamples?.filter(example => example.trim() !== "") || [],
      sentenceSorting: data.sentenceSorting?.filter(item => 
        item.jumbledWords.trim() !== "" && item.correctSentence.trim() !== ""
      ) || [],
      fillInBlanks: data.fillInBlanks?.filter(item => 
        item.sentence.trim() !== "" && item.answer.trim() !== ""
      ) || [],
      errorSpotting: data.errorSpotting?.filter(item => 
        item.incorrectSentence.trim() !== "" && item.correctSentence.trim() !== ""
      ) || [],
      exampleSentences: data.exampleSentences?.filter(sentence => sentence.trim() !== "") || [],
      mcqQuestions: data.mcqQuestions?.filter(q => 
        q.question.trim() !== "" && q.optionA.trim() !== "" && 
        q.optionB.trim() !== "" && q.optionC.trim() !== "" && q.optionD.trim() !== ""
      ) || []
    };

    console.log("Cleaned data:", cleanedData);

    if (editingLesson) {
      updateLessonMutation.mutate(cleanedData);
    } else {
      createLessonMutation.mutate(cleanedData);
    }
  };

  const startEdit = (lesson: GrammarLesson) => {
    setEditingLesson(lesson);
    form.reset({
      title: lesson.title,
      objective: lesson.objective,
      gradeLevel: lesson.gradeLevel as any,
      grammarRule: lesson.grammarRule,
      ruleExamples: lesson.ruleExamples || [""],
      sentenceSorting: lesson.sentenceSorting || [{ jumbledWords: "", correctSentence: "" }],
      fillInBlanks: lesson.fillInBlanks || [{ sentence: "", answer: "" }],
      errorSpotting: lesson.errorSpotting || [{ incorrectSentence: "", correctSentence: "" }],
      exampleSentences: lesson.exampleSentences || [""],
      mcqQuestions: lesson.mcqQuestions || [{
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctAnswer: "A",
        explanation: ""
      }],
      instructions: lesson.instructions || ""
    });
    setIsCreateDialogOpen(true);
  };

  const filteredLessons = lessons.filter(lesson => {
    const matchesGrade = gradeFilter === "all" || lesson.gradeLevel === gradeFilter;
    const matchesSearch = lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lesson.objective.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGrade && matchesSearch;
  });

  // Handle MCQ answer selection
  const handleMcqAnswer = (questionIndex: number, selectedAnswer: string, correctAnswer: string) => {
    const isCorrect = selectedAnswer === correctAnswer;
    setMcqAnswers(prev => ({ ...prev, [questionIndex]: selectedAnswer }));
    setMcqResults(prev => ({ ...prev, [questionIndex]: isCorrect }));
  };

  // Reset MCQ state when opening a new lesson
  const openLesson = (lesson: GrammarLesson) => {
    setSelectedLesson(lesson);
    setMcqAnswers({});
    setMcqResults({});
  };

  if (!user) return null;

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/primary-lessons/primary")}
              className="flex items-center gap-2 w-fit"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Primary Education Module
            </Button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Grammar and Sentence Structure</h1>
              <p className="text-gray-600 text-sm sm:text-base">Create and manage grammar lessons for primary students</p>
            </div>
          </div>
        </div>
        
        {user.role === "teacher" && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="flex items-center gap-2"
                onClick={() => {
                  setEditingLesson(null);
                  form.reset();
                }}
              >
                <PlusCircle className="h-4 w-4" />
                Create Grammar Lesson
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingLesson ? "Edit Grammar Lesson" : "Create New Grammar Lesson"}
                </DialogTitle>
                <DialogDescription>
                  Create engaging grammar lessons with activities, examples, and assessments.
                </DialogDescription>
              </DialogHeader>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                  {/* Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lesson Title</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Using 'is' and 'are' correctly" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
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
                  </div>

                  <FormField
                    control={form.control}
                    name="objective"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Learning Objective</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="e.g., Students will learn to use 'is' with singular subjects and 'are' with plural subjects correctly in weather-related sentences."
                            className="min-h-20"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="grammarRule"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grammar Rule</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="e.g., Use 'is' with singular subjects (It, He, She). Use 'are' with plural subjects (They, We)."
                            className="min-h-24"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Rule Examples */}
                  <div>
                    <FormLabel>Rule Examples</FormLabel>
                    {form.watch("ruleExamples")?.map((_, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <FormField
                          control={form.control}
                          name={`ruleExamples.${index}`}
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <FormControl>
                                <Input 
                                  placeholder={`Example ${index + 1}: e.g., "It is sunny."`}
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        {form.watch("ruleExamples")!.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const examples = form.getValues("ruleExamples");
                              examples?.splice(index, 1);
                              form.setValue("ruleExamples", examples || []);
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const examples = form.getValues("ruleExamples") || [];
                        form.setValue("ruleExamples", [...examples, ""]);
                      }}
                      className="mt-2"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Example
                    </Button>
                  </div>

                  <Tabs defaultValue="sorting" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="sorting">Sentence Sorting</TabsTrigger>
                      <TabsTrigger value="blanks">Fill in Blanks</TabsTrigger>
                      <TabsTrigger value="errors">Error Spotting</TabsTrigger>
                      <TabsTrigger value="examples">Examples & MCQ</TabsTrigger>
                    </TabsList>

                    {/* Sentence Sorting */}
                    <TabsContent value="sorting" className="space-y-4">
                      <div>
                        <FormLabel>Sentence Sorting Activities</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Students rearrange jumbled words into correct sentences</p>
                        {form.watch("sentenceSorting")?.map((_, index) => (
                          <div key={index} className="border rounded-lg p-4 mb-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <FormField
                                control={form.control}
                                name={`sentenceSorting.${index}.jumbledWords`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Jumbled Words</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., is / it / raining"
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`sentenceSorting.${index}.correctSentence`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Correct Sentence</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., It is raining."
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            {form.watch("sentenceSorting")!.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const activities = form.getValues("sentenceSorting");
                                  activities?.splice(index, 1);
                                  form.setValue("sentenceSorting", activities || []);
                                }}
                                className="mt-2"
                              >
                                <X className="h-4 w-4 mr-2" />
                                Remove
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const activities = form.getValues("sentenceSorting") || [];
                            form.setValue("sentenceSorting", [...activities, { jumbledWords: "", correctSentence: "" }]);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Sorting Activity
                        </Button>
                      </div>
                    </TabsContent>

                    {/* Fill in Blanks */}
                    <TabsContent value="blanks" className="space-y-4">
                      <div>
                        <FormLabel>Fill in the Blanks</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Students fill in missing words to complete sentences</p>
                        {form.watch("fillInBlanks")?.map((_, index) => (
                          <div key={index} className="border rounded-lg p-4 mb-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <FormField
                                control={form.control}
                                name={`fillInBlanks.${index}.sentence`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Sentence with Blank</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., It ___ cold today."
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`fillInBlanks.${index}.answer`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Correct Answer</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., is"
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            {form.watch("fillInBlanks")!.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const activities = form.getValues("fillInBlanks");
                                  activities?.splice(index, 1);
                                  form.setValue("fillInBlanks", activities || []);
                                }}
                                className="mt-2"
                              >
                                <X className="h-4 w-4 mr-2" />
                                Remove
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const activities = form.getValues("fillInBlanks") || [];
                            form.setValue("fillInBlanks", [...activities, { sentence: "", answer: "" }]);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Fill in Blank
                        </Button>
                      </div>
                    </TabsContent>

                    {/* Error Spotting */}
                    <TabsContent value="errors" className="space-y-4">
                      <div>
                        <FormLabel>Error Spotting</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Students identify and correct grammatical errors</p>
                        {form.watch("errorSpotting")?.map((_, index) => (
                          <div key={index} className="border rounded-lg p-4 mb-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <FormField
                                control={form.control}
                                name={`errorSpotting.${index}.incorrectSentence`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Incorrect Sentence</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., It are raining."
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`errorSpotting.${index}.correctSentence`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Corrected Sentence</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., It is raining."
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            {form.watch("errorSpotting")!.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const activities = form.getValues("errorSpotting");
                                  activities?.splice(index, 1);
                                  form.setValue("errorSpotting", activities || []);
                                }}
                                className="mt-2"
                              >
                                <X className="h-4 w-4 mr-2" />
                                Remove
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const activities = form.getValues("errorSpotting") || [];
                            form.setValue("errorSpotting", [...activities, { incorrectSentence: "", correctSentence: "" }]);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Error Spotting
                        </Button>
                      </div>
                    </TabsContent>

                    {/* Examples and MCQ */}
                    <TabsContent value="examples" className="space-y-4">
                      {/* Example Sentences */}
                      <div>
                        <FormLabel>Example Sentences</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Provide context examples showing correct usage</p>
                        {form.watch("exampleSentences")?.map((_, index) => (
                          <div key={index} className="flex gap-2 mb-2">
                            <FormField
                              control={form.control}
                              name={`exampleSentences.${index}`}
                              render={({ field }) => (
                                <FormItem className="flex-1">
                                  <FormControl>
                                    <Input 
                                      placeholder={`Example ${index + 1}: e.g., "It is cold today, so I am wearing my coat."`}
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            {form.watch("exampleSentences")!.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const sentences = form.getValues("exampleSentences");
                                  sentences?.splice(index, 1);
                                  form.setValue("exampleSentences", sentences || []);
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const sentences = form.getValues("exampleSentences") || [];
                            form.setValue("exampleSentences", [...sentences, ""]);
                          }}
                          className="mt-2"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Example Sentence
                        </Button>
                      </div>

                      {/* MCQ Questions */}
                      <div>
                        <FormLabel>MCQ Questions</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Assessment questions to test understanding</p>
                        {form.watch("mcqQuestions")?.map((_, index) => (
                          <div key={index} className="border rounded-lg p-4 mb-4">
                            <FormField
                              control={form.control}
                              name={`mcqQuestions.${index}.question`}
                              render={({ field }) => (
                                <FormItem className="mb-3">
                                  <FormLabel>Question</FormLabel>
                                  <FormControl>
                                    <Input 
                                      placeholder="e.g., Choose the correct sentence:"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                              <FormField
                                control={form.control}
                                name={`mcqQuestions.${index}.optionA`}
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
                                name={`mcqQuestions.${index}.optionB`}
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
                                name={`mcqQuestions.${index}.optionC`}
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
                                name={`mcqQuestions.${index}.optionD`}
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

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <FormField
                                control={form.control}
                                name={`mcqQuestions.${index}.correctAnswer`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Correct Answer</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder="Select correct answer" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="A">A</SelectItem>
                                        <SelectItem value="B">B</SelectItem>
                                        <SelectItem value="C">C</SelectItem>
                                        <SelectItem value="D">D</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`mcqQuestions.${index}.explanation`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Explanation (Optional)</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="Why this is the correct answer"
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>

                            {form.watch("mcqQuestions")!.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const questions = form.getValues("mcqQuestions");
                                  questions?.splice(index, 1);
                                  form.setValue("mcqQuestions", questions || []);
                                }}
                                className="mt-3"
                              >
                                <X className="h-4 w-4 mr-2" />
                                Remove Question
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const questions = form.getValues("mcqQuestions") || [];
                            form.setValue("mcqQuestions", [...questions, {
                              question: "",
                              optionA: "",
                              optionB: "",
                              optionC: "",
                              optionD: "",
                              correctAnswer: "A",
                              explanation: ""
                            }]);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add MCQ Question
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>

                  <FormField
                    control={form.control}
                    name="instructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Instructions (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Any additional instructions or notes for teachers/students"
                            className="min-h-20"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setIsCreateDialogOpen(false);
                        setEditingLesson(null);
                        form.reset();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createLessonMutation.isPending || updateLessonMutation.isPending}
                    >
                      {(createLessonMutation.isPending || updateLessonMutation.isPending) && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      {editingLesson ? "Update Lesson" : "Create Lesson"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search lessons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={gradeFilter} onValueChange={setGradeFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by grade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            <SelectItem value="grade1">Grade 1</SelectItem>
            <SelectItem value="grade2">Grade 2</SelectItem>
            <SelectItem value="grade3">Grade 3</SelectItem>
            <SelectItem value="grade4">Grade 4</SelectItem>
            <SelectItem value="grade5">Grade 5</SelectItem>
            <SelectItem value="grade6">Grade 6</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lessons Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center h-32">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson) => (
            <Card 
              key={lesson.id} 
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => openLesson(lesson)}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{lesson.title}</CardTitle>
                  <Badge variant="secondary">
                    {lesson.gradeLevel.replace("grade", "Grade ")}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">{lesson.objective}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Edit3 className="h-4 w-4" />
                    <span>Grammar Rule</span>
                  </div>
                  {lesson.sentenceSorting && lesson.sentenceSorting.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Shuffle className="h-4 w-4" />
                      <span>{lesson.sentenceSorting.length} sorting activities</span>
                    </div>
                  )}
                  {lesson.fillInBlanks && lesson.fillInBlanks.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Target className="h-4 w-4" />
                      <span>{lesson.fillInBlanks.length} fill-in-blank exercises</span>
                    </div>
                  )}
                  {lesson.mcqQuestions && lesson.mcqQuestions.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <CheckCircle className="h-4 w-4" />
                      <span>{lesson.mcqQuestions.length} MCQ questions</span>
                    </div>
                  )}
                </div>
              </CardContent>
              {user.role === "teacher" && (
                <CardFooter className="pt-0">
                  <div className="flex gap-2 w-full">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEdit(lesson);
                      }}
                      className="flex-1"
                    >
                      <Pencil className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  </div>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* View Lesson Dialog */}
      {selectedLesson && (
        <Dialog open={!!selectedLesson} onOpenChange={() => setSelectedLesson(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedLesson.title}</DialogTitle>
              <Badge variant="secondary" className="w-fit">
                {selectedLesson.gradeLevel.replace("grade", "Grade ")}
              </Badge>
            </DialogHeader>

            <div className="space-y-6">
              {/* Objective */}
              <div>
                <h3 className="font-semibold text-lg mb-2">🎯 Objective</h3>
                <p className="text-gray-700">{selectedLesson.objective}</p>
              </div>

              {/* Grammar Rule */}
              <div>
                <h3 className="font-semibold text-lg mb-3">📏 Grammar Rule</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-800 mb-3">{selectedLesson.grammarRule}</p>
                  <div className="space-y-2">
                    <h4 className="font-medium text-blue-800">Examples:</h4>
                    {selectedLesson.ruleExamples.map((example, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="text-gray-700 italic">"{example}"</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => speakText(example)}
                          className="h-6 w-6 p-0 hover:bg-blue-100"
                          title={`Listen to: "${example}"`}
                        >
                          <Volume2 className="h-3 w-3 text-blue-600" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Activities */}
              <div>
                <h3 className="font-semibold text-lg mb-3">🧩 Activities</h3>
                
                {/* Sentence Sorting */}
                {selectedLesson.sentenceSorting && selectedLesson.sentenceSorting.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-medium text-md mb-2">1. Sentence Sorting</h4>
                    <p className="text-sm text-gray-600 mb-3">Rearrange these jumbled words into correct sentences:</p>
                    <div className="space-y-3">
                      {selectedLesson.sentenceSorting.map((activity, index) => (
                        <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-gray-700">{activity.jumbledWords}</span>
                            <span className="text-gray-400">→</span>
                            <span className="font-medium text-green-700">{activity.correctSentence}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => speakText(activity.correctSentence)}
                              className="h-6 w-6 p-0 hover:bg-yellow-100"
                              title={`Listen to: "${activity.correctSentence}"`}
                            >
                              <Volume2 className="h-3 w-3 text-yellow-600" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fill in Blanks */}
                {selectedLesson.fillInBlanks && selectedLesson.fillInBlanks.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-medium text-md mb-2">2. Fill in the Blanks</h4>
                    <div className="space-y-3">
                      {selectedLesson.fillInBlanks.map((activity, index) => (
                        <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-700">{activity.sentence.replace('___', '_____')}</span>
                            <span className="text-gray-400">(Answer:</span>
                            <span className="font-medium text-green-700">{activity.answer}</span>
                            <span className="text-gray-400">)</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => speakText(activity.sentence.replace('___', activity.answer))}
                              className="h-6 w-6 p-0 hover:bg-green-100"
                              title={`Listen to complete sentence`}
                            >
                              <Volume2 className="h-3 w-3 text-green-600" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Error Spotting */}
                {selectedLesson.errorSpotting && selectedLesson.errorSpotting.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-medium text-md mb-2">3. Error Spotting</h4>
                    <p className="text-sm text-gray-600 mb-3">Identify and correct errors in these sentences:</p>
                    <div className="space-y-3">
                      {selectedLesson.errorSpotting.map((activity, index) => (
                        <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-red-700 line-through">"{activity.incorrectSentence}"</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => speakText(activity.incorrectSentence)}
                                className="h-6 w-6 p-0 hover:bg-red-100"
                                title={`Listen to incorrect sentence`}
                              >
                                <Volume2 className="h-3 w-3 text-red-600" />
                              </Button>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-400">Correction:</span>
                              <span className="font-medium text-green-700">"{activity.correctSentence}"</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => speakText(activity.correctSentence)}
                                className="h-6 w-6 p-0 hover:bg-green-100"
                                title={`Listen to correct sentence`}
                              >
                                <Volume2 className="h-3 w-3 text-green-600" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Example Sentences */}
              {selectedLesson.exampleSentences && selectedLesson.exampleSentences.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">📘 Example Sentences</h3>
                  <div className="space-y-2">
                    {selectedLesson.exampleSentences.map((sentence, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <p className="text-gray-800 italic flex-1">"{sentence}"</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => speakText(sentence)}
                            className="h-6 w-6 p-0 hover:bg-green-100 flex-shrink-0"
                            title={`Listen to sentence: "${sentence}"`}
                          >
                            <Volume2 className="h-3 w-3 text-green-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MCQ Questions */}
              {selectedLesson.mcqQuestions && selectedLesson.mcqQuestions.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">✅ MCQ Sample Questions</h3>
                  <div className="space-y-4">
                    {selectedLesson.mcqQuestions.map((question, index) => {
                      const hasAnswered = mcqAnswers[index];
                      const isCorrect = mcqResults[index];
                      const selectedAnswer = mcqAnswers[index];
                      
                      return (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <p className="font-medium mb-3">{index + 1}. {question.question}</p>
                          <div className="space-y-2">
                            {['A', 'B', 'C', 'D'].map((option) => {
                              const optionText = question[`option${option}` as keyof typeof question] as string;
                              const isSelected = selectedAnswer === option;
                              const isCorrectAnswer = question.correctAnswer === option;
                              
                              let buttonClasses = "p-3 rounded-lg border text-left w-full transition-colors ";
                              
                              if (!hasAnswered) {
                                buttonClasses += "bg-gray-50 hover:bg-blue-50 border-gray-200 hover:border-blue-300";
                              } else {
                                if (isSelected && isCorrect) {
                                  buttonClasses += "bg-green-100 border-green-300 text-green-800";
                                } else if (isSelected && !isCorrect) {
                                  buttonClasses += "bg-red-100 border-red-300 text-red-800";
                                } else if (isCorrectAnswer) {
                                  buttonClasses += "bg-green-100 border-green-300 text-green-800";
                                } else {
                                  buttonClasses += "bg-gray-50 border-gray-200 text-gray-600";
                                }
                              }
                              
                              return (
                                <button
                                  key={option}
                                  onClick={() => !hasAnswered && handleMcqAnswer(index, option, question.correctAnswer)}
                                  disabled={hasAnswered}
                                  className={buttonClasses}
                                >
                                  <div className="flex items-center justify-between">
                                    <span>{option}. {optionText}</span>
                                    {hasAnswered && (
                                      <span className="ml-2">
                                        {isSelected && isCorrect && "✅"}
                                        {isSelected && !isCorrect && "❌"}
                                        {!isSelected && isCorrectAnswer && "✅"}
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                          
                          {hasAnswered && (
                            <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
                              <div className="flex items-center gap-2 mb-2">
                                {isCorrect ? (
                                  <CheckCircle className="h-5 w-5 text-green-600" />
                                ) : (
                                  <AlertCircle className="h-5 w-5 text-red-600" />
                                )}
                                <span className={`font-medium ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                                  {isCorrect ? 'Correct!' : 'Incorrect'}
                                </span>
                              </div>
                              
                              {!isCorrect && (
                                <p className="text-sm text-gray-700 mb-2">
                                  The correct answer is: <strong>{question.correctAnswer}</strong>
                                </p>
                              )}
                              
                              {question.explanation && (
                                <p className="text-sm text-gray-700">
                                  <strong>Explanation:</strong> {question.explanation}
                                </p>
                              )}
                            </div>
                          )}
                          
                          {!hasAnswered && (
                            <div className="mt-3 text-sm text-gray-500 italic">
                              Click an option to see the answer and explanation
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Additional Instructions */}
              {selectedLesson.instructions && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">📋 Additional Instructions</h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-gray-800">{selectedLesson.instructions}</p>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}