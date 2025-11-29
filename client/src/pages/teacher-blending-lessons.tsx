import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Edit, Eye, Trash2, Volume2, ChevronLeft, BookOpen } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertBlendingLessonSchema, insertBlendingItemSchema } from "@shared/schema";
import type { BlendingLesson, BlendingItem, InsertBlendingLesson, InsertBlendingItem } from "@shared/schema";

export default function TeacherBlendingLessons() {
  const [selectedLesson, setSelectedLesson] = useState<BlendingLesson | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const { toast } = useToast();

  // Fetch blending lessons
  const { data: lessons = [], isLoading } = useQuery<BlendingLesson[]>({
    queryKey: ['/api/blending-lessons'],
  });

  // Create lesson form
  const createForm = useForm<InsertBlendingLesson>({
    resolver: zodResolver(insertBlendingLessonSchema),
    defaultValues: {
      title: '',
      description: '',
      vowelSound: '',
      vowelPhonetic: '',
      gradeLevel: 'nursery'
    }
  });

  // Create lesson mutation
  const createLessonMutation = useMutation({
    mutationFn: (data: InsertBlendingLesson) => 
      apiRequest('POST', '/api/blending-lessons', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blending-lessons'] });
      setIsCreateDialogOpen(false);
      createForm.reset();
      toast({
        title: "Success",
        description: "Blending lesson created successfully"
      });
    },
    onError: (error) => {
      console.error('Create lesson error:', error);
      toast({
        title: "Error",
        description: "Failed to create blending lesson",
        variant: "destructive"
      });
    }
  });

  // Delete lesson mutation
  const deleteLessonMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest('DELETE', `/api/blending-lessons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blending-lessons'] });
      toast({
        title: "Success",
        description: "Blending lesson deleted successfully"
      });
    }
  });

  const handleCreateLesson = (data: InsertBlendingLesson) => {
    createLessonMutation.mutate(data);
  };

  const handleViewLesson = (lesson: BlendingLesson) => {
    setSelectedLesson(lesson);
    setIsViewDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading blending lessons...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="space-y-4">
        <Link href="/primary-lessons">
          <Button variant="ghost" size="sm" className="mb-2">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Primary Lessons
          </Button>
        </Link>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-blue-600" />
              Blending Vowels and Consonants - Teacher
            </h1>
            <p className="text-muted-foreground">
              Create structured lessons for teaching vowel and consonant blending
            </p>
          </div>

          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2 w-full sm:w-auto">
                <Plus className="h-4 w-4" />
                Create New Blending Lesson
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] sm:max-w-[600px]" aria-describedby="create-lesson-description">
              <DialogHeader>
                <DialogTitle>Create New Blending Lesson</DialogTitle>
                <p id="create-lesson-description" className="text-sm text-muted-foreground">
                  Create a structured lesson for teaching specific vowel blending combinations
                </p>
              </DialogHeader>
              <Form {...createForm}>
                <form onSubmit={createForm.handleSubmit(handleCreateLesson)} className="space-y-4">
                  {Object.keys(createForm.formState.errors).length > 0 && (
                    <div className="text-red-500 text-sm">
                      Form errors: {JSON.stringify(createForm.formState.errors)}
                    </div>
                  )}
                  <FormField
                    control={createForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lesson Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Letter 'A' Blending" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={createForm.control}
                      name="vowelSound"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vowel Sound</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., a" maxLength={2} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={createForm.control}
                      name="vowelPhonetic"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phonetic Notation</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., /æ/" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={createForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe what students will learn in this lesson"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={createForm.control}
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
                            <SelectItem value="nursery">Nursery</SelectItem>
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

                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createLessonMutation.isPending}>
                      {createLessonMutation.isPending ? "Creating..." : "Create Lesson"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {lessons.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-muted-foreground mb-4">
              No blending lessons created yet
            </div>
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              className="flex items-center gap-2 mx-auto"
            >
              <Plus className="h-4 w-4" />
              Create Your First Blending Lesson
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lessons.map((lesson) => (
            <Card key={lesson.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-lg font-bold">
                    {lesson.vowelSound}
                  </span>
                  {lesson.title}
                </CardTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="capitalize">{lesson.gradeLevel}</span>
                  <span>•</span>
                  <span className="font-mono">{lesson.vowelSound} = {lesson.vowelPhonetic}</span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {lesson.description || "No description provided"}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">
                    {new Date(lesson.createdAt || "").toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewLesson(lesson)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteLessonMutation.mutate(lesson.id)}
                      disabled={deleteLessonMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View/Edit Lesson Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-[1000px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-xl font-bold">
                  {selectedLesson?.vowelSound} = {selectedLesson?.vowelPhonetic}
                </span>
                <span className="text-lg sm:text-xl">{selectedLesson?.title}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsViewDialogOpen(false)}
                className="w-full sm:w-auto"
              >
                Close
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedLesson && (
            <TeacherBlendingLessonManager lessonId={selectedLesson.id} lesson={selectedLesson} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Component for managing blending items within a lesson (teacher interface)
function TeacherBlendingLessonManager({ lessonId, lesson }: { lessonId: number; lesson: BlendingLesson }) {
  const [isAddItemDialogOpen, setIsAddItemDialogOpen] = useState(false);
  const [quickAddMode, setQuickAddMode] = useState(false);
  const [quickItems, setQuickItems] = useState<string>('');
  const { toast } = useToast();

  // Fetch blending items for this lesson
  const { data: items = [], isLoading } = useQuery<BlendingItem[]>({
    queryKey: [`/api/blending-lessons/${lessonId}/items`],
  });

  // Add item form
  const addItemForm = useForm<InsertBlendingItem>({
    resolver: zodResolver(insertBlendingItemSchema),
    defaultValues: {
      lessonId,
      firstLetter: lesson.vowelSound,
      secondLetter: '',
      blendedResult: '',
      phonetic: '',
      category: 'possible',
      orderNumber: 1
    }
  });

  // Create item mutation
  const createItemMutation = useMutation({
    mutationFn: (data: InsertBlendingItem) =>
      apiRequest('POST', '/api/blending-items', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/blending-lessons/${lessonId}/items`] });
      setIsAddItemDialogOpen(false);
      addItemForm.reset();
      toast({
        title: "Success",
        description: "Blending item added successfully"
      });
    },
    onError: (error) => {
      console.error('Create item error:', error);
      toast({
        title: "Error",
        description: "Failed to create blending item",
        variant: "destructive"
      });
    }
  });

  // Bulk create items mutation
  const bulkCreateMutation = useMutation({
    mutationFn: (items: InsertBlendingItem[]) =>
      apiRequest('POST', '/api/blending-items/bulk', { items }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/blending-lessons/${lessonId}/items`] });
      setQuickItems('');
      setQuickAddMode(false);
      toast({
        title: "Success", 
        description: "Multiple blending items added successfully"
      });
    }
  });

  // Delete item mutation
  const deleteItemMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest('DELETE', `/api/blending-items/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/blending-lessons/${lessonId}/items`] });
      toast({
        title: "Success",
        description: "Blending item deleted successfully"
      });
    }
  });

  const handleAddItem = (data: InsertBlendingItem) => {
    console.log('Form data for adding item:', data);
    console.log('Final data being sent:', { ...data, lessonId });
    createItemMutation.mutate({ ...data, lessonId });
  };

  const handleQuickAdd = () => {
    const lines = quickItems.split('\n').filter(line => line.trim());
    const itemsToCreate: InsertBlendingItem[] = [];

    lines.forEach((line, index) => {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 3) {
        const secondLetter = parts[0];
        const category = parts[1].toLowerCase() === 'impossible' ? 'impossible' : 'possible';
        const blendedResult = parts[2];
        const phonetic = parts[3] || '';

        itemsToCreate.push({
          lessonId,
          firstLetter: lesson.vowelSound,
          secondLetter,
          blendedResult,
          phonetic,
          category,
          orderNumber: index + 1
        });
      }
    });

    if (itemsToCreate.length > 0) {
      bulkCreateMutation.mutate(itemsToCreate);
    }
  };

  const speakBlending = (blendedResult: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(blendedResult);
      utterance.rate = 0.8;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const possibleItems = items.filter(item => item.category === 'possible');
  const impossibleItems = items.filter(item => item.category === 'impossible');

  return (
    <div className="space-y-6">
      {/* Lesson Overview */}
      <div className="text-center p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
        <h3 className="text-2xl font-bold mb-2">
          {lesson.vowelSound} = {lesson.vowelPhonetic}
        </h3>
        <p className="text-muted-foreground">
          Teaching {lesson.vowelSound} sound blending combinations
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h3 className="text-lg font-semibold">Blending Exercises</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setQuickAddMode(!quickAddMode)}
            className="w-full sm:w-auto"
          >
            {quickAddMode ? 'Single Add' : 'Quick Add Multiple'}
          </Button>
          <Dialog open={isAddItemDialogOpen} onOpenChange={setIsAddItemDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Exercise
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add Blending Exercise</DialogTitle>
              </DialogHeader>
              <Form {...addItemForm}>
                <form onSubmit={addItemForm.handleSubmit(handleAddItem)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={addItemForm.control}
                      name="firstLetter"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Letter</FormLabel>
                          <FormControl>
                            <Input {...field} disabled />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={addItemForm.control}
                      name="secondLetter"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Second Letter</FormLabel>
                          <FormControl>
                            <Input placeholder="s" maxLength={1} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={addItemForm.control}
                    name="blendedResult"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Blended Result</FormLabel>
                        <FormControl>
                          <Input placeholder="as" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={addItemForm.control}
                    name="phonetic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phonetic Pronunciation (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="/æz/" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={addItemForm.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="possible">Possible Word</SelectItem>
                            <SelectItem value="impossible">Impossible Word</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsAddItemDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createItemMutation.isPending}>
                      {createItemMutation.isPending ? "Adding..." : "Add Exercise"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Add Mode */}
      {quickAddMode && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Add Multiple Exercises</CardTitle>
            <p className="text-sm text-muted-foreground">
              Add multiple exercises at once. Format: "secondLetter category blendedResult phonetic"
              <br />
              Example: "m possible am /æm/"
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="m possible am /æm/
s possible as /æs/
d possible ad /æd/
b impossible ab
v impossible av"
              value={quickItems}
              onChange={(e) => setQuickItems(e.target.value)}
              rows={6}
            />
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setQuickAddMode(false)}>
                Cancel
              </Button>
              <Button onClick={handleQuickAdd} disabled={bulkCreateMutation.isPending}>
                {bulkCreateMutation.isPending ? "Adding..." : "Add All Exercises"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-center py-4">Loading exercises...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Possible Words Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-green-700">✓ Possible Words</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {possibleItems.length === 0 ? (
                <p className="text-muted-foreground text-sm">No possible words added yet</p>
              ) : (
                possibleItems.map((item) => (
                  <div key={item.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 border rounded-lg gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 gap-1 sm:gap-0">
                      <span className="font-mono text-lg">
                        {item.firstLetter} + {item.secondLetter} = {item.blendedResult}
                      </span>
                      {item.phonetic && (
                        <span className="text-muted-foreground">({item.phonetic})</span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 justify-start sm:justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => speakBlending(item.blendedResult)}
                      >
                        <Volume2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteItemMutation.mutate(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Impossible Words Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-red-700">✗ Impossible Words</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {impossibleItems.length === 0 ? (
                <p className="text-muted-foreground text-sm">No impossible words added yet</p>
              ) : (
                impossibleItems.map((item) => (
                  <div key={item.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 border rounded-lg gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 gap-1 sm:gap-0">
                      <span className="font-mono text-lg">
                        {item.firstLetter} + {item.secondLetter} = {item.blendedResult}
                      </span>
                      {item.phonetic && (
                        <span className="text-muted-foreground">({item.phonetic})</span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 justify-start sm:justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => speakBlending(item.blendedResult)}
                      >
                        <Volume2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteItemMutation.mutate(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}