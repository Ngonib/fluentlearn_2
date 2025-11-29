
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
  PlusCircle, Loader2, BookOpen, PenTool, 
  Filter, FileText, Pencil, Trash2, X, Plus, Search,
  ArrowLeft, CheckCircle, AlertCircle, Users, Target, BookOpenCheck, 
  Lightbulb, Sun, Snowflake, Leaf, Flower, Cloud, Umbrella, Volume2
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

// Speech synthesis function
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

// Schema for creative writing lessons
const creativeWritingLessonSchema = z.object({
  title: z.string().min(1, "Title is required"),
  objective: z.string().min(1, "Objective is required"),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  writingPrompt: z.string().min(1, "Writing prompt is required"),
  preWritingMcq: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    optionA: z.string().min(1, "Option A is required"),
    optionB: z.string().min(1, "Option B is required"),
    optionC: z.string().min(1, "Option C is required"),
    optionD: z.string().min(1, "Option D is required"),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    explanation: z.string().optional()
  })).min(1, "At least one pre-writing MCQ is required"),
  writingGuidelines: z.array(z.string()).optional(),
  vocabularySupport: z.array(z.object({
    word: z.string().min(1, "Word is required"),
    definition: z.string().min(1, "Definition is required"),
    exampleSentence: z.string().optional()
  })).optional(),
  instructions: z.string().optional()
});

type CreativeWritingLessonForm = z.infer<typeof creativeWritingLessonSchema>;

interface CreativeWritingLesson {
  id: number;
  teacherId: number;
  title: string;
  objective: string;
  gradeLevel: string;
  writingPrompt: string;
  preWritingMcq?: Array<{
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: "A" | "B" | "C" | "D";
    explanation?: string;
  }>;
  writingGuidelines?: string[];
  vocabularySupport?: Array<{
    word: string;
    definition: string;
    exampleSentence?: string;
  }>;
  instructions?: string;
  createdAt: string;
}

// Predefined seasonal lessons template
const SEASONAL_LESSON_TEMPLATE = {
  title: "My Favourite Season",
  objective: "Students will write 4–5 sentences about their favourite weather or season.",
  writingPrompt: "Write 4-5 sentences about your favourite season. Use the sentence starters and weather words to help you create your composition.",
  preWritingMcq: [
    {
      question: "Which word would best describe winter?",
      optionA: "Hot",
      optionB: "Cold",
      optionC: "Sunny",
      optionD: "Dry",
      correctAnswer: "B" as const,
      explanation: "Winter is the coldest season of the year."
    },
    {
      question: "What do people usually do in summer?",
      optionA: "Build snowmen",
      optionB: "Wear coats",
      optionC: "Go swimming",
      optionD: "Drink hot chocolate",
      correctAnswer: "C" as const,
      explanation: "Swimming is a popular summer activity because the weather is hot."
    },
    {
      question: "Which season do leaves change color and fall?",
      optionA: "Spring",
      optionB: "Summer",
      optionC: "Autumn",
      optionD: "Winter",
      correctAnswer: "C" as const,
      explanation: "In autumn (fall), leaves change color and fall from trees."
    }
  ],
  writingGuidelines: [
    "Choose your favourite season (Spring, Summer, Autumn, or Winter)",
    "Start with 'In [season], I...' or 'My favourite season is...'",
    "Write 4-5 complete sentences",
    "Use weather words from the vocabulary list",
    "Tell what you like to do in that season"
  ],
  vocabularySupport: [
    { word: "hot", definition: "very warm weather", exampleSentence: "In summer, it is hot." },
    { word: "cold", definition: "not warm, chilly", exampleSentence: "In winter, it is cold." },
    { word: "sunny", definition: "bright with sunshine", exampleSentence: "Spring days are sunny." },
    { word: "rainy", definition: "when it rains", exampleSentence: "Autumn can be rainy." },
    { word: "snowy", definition: "when it snows", exampleSentence: "Winter is snowy." },
    { word: "swim", definition: "move through water", exampleSentence: "I swim in summer." },
    { word: "ice cream", definition: "cold sweet treat", exampleSentence: "I eat ice cream when it's hot." },
    { word: "snowman", definition: "figure made of snow", exampleSentence: "I build a snowman in winter." },
    { word: "flowers", definition: "colorful plants", exampleSentence: "I see flowers in spring." },
    { word: "leaves", definition: "parts of trees", exampleSentence: "Leaves fall in autumn." }
  ]
};

