import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Mic } from "lucide-react";
import type { OralEnglishQuestion } from "@shared/schema";
import { useLocation } from "wouter";
import { z } from "zod";

// Validation schema for inserting questions
const insertOralEnglishQuestionSchema = z.object({
  questionText: z.string().min(10, "Question text must be at least 10 characters"),
  optionI: z.string().min(1, "Option I is required"),
  optionII: z.string().min(1, "Option II is required"),
  optionIII: z.string().min(1, "Option III is required"),
  optionIV: z.string().min(1, "Option IV is required"),
  optionV: z.string().min(1, "Option V is required"),
  correctAnswer: z.enum(["i", "ii", "iii", "iv", "v"]),
  topic: z.enum(["Vowels", "Consonants", "Clusters", "Rhyme", "Stress", "Emphatic Stress", "Vowel and Consonant"]),
  curriculum: z.enum(["WAEC", "NECO"]),
  examYear: z.number().min(1990, "Year must be at least 1990").max(2030, "Year must be at most 2030"),
  examDiet: z.enum(["May Diet", "November Diet"]),
  // Added fields for Vowel topic
  referenceWord: z.string().optional(),
  underlinedLetters: z.string().optional(),
  referenceAudioUrl: z.string().optional(),
  // Added detailedAnswer field
  detailedAnswer: z.string().optional(),
  createdBy: z.number(),
});

// Validation schema for updating questions (includes id)
const updateOralEnglishQuestionSchema = insertOralEnglishQuestionSchema.extend({
  id: z.number(),
});

// Schema for form submissions, excluding metadata
const formQuestionSchema = insertOralEnglishQuestionSchema.omit({
  createdBy: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  detailedAnswer: z.string().optional().nullable(),
});


