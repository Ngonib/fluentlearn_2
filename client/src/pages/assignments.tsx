import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Assignment, insertAssignmentSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle, Loader2 } from "lucide-react";

const gradeLevels = {
  "Nursery and Primary": ["nursery", "grade1", "grade2", "grade3", "grade4", "grade5", "grade6"],
  "Secondary": ["grade7", "grade8", "grade9", "grade10", "grade11", "grade12"]
};

export default function Assignments() {
  const { user } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);

  const { data: assignments = [], isLoading } = useQuery<Assignment[]>({
    queryKey: ["/api/assignments"],
  });

  const createAssignmentMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/assignments", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assignments"] });
      setDialogOpen(false);
    },
  });

  const getGradeDisplayName = (grade: string) => {
    if (grade === "nursery") return "Nursery";
    const num = grade.replace("grade", "");
    return `Grade ${num}`;
  };

  return (
    <div className="flex h-screen">
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Assignments</h1>
          {user?.role === "teacher" && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Assignment
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Assignment</DialogTitle>
                </DialogHeader>
                <AssignmentForm onSubmit={(data) => createAssignmentMutation.mutate(data)} />
              </DialogContent>
            </Dialog>
          )}
        </div>

        <Tabs defaultValue="Nursery and Primary">
          <TabsList>
            <TabsTrigger value="Nursery and Primary">Nursery and Primary</TabsTrigger>
            <TabsTrigger value="Secondary">Secondary</TabsTrigger>
          </TabsList>

          {Object.entries(gradeLevels).map(([level, grades]) => (
            <TabsContent key={level} value={level}>
              <div className="grid gap-6">
                {grades.map((grade) => {
                  const gradeAssignments = assignments.filter(
                    (a) => a.gradeLevel === grade
                  );

                  if (gradeAssignments.length === 0) return null;

                  return (
                    <div key={grade}>
                      <h2 className="text-xl font-semibold mb-4">
                        {getGradeDisplayName(grade)}
                      </h2>
                      <div className="grid gap-4">
                        {gradeAssignments.map((assignment) => (
                          <Card key={assignment.id}>
                            <CardHeader>
                              <CardTitle>{assignment.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-4">
                                <div>
                                  <h3 className="font-medium mb-2">Content:</h3>
                                  <p className="text-gray-600">{assignment.content}</p>
                                </div>
                                <div>
                                  <h3 className="font-medium mb-2">Solution:</h3>
                                  <p className="text-gray-600">{assignment.solution}</p>
                                </div>
                                {assignment.resources && assignment.resources.length > 0 && (
                                  <div>
                                    <h3 className="font-medium mb-2">Resources:</h3>
                                    <ul className="list-disc list-inside">
                                      {assignment.resources.map((resource, i) => (
                                        <li key={i} className="text-blue-500 hover:underline">
                                          <a href={resource} target="_blank" rel="noopener noreferrer">
                                            Resource {i + 1}
                                          </a>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}

function AssignmentForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const form = useForm({
    resolver: zodResolver(insertAssignmentSchema),
    defaultValues: {
      title: "",
      content: "",
      solution: "",
      gradeLevel: "grade1",
      resources: []
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <Textarea {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="solution"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Solution</FormLabel>
              <FormControl>
                <Textarea {...field} />
              </FormControl>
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
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nursery">Nursery</SelectItem>
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i + 1} value={`grade${i + 1}`}>
                      Grade {i + 1}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">Add Assignment</Button>
      </form>
    </Form>
  );
}