// Sample compositions for each season
const SAMPLE_COMPOSITIONS = {
  summer: "In summer, it is hot. I wear my t-shirt. I go swimming. I eat ice cream with my family.",
  winter: "Winter is my favourite season. It is cold and snowy. I build snowmen with my friends. I drink hot chocolate to keep warm.",
  spring: "In spring, flowers bloom everywhere. The weather is sunny and warm. I like to play in the garden. I see butterflies and bees.",
  autumn: "Autumn is a beautiful season. The leaves change color and fall. I like to jump in leaf piles. The weather is cool and nice."
};

export default function CreativeWriting() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<CreativeWritingLesson | null>(null);
  const [editingLesson, setEditingLesson] = useState<CreativeWritingLesson | null>(null);
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, string>>({});
  const [mcqResults, setMcqResults] = useState<Record<number, boolean>>({});
  const [allMcqCompleted, setAllMcqCompleted] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState<string>("summer");
  const [studentComposition, setStudentComposition] = useState("");

  const form = useForm<CreativeWritingLessonForm>({
    resolver: zodResolver(creativeWritingLessonSchema),
    defaultValues: {
      title: "",
      objective: "",
      gradeLevel: "grade1",
      writingPrompt: "",
      preWritingMcq: [{
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctAnswer: "A",
        explanation: ""
      }],
      writingGuidelines: [""],
      vocabularySupport: [{
        word: "",
        definition: "",
        exampleSentence: ""
      }],
      instructions: ""
    }
  });

  // Fetch creative writing lessons
  const { data: lessons = [], isLoading } = useQuery<CreativeWritingLesson[]>({
    queryKey: ["/api/creative-writing-lessons"],
  });

  // Create lesson mutation
  const createLessonMutation = useMutation({
    mutationFn: async (lessonData: CreativeWritingLessonForm) => {
      console.log("Creating creative writing lesson with data:", lessonData);
      const res = await apiRequest("POST", "/api/creative-writing-lessons", lessonData);
      return await res.json();
    },
    onSuccess: (newLesson: CreativeWritingLesson) => {
      console.log("Creative writing lesson created successfully:", newLesson);
      queryClient.invalidateQueries({ queryKey: ["/api/creative-writing-lessons"] });
      setIsCreateDialogOpen(false);
      form.reset();
      setEditingLesson(null);
    },
    onError: (error: Error) => {
      console.error("Failed to create creative writing lesson:", error);
    },
  });

  // Update lesson mutation
  const updateLessonMutation = useMutation({
    mutationFn: async (lessonData: CreativeWritingLessonForm) => {
      if (!editingLesson) throw new Error("No lesson selected for editing");
      console.log("Updating creative writing lesson with data:", lessonData);
      const res = await apiRequest("PUT", `/api/creative-writing-lessons/${editingLesson.id}`, lessonData);
      return await res.json();
    },
    onSuccess: (updatedLesson: CreativeWritingLesson) => {
      console.log("Creative writing lesson updated successfully:", updatedLesson);
      queryClient.invalidateQueries({ queryKey: ["/api/creative-writing-lessons"] });
      setIsCreateDialogOpen(false);
      form.reset();
      setEditingLesson(null);
    },
    onError: (error: Error) => {
      console.error("Failed to update creative writing lesson:", error);
    },
  });

  const handleSubmit = (data: CreativeWritingLessonForm) => {
    console.log("Form submitted with data:", data);

    // Clean empty entries
    const cleanedData = {
      ...data,
      preWritingMcq: data.preWritingMcq?.filter(q => 
        q.question.trim() !== "" && q.optionA.trim() !== "" && 
        q.optionB.trim() !== "" && q.optionC.trim() !== "" && q.optionD.trim() !== ""
      ) || [],
      writingGuidelines: data.writingGuidelines?.filter(g => g.trim() !== "") || [],
      vocabularySupport: data.vocabularySupport?.filter(v => 
        v.word.trim() !== "" && v.definition.trim() !== ""
      ) || []
    };

    console.log("Cleaned data:", cleanedData);

    if (editingLesson) {
      updateLessonMutation.mutate(cleanedData);
    } else {
      createLessonMutation.mutate(cleanedData);
    }
  };

  const createSeasonalLesson = () => {
    form.reset({
      ...SEASONAL_LESSON_TEMPLATE,
      gradeLevel: "grade1"
    });
    setEditingLesson(null);
    setIsCreateDialogOpen(true);
  };

  const startEdit = (lesson: CreativeWritingLesson) => {
    setEditingLesson(lesson);
    form.reset({
      title: lesson.title,
      objective: lesson.objective,
      gradeLevel: lesson.gradeLevel as any,
      writingPrompt: lesson.writingPrompt,
      preWritingMcq: lesson.preWritingMcq || [{
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctAnswer: "A",
        explanation: ""
      }],
      writingGuidelines: lesson.writingGuidelines || [""],
      vocabularySupport: lesson.vocabularySupport || [{
        word: "",
        definition: "",
        exampleSentence: ""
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

  // Check if all MCQs are completed
  useEffect(() => {
    if (selectedLesson?.preWritingMcq) {
      const totalMcqs = selectedLesson.preWritingMcq.length;
      const answeredMcqs = Object.keys(mcqAnswers).length;
      setAllMcqCompleted(totalMcqs > 0 && answeredMcqs === totalMcqs);
    }
  }, [mcqAnswers, selectedLesson]);

  // Reset state when opening a new lesson
  const openLesson = (lesson: CreativeWritingLesson) => {
    setSelectedLesson(lesson);
    setMcqAnswers({});
    setMcqResults({});
    setAllMcqCompleted(false);
    setStudentComposition("");
  };

  const getSeasonIcon = (season: string) => {
    switch (season.toLowerCase()) {
      case 'summer': return <Sun className="h-5 w-5 text-yellow-500" />;
      case 'winter': return <Snowflake className="h-5 w-5 text-blue-500" />;
      case 'spring': return <Flower className="h-5 w-5 text-green-500" />;
      case 'autumn': case 'fall': return <Leaf className="h-5 w-5 text-orange-500" />;
      default: return <Cloud className="h-5 w-5 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Creative Writing & Composition</h1>
        <div className="text-center py-8">Loading lessons...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Creative Writing & Composition</h1>
        <div className="text-center py-8">
          <p>Please log in to access creative writing lessons.</p>
          <Button onClick={() => setLocation("/auth")} className="mt-4">
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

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
              Back to Primary Lessons
            </Button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Creative Writing & Composition</h1>
              <p className="text-gray-600 text-sm sm:text-base">Write about your favourite seasons and weather</p>
            </div>
          </div>
        </div>

        {user.role === "teacher" && (
          <div className="flex gap-2">
            <Button 
              className="flex items-center gap-2"
              onClick={createSeasonalLesson}
            >
              <PlusCircle className="h-4 w-4" />
              Create Seasonal Writing Lesson
            </Button>
            
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() => {
                    setEditingLesson(null);
                    form.reset();
                  }}
                >
                  <PlusCircle className="h-4 w-4" />
                  Custom Lesson
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingLesson ? "Edit Creative Writing Lesson" : "Create New Creative Writing Lesson"}
                  </DialogTitle>
                  <DialogDescription>
                    Create creative writing lessons with pre-writing MCQ activities and composition prompts.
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
                              <Input placeholder="e.g., My Pet Adventure" {...field} />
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
                              placeholder="e.g., Students will write 4–5 sentences about their favourite weather or season."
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
                      name="writingPrompt"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Writing Prompt</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder='e.g., "Write 4-5 sentences about your favourite season. Use the sentence starters and weather words to help you create your composition."'
                              className="min-h-32"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Tabs defaultValue="mcq" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="mcq">Pre-writing MCQ</TabsTrigger>
                        <TabsTrigger value="guidelines">Writing Guidelines</TabsTrigger>
                        <TabsTrigger value="vocabulary">Vocabulary Support</TabsTrigger>
                      </TabsList>

                      {/* Pre-writing MCQ */}
                      <TabsContent value="mcq" className="space-y-4">
                        <div>
                          <FormLabel>Pre-writing MCQ Questions</FormLabel>
                          <p className="text-sm text-gray-600 mb-3">Questions to help students think before writing</p>
                          {form.watch("preWritingMcq")?.map((_, index) => (
                            <div key={index} className="border rounded-lg p-4 mb-4">
                              <FormField
                                control={form.control}
                                name={`preWritingMcq.${index}.question`}
                                render={({ field }) => (
                                  <FormItem className="mb-3">
                                    <FormLabel>Question</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., Which word would best describe winter?"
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
                                  name={`preWritingMcq.${index}.optionA`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Option A</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., Hot" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={form.control}
                                  name={`preWritingMcq.${index}.optionB`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Option B</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., Cold" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={form.control}
                                  name={`preWritingMcq.${index}.optionC`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Option C</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., Sunny" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={form.control}
                                  name={`preWritingMcq.${index}.optionD`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Option D</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., Dry" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <FormField
                                  control={form.control}
                                  name={`preWritingMcq.${index}.correctAnswer`}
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
                                  name={`preWritingMcq.${index}.explanation`}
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

                              {form.watch("preWritingMcq")!.length > 1 && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const questions = form.getValues("preWritingMcq");
                                    questions?.splice(index, 1);
                                    form.setValue("preWritingMcq", questions || []);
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
                              const questions = form.getValues("preWritingMcq") || [];
                              form.setValue("preWritingMcq", [...questions, {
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

                      {/* Writing Guidelines */}
                      <TabsContent value="guidelines" className="space-y-4">
                        <div>
                          <FormLabel>Writing Guidelines</FormLabel>
                          <p className="text-sm text-gray-600 mb-3">Step-by-step writing instructions for students</p>
                          {form.watch("writingGuidelines")?.map((_, index) => (
                            <div key={index} className="flex gap-2 mb-3">
                              <FormField
                                control={form.control}
                                name={`writingGuidelines.${index}`}
                                render={({ field }) => (
                                  <FormItem className="flex-1">
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., Choose your favourite season (Spring, Summer, Autumn, or Winter)"
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              {form.watch("writingGuidelines")!.length > 1 && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const guidelines = form.getValues("writingGuidelines");
                                    guidelines?.splice(index, 1);
                                    form.setValue("writingGuidelines", guidelines || []);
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
                              const guidelines = form.getValues("writingGuidelines") || [];
                              form.setValue("writingGuidelines", [...guidelines, ""]);
                            }}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Guideline
                          </Button>
                        </div>
                      </TabsContent>

                      {/* Vocabulary Support */}
                      <TabsContent value="vocabulary" className="space-y-4">
                        <div>
                          <FormLabel>Vocabulary Support</FormLabel>
                          <p className="text-sm text-gray-600 mb-3">Weather and seasonal words for writing</p>
                          {form.watch("vocabularySupport")?.map((_, index) => (
                            <div key={index} className="border rounded-lg p-4 mb-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                <FormField
                                  control={form.control}
                                  name={`vocabularySupport.${index}.word`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Word</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., hot" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={form.control}
                                  name={`vocabularySupport.${index}.definition`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Definition</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., very warm weather" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>
                              <FormField
                                control={form.control}
                                name={`vocabularySupport.${index}.exampleSentence`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Example Sentence (Optional)</FormLabel>
                                    <FormControl>
                                      <Input placeholder="e.g., In summer, it is hot." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              {form.watch("vocabularySupport")!.length > 1 && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const vocab = form.getValues("vocabularySupport");
                                    vocab?.splice(index, 1);
                                    form.setValue("vocabularySupport", vocab || []);
                                  }}
                                  className="mt-3"
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  Remove Word
                                </Button>
                              )}
                            </div>
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const vocab = form.getValues("vocabularySupport") || [];
                              form.setValue("vocabularySupport", [...vocab, {
                                word: "",
                                definition: "",
                                exampleSentence: ""
                              }]);
                            }}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Vocabulary Word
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
                              placeholder="Any additional instructions for teachers or students"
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
          </div>
        )}
      </div>

      {/* Sample Seasonal Writing Activity for Students */}
      {user.role === "student" && (
        <div className="mb-8">
          <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenTool className="h-6 w-6 text-blue-600" />
                Seasonal Writing Activity
              </CardTitle>
              <p className="text-gray-600">
                🎯 <strong>Objective:</strong> Students will write 4–5 sentences about their favourite weather or season.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              

              {/* Writing Activity - Show after MCQ completion */}
              {allMcqCompleted && (
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="h-6 w-6 text-yellow-600" />
                    <h3 className="font-semibold text-lg text-green-800">🎉 Great job! Now it's time to write!</h3>
                  </div>

                  {/* Guided Writing Steps */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <Target className="h-5 w-5 text-blue-600" />
                      ✍️ Guided Writing Steps
                    </h4>
                    <div className="bg-white rounded-lg p-4 border border-green-200">
                      <ol className="space-y-2">
                        {SEASONAL_LESSON_TEMPLATE.writingGuidelines.map((guideline, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-blue-600 font-bold min-w-6">{index + 1}.</span>
                            <span className="text-gray-700">{guideline}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {/* Season Selection */}
                  <div className="mb-6">
                    <h4 className="font-semibold mb-3">Choose Your Favourite Season:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { name: 'Summer', icon: Sun, color: 'yellow' },
                        { name: 'Winter', icon: Snowflake, color: 'blue' },
                        { name: 'Spring', icon: Flower, color: 'green' },
                        { name: 'Autumn', icon: Leaf, color: 'orange' }
                      ].map(({ name, icon: Icon, color }) => (
                        <button
                          key={name}
                          onClick={() => setSelectedSeason(name.toLowerCase())}
                          className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                            selectedSeason === name.toLowerCase()
                              ? `bg-${color}-100 border-${color}-400 text-${color}-800`
                              : 'bg-white border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Icon className={`h-8 w-8 ${selectedSeason === name.toLowerCase() ? `text-${color}-600` : 'text-gray-500'}`} />
                          <span className="font-medium">{name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Example Composition */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-purple-600" />
                      📘 Example Composition
                    </h4>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="text-gray-800 italic leading-relaxed">
                        "{SAMPLE_COMPOSITIONS[selectedSeason as keyof typeof SAMPLE_COMPOSITIONS]}"
                      </p>
                    </div>
                  </div>

                  {/* Weather Words */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-green-600" />
                      📚 Weather Words to Use
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {SEASONAL_LESSON_TEMPLATE.vocabularySupport.map((vocab, index) => (
                        <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-semibold text-blue-800">{vocab.word}</div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => speakText(vocab.word)}
                              className="h-6 w-6 p-0 hover:bg-blue-100"
                              title={`Listen to pronunciation of "${vocab.word}"`}
                            >
                              <Volume2 className="h-3 w-3 text-blue-600" />
                            </Button>
                          </div>
                          <div className="text-xs text-gray-600 mb-1">{vocab.definition}</div>
                          {vocab.exampleSentence && (
                            <div className="text-xs text-gray-500 italic">
                              Example: {vocab.exampleSentence}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pre-writing MCQ */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      ✅ Pre-writing MCQ
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">Answer these questions before you start writing!</p>
                    <div className="space-y-4">
                      {SEASONAL_LESSON_TEMPLATE.preWritingMcq.map((question, index) => {
                        const hasAnswered = mcqAnswers[index];
                        const isCorrect = mcqResults[index];
                        const selectedAnswer = mcqAnswers[index];

                        return (
                          <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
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
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Writing Area */}
                  <div>
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <PenTool className="h-5 w-5 text-green-600" />
                      ✍️ Write Your Composition
                    </h4>
                    <div className="bg-white rounded-lg border-2 border-green-300 p-4">
                      <p className="text-gray-600 mb-3">
                        Write 4-5 sentences about your favourite season. Use the sentence starters and weather words above!
                      </p>
                      <Textarea
                        placeholder={`Start writing here... For example: "In ${selectedSeason}, I..."`}
                        value={studentComposition}
                        onChange={(e) => setStudentComposition(e.target.value)}
                        className="min-h-32 text-lg leading-relaxed"
                      />
                      <div className="mt-3 text-sm text-gray-500">
                        Sentences written: {studentComposition.split('.').filter(s => s.trim().length > 0).length}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!allMcqCompleted && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                    <p className="text-yellow-800 font-medium">
                      Complete all pre-writing questions to unlock the writing activity!
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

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
                  <CardTitle className="text-lg flex items-center gap-2">
                    {lesson.title.toLowerCase().includes('season') && getSeasonIcon('summer')}
                    {lesson.title}
                  </CardTitle>
                  <Badge variant="secondary">
                    {lesson.gradeLevel.replace("grade", "Grade ")}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">{lesson.objective}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <PenTool className="h-4 w-4" />
                    <span>Writing Prompt</span>
                  </div>
                  {lesson.preWritingMcq && lesson.preWritingMcq.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <CheckCircle className="h-4 w-4" />
                      <span>{lesson.preWritingMcq.length} Pre-writing MCQ</span>
                    </div>
                  )}
                  {lesson.writingGuidelines && lesson.writingGuidelines.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Target className="h-4 w-4" />
                      <span>{lesson.writingGuidelines.length} Writing guidelines</span>
                    </div>
                  )}
                  {lesson.vocabularySupport && lesson.vocabularySupport.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <BookOpen className="h-4 w-4" />
                      <span>{lesson.vocabularySupport.length} Vocabulary words</span>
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
              <DialogTitle className="flex items-center gap-2">
                {selectedLesson.title.toLowerCase().includes('season') && getSeasonIcon('summer')}
                {selectedLesson.title}
              </DialogTitle>
              <Badge variant="secondary" className="w-fit">
                {selectedLesson.gradeLevel.replace("grade", "Grade ")}
              </Badge>
            </DialogHeader>

            <div className="space-y-6">
              {/* Objective */}
              <div>
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  🎯 Objective
                </h3>
                <p className="text-gray-700">{selectedLesson.objective}</p>
              </div>

              {/* Writing Prompt - Only show after MCQ completion */}
              {allMcqCompleted && (
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="h-6 w-6 text-yellow-600" />
                    <h3 className="font-semibold text-lg text-green-800">🎉 Great job! Now it's time to write!</h3>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-green-200">
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <PenTool className="h-5 w-5 text-green-600" />
                      ✍️ Writing Prompt
                    </h4>
                    <p className="text-gray-800 leading-relaxed">{selectedLesson.writingPrompt}</p>
                  </div>
                </div>
              )}

              {!allMcqCompleted && selectedLesson.preWritingMcq && selectedLesson.preWritingMcq.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                    <p className="text-yellow-800 font-medium">
                      Complete all pre-writing questions to unlock the writing prompt!
                    </p>
                  </div>
                </div>
              )}

              {/* Writing Guidelines */}
              {selectedLesson.writingGuidelines && selectedLesson.writingGuidelines.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-600" />
                    ✍️ Guided Writing Steps
                  </h3>
                  <ol className="space-y-2">
                    {selectedLesson.writingGuidelines.map((guideline, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold min-w-6">{index + 1}.</span>
                        <span className="text-gray-700">{guideline}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Vocabulary Support */}
              {selectedLesson.vocabularySupport && selectedLesson.vocabularySupport.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-green-600" />
                    📚 Weather Words
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedLesson.vocabularySupport.map((vocab, index) => (
                      <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold text-blue-800">{vocab.word}</div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => speakText(vocab.word)}
                            className="h-6 w-6 p-0 hover:bg-blue-100"
                            title={`Listen to pronunciation of "${vocab.word}"`}
                          >
                            <Volume2 className="h-3 w-3 text-blue-600" />
                          </Button>
                        </div>
                        <div className="text-sm text-gray-700 mb-1">{vocab.definition}</div>
                        {vocab.exampleSentence && (
                          <div className="text-xs text-gray-600 italic">
                            Example: {vocab.exampleSentence}
                          </div>
                        )}
                      </div>
                    ))}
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

              {/* Pre-writing MCQ - Moved to the end */}
              {selectedLesson.preWritingMcq && selectedLesson.preWritingMcq.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    ✅ Pre-writing MCQ
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">Answer these questions before you start writing!</p>
                  <div className="space-y-4">
                    {selectedLesson.preWritingMcq.map((question, index) => {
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
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
