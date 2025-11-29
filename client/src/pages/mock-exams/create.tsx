import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Redirect, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMockExamSchema, type Question } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, Plus, Save } from "lucide-react";

const syllabuses = ["WAEC", "NECO", "JAMB"];
const subjects = ["Mathematics", "English Language", "Chemistry", "Physics", "Biology", "Geography", "Economics"];

export default function CreateMockExam() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);

  if (!user || user.role !== "teacher") {
    return <Redirect to="/" />;
  }

  const form = useForm({
    resolver: zodResolver(insertMockExamSchema),
    defaultValues: {
      title: "",
      description: "",
      syllabus: "WAEC",
      subject: "Mathematics",
      teacherId: user.id,
      year: new Date().getFullYear()
    }
  });

  const { data: questions = [] } = useQuery<Question[]>({
    queryKey: ["/api/questions"],
    onSuccess: (data) => {
      console.log("Fetched questions from Question Bank:", data);
    }
  });

  const createExamMutation = useMutation({
    mutationFn: async (data: any) => {
      try {
        const res = await apiRequest("POST", "/api/mock-exams", {
          ...data,
          questions: selectedQuestions.map((q, index) => ({
            questionId: q.id,
            orderNumber: index + 1,
            marks: 1
          }))
        });
        if (!res.ok) {
          const error = await res.text();
          throw new Error(error || "Failed to create exam");
        }
        return await res.json();
      } catch (error) {
        console.error("Error creating exam:", error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mock-exams"] });
      toast({
        title: "Success",
        description: "Mock exam created successfully",
      });
      navigate("/mock-exams");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const onSubmit = async (data: any) => {
    if (selectedQuestions.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one question",
        variant: "destructive",
      });
      return;
    }

    try {
      await createExamMutation.mutateAsync(data);
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const filteredQuestions = questions.filter(q =>
    q.syllabus === form.watch("syllabus") &&
    q.subject === form.watch("subject")
  );

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-4 md:p-8 pt-16 md:pt-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <Card className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-0 mb-6">
                  <div>
                    <h1 className="text-2xl font-semibold">Create Mock Exam</h1>
                    <p className="text-muted-foreground mt-2">Set up a new mock exam with questions from the question bank</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/mock-exams")}
                  >
                    Cancel
                  </Button>
                </div>
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Exam Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter exam title" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter exam description"
                            className="resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="syllabus"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Syllabus</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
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
                          <FormLabel>Subject</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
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
                  </div>
                </div>
              </Card>

              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Select Questions</h2>
                <p className="text-sm text-muted-foreground">
                  Choose questions from the question bank. Questions are filtered based on selected syllabus and subject.
                </p>

                <div className="space-y-4">
                  {filteredQuestions.map((question) => (
                    <Card
                      key={question.id}
                      className={`p-4 cursor-pointer transition-colors ${
                        selectedQuestions.includes(question)
                          ? "border-primary bg-primary/5"
                          : "hover:border-primary/50"
                        }`}
                      onClick={() => {
                        if (selectedQuestions.includes(question)) {
                          setSelectedQuestions(prev => prev.filter(q => q.id !== question.id));
                        } else {
                          setSelectedQuestions(prev => [...prev, question]);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium">{question.question}</p>
                          <p className="text-sm text-muted-foreground mt-2">
                            {question.year} • {question.syllabus}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant={selectedQuestions.includes(question) ? "default" : "outline"}
                          size="icon"
                          className="ml-4"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (selectedQuestions.includes(question)) {
                              setSelectedQuestions(prev => prev.filter(q => q.id !== question.id));
                            } else {
                              setSelectedQuestions(prev => [...prev, question]);
                            }
                          }}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}

                  {filteredQuestions.length === 0 && (
                    <Card className="p-8 text-center">
                      <p className="text-muted-foreground">
                        No questions found for the selected syllabus and subject.
                        Add questions in the Question Bank first.
                      </p>
                    </Card>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-4">
                <Button
                  type="submit"
                  disabled={createExamMutation.isPending || selectedQuestions.length === 0}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {createExamMutation.isPending ? "Creating..." : "Create Exam"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </main>
    </div>
  );
}