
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
  ArrowLeft, CheckCircle, AlertCircle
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
import { VocabularyLesson } from "@shared/schema";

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

// Schema for vocabulary lessons
const vocabularyLessonSchema = z.object({
  title: z.string().min(1, "Title is required"),
  objective: z.string().min(1, "Objective is required"),
  gradeLevel: z.enum(["grade1", "grade2", "grade3", "grade4", "grade5", "grade6"]),
  groupAWords: z.array(z.object({
    word: z.string().min(1, "Word is required"),
    definition: z.string().min(1, "Definition is required"),
    pronunciation: z.string().optional()
  })).min(1, "At least one Group A word is required"),
  groupBWords: z.array(z.object({
    word: z.string().min(1, "Word is required"),
    lookupInstruction: z.string().optional()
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

type VocabularyLessonForm = z.infer<typeof vocabularyLessonSchema>;

export default function VocabularyBuilding() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<VocabularyLesson | null>(null);
  const [editingLesson, setEditingLesson] = useState<VocabularyLesson | null>(null);
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, string>>({});
  const [mcqResults, setMcqResults] = useState<Record<number, boolean>>({});

  const form = useForm<VocabularyLessonForm>({
    resolver: zodResolver(vocabularyLessonSchema),
    defaultValues: {
      title: "",
      objective: "",
      gradeLevel: "grade1",
      groupAWords: [{ word: "", definition: "", pronunciation: "" }],
      groupBWords: [{ word: "", lookupInstruction: "" }],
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

  // Fetch vocabulary lessons
  const { data: lessons = [], isLoading } = useQuery<VocabularyLesson[]>({
    queryKey: ["/api/vocabulary-lessons"],
  });

  // Create lesson mutation
  const createLessonMutation = useMutation({
    mutationFn: async (lessonData: VocabularyLessonForm) => {
      console.log('Sending lesson data to API:', lessonData);
      try {
        const response = await apiRequest("POST", "/api/vocabulary-lessons", lessonData);
        console.log('API response:', response);
        return await response.json();
      } catch (error) {
        console.error('API request failed:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('Lesson created successfully:', data);
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-lessons"] });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      console.error('Create lesson error:', error);
    }
  });

  // Update lesson mutation
  const updateLessonMutation = useMutation({
    mutationFn: async ({ id, ...lessonData }: VocabularyLessonForm & { id: number }) => {
      console.log('Updating lesson with data:', lessonData);
      try {
        const response = await apiRequest("PATCH", `/api/vocabulary-lessons/${id}`, lessonData);
        console.log('Update API response:', response);
        return await response.json();
      } catch (error) {
        console.error('Update API request failed:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('Lesson updated successfully:', data);
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-lessons"] });
      setEditingLesson(null);
      form.reset();
    },
    onError: (error) => {
      console.error('Update lesson error:', error);
    }
  });

  // Delete lesson mutation
  const deleteLessonMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/vocabulary-lessons/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-lessons"] });
      setSelectedLesson(null);
    }
  });

  const handleSubmit = (data: VocabularyLessonForm) => {
    console.log('Form submitted with data:', data);
    
    // Clean up the data to ensure arrays are properly formatted
    const cleanedData = {
      ...data,
      groupAWords: data.groupAWords.filter(word => word.word.trim() !== ''),
      groupBWords: (data.groupBWords || []).filter(word => word.word.trim() !== ''),
      exampleSentences: (data.exampleSentences || []).filter(sentence => sentence.trim() !== ''),
      mcqQuestions: (data.mcqQuestions || []).filter(q => q.question.trim() !== '')
    };

    console.log('Cleaned data:', cleanedData);

    if (editingLesson) {
      updateLessonMutation.mutate({ ...cleanedData, id: editingLesson.id });
    } else {
      createLessonMutation.mutate(cleanedData);
    }
  };

  const startEdit = (lesson: VocabularyLesson) => {
    setEditingLesson(lesson);
    form.reset({
      title: lesson.title,
      objective: lesson.objective,
      gradeLevel: lesson.gradeLevel as any,
      groupAWords: lesson.groupAWords,
      groupBWords: lesson.groupBWords || [],
      exampleSentences: lesson.exampleSentences || [],
      mcqQuestions: lesson.mcqQuestions || [],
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
  const openLesson = (lesson: VocabularyLesson) => {
    setSelectedLesson(lesson);
    setMcqAnswers({});
    setMcqResults({});
  };

  if (!user) return null;

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <Button
            variant="ghost"
            onClick={() => setLocation("/primary-lessons/primary")}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Primary Modules
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Vocabulary Building</h1>
          <p className="text-gray-600">Create and manage vocabulary lessons for primary students</p>
        </div>
        {user.role === "teacher" && (
          <Button
            onClick={() => {
              console.log('Opening create dialog');
              setEditingLesson(null);
              form.reset({
                title: "",
                objective: "",
                gradeLevel: "grade1",
                groupAWords: [{ word: "", definition: "", pronunciation: "" }],
                groupBWords: [{ word: "", lookupInstruction: "" }],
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
              });
              setIsCreateDialogOpen(true);
            }}
            className="self-start md:self-auto"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Lesson
          </Button>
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
                    <span>Group A: {lesson.groupAWords.length} words</span>
                  </div>
                  {lesson.groupBWords && lesson.groupBWords.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Search className="h-4 w-4" />
                      <span>Group B: {lesson.groupBWords.length} words</span>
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
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Are you sure you want to delete this lesson?")) {
                          deleteLessonMutation.mutate(lesson.id);
                        }
                      }}
                      className="flex-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}

      {filteredLessons.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No vocabulary lessons found</h3>
          <p className="text-gray-500 mb-4">
            {user.role === "teacher" 
              ? "Create your first vocabulary lesson to get started." 
              : "No lessons have been created yet."}
          </p>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingLesson ? "Edit Vocabulary Lesson" : "Create New Vocabulary Lesson"}
            </DialogTitle>
            <DialogDescription>
              Create comprehensive vocabulary lessons with definitions, lookup exercises, and MCQ questions.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lesson Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Weather and Seasons Vocabulary" {...field} />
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
                        placeholder="Students will learn and apply 12 new vocabulary words related to weather and seasons..."
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Tabs defaultValue="groupA" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="groupA">Group A Words</TabsTrigger>
                  <TabsTrigger value="groupB">Group B Words</TabsTrigger>
                  <TabsTrigger value="examples">Example Sentences</TabsTrigger>
                  <TabsTrigger value="mcq">MCQ Questions</TabsTrigger>
                </TabsList>

                {/* Group A Words Tab */}
                <TabsContent value="groupA" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Group A - Definitions Provided</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const currentWords = form.getValues("groupAWords");
                        form.setValue("groupAWords", [...currentWords, { word: "", definition: "", pronunciation: "" }]);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Word
                    </Button>
                  </div>

                  {form.watch("groupAWords").map((_, index) => (
                    <Card key={index} className="p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-medium">Word {index + 1}</h4>
                          {form.watch("groupAWords").length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const currentWords = form.getValues("groupAWords");
                                currentWords.splice(index, 1);
                                form.setValue("groupAWords", currentWords);
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <FormField
                            control={form.control}
                            name={`groupAWords.${index}.word`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Word</FormLabel>
                                <FormControl>
                                  <Input placeholder="e.g., Sunny" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`groupAWords.${index}.pronunciation`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Pronunciation (Optional)</FormLabel>
                                <FormControl>
                                  <Input placeholder="e.g., /ˈsʌni/" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name={`groupAWords.${index}.definition`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Definition</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="When the sun is shining brightly and there are no clouds in the sky."
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </Card>
                  ))}
                </TabsContent>

                {/* Group B Words Tab */}
                <TabsContent value="groupB" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-medium">Group B - Dictionary Lookup</h3>
                      <p className="text-sm text-gray-600">Words for students to look up in dictionary</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const currentWords = form.getValues("groupBWords") || [];
                        form.setValue("groupBWords", [...currentWords, { word: "", lookupInstruction: "" }]);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Word
                    </Button>
                  </div>

                  {(form.watch("groupBWords") || []).map((_, index) => (
                    <Card key={index} className="p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-medium">Word {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const currentWords = form.getValues("groupBWords") || [];
                              currentWords.splice(index, 1);
                              form.setValue("groupBWords", currentWords);
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <FormField
                          control={form.control}
                          name={`groupBWords.${index}.word`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Word</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Snowy" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`groupBWords.${index}.lookupInstruction`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Special Instructions (Optional)</FormLabel>
                              <FormControl>
                                <Input placeholder="Any specific instructions for this word" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </Card>
                  ))}
                </TabsContent>

                {/* Example Sentences Tab */}
                <TabsContent value="examples" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Example Sentences</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const currentSentences = form.getValues("exampleSentences") || [];
                        form.setValue("exampleSentences", [...currentSentences, ""]);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Sentence
                    </Button>
                  </div>

                  {(form.watch("exampleSentences") || []).map((_, index) => (
                    <div key={index} className="flex gap-2">
                      <FormField
                        control={form.control}
                        name={`exampleSentences.${index}`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input 
                                placeholder="e.g., It is sunny today."
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const currentSentences = form.getValues("exampleSentences") || [];
                          currentSentences.splice(index, 1);
                          form.setValue("exampleSentences", currentSentences);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </TabsContent>

                {/* MCQ Questions Tab */}
                <TabsContent value="mcq" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">MCQ Questions</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const currentQuestions = form.getValues("mcqQuestions") || [];
                        form.setValue("mcqQuestions", [...currentQuestions, {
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
                      <Plus className="h-4 w-4 mr-1" />
                      Add Question
                    </Button>
                  </div>

                  {(form.watch("mcqQuestions") || []).map((_, index) => (
                    <Card key={index} className="p-4">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="font-medium">Question {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const currentQuestions = form.getValues("mcqQuestions") || [];
                              currentQuestions.splice(index, 1);
                              form.setValue("mcqQuestions", currentQuestions);
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        <FormField
                          control={form.control}
                          name={`mcqQuestions.${index}.question`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Question</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder='Which word means "water falling from the sky"?'
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <FormField
                            control={form.control}
                            name={`mcqQuestions.${index}.optionA`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Option A</FormLabel>
                                <FormControl>
                                  <Input placeholder="Snow" {...field} />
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
                                  <Input placeholder="Windy" {...field} />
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
                                  <Input placeholder="Rainy" {...field} />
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
                                  <Input placeholder="Sunny" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <FormField
                            control={form.control}
                            name={`mcqQuestions.${index}.correctAnswer`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Correct Answer</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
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
                                  <Input placeholder="Why this is the correct answer" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </Card>
                  ))}
                </TabsContent>
              </Tabs>

              <FormField
                control={form.control}
                name="instructions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Instructions</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any additional instructions for teachers or students..."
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
                    console.log('Cancel button clicked');
                    setIsCreateDialogOpen(false);
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createLessonMutation.isPending || updateLessonMutation.isPending}
                  onClick={(e) => {
                    console.log('Submit button clicked');
                    console.log('Form values at submit:', form.getValues());
                  }}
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

              {/* Group A Words */}
              <div>
                <h3 className="font-semibold text-lg mb-3">Key Vocabulary - Group A (Definitions Provided)</h3>
                <div className="space-y-3">
                  {selectedLesson.groupAWords && selectedLesson.groupAWords.map((wordItem, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-lg">{index + 1}. {wordItem.word}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => speakText(wordItem.word)}
                          className="h-6 w-6 p-0 hover:bg-blue-100"
                          title={`Listen to pronunciation of "${wordItem.word}"`}
                        >
                          <Volume2 className="h-3 w-3 text-blue-600" />
                        </Button>
                        {wordItem.pronunciation && (
                          <span className="text-sm text-gray-500 italic">{wordItem.pronunciation}</span>
                        )}
                      </div>
                      <p className="text-gray-700">{wordItem.definition}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Group B Words */}
              {selectedLesson.groupBWords && selectedLesson.groupBWords.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">🧾 Instruction for Group B</h3>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-3">
                    <p className="text-gray-800">
                      Look up the meaning of the following words in your dictionary or glossary. 
                      Write the definitions in your exercise books and make a sentence for each word:
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedLesson.groupBWords.map((wordItem, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="font-medium">{(selectedLesson.groupAWords?.length || 0) + index + 1}. {wordItem.word}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => speakText(wordItem.word)}
                          className="h-6 w-6 p-0 hover:bg-yellow-100"
                          title={`Listen to pronunciation of "${wordItem.word}"`}
                        >
                          <Volume2 className="h-3 w-3 text-yellow-600" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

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
                                // Before answering - neutral colors with hover
                                buttonClasses += "bg-gray-50 hover:bg-blue-50 border-gray-200 hover:border-blue-300";
                              } else {
                                // After answering - show results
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