export default function OralEnglishTeacher() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<OralEnglishQuestion | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const [selectedTopic, setSelectedTopic] = useState<string>("");


  // Redirect non-admin users
  useEffect(() => {
    if (user && user.role !== "master_admin" && user.role !== "teacher") {
      setLocation("/oral-english/student");
    }
  }, [user, setLocation]);

  // Fetch questions with pagination
  const { data: questionsData, isLoading } = useQuery({
    queryKey: ["/api/oral-english/questions", currentPage],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/oral-english/questions?page=${currentPage}&limit=${itemsPerPage}`);
      return await res.json();
    },
  });

  const questions = questionsData?.questions || [];
  const pagination = questionsData?.pagination || { page: 1, totalPages: 1, total: 0 };

  // Form for adding questions
  const createForm = useForm<z.infer<typeof insertOralEnglishQuestionSchema>>({
    resolver: zodResolver(insertOralEnglishQuestionSchema),
    defaultValues: {
      questionText: "",
      optionI: "",
      optionII: "",
      optionIII: "",
      optionIV: "",
      optionV: "",
      correctAnswer: "i",
      topic: "Vowels",
      curriculum: "WAEC",
      examYear: new Date().getFullYear(),
      examDiet: "May Diet" as const,
      referenceWord: "",
      underlinedLetters: "",
      referenceAudioUrl: "",
      detailedAnswer: undefined,
      createdBy: user?.id
    }
  });

  // Watch for topic changes
  const watchedTopic = createForm.watch("topic");

  useEffect(() => {
    setSelectedTopic(watchedTopic);
  }, [watchedTopic]);


  // Form for editing questions
  const editForm = useForm<z.infer<typeof updateOralEnglishQuestionSchema>>({
    resolver: zodResolver(updateOralEnglishQuestionSchema),
  });

  // Create question mutation
  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertOralEnglishQuestionSchema>) => {
      const res = await apiRequest("POST", "/api/oral-english/questions", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/oral-english/questions"] });
      setIsAddDialogOpen(false);
      createForm.reset();
      toast({
        title: "Success",
        description: "Question created successfully",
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

  // Update question mutation
  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof updateOralEnglishQuestionSchema>) => {
      const res = await apiRequest("PUT", `/api/oral-english/questions/${data.id}`, data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/oral-english/questions"] });
      setIsEditDialogOpen(false);
      setSelectedQuestion(null);
      toast({
        title: "Success",
        description: "Question updated successfully",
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

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/oral-english/questions/${id}`);
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ message: "Failed to delete question" }));
        throw new Error(errorData.message || "Failed to delete question");
      }
    },
    onSuccess: () => {
      // Invalidate with exact query key match
      queryClient.invalidateQueries({ 
        queryKey: ["/api/oral-english/questions", currentPage],
        exact: false 
      });
      setIsDeleteDialogOpen(false);
      setSelectedQuestion(null);
      toast({
        title: "Success",
        description: "Question has been deleted successfully.",
      });
    },
    onError: (error: Error) => {
      setIsDeleteDialogOpen(false);
      toast({
        title: "Error",
        description: error.message || "Failed to delete question. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (question: OralEnglishQuestion) => {
    setSelectedQuestion(question);
    console.log("Editing question - detailedAnswer value:", question.detailedAnswer);
    editForm.reset({
      id: question.id,
      questionText: question.questionText,
      optionI: question.optionI,
      optionII: question.optionII,
      optionIII: question.optionIII,
      optionIV: question.optionIV,
      optionV: question.optionV,
      correctAnswer: question.correctAnswer,
      topic: question.topic,
      curriculum: question.curriculum,
      examYear: question.examYear,
      examDiet: question.examDiet,
      referenceWord: question.referenceWord || "",
      underlinedLetters: question.underlinedLetters || "",
      referenceAudioUrl: question.referenceAudioUrl || "",
      detailedAnswer: question.detailedAnswer ?? "",
      createdBy: question.createdBy,
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (question: OralEnglishQuestion) => {
    setSelectedQuestion(question);
    setIsDeleteDialogOpen(true);
  };

  const onAddSubmit = (data: z.infer<typeof insertOralEnglishQuestionSchema>) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data: z.infer<typeof updateOralEnglishQuestionSchema>) => {
    console.log("=== EDIT FORM SUBMISSION DEBUG ===");
    console.log("Full form data:", data);
    console.log("detailedAnswer value:", data.detailedAnswer);
    console.log("detailedAnswer type:", typeof data.detailedAnswer);
    console.log("detailedAnswer length:", data.detailedAnswer?.length);
    console.log("detailedAnswer is null?", data.detailedAnswer === null);
    console.log("detailedAnswer is undefined?", data.detailedAnswer === undefined);
    console.log("detailedAnswer is empty string?", data.detailedAnswer === "");
    updateMutation.mutate(data);
  };

  if (!user) return null;
  if (user.role !== "master_admin" && user.role !== "teacher") return null;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          <Mic className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">Oral English Question Bank</h1>
        </div>
        <p className="text-sm sm:text-base text-gray-600">Manage WAEC and NECO oral English practice questions</p>
      </div>

      {/* Add Question Button */}
      <div className="mb-6">
        <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2 w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Add New Question
        </Button>
      </div>

      {/* Questions Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Questions ({pagination.total})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-6">
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : questions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No questions found. Add your first question!</div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="block md:hidden">
                {questions.map((question: OralEnglishQuestion) => (
                  <div key={question.id} className="border-b last:border-b-0 p-4">
                    <div className="space-y-2">
                      <div className="font-medium text-sm line-clamp-2">
                        {question.questionText}
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">
                          {question.topic}
                        </span>
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {question.curriculum}
                        </span>
                        <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded">
                          {question.examYear}
                        </span>
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                          {question.examDiet}
                        </span>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(question)}
                          className="flex-1"
                        >
                          <Pencil className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(question)}
                          className="flex-1"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[200px]">Question</TableHead>
                      <TableHead className="min-w-[120px]">Topic</TableHead>
                      <TableHead className="min-w-[100px]">Curriculum</TableHead>
                      <TableHead className="min-w-[80px]">Year</TableHead>
                      <TableHead className="min-w-[120px]">Diet</TableHead>
                      <TableHead className="text-right min-w-[120px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {questions.map((question: OralEnglishQuestion) => (
                      <TableRow key={question.id}>
                        <TableCell className="font-medium">
                          {question.questionText.length > 100
                            ? question.questionText.substring(0, 100) + "..."
                            : question.questionText}
                        </TableCell>
                        <TableCell>{question.topic}</TableCell>
                        <TableCell>{question.curriculum}</TableCell>
                        <TableCell>{question.examYear}</TableCell>
                        <TableCell>{question.examDiet}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(question)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDelete(question)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 px-4 sm:px-0">
                  <div className="text-sm text-gray-600 order-2 sm:order-1">
                    Page {pagination.page} of {pagination.totalPages}
                  </div>
                  <div className="flex gap-2 order-1 sm:order-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="hidden sm:inline ml-1">Previous</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                      disabled={currentPage === pagination.totalPages}
                    >
                      <span className="hidden sm:inline mr-1">Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Add Question Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Question</DialogTitle>
          </DialogHeader>
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(onAddSubmit)} className="space-y-4">
              <FormField
                control={createForm.control}
                name="questionText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Question Text *</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Enter the question" rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Show Reference Word fields only for Vowel questions */}
              {selectedTopic === "Vowels" && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={createForm.control}
                      name="referenceWord"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reference Word</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Seat"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={createForm.control}
                      name="underlinedLetters"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Underlined Letters</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., ea"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={createForm.control}
                    name="referenceAudioUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reference Audio URL (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="URL to audio file"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={createForm.control}
                  name="optionI"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option I *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option I" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="optionII"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option II *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option II" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="optionIII"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option III *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option III" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="optionIV"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option IV *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option IV" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="optionV"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option V *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option V" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={createForm.control}
                name="correctAnswer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correct Answer *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-wrap gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="i" id="add-i" />
                          <label htmlFor="add-i">Option I</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="ii" id="add-ii" />
                          <label htmlFor="add-ii">Option II</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="iii" id="add-iii" />
                          <label htmlFor="add-iii">Option III</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="iv" id="add-iv" />
                          <label htmlFor="add-iv">Option IV</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="v" id="add-v" />
                          <label htmlFor="add-v">Option V</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Detailed Answer field */}
              <FormField
                control={createForm.control}
                name="detailedAnswer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Detailed Answer (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Provide a detailed explanation of why this is the correct answer..."
                        className="min-h-[100px] resize-none"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value || "")}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={createForm.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select topic" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Vowels">Vowels</SelectItem>
                          <SelectItem value="Consonants">Consonants</SelectItem>
                          <SelectItem value="Clusters">Clusters</SelectItem>
                          <SelectItem value="Rhyme">Rhyme</SelectItem>
                          <SelectItem value="Stress">Stress</SelectItem>
                          <SelectItem value="Emphatic Stress">Emphatic Stress</SelectItem>
                          <SelectItem value="Vowel and Consonant">Vowel and Consonant</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="curriculum"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Curriculum *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select curriculum" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="WAEC">WAEC</SelectItem>
                          <SelectItem value="NECO">NECO</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="examYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exam Year *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={e => field.onChange(parseInt(e.target.value))}
                          placeholder="e.g., 2024"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="examDiet"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exam Diet *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select diet" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="May Diet">May Diet</SelectItem>
                          <SelectItem value="November Diet">November Diet</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Create Question"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Question Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Question</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="questionText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Question Text *</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Enter the question" rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Conditionally show Vowel-specific fields */}
              {editForm.watch("topic") === "Vowels" && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={editForm.control}
                      name="referenceWord"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reference Word</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Seat"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={editForm.control}
                      name="underlinedLetters"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Underlined Letters</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., ea"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={editForm.control}
                    name="referenceAudioUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reference Audio URL (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="URL to audio file"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="optionI"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option I *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option I" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="optionII"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option II *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option II" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="optionIII"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option III *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option III" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="optionIV"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option IV *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option IV" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="optionV"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Option V *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Option V" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={editForm.control}
                name="correctAnswer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correct Answer *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-wrap gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="i" id="edit-i" />
                          <label htmlFor="edit-i">Option I</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="ii" id="edit-ii" />
                          <label htmlFor="edit-ii">Option II</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="iii" id="edit-iii" />
                          <label htmlFor="edit-iii">Option III</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="iv" id="edit-iv" />
                          <label htmlFor="edit-iv">Option IV</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="v" id="edit-v" />
                          <label htmlFor="edit-v">Option V</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Detailed Answer field */}
              <FormField
                control={editForm.control}
                name="detailedAnswer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Detailed Answer (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Provide a detailed explanation of why this is the correct answer..."
                        className="min-h-[100px] resize-none"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value || "")}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? "Updating..." : "Update Question"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the question from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedQuestion(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedQuestion && deleteMutation.mutate(selectedQuestion.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}