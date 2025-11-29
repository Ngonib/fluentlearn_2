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
  ArrowLeft, CheckCircle, AlertCircle, Users, Target, BookOpenCheck
} from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useLocation } from "wouter";
import { z } from "zod";
import { speakText } from "@/lib/speech-utils";

// Schema for reading comprehension lessons
const readingComprehensionLessonSchema = z.object({
  title: z.string().min(1, "Title is required"),
  objective: z.string().min(1, "Objective is required"),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  passage: z.string().min(1, "Passage is required"),
  comprehensionQuestions: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    answer: z.string().min(1, "Answer is required"),
    type: z.enum(["direct", "inferential"])
  })).optional(),
  trueFalseQuestions: z.array(z.object({
    statement: z.string().min(1, "Statement is required"),
    answer: z.boolean()
  })).optional(),
  mcqQuestions: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    optionA: z.string().min(1, "Option A is required"),
    optionB: z.string().min(1, "Option B is required"),
    optionC: z.string().min(1, "Option C is required"),
    optionD: z.string().min(1, "Option D is required"),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    explanation: z.string().optional()
  })).optional(),
  readingActivities: z.array(z.object({
    type: z.enum(["read_aloud", "echo_reading", "pair_reading"]),
    instructions: z.string().min(1, "Instructions are required")
  })).optional(),
  instructions: z.string().optional()
});

type ReadingComprehensionLessonForm = z.infer<typeof readingComprehensionLessonSchema>;

interface ReadingComprehensionLesson {
  id: number;
  teacherId: number;
  title: string;
  objective: string;
  gradeLevel: string;
  passage: string;
  comprehensionQuestions?: Array<{
    question: string;
    answer: string;
    type: "direct" | "inferential";
  }>;
  trueFalseQuestions?: Array<{
    statement: string;
    answer: boolean;
  }>;
  mcqQuestions?: Array<{
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: "A" | "B" | "C" | "D";
    explanation?: string;
  }>;
  readingActivities?: Array<{
    type: "read_aloud" | "echo_reading" | "pair_reading";
    instructions: string;
  }>;
  instructions?: string;
  createdAt: string;
}

export default function ReadingComprehension() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<ReadingComprehensionLesson | null>(null);
  const [editingLesson, setEditingLesson] = useState<ReadingComprehensionLesson | null>(null);
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, string>>({});
  const [mcqResults, setMcqResults] = useState<Record<number, boolean>>({});
  const [trueFalseAnswers, setTrueFalseAnswers] = useState<Record<number, boolean>>({});
  const [trueFalseResults, setTrueFalseResults] = useState<Record<number, boolean>>({});

  const form = useForm<ReadingComprehensionLessonForm>({
    resolver: zodResolver(readingComprehensionLessonSchema),
    defaultValues: {
      title: "",
      objective: "",
      gradeLevel: "grade1",
      passage: "",
      comprehensionQuestions: [{ question: "", answer: "", type: "direct" }],
      trueFalseQuestions: [{ statement: "", answer: true }],
      mcqQuestions: [{
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctAnswer: "A",
        explanation: ""
      }],
      readingActivities: [{ type: "read_aloud", instructions: "" }],
      instructions: ""
    }
  });

  // Fetch reading comprehension lessons
  const { data: lessons = [], isLoading } = useQuery<ReadingComprehensionLesson[]>({
    queryKey: ["/api/reading-comprehension-lessons"],
  });

  // Create lesson mutation
  const createLessonMutation = useMutation({
    mutationFn: async (lessonData: ReadingComprehensionLessonForm) => {
      console.log("Creating reading comprehension lesson with data:", lessonData);
      const res = await apiRequest("POST", "/api/reading-comprehension-lessons", lessonData);
      return await res.json();
    },
    onSuccess: (newLesson: ReadingComprehensionLesson) => {
      console.log("Reading comprehension lesson created successfully:", newLesson);
      queryClient.invalidateQueries({ queryKey: ["/api/reading-comprehension-lessons"] });
      setIsCreateDialogOpen(false);
      form.reset();
      setEditingLesson(null);
    },
    onError: (error: Error) => {
      console.error("Failed to create reading comprehension lesson:", error);
    },
  });

  // Update lesson mutation
  const updateLessonMutation = useMutation({
    mutationFn: async (lessonData: ReadingComprehensionLessonForm) => {
      if (!editingLesson) throw new Error("No lesson selected for editing");
      console.log("Updating reading comprehension lesson with data:", lessonData);
      const res = await apiRequest("PUT", `/api/reading-comprehension-lessons/${editingLesson.id}`, lessonData);
      return await res.json();
    },
    onSuccess: (updatedLesson: ReadingComprehensionLesson) => {
      console.log("Reading comprehension lesson updated successfully:", updatedLesson);
      queryClient.invalidateQueries({ queryKey: ["/api/reading-comprehension-lessons"] });
      setIsCreateDialogOpen(false);
      form.reset();
      setEditingLesson(null);
    },
    onError: (error: Error) => {
      console.error("Failed to update reading comprehension lesson:", error);
    },
  });

  const handleSubmit = (data: ReadingComprehensionLessonForm) => {
    console.log("Form submitted with data:", data);

    // Clean empty entries
    const cleanedData = {
      ...data,
      comprehensionQuestions: data.comprehensionQuestions?.filter(q => 
        q.question.trim() !== "" && q.answer.trim() !== ""
      ) || [],
      trueFalseQuestions: data.trueFalseQuestions?.filter(q => 
        q.statement.trim() !== ""
      ) || [],
      mcqQuestions: data.mcqQuestions?.filter(q => 
        q.question.trim() !== "" && q.optionA.trim() !== "" && 
        q.optionB.trim() !== "" && q.optionC.trim() !== "" && q.optionD.trim() !== ""
      ) || [],
      readingActivities: data.readingActivities?.filter(activity => 
        activity.instructions.trim() !== ""
      ) || []
    };

    console.log("Cleaned data:", cleanedData);

    if (editingLesson) {
      updateLessonMutation.mutate(cleanedData);
    } else {
      createLessonMutation.mutate(cleanedData);
    }
  };

  const startEdit = (lesson: ReadingComprehensionLesson) => {
    setEditingLesson(lesson);
    form.reset({
      title: lesson.title,
      objective: lesson.objective,
      gradeLevel: lesson.gradeLevel as any,
      passage: lesson.passage,
      comprehensionQuestions: lesson.comprehensionQuestions || [{ question: "", answer: "", type: "direct" }],
      trueFalseQuestions: lesson.trueFalseQuestions || [{ statement: "", answer: true }],
      mcqQuestions: lesson.mcqQuestions || [{
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctAnswer: "A",
        explanation: ""
      }],
      readingActivities: lesson.readingActivities || [{ type: "read_aloud", instructions: "" }],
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

  // Handle True/False answer selection
  const handleTrueFalseAnswer = (questionIndex: number, selectedAnswer: boolean, correctAnswer: boolean) => {
    const isCorrect = selectedAnswer === correctAnswer;
    setTrueFalseAnswers(prev => ({ ...prev, [questionIndex]: selectedAnswer }));
    setTrueFalseResults(prev => ({ ...prev, [questionIndex]: isCorrect }));
  };

  // Reset state when opening a new lesson
  const openLesson = (lesson: ReadingComprehensionLesson) => {
    setSelectedLesson(lesson);
    setMcqAnswers({});
    setMcqResults({});
    setTrueFalseAnswers({});
    setTrueFalseResults({});
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Reading Comprehension</h1>
        <div className="text-center py-8">Loading lessons...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Reading Comprehension</h1>
        <div className="text-center py-8">
          <p>Please log in to access reading comprehension lessons.</p>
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
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Reading Comprehension</h1>
              <p className="text-gray-600 text-sm sm:text-base">Create and manage reading comprehension lessons for primary students</p>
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
                Create Reading Lesson
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingLesson ? "Edit Reading Comprehension Lesson" : "Create New Reading Comprehension Lesson"}
                </DialogTitle>
                <DialogDescription>
                  Create engaging reading comprehension lessons with passages, questions, and activities.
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
                            <Input placeholder="e.g., Winter Weather Reading" {...field} />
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
                            placeholder="e.g., Students will develop reading fluency and comprehension by engaging with a short weather-related passage. They will answer both direct and inferential questions."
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
                    name="passage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reading Passage</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder='e.g., "It is winter. The trees have no leaves. The wind is cold. Anna wears her coat and gloves. She drinks hot chocolate and stays inside to read. Her brother plays outside but comes back quickly because it is too cold."'
                            className="min-h-32"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Tabs defaultValue="activities" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="activities">Reading Activities</TabsTrigger>
                      <TabsTrigger value="comprehension">Comprehension Q&A</TabsTrigger>
                      <TabsTrigger value="truefalse">True/False</TabsTrigger>
                      <TabsTrigger value="mcq">MCQ Questions</TabsTrigger>
                    </TabsList>

                    {/* Reading Activities */}
                    <TabsContent value="activities" className="space-y-4">
                      <div>
                        <FormLabel>Reading Activities</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Define structured reading activities for the lesson</p>
                        {form.watch("readingActivities")?.map((_, index) => (
                          <div key={index} className="border rounded-lg p-4 mb-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <FormField
                                control={form.control}
                                name={`readingActivities.${index}.type`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Activity Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder="Select activity type" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="read_aloud">Read Aloud</SelectItem>
                                        <SelectItem value="echo_reading">Echo Reading</SelectItem>
                                        <SelectItem value="pair_reading">Pair Reading</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`readingActivities.${index}.instructions`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Instructions</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., The teacher reads first, then students echo and take turns reading in pairs."
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            {form.watch("readingActivities")!.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const activities = form.getValues("readingActivities");
                                  activities?.splice(index, 1);
                                  form.setValue("readingActivities", activities || []);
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
                            const activities = form.getValues("readingActivities") || [];
                            form.setValue("readingActivities", [...activities, { type: "read_aloud", instructions: "" }]);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Reading Activity
                        </Button>
                      </div>
                    </TabsContent>

                    {/* Comprehension Questions */}
                    <TabsContent value="comprehension" className="space-y-4">
                      <div>
                        <FormLabel>Comprehension Questions (Oral & Written)</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Direct and inferential questions about the passage</p>
                        {form.watch("comprehensionQuestions")?.map((_, index) => (
                          <div key={index} className="border rounded-lg p-4 mb-4">
                            <div className="grid grid-cols-1 gap-3">
                              <FormField
                                control={form.control}
                                name={`comprehensionQuestions.${index}.question`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Question</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., Who is in the story?"
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`comprehensionQuestions.${index}.answer`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Answer</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., Anna and her brother"
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`comprehensionQuestions.${index}.type`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Question Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder="Select question type" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="direct">Direct (from text)</SelectItem>
                                        <SelectItem value="inferential">Inferential (implied)</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            {form.watch("comprehensionQuestions")!.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const questions = form.getValues("comprehensionQuestions");
                                  questions?.splice(index, 1);
                                  form.setValue("comprehensionQuestions", questions || []);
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
                            const questions = form.getValues("comprehensionQuestions") || [];
                            form.setValue("comprehensionQuestions", [...questions, { question: "", answer: "", type: "direct" }]);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Comprehension Question
                        </Button>
                      </div>
                    </TabsContent>

                    {/* True/False Questions */}
                    <TabsContent value="truefalse" className="space-y-4">
                      <div>
                        <FormLabel>True or False Questions</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Statements for students to evaluate as true or false</p>
                        {form.watch("trueFalseQuestions")?.map((_, index) => (
                          <div key={index} className="border rounded-lg p-4 mb-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                              <FormField
                                control={form.control}
                                name={`trueFalseQuestions.${index}.statement`}
                                render={({ field }) => (
                                  <FormItem className="md:col-span-2">
                                    <FormLabel>Statement</FormLabel>
                                    <FormControl>
                                      <Input 
                                        placeholder="e.g., Anna drinks cold water."
                                        {...field} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`trueFalseQuestions.${index}.answer`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Correct Answer</FormLabel>
                                    <div className="flex items-center space-x-2">
                                      <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                      />
                                      <span className="text-sm">
                                        {field.value ? "True" : "False"}
                                      </span>
                                    </div>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            {form.watch("trueFalseQuestions")!.length > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const questions = form.getValues("trueFalseQuestions");
                                  questions?.splice(index, 1);
                                  form.setValue("trueFalseQuestions", questions || []);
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
                            const questions = form.getValues("trueFalseQuestions") || [];
                            form.setValue("trueFalseQuestions", [...questions, { statement: "", answer: true }]);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add True/False Question
                        </Button>
                      </div>
                    </TabsContent>

                    {/* MCQ Questions */}
                    <TabsContent value="mcq" className="space-y-4">
                      <div>
                        <FormLabel>MCQ Sample Questions</FormLabel>
                        <p className="text-sm text-gray-600 mb-3">Multiple choice questions to test comprehension</p>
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
                                      placeholder="e.g., Why does Anna wear a coat?"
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
                                      <Input placeholder="e.g., It is sunny" {...field} />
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
                                      <Input placeholder="e.g., It is cold" {...field} />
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
                                      <Input placeholder="e.g., It is raining" {...field} />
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
                                      <Input placeholder="e.g., It is bedtime" {...field} />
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
                    <BookOpen className="h-4 w-4" />
                    <span>Reading Passage</span>
                  </div>
                  {lesson.readingActivities && lesson.readingActivities.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Users className="h-4 w-4" />
                      <span>{lesson.readingActivities.length} reading activities</span>
                    </div>
                  )}
                  {lesson.comprehensionQuestions && lesson.comprehensionQuestions.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Target className="h-4 w-4" />
                      <span>{lesson.comprehensionQuestions.length} comprehension questions</span>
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

              {/* Reading Passage */}
              <div>
                <h3 className="font-semibold text-lg mb-3">📖 Passage</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <p className="text-gray-800 leading-relaxed flex-1">{selectedLesson.passage}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => speakText(selectedLesson.passage)}
                      className="h-8 w-8 p-0 hover:bg-blue-100 flex-shrink-0"
                      title="Listen to passage"
                    >
                      <Volume2 className="h-4 w-4 text-blue-600" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Reading Activities */}
              {selectedLesson.readingActivities && selectedLesson.readingActivities.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">👥 Reading Activities</h3>
                  <div className="space-y-3">
                    {selectedLesson.readingActivities.map((activity, index) => (
                      <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-yellow-700 border-yellow-300">
                            {activity.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Badge>
                        </div>
                        <p className="text-gray-700">{activity.instructions}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comprehension Questions */}
              {selectedLesson.comprehensionQuestions && selectedLesson.comprehensionQuestions.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">❓ Comprehension Questions (Oral & Written)</h3>
                  <div className="space-y-3">
                    {selectedLesson.comprehensionQuestions.map((question, index) => (
                      <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-start gap-2 mb-2">
                          <Badge variant="outline" className={
                            question.type === "direct" 
                              ? "text-green-700 border-green-300" 
                              : "text-purple-700 border-purple-300"
                          }>
                            {question.type === "direct" ? "Direct" : "Inferential"}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <p className="font-medium text-gray-800">{question.question}</p>
                          <p className="text-gray-700">
                            <span className="font-medium">Answer:</span> {question.answer}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* True/False Questions */}
              {selectedLesson.trueFalseQuestions && selectedLesson.trueFalseQuestions.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">✅ True or False</h3>
                  <div className="space-y-3">
                    {selectedLesson.trueFalseQuestions.map((question, index) => {
                      const hasAnswered = trueFalseAnswers.hasOwnProperty(index);
                      const isCorrect = trueFalseResults[index];
                      const selectedAnswer = trueFalseAnswers[index];

                      return (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <p className="font-medium mb-3">{index + 1}. {question.statement}</p>
                          <div className="space-y-2">
                            {[true, false].map((option) => {
                              const isSelected = selectedAnswer === option;
                              const isCorrectAnswer = question.answer === option;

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
                                  key={option.toString()}
                                  onClick={() => !hasAnswered && handleTrueFalseAnswer(index, option, question.answer)}
                                  disabled={hasAnswered}
                                  className={buttonClasses}
                                >
                                  <div className="flex items-center justify-between">
                                    <span>{option ? "True" : "False"}</span>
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
                              <div className="flex items-center gap-2">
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
                                <p className="text-sm text-gray-700 mt-2">
                                  The correct answer is: <strong>{question.answer ? "True" : "False"}</strong>
                                </p>
                              )}
                            </div>
                          )}

                          {!hasAnswered && (
                            <div className="mt-3 text-sm text-gray-500 italic">
                              Click True or False to see the answer
                            </div>
                          )}
                        </div>
                      );
                    })}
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