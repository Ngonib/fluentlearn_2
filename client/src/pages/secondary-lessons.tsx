import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { SecondaryLesson, insertSecondaryLessonSchema } from "@shared/schema";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { 
  PlusCircle, Loader2, ChevronLeft, ChevronRight, Volume2, 
  Filter, BookOpen, FileText, Pencil, Trash2, X, Plus, Search,
  Lightbulb, ChevronDown, Bookmark
} from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import PhoneticSymbolToolbar from "@/components/PhoneticSymbolToolbar";
import CompactPhoneticSymbolSelector from "@/components/CompactPhoneticSymbolSelector";
import HtmlContent from "@/components/HtmlContent";
import SimpleRichTextEditor from "@/components/SimpleRichTextEditor";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const gradeLevels = ["jss1", "jss2", "jss3", "ss1", "ss2", "ss3"];

// Helper function for grade level display that can be used by all components
const getGradeDisplayName = (grade: string) => {
  if (grade.startsWith("jss")) {
    return `JSS ${grade.replace("jss", "")}`;
  } else if (grade.startsWith("ss")) {
    return `SS ${grade.replace("ss", "")}`;
  }
  return grade;
};

const subjects = [
  "Mathematics",
  "English Language",
  "Oral English",
  "Physics",
  "Chemistry",
  "Biology",
  "Literature",
  "Geography",
  "Economics",
  "History"
];

// Function to speak text using Web Speech API
function speakText(text: string) {
  if (!text) {
    console.log("Text is empty, cannot speak");
    return;
  }
  
  console.log("Attempting to speak:", text);

  // Check if the browser supports speech synthesis
  if ('speechSynthesis' in window) {
    console.log("Speech synthesis is supported");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8; // Slightly slower rate for clearer pronunciation
    
    utterance.onstart = () => {
      console.log("Speech started");
    };
    
    utterance.onend = () => {
      console.log("Speech ended");
    };
    
    utterance.onerror = (event) => {
      console.error("Speech error:", event);
    };
    
    window.speechSynthesis.speak(utterance);
    console.log("Speech requested");
  } else {
    console.log("Speech synthesis is not supported in this browser");
  }
}

// Function to parse phonetic data from formatted text
function parsePhoneticData(text: string): { word: string, pronunciation: string }[] {
  if (!text) return [];

  const lines = text.split('\n');
  const result: { word: string, pronunciation: string }[] = [];
  let currentWord = '';
  let currentPronunciation = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.startsWith('Word')) {
      currentWord = line.substring(line.indexOf(':') + 1).trim();
    } else if (line.startsWith('Pronunciation')) {
      currentPronunciation = line.substring(line.indexOf(':') + 1).trim();

      // If we have both a word and pronunciation, add them to the result
      if (currentWord && currentPronunciation) {
        result.push({
          word: currentWord,
          pronunciation: currentPronunciation
        });

        // Reset for the next pair
        currentWord = '';
        currentPronunciation = '';
      }
    }
  }

  return result;
}

function LessonForm({ onSubmit, defaultValues }: { 
  onSubmit: (data: any) => void;
  defaultValues?: SecondaryLesson;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [isOralEnglish, setIsOralEnglish] = useState(false);
  const totalPages = 2; // Now we have 2 pages: Classwork and Assignment

  // States to track which input is active for symbol insertion
  const [activeClassworkIndex, setActiveClassworkIndex] = useState(0);
  const [activeAssignmentIndex, setActiveAssignmentIndex] = useState(0);

  // For storing classwork words (page 1) - initialize with just one empty word
  const [classworkWords, setClassworkWords] = useState<Array<{word: string, pronunciation: string}>>([
    { word: "", pronunciation: "" }
  ]);

  // For storing assignment words (page 2) - initialize with just one empty word
  const [assignmentWords, setAssignmentWords] = useState<Array<{word: string, pronunciation: string}>>([
    { word: "", pronunciation: "" }
  ]);

  // Function to add a new classwork word
  const addClassworkWord = () => {
    setClassworkWords([...classworkWords, { word: "", pronunciation: "" }]);
  };

  // Function to add a new assignment word
  const addAssignmentWord = () => {
    setAssignmentWords([...assignmentWords, { word: "", pronunciation: "" }]);
  };

  // Function to remove a classwork word
  const removeClassworkWord = (index: number) => {
    if (classworkWords.length > 1) {
      const updated = [...classworkWords];
      updated.splice(index, 1);
      setClassworkWords(updated);
    }
  };

  // Function to remove an assignment word
  const removeAssignmentWord = (index: number) => {
    if (assignmentWords.length > 1) {
      const updated = [...assignmentWords];
      updated.splice(index, 1);
      setAssignmentWords(updated);
    }
  };

  // Initialize form with defaultValues if provided (for editing) or empty values (for creating)
  const form = useForm({
    resolver: zodResolver(insertSecondaryLessonSchema),
    defaultValues: defaultValues ? {
      ...defaultValues,
      // Ensure resources is an array even if null in database
      resources: defaultValues.resources || [],
      // Initialize the instruction fields if they're null
      classworkInstructions: defaultValues.classworkInstructions || "",
      assignmentInstructions: defaultValues.assignmentInstructions || "",
      // Initialize the written alphabet fields if editing an existing lesson
      writtenAlphabet: defaultValues.writtenAlphabet || "",
      soundProduced: defaultValues.soundProduced || ""
    } : {
      title: "",
      content: "",
      question: "",
      answer: "",
      instructions: "",
      classworkInstructions: "",
      assignmentInstructions: "",
      classwork: "",
      assignment: "",
      chapter: "",
      gradeLevel: "jss1",
      subject: "Mathematics",
      resources: [],
      teacherId: user?.id,
      // Add the new fields with empty values
      writtenAlphabet: "",
      soundProduced: ""
    }
  });

  // Placeholder for content field when it's an Oral English lesson
  const setPlaceholderContent = () => {
    if (isOralEnglish) {
      // Set a placeholder for content since we're not using it anymore
      form.setValue('content', 'Oral English pronunciation practice');
    }
  };

  // Update classwork field with formatted classwork words
  const formatClassworkData = () => {
    if (isOralEnglish) {
      const wordList = classworkWords
        .filter(w => w.word.trim() || w.pronunciation.trim())
        .map((w, idx) => `Word ${idx + 1}: ${w.word}\nPronunciation ${idx + 1}: ${w.pronunciation}`)
        .join('\n\n');

      form.setValue('classwork', wordList);
    }
  };

  // Update assignment field with formatted assignment words
  const formatAssignmentData = () => {
    if (isOralEnglish) {
      const wordList = assignmentWords
        .filter(w => w.word.trim() || w.pronunciation.trim())
        .map((w, idx) => `Word ${idx + 1}: ${w.word}\nPronunciation ${idx + 1}: ${w.pronunciation}`)
        .join('\n\n');

      form.setValue('assignment', wordList);
    }
  };

  // Update question/answer fields with formatted data
  const formatQuestionAnswerData = () => {
    // Only auto-populate these fields for new lessons (without defaultValues)
    // This prevents the fields from getting synced during editing
    if (isOralEnglish && !defaultValues) {
      // Use classwork and assignment data as source for questions/answers
      // This lets us convert the existing model fields to handle our data
      form.setValue('question', form.getValues('classwork') || 'Oral English practice');
      form.setValue('answer', form.getValues('assignment') || 'Phonetic pronunciation practice');
    }
  };

  // Handle form submission
  const handleSubmit = async (data: any) => {
    try {
      // Show submission attempt in console
      console.log('Form submission attempt with data:', data);

      // Validate that we have a title
      if (!data.title || data.title.trim() === "") {
        toast({
          title: "Missing title",
          description: "Please provide a title for the lesson",
          variant: "destructive"
        });
        return; // Stop submission if no title
      }

      // Format the data before submission if it's for Oral English
      if (isOralEnglish) {
        // Save data from current page before submitting
        if (currentPage === 1) {
          formatClassworkData();
        } else if (currentPage === 2) {
          formatAssignmentData();
        }

        // Set placeholder content
        setPlaceholderContent(); 

        // Only sync question/answer to classwork/assignment for new lessons
        if (!defaultValues) {
          formatQuestionAnswerData();
        }

        // When editing, we need to preserve the original field values
        // to avoid accidentally syncing them
        if (defaultValues) {
          // Keep the existing question/answer fields intact during editing
          data.question = defaultValues.question;
          data.answer = defaultValues.answer;
          // But make sure classwork and assignment are updated with
          // the latest values from our UI
          data.classwork = form.getValues('classwork');
          data.assignment = form.getValues('assignment');
          data.content = form.getValues('content');
        } else {
          // For new lessons we ensure all fields are included
          data.content = form.getValues('content');
          data.classwork = form.getValues('classwork');
          data.assignment = form.getValues('assignment');
          data.question = form.getValues('question');
          data.answer = form.getValues('answer');
        }

        console.log('Submitting Oral English lesson:', data);
      }

      // Add necessary fields with default values if they're missing
      const completeData = {
        ...data,
        subject: data.subject || "Oral English",
        gradeLevel: data.gradeLevel || "ss3",
        content: data.content || "",
        question: data.question || "",
        answer: data.answer || "",
        instructions: data.instructions || "",
        classworkInstructions: data.classworkInstructions || "",
        assignmentInstructions: data.assignmentInstructions || "",
        classwork: data.classwork || "",
        assignment: data.assignment || "",
        writtenAlphabet: data.writtenAlphabet || "",
        soundProduced: data.soundProduced || "",
        teacherId: user?.id,
        resources: data.resources || []
      };

      console.log('Submitting complete data:', completeData);

      // Submit the form data
      await onSubmit(completeData);

      // Reset form and state
      form.reset();
      setClassworkWords([
        { word: "", pronunciation: "" },
        { word: "", pronunciation: "" },
        { word: "", pronunciation: "" },
        { word: "", pronunciation: "" },
        { word: "", pronunciation: "" }
      ]);
      setAssignmentWords([
        { word: "", pronunciation: "" },
        { word: "", pronunciation: "" },
        { word: "", pronunciation: "" },
        { word: "", pronunciation: "" },
        { word: "", pronunciation: "" }
      ]);
      setCurrentPage(1);

      // Show success toast
      toast({
        title: "Submission successful",
        description: "Form data has been submitted successfully",
        variant: "default"
      });

    } catch (error) {
      console.error('Form submission error:', error);
      toast({
        title: "Error",
        description: "Failed to create lesson. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Watch for subject changes to handle Oral English specific form
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'subject') {
        setIsOralEnglish(value.subject === 'Oral English');
      }
    });
    return () => subscription.unsubscribe();
  }, [form.watch]);

  // Initialize form for editing if defaultValues is provided
  useEffect(() => {
    // If defaultValues exist (we're editing) and it's an Oral English lesson
    if (defaultValues && defaultValues.subject === 'Oral English') {
      setIsOralEnglish(true);

      // Parse classwork words if available
      if (defaultValues.classwork) {
        const parsed = parsePhoneticData(defaultValues.classwork);
        // Create an array with parsed data + empty slots to match the fixed size
        const newWords = [
          ...parsed,
          ...Array(5 - parsed.length).fill({ word: "", pronunciation: "" })
        ].slice(0, 5);
        setClassworkWords(newWords);
      }

      // Parse assignment words if available
      if (defaultValues.assignment) {
        const parsed = parsePhoneticData(defaultValues.assignment);
        // Create an array with parsed data + empty slots to match the fixed size
        const newWords = [
          ...parsed,
          ...Array(5 - parsed.length).fill({ word: "", pronunciation: "" })
        ].slice(0, 5);
        setAssignmentWords(newWords);
      }
    }
  }, [defaultValues]);

  // No longer needed since we removed the Content page with words array
  // Symbol handlers are now just for classwork and assignment pages

  // Symbol handlers for each page
  const handleInsertClassworkSymbol = (index: number, symbol: string) => {
    const updatedWords = [...classworkWords];
    updatedWords[index].pronunciation = (updatedWords[index].pronunciation || '') + symbol;
    setClassworkWords(updatedWords);
  };

  const handleInsertAssignmentSymbol = (index: number, symbol: string) => {
    const updatedWords = [...assignmentWords];
    updatedWords[index].pronunciation = (updatedWords[index].pronunciation || '') + symbol;
    setAssignmentWords(updatedWords);
  };

  // Go to next page handler
  const goToNextPage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Save data from current page before moving
    if (currentPage === 1) {
      formatClassworkData();
      setCurrentPage(2); // Go to assignment page
    }
  };

  // Go to previous page handler
  const goToPreviousPage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Save data from current page before moving
    if (currentPage === 2) {
      formatAssignmentData();
      setCurrentPage(1); // Back to classwork page
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="space-y-4 max-h-[calc(80vh-10rem)] overflow-y-auto pr-2 sm:pr-4 pb-2">
          {/* Regular lesson form when not Oral English */}
          {!isOralEnglish && (
            <>
              {/* Subject is now first in the form */}
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem className="w-full md:w-1/2 mx-auto">
                    <FormLabel>Subject</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.map((subject) => (
                          <SelectItem key={subject} value={subject}>
                            {subject}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Grade Level is now second */}
              <FormField
                control={form.control}
                name="gradeLevel"
                render={({ field }) => (
                  <FormItem className="w-full md:w-1/2 mx-auto">
                    <FormLabel>Grade Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {gradeLevels.map((grade) => (
                          <SelectItem key={grade} value={grade}>
                            {getGradeDisplayName(grade)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Title field moved to third position */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="w-full md:w-1/2 mx-auto">
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input className="h-10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Removed "Written Alphabet" and "Sound Produced" fields as requested */}

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem className="w-full md:w-3/4 mx-auto">
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <Textarea className="min-h-[120px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="instructions"
                render={({ field }) => (
                  <FormItem className="w-full md:w-3/4 mx-auto">
                    <FormLabel>Instructions</FormLabel>
                    <FormControl>
                      <SimpleRichTextEditor 
                        value={field.value || ""}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="question"
                render={({ field }) => (
                  <FormItem className="w-full md:w-3/4 mx-auto">
                    <FormLabel>Question</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="answer"
                render={({ field }) => (
                  <FormItem className="w-full md:w-3/4 mx-auto">
                    <FormLabel>Answer</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          {/* Oral English form (two pages) */}
          {isOralEnglish && (
            <>
              {/* Page 1: Classwork words */}
              {currentPage === 1 && (
                <>
                  <div className="mb-4">
                    <h3 className="text-xl font-semibold mb-2">Page 1: Classwork Words</h3>
                    <p className="text-gray-500 text-sm">Add words for in-class practice</p>
                  </div>

                  {/* Subject is now first, followed by Grade Level and Title */}
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem className="w-full md:w-3/4 mx-auto">
                        <FormLabel>Subject</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {subjects.map((subject) => (
                              <SelectItem key={subject} value={subject}>
                                {subject}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="gradeLevel"
                    render={({ field }) => (
                      <FormItem className="w-full md:w-3/4 mx-auto">
                        <FormLabel>Grade Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {gradeLevels.map((grade) => (
                              <SelectItem key={grade} value={grade}>
                                {getGradeDisplayName(grade)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className="w-full md:w-3/4 mx-auto">
                        <FormLabel>Lesson Title <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Consonant Sounds Practice" {...field} className={`h-10 ${form.formState.errors.title ? "border-red-500" : ""}`} />
                        </FormControl>
                        <FormMessage className="text-red-500" />
                      </FormItem>
                    )}
                  />



                  {/* General Instructions field for Oral English */}
                  <FormField
                    control={form.control}
                    name="instructions"
                    render={({ field }) => (
                      <FormItem className="w-full md:w-3/4 mx-auto">
                        <FormLabel>General Instructions</FormLabel>
                        <FormControl>
                          <SimpleRichTextEditor 
                            value={field.value || ""}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Classwork Instructions field */}
                  <FormField
                    control={form.control}
                    name="classworkInstructions"
                    render={({ field }) => (
                      <FormItem className="w-full md:w-3/4 mx-auto">
                        <FormLabel>Classwork Instructions</FormLabel>
                        <FormControl>
                          <Textarea 
                            className="min-h-[100px] border-blue-200 focus-visible:ring-blue-400" 
                            placeholder="Enter specific instructions for classroom activities" 
                            value={field.value || ""}
                            onChange={(e) => field.onChange(e.target.value)}
                            name={field.name}
                            onBlur={field.onBlur}
                            ref={field.ref}
                            disabled={field.disabled}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex items-center gap-2 mb-4 p-3 bg-blue-50 rounded-lg">
                    <BookOpen className="h-5 w-5 text-blue-500" />
                    <p className="text-sm text-blue-700">
                      These words will be used for classroom practice activities. Students will practice both the pronunciation and spelling.
                    </p>
                  </div>

                  {/* Phonetic Symbol Toolbar for classwork words */}
                  {/* Removed global PhoneticSymbolToolbar in favor of per-field symbol selectors */}

                  {/* Classwork words */}
                  {classworkWords.map((wordData, index) => (
                    <div key={index} className="mb-6 p-4 border rounded-lg bg-blue-50 border-blue-100">
                      <div className="flex justify-between items-center mb-2">
                        <div className="text-sm font-medium text-primary">Classwork Word {index + 1}</div>
                        {classworkWords.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-gray-500 hover:text-red-500"
                            onClick={() => removeClassworkWord(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 w-full max-w-4xl mx-auto">
                        <div>
                          <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                            English Word
                          </label>
                          <div className="flex items-center">
                            <Input
                              className="flex-1 h-11 text-base"
                              value={wordData.word}
                              onChange={(e) => {
                                const updatedWords = [...classworkWords];
                                updatedWords[index].word = e.target.value;
                                setClassworkWords(updatedWords);
                              }}
                              placeholder="Enter word"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                            IPA Pronunciation
                          </label>
                          <div className="flex items-center relative">
                            <div className="relative flex-1">
                              <Input
                                className={`w-full font-mono h-11 text-base pr-10 ${activeClassworkIndex === index ? 'border-primary border-2' : ''}`}
                                value={wordData.pronunciation}
                                onFocus={() => setActiveClassworkIndex(index)}
                                onChange={(e) => {
                                  const updatedWords = [...classworkWords];
                                  updatedWords[index].pronunciation = e.target.value;
                                  setClassworkWords(updatedWords);
                                }}
                                placeholder="IPA symbols (e.g. /kæt/)"
                              />
                              <div className="absolute right-0 top-0 bottom-0">
                                <CompactPhoneticSymbolSelector 
                                  onSymbolClick={(symbol) => handleInsertClassworkSymbol(index, symbol)} 
                                />
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="ml-2"
                              onClick={() => speakText(wordData.word)}
                            >
                              <Volume2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Add Word Button */}
                  <div className="mb-6">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-dashed border-blue-300 bg-blue-50 hover:bg-blue-100 flex items-center justify-center"
                      onClick={addClassworkWord}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Word
                    </Button>
                  </div>

                  {/* Hidden Classwork field - the value is managed by form.setValue() */}
                  <FormField
                    control={form.control}
                    name="classwork"
                    render={({ field }) => (
                      <input type="hidden" name={field.name} />
                    )}
                  />

                  {/* Navigation buttons for page 1 */}
                  <div className="flex justify-end mt-6">
                    <Button type="button" onClick={goToNextPage}>
                      Next <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}

              {/* Page 2: Assignment words */}
              {currentPage === 2 && (
                <>
                  <div className="mb-4">
                    <h3 className="text-xl font-semibold mb-2">Page 2: Assignment Words</h3>
                    <p className="text-gray-500 text-sm">Add words for homework practice</p>
                  </div>

                  <div className="flex items-center gap-2 mb-4 p-3 bg-amber-50 rounded-lg">
                    <FileText className="h-5 w-5 text-amber-500" />
                    <p className="text-sm text-amber-700">
                      These words will be assigned to students for homework. Include a mix of easy and challenging words.
                    </p>
                  </div>

                  {/* Assignment Instructions field */}
                  <FormField
                    control={form.control}
                    name="assignmentInstructions"
                    render={({ field }) => (
                      <FormItem className="w-full md:w-3/4 mx-auto">
                        <FormLabel>Assignment Instructions</FormLabel>
                        <FormControl>
                          <Textarea 
                            className="min-h-[100px] border-amber-200 focus-visible:ring-amber-400" 
                            placeholder="Enter specific instructions for homework assignments" 
                            value={field.value || ''}
                            onChange={(e) => field.onChange(e.target.value)}
                            name={field.name}
                            onBlur={field.onBlur}
                            ref={field.ref}
                            disabled={field.disabled}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Phonetic Symbol Toolbar for assignment words */}
                  {/* Removed global PhoneticSymbolToolbar in favor of per-field symbol selectors */}

                  {/* Assignment words */}
                  {assignmentWords.map((wordData, index) => (
                    <div key={index} className="mb-6 p-4 border rounded-lg bg-amber-50 border-amber-100">
                      <div className="flex justify-between items-center mb-2">
                        <div className="text-sm font-medium text-primary">Assignment Word {index + 1}</div>
                        {assignmentWords.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-gray-500 hover:text-red-500"
                            onClick={() => removeAssignmentWord(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 w-full max-w-4xl mx-auto">
                        <div>
                          <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                            English Word
                          </label>
                          <div className="flex items-center">
                            <Input
                              className="flex-1 h-11 text-base"
                              value={wordData.word}
                              onChange={(e) => {
                                const updatedWords = [...assignmentWords];
                                updatedWords[index].word = e.target.value;
                                setAssignmentWords(updatedWords);
                              }}
                              placeholder="Enter word"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                            IPA Pronunciation
                          </label>
                          <div className="flex items-center relative">
                            <div className="relative flex-1">
                              <Input
                                className={`w-full font-mono h-11 text-base pr-10 ${activeAssignmentIndex === index ? 'border-primary border-2' : ''}`}
                                value={wordData.pronunciation}
                                onFocus={() => setActiveAssignmentIndex(index)}
                                onChange={(e) => {
                                  const updatedWords = [...assignmentWords];
                                  updatedWords[index].pronunciation = e.target.value;
                                  setAssignmentWords(updatedWords);
                                }}
                                placeholder="IPA symbols (e.g. /kæt/)"
                              />
                              <div className="absolute right-0 top-0 bottom-0">
                                <CompactPhoneticSymbolSelector 
                                  onSymbolClick={(symbol) => handleInsertAssignmentSymbol(index, symbol)} 
                                />
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="ml-2"
                              onClick={() => speakText(wordData.word)}
                            >
                              <Volume2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Add Word Button */}
                  <div className="mb-6">
                    <Button
                      type="button"
                                            variant="outline"
                      className="w-full border-dashed border-amber-300 bg-amber-50 hover:bg-amber-100 flex items-center justify-center"
                      onClick={addAssignmentWord}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Word
                    </Button>
                  </div>

                  {/* Hidden Assignment field - the value is managed by form.setValue() */}
                  <FormField
                    control={form.control}
                    name="assignment"
                    render={({ field }) => (
                      <input type="hidden" name={field.name} />
                    )}
                  />

                  {/* Navigation buttons */}
                  <div className="flex justify-between mt-6">
                    <Button type="button" variant="outline" onClick={goToPreviousPage}>
                      <ChevronLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button 
                      type="submit" 
                      onClick={(e) => {
                        // Ensure we format assignment data before submitting
                        formatAssignmentData();
                        setPlaceholderContent();
                        formatQuestionAnswerData();
                      }}
                    >
                      Save Lesson
                    </Button>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Submit button only shown on the main form or page 1 of Oral English form */}
        {(!isOralEnglish || (isOralEnglish && currentPage === 1)) && (
          <Button 
            type="submit" 
            className="w-full"
            onClick={() => {
              if (isOralEnglish) {
                // Format classwork data before submitting from page 1
                formatClassworkData();
                setPlaceholderContent();
                formatQuestionAnswerData();
              }
            }}
          >
            {isOralEnglish ? "Save without Assignment Words" : "Add Lesson"}
          </Button>
        )}
      </form>
    </Form>
  );
}

// Component to display standard lesson content
function StandardLessonContent({ lesson }: { lesson: SecondaryLesson }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-medium mb-2">Content:</h3>
        <p className="text-gray-600">{lesson.content}</p>
      </div>
      <div>
        <h3 className="font-medium mb-2">Question:</h3>
        <p className="text-gray-600">{lesson.question}</p>
      </div>
      <div>
        <h3 className="font-medium mb-2">Answer:</h3>
        <p className="text-gray-600">{lesson.answer}</p>
      </div>
      {lesson.resources && lesson.resources.length > 0 && (
        <div>
          <h3 className="font-medium mb-2">Resources:</h3>
          <ul className="list-disc list-inside">
            {lesson.resources.map((resource, i) => (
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
  );
}

// Component to display Oral English lesson content with phonetics
function OralEnglishLessonContent({ lesson }: { lesson: SecondaryLesson }) {
  // Parse phonetic data from different sections
  const phoneticContent = parsePhoneticData(lesson.content);

  // Safely access classwork and assignment, which might not exist in older lessons
  // TypeScript definition for SecondaryLesson might not be updated yet
  const classworkText = lesson.classwork || "";
  const assignmentText = lesson.assignment || "";

  const classworkWords = parsePhoneticData(classworkText);
  const assignmentWords = parsePhoneticData(assignmentText);

  return (
    <div className="space-y-8">
      {/* Main content words */}
      <div>

      {/* General Instructions - Moved above the words section */}
      {lesson.instructions && (
        <div className="p-4 border rounded-lg bg-purple-50 mb-6">
          <h3 className="font-medium mb-2 text-lg text-primary flex items-center gap-2">
            <FileText className="h-5 w-5" /> General Instructions
          </h3>
          <div className="text-gray-700">
            <HtmlContent html={lesson.instructions} />
          </div>
        </div>
      )}
        <h3 className="font-medium mb-3 text-lg text-primary flex items-center gap-2">
          <BookOpen className="h-5 w-5" /> Words to Learn
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {phoneticContent.map((item, index) => (
            <div key={index} className="p-3 border rounded-lg bg-purple-50 hover:bg-purple-100 transition-colors">
              <div className="flex items-center">
                <div className="flex-1 flex items-center">
                  <div className="font-medium mr-3">{item.word}</div>
                  <div className="font-mono text-sm text-purple-600">{item.pronunciation}</div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => speakText(item.word)}
                  className="h-8 w-8 ml-2"
                >
                  <Volume2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Classwork section */}
      {classworkWords.length > 0 && (
        <div className="mt-8 pt-6 border-t">
          <h3 className="font-medium mb-3 text-lg text-blue-600 flex items-center gap-2">
            <FileText className="h-5 w-5" /> Classwork Practice
          </h3>

          {/* Classwork Instructions - Moved above the words */}
          <div className="mb-4 text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
            {lesson.classworkInstructions ? (
              <HtmlContent html={lesson.classworkInstructions} />
            ) : (
              <p>These words are for classroom practice. Listen carefully to the pronunciation and repeat.</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classworkWords.map((item, index) => (
              <div key={index} className="p-3 border rounded-lg bg-blue-50 border-blue-100 hover:bg-blue-100 transition-colors">
                <div className="flex items-center">
                  <div className="flex-1 flex items-center">
                    <div className="font-medium mr-3">{item.word}</div>
                    <div className="font-mono text-sm text-blue-600">{item.pronunciation}</div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => speakText(item.word)}
                    className="h-8 w-8 ml-2"
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assignment section */}
      {assignmentWords.length > 0 && (
        <div className="mt-8 pt-6 border-t">
          <h3 className="font-medium mb-3 text-lg text-amber-600 flex items-center gap-2">
            <FileText className="h-5 w-5" /> Homework Assignment
          </h3>

          {/* Assignment Instructions - Moved above the words */}
          <div className="mb-4 text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
            {lesson.assignmentInstructions ? (
              <HtmlContent html={lesson.assignmentInstructions} />
            ) : (
              <p>Practice these words at home. Record yourself pronouncing them and compare to the examples.</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {assignmentWords.map((item, index) => (
              <div key={index} className="p-3 border rounded-lg bg-amber-50 border-amber-100 hover:bg-amber-100 transition-colors">
                <div className="flex items-center">
                  <div className="flex-1 flex items-center">
                    <div className="font-medium mr-3">{item.word}</div>
                    <div className="font-mono text-sm text-amber-600">{item.pronunciation}</div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => speakText(item.word)}
                    className="h-8 w-8 ml-2"
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No study tips box here anymore */}
    </div>
  );
}

// Component for adding a new Oral English lesson
function OralEnglishAddForm({
  onSubmit
}: {
  onSubmit: (data: any) => void;
}) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<string>("Oral English");
  const [gradeLevel, setGradeLevel] = useState<string>("jss1");
  const [instructions, setInstructions] = useState("");
  const [classworkInstructions, setClassworkInstructions] = useState("");
  const [assignmentInstructions, setAssignmentInstructions] = useState("");
  const [currentTab, setCurrentTab] = useState<'classwork' | 'assignment'>('classwork');
  const [activeClassworkIndex, setActiveClassworkIndex] = useState(0);
  const [activeAssignmentIndex, setActiveAssignmentIndex] = useState(0);

  // Initialize with empty words for classwork and assignment
  const [classworkWords, setClassworkWords] = useState<Array<{word: string, pronunciation: string}>>([
    { word: "", pronunciation: "" }
  ]);

  const [assignmentWords, setAssignmentWords] = useState<Array<{word: string, pronunciation: string}>>([
    { word: "", pronunciation: "" }
  ]);

  // Format data for submission
  const formatClassworkData = () => {
    const wordList = classworkWords
      .filter(w => w.word.trim() || w.pronunciation.trim())
      .map((w, idx) => `Word ${idx + 1}: ${w.word}\nPronunciation ${idx + 1}: ${w.pronunciation}`)
      .join('\n\n');

    return wordList;
  };

  const formatAssignmentData = () => {
    const wordList = assignmentWords
      .filter(w => w.word.trim() || w.pronunciation.trim())
      .map((w, idx) => `Word ${idx + 1}: ${w.word}\nPronunciation ${idx + 1}: ${w.pronunciation}`)
      .join('\n\n');

    return wordList;
  };

  // Add new word handlers
  const addClassworkWord = () => {
    setClassworkWords([...classworkWords, { word: "", pronunciation: "" }]);
  };

  const addAssignmentWord = () => {
    setAssignmentWords([...assignmentWords, { word: "", pronunciation: "" }]);
  };

  // Remove word handlers
  const removeClassworkWord = (index: number) => {
    const updated = [...classworkWords];
    updated.splice(index, 1);
    setClassworkWords(updated);
  };

  const removeAssignmentWord = (index: number) => {
    const updated = [...assignmentWords];
    updated.splice(index, 1);
    setAssignmentWords(updated);
  };

  // Insert phonetic symbol handlers
  const handleInsertClassworkSymbol = (index: number, symbol: string) => {
    const updatedWords = [...classworkWords];
    updatedWords[index].pronunciation = (updatedWords[index].pronunciation || '') + symbol;
    setClassworkWords(updatedWords);
  };

  const handleInsertAssignmentSymbol = (index: number, symbol: string) => {
    const updatedWords = [...assignmentWords];
    updatedWords[index].pronunciation = (updatedWords[index].pronunciation || '') + symbol;
    setAssignmentWords(updatedWords);
  };

  // Handle form submission
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast({
        title: "Error",
        description: "Please provide a title for the lesson",
        variant: "destructive"
      });
      return;
    }

    // Create submission data for a new lesson
    let submissionData;
    
    if (subject === "Oral English") {
      // Special formatting for Oral English lessons
      submissionData = {
        teacherId: user?.id,
        title,
        gradeLevel,
        instructions,
        classworkInstructions,
        assignmentInstructions,
        subject,
        // Format classwork and assignment fields
        classwork: formatClassworkData(),
        assignment: formatAssignmentData(),
        // Placeholder values for required fields
        content: "Oral English pronunciation practice",
        question: formatClassworkData(),
        answer: formatAssignmentData()
      };
    } else {
      // Simplified data for other subjects
      submissionData = {
        teacherId: user?.id,
        title,
        gradeLevel,
        instructions,
        subject,
        // Empty values for oral English specific fields
        classworkInstructions: "",
        assignmentInstructions: "",
        classwork: "",
        assignment: "",
        // Simple placeholders for required fields
        content: `${subject} lesson content`,
        question: `${subject} question`,
        answer: `${subject} answer`
      };
    }

    console.log("Form submission attempt with data:", submissionData);
    onSubmit(submissionData);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      <div className="space-y-4 max-h-[calc(80vh-10rem)] overflow-y-auto pr-2 sm:pr-4 pb-2">
        {/* Subject, Grade Level, and Title */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <Select value={subject} onValueChange={(value: any) => setSubject(value)}><SelectTrigger className="h-10"><SelectValue /></SelectTrigger><SelectContent>{subjects.map((subj) => (<SelectItem key={subj} value={subj}>{subj}</SelectItem>))}</SelectContent></Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Grade Level</label>
            <Select 
              value={gradeLevel} 
              onValueChange={(value: any) => setGradeLevel(value)}
            >
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {gradeLevels.map((grade) => (
                  <SelectItem key={grade} value={grade}>
                    {getGradeDisplayName(grade)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Lesson Title <span className="text-red-500">*</span>
            </label>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="e.g. Consonant Sounds Practice" 
              className="w-full h-10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">General Instructions</label>
            <SimpleRichTextEditor 
              value={instructions} 
              onChange={setInstructions}
            />
          </div>
        </div>

        {/* Tabs for Classwork and Assignment - Only visible for Oral English */}
        {subject === "Oral English" && (
          <div className="border-b">
            <div className="flex">
              <button
                type="button"
                className={`py-2 px-4 text-sm font-medium ${currentTab === 'classwork' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
                onClick={() => setCurrentTab('classwork')}
              >
                Classwork
              </button>
              <button
                type="button"
                className={`py-2 px-4 text-sm font-medium ${currentTab === 'assignment' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
                onClick={() => setCurrentTab('assignment')}
              >
                Assignment
              </button>
            </div>
          </div>
        )}

        {/* Classwork tab content - Only visible for Oral English */}
        {subject === "Oral English" && currentTab === 'classwork' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4 p-3 bg-blue-50 rounded-lg">
              <BookOpen className="h-5 w-5 text-blue-500" />
              <p className="text-sm text-blue-700">
                These words will be used for classroom practice activities.
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-1 text-blue-700">Classwork Instructions</label>
              <SimpleRichTextEditor 
                value={classworkInstructions} 
                onChange={setClassworkInstructions}
              />
            </div>

            {classworkWords.map((wordData, index) => (
              <div key={index} className="mb-6 p-4 border rounded-lg bg-blue-50 border-blue-100">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-sm font-medium text-primary">Classwork Word {index + 1}</div>
                  {classworkWords.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => removeClassworkWord(index)}
                      className="h-8 w-8 p-0 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full max-w-4xl mx-auto"> {/* Added w-full max-w-4xl mx-auto */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      English Word
                    </label>
                    <Input
                      value={wordData.word}
                      onChange={(e) => {
                        const updated = [...classworkWords];
                        updated[index].word = e.target.value;
                        setClassworkWords(updated);
                      }}
                      placeholder="Enter word"
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      Pronunciation (IPA)
                    </label>
                    <div className="relative">
                      <Input
                        value={wordData.pronunciation}
                        onChange={(e) => {
                          const updated = [...classworkWords];
                          updated[index].pronunciation = e.target.value;
                          setClassworkWords(updated);
                        }}
                        placeholder="Enter IPA symbols"
                        className="pr-12 h-11 text-base font-mono"
                        onFocus={() => setActiveClassworkIndex(index)}
                      />
                      <div className="absolute right-1 top-1">
                        <CompactPhoneticSymbolSelector 
                          onSymbolClick={(symbol) => handleInsertClassworkSymbol(index, symbol)}
                          position="top"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Button 
              type="button" 
              variant="outline" 
              onClick={addClassworkWord}
              className="w-full bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-700"
            >
              <Plus className="h-4 w-4 mr-1" /> Add Another Word
            </Button>
          </div>
        )}

        {/* Assignment tab content */}
        {subject === "Oral English" && currentTab === 'assignment' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4 p-3 bg-amber-50 rounded-lg">
              <BookOpen className="h-5 w-5 text-amber-500" />
              <p className="text-sm text-amber-700">
                These words will be assigned as homework for students to practice.
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-1 text-amber-700">Assignment Instructions</label>
              <SimpleRichTextEditor 
                value={assignmentInstructions} 
                onChange={setAssignmentInstructions}
              />
            </div>

            {assignmentWords.map((wordData, index) => (
              <div key={index} className="mb-6 p-4 border rounded-lg bg-amber-50 border-amber-100">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-sm font-medium text-amber-700">Assignment Word {index + 1}</div>
                  {assignmentWords.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => removeAssignmentWord(index)}
                      className="h-8 w-8 p-0 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full max-w-4xl mx-auto"> {/* Added w-full max-w-4xl mx-auto */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      English Word
                    </label>
                    <Input
                      value={wordData.word}
                      onChange={(e) => {
                        const updated = [...assignmentWords];
                        updated[index].word = e.target.value;
                        setAssignmentWords(updated);
                      }}
                      placeholder="Enter word"
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      IPA Pronunciation
                    </label>
                    <div className="flex items-center relative">
                      <div className="relative flex-1">
                        <Input
                          className={`w-full font-mono h-11 text-base pr-10 ${activeAssignmentIndex === index ? 'border-primary border-2' : ''}`}
                          value={wordData.pronunciation}
                          onFocus={() => setActiveAssignmentIndex(index)}
                          onChange={(e) => {
                            const updated = [...assignmentWords];
                            updated[index].pronunciation = e.target.value;
                            setAssignmentWords(updated);
                          }}
                          placeholder="IPA symbols (e.g. /kæt/)"
                        />
                        <div className="absolute right-0 top-0 bottom-0">
                          <CompactPhoneticSymbolSelector 
                            onSymbolClick={(symbol) => handleInsertAssignmentSymbol(index, symbol)} 
                          />
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="ml-2"
                        onClick={() => speakText(wordData.word)}
                      >
                        <Volume2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addAssignmentWord}
              className="w-full"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Add Word
            </Button>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t">
        <Button type="submit">
          Save Changes
        </Button>
      </div>
    </form>
  );
}

// Special form component for editing Oral English lessons
function OralEnglishEditForm({
  lesson,
  onSubmit
}: {
  lesson: SecondaryLesson;
  onSubmit: (data: any) => void;
}) {
  const { toast } = useToast();
  const [title, setTitle] = useState(lesson.title);
  const [gradeLevel, setGradeLevel] = useState(lesson.gradeLevel);
  const [instructions, setInstructions] = useState(lesson.instructions || "");
  const [classworkInstructions, setClassworkInstructions] = useState(lesson.classworkInstructions || "");
  const [assignmentInstructions, setAssignmentInstructions] = useState(lesson.assignmentInstructions || "");
  const [currentPage, setCurrentPage] = useState<'classwork' | 'assignment'>('classwork');

  // Parse existing words for classwork and assignment
  const [classworkWords, setClassworkWords] = useState<Array<{word: string, pronunciation: string}>>(
    parsePhoneticData(lesson.classwork || "").length > 0 
      ? parsePhoneticData(lesson.classwork || "")
      : [{ word: "", pronunciation: "" }]
  );

  const [assignmentWords, setAssignmentWords] = useState<Array<{word: string, pronunciation: string}>>(
    parsePhoneticData(lesson.assignment || "").length > 0 
      ? parsePhoneticData(lesson.assignment || "")
      : [{ word: "", pronunciation: "" }]
  );

  // States to track which input is active for symbol insertion
  const [activeClassworkIndex, setActiveClassworkIndex] = useState(0);
  const [activeAssignmentIndex, setActiveAssignmentIndex] = useState(0);

  // Functions to add and remove words
  const addClassworkWord = () => {
    setClassworkWords([...classworkWords, { word: "", pronunciation: "" }]);
  };

  const addAssignmentWord = () => {
    setAssignmentWords([...assignmentWords, { word: "", pronunciation: "" }]);
  };

  const removeClassworkWord = (index: number) => {
    if (classworkWords.length > 1) {
      const updated = [...classworkWords];
      updated.splice(index, 1);
      setClassworkWords(updated);
    }
  };

  const removeAssignmentWord = (index: number) => {
    if (assignmentWords.length > 1) {
      const updated = [...assignmentWords];
      updated.splice(index, 1);
      setAssignmentWords(updated);
    }
  };

  // Format data for submission
  const formatClassworkData = () => {
    return classworkWords
      .filter(w => w.word.trim() || w.pronunciation.trim())
      .map((w, idx) => `Word ${idx + 1}: ${w.word}\nPronunciation ${idx + 1}: ${w.pronunciation}`)
      .join('\n\n');
  };

  const formatAssignmentData = () => {
    return assignmentWords
      .filter(w => w.word.trim() || w.pronunciation.trim())
      .map((w, idx) => `Word ${idx + 1}: ${w.word}\nPronunciation ${idx + 1}: ${w.pronunciation}`)
      .join('\n\n');
  };

  // Handle symbol insertion
  const handleInsertClassworkSymbol = (index: number, symbol: string) => {
    const updatedWords = [...classworkWords];
    updatedWords[index].pronunciation = (updatedWords[index].pronunciation || '') + symbol;
    setClassworkWords(updatedWords);
  };

  const handleInsertAssignmentSymbol = (index: number, symbol: string) => {
    const updatedWords = [...assignmentWords];
    updatedWords[index].pronunciation = (updatedWords[index].pronunciation || '') + symbol;
    setAssignmentWords(updatedWords);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast({
        title: "Error",
        description: "Please provide a title for the lesson",
        variant: "destructive"
      });
      return;
    }

    const submissionData = {
      ...lesson,
      title,
      gradeLevel,
      instructions,
      classworkInstructions,
      assignmentInstructions,
      classwork: formatClassworkData(),
      assignment: formatAssignmentData(),
      content: "Oral English pronunciation practice",
    };

    onSubmit(submissionData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4 max-h-[calc(80vh-10rem)] overflow-y-auto pr-2 sm:pr-4 pb-2">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <Input value="Oral English" disabled className="w-full h-10 bg-gray-100" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Grade Level</label>
            <Select 
              value={gradeLevel} 
              onValueChange={(value: any) => setGradeLevel(value)}
            >
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {gradeLevels.map((grade) => (
                  <SelectItem key={grade} value={grade}>
                    {getGradeDisplayName(grade)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Lesson Title <span className="text-red-500">*</span>
            </label>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="e.g. Consonant Sounds Practice" 
              className="w-full h-10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">General Instructions</label>
            <SimpleRichTextEditor 
              value={instructions} 
              onChange={setInstructions}
            />
          </div>
        </div>

        {/* Tabs for Classwork and Assignment */}
        <div className="border-b">
          <div className="flex">
            <button
              type="button"
              className={`py-2 px-4 text-sm font-medium ${currentPage === 'classwork' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
              onClick={() => setCurrentPage('classwork')}
            >
              Classwork
            </button>
            <button
              type="button"
              className={`py-2 px-4 text-sm font-medium ${currentPage === 'assignment' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
              onClick={() => setCurrentPage('assignment')}
            >
              Assignment
            </button>
          </div>
        </div>

        {/* Classwork tab content */}
        {currentPage === 'classwork' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4 p-3 bg-blue-50 rounded-lg">
              <BookOpen className="h-5 w-5 text-blue-500" />
              <p className="text-sm text-blue-700">
                These words will be used for classroom practice activities.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Classwork Instructions</label>
              <SimpleRichTextEditor 
                value={classworkInstructions} 
                onChange={setClassworkInstructions}
              />
            </div>

            {classworkWords.map((wordData, index) => (
              <div key={index} className="mb-6 p-4 border rounded-lg bg-blue-50 border-blue-100">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-sm font-medium text-primary">Classwork Word {index + 1}</div>
                  {classworkWords.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => removeClassworkWord(index)}
                      className="h-8 w-8 p-0 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      English Word
                    </label>
                    <Input
                      value={wordData.word}
                      onChange={(e) => {
                        const updated = [...classworkWords];
                        updated[index].word = e.target.value;
                        setClassworkWords(updated);
                      }}
                      placeholder="Enter word"
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      IPA Pronunciation
                    </label>
                    <div className="relative">
                      <Input
                        value={wordData.pronunciation}
                        onChange={(e) => {
                          const updated = [...classworkWords];
                          updated[index].pronunciation = e.target.value;
                          setClassworkWords(updated);
                        }}
                        placeholder="Enter IPA symbols"
                        className="pr-12 h-11 text-base font-mono"
                        onFocus={() => setActiveClassworkIndex(index)}
                      />
                      <div className="absolute right-1 top-1">
                        <CompactPhoneticSymbolSelector 
                          onSymbolClick={(symbol) => handleInsertClassworkSymbol(index, symbol)}
                          position="top"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Button 
              type="button" 
              variant="outline" 
              onClick={addClassworkWord}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Word
            </Button>
          </div>
        )}

        {/* Assignment tab content */}
        {currentPage === 'assignment' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4 p-3 bg-amber-50 rounded-lg">
              <BookOpen className="h-5 w-5 text-amber-500" />
              <p className="text-sm text-amber-700">
                These words will be assigned as homework for students to practice.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Assignment Instructions</label>
              <SimpleRichTextEditor 
                value={assignmentInstructions} 
                onChange={setAssignmentInstructions}
              />
            </div>

            {assignmentWords.map((wordData, index) => (
              <div key={index} className="mb-6 p-4 border rounded-lg bg-amber-50 border-amber-100">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-sm font-medium text-amber-700">Assignment Word {index + 1}</div>
                  {assignmentWords.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => removeAssignmentWord(index)}
                      className="h-8 w-8 p-0 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      English Word
                    </label>
                    <Input
                      value={wordData.word}
                      onChange={(e) => {
                        const updated = [...assignmentWords];
                        updated[index].word = e.target.value;
                        setAssignmentWords(updated);
                      }}
                      placeholder="Enter word"
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1.5 block">
                      IPA Pronunciation
                    </label>
                    <div className="relative">
                      <Input
                        value={wordData.pronunciation}
                        onChange={(e) => {
                          const updated = [...assignmentWords];
                          updated[index].pronunciation = e.target.value;
                          setAssignmentWords(updated);
                        }}
                        placeholder="Enter IPA symbols"
                        className="pr-12 h-11 text-base font-mono"
                        onFocus={() => setActiveAssignmentIndex(index)}
                      />
                      <div className="absolute right-1 top-1">
                        <CompactPhoneticSymbolSelector 
                          onSymbolClick={(symbol) => handleInsertAssignmentSymbol(index, symbol)}
                          position="top"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addAssignmentWord}
              className="w-full"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Add Word
            </Button>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t">
        <Button type="submit">
          Save Changes
        </Button>
      </div>
    </form>
  );
}

export default function SecondaryLessons() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingLesson, setEditingLesson] = useState<SecondaryLesson | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [lessonToDelete, setLessonToDelete] = useState<SecondaryLesson | null>(null);
  const [showTips, setShowTips] = useState(false);

  const { data: lessons = [], isLoading } = useQuery<SecondaryLesson[]>({
    queryKey: ["/api/secondary-lessons"],
  });

  // Edit lesson mutation
  const editLessonMutation = useMutation({
    mutationFn: async (data: any) => {
      console.log('Editing lesson with data:', data);

      // Make sure we have all required fields
      if (!data.title) {
        toast({
          title: "Missing title",
          description: "Please provide a title for the lesson",
          variant: "destructive"
        });
        throw new Error("Title is required");
      }

      if (!data.id) {
        toast({
          title: "Missing lesson ID",
          description: "Lesson ID is required for updates",
          variant: "destructive"
        });
        throw new Error("Lesson ID is required");
      }

      try {
        const res = await apiRequest("PATCH", `/api/secondary-lessons/${data.id}`, data);

        // Check if the response is OK
        if (!res.ok) {
          const errorText = await res.text();
          console.error('Server responded with error:', res.status, errorText);
          throw new Error(errorText || `Server error: ${res.status}`);
        }

        const result = await res.json();
        return result;
      } catch (err) {
        console.error('Network or parsing error:', err);
        throw err;
      }
    },
    onSuccess: () => {
      // Show success toast
      toast({
        title: "Success",
        description: "Lesson updated successfully",
        variant: "default"
      });

      // Refresh the lessons list and close the dialog
      queryClient.invalidateQueries({ queryKey: ["/api/secondary-lessons"] });
      setEditDialogOpen(false);
      setEditingLesson(null);
    },
    onError: (error: any) => {
      console.error('Error updating lesson:', error);

      // Extract the error message or provide a default
      const errorMessage = error?.message || "Failed to update lesson. Please try again.";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  });

  // Delete lesson mutation
  const deleteLessonMutation = useMutation({
    mutationFn: async (lessonId: number) => {
      try {
        const res = await apiRequest("DELETE", `/api/secondary-lessons/${lessonId}`);

        // Check if the response is OK
        if (!res.ok) {
          const errorText = await res.text();
          console.error('Server responded with error:', res.status, errorText);
          throw new Error(errorText || `Server error: ${res.status}`);
        }

        return true;
      } catch (err) {
        console.error('Network or parsing error:', err);
        throw err;
      }
    },
    onSuccess: () => {
      // Show success toast
      toast({
        title: "Success",
        description: "Lesson deleted successfully",
        variant: "default"
      });

      // Refresh the lessons list and close the dialog
      queryClient.invalidateQueries({ queryKey: ["/api/secondary-lessons"] });
      setDeleteDialogOpen(false);
      setLessonToDelete(null);
    },
    onError: (error: any) => {
      console.error('Error deleting lesson:', error);

      // Extract the error message or provide a default
      const errorMessage = error?.message || "Failed to delete lesson. Please try again.";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  });

  const createLessonMutation = useMutation({
    mutationFn: async (data: any) => {
      console.log('Creating new lesson with data:', data);

      // Make sure we have all required fields
      if (!data.title) {
        toast({
          title: "Missing title",
          description: "Please provide a title for the lesson",
          variant: "destructive"
        });
        throw new Error("Title is required");
      }

      // Ensure all required fields are present
      const lessonData = {
        teacherId: data.teacherId,
        title: data.title,
        content: data.content || "",
        question: data.question || "",
        answer: data.answer || "", 
        subject: data.subject || "Mathematics",
        gradeLevel: data.gradeLevel || "ss3",
        classwork: data.classwork || "",
        assignment: data.assignment || "",
        instructions: data.instructions || "",
        classworkInstructions: data.classworkInstructions || "",
        assignmentInstructions: data.assignmentInstructions || "",
        resources: data.resources || []
      };

      console.log('Submitting final lesson data:', lessonData);

      try {
        const res = await apiRequest("POST", "/api/secondary-lessons", lessonData);

        // Check if the response is OK
        if (!res.ok) {
          const errorText = await res.text();
          console.error('Server responded with error:', res.status, errorText);
          throw new Error(errorText || `Server error: ${res.status}`);
        }

        const result = await res.json();
        return result;
      } catch (err) {
        console.error('Network or parsing error:', err);
        throw err;
      }
    },
    onSuccess: (result) => {
      console.log('Lesson created successfully:', result);

      // Show success toast
      toast({
        title: "Success",
        description: "Lesson created successfully",
        variant: "default"
      });

      // Refresh the lessons list and close the dialog
      queryClient.invalidateQueries({ queryKey: ["/api/secondary-lessons"] });
      setDialogOpen(false);
    },
    onError: (error: any) => {
      console.error('Error creating lesson:', error);

      // Extract the error message or provide a default
      const errorMessage = error?.message || "Failed to create lesson. Please try again.";

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  });

  const filteredLessons = lessons.filter((lesson) => {
    if (selectedGrade && lesson.gradeLevel !== selectedGrade) return false;
    if (selectedSubject && lesson.subject !== selectedSubject) return false;
    if (searchQuery && !lesson.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  // Clear filters function
  const resetFilters = () => {
    setSelectedGrade(null);
    setSelectedSubject(null);
  };

  // Check if Oral English is selected as a subject filter
  const isOralEnglishSelected = selectedSubject === "Oral English";

  return (
    <div className="flex h-screen">
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold">Secondary School Lessons</h1>
          {user?.role === "teacher" && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="self-start md:self-auto">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Lesson
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] sm:w-[90vw] md:w-[80vw] lg:w-[70vw] xl:w-[60vw] max-w-3xl mx-auto p-2 sm:p-4 md:p-6 max-h-[95vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Lesson</DialogTitle>
                </DialogHeader>
                {/* Use a blank lesson template for the Oral English form when adding a new lesson */}
                <OralEnglishAddForm onSubmit={(data) => createLessonMutation.mutate(data)} />
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Oral English Banner (when selected) */}
        {isOralEnglishSelected && (
          <div className="bg-gradient-to-r from-purple-100 to-blue-100 p-4 rounded-lg mb-6 border border-purple-200">
            <div className="flex items-center">
              <div className="mr-4 bg-purple-500 p-2 rounded-full text-white">
                <Volume2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-medium text-purple-800">Oral English Practice</h2>
                <p className="text-sm text-purple-700">
                  Practice pronunciation with phonetic symbols and audio guidance.
                  Prepare for WAEC and NECO examinations.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="p-4 bg-gray-50 rounded-lg border mb-6">
          <h3 className="text-sm font-medium mb-3 flex items-center">
            <Filter className="h-4 w-4 mr-1 text-primary" />
            Filter Lessons
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="col-span-1 sm:col-span-3">
              <div className="relative">
                <Input
                  placeholder="Search lessons by title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              </div>
            </div>
            <Select onValueChange={(value) => setSelectedGrade(value)} value={selectedGrade || ""}>
              <SelectTrigger>
                <SelectValue placeholder="Select Grade Level" />
              </SelectTrigger>
              <SelectContent>
                {gradeLevels.map((grade) => (
                  <SelectItem key={grade} value={grade}>
                    {getGradeDisplayName(grade)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select onValueChange={(value) => setSelectedSubject(value)} value={selectedSubject || ""}>
              <SelectTrigger>
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((subject) => (
                  <SelectItem key={subject} value={subject}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(selectedGrade || selectedSubject) && (
              <Button variant="outline" onClick={resetFilters} size="sm" className="h-10">
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {/* Collapsible Study Tips Card */}
        <Card className="mt-4 bg-gradient-to-r from-purple-50 to-blue-50">
          <div className="p-4 cursor-pointer" onClick={() => setShowTips(prev => !prev)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Lightbulb className="h-5 w-5 mr-2 text-purple-600" />
                <h3 className="font-medium text-purple-900">Study Tips</h3>
              </div>
              <ChevronDown className={`h-5 w-5 text-purple-600 transform transition-transform ${showTips ? 'rotate-180' : ''}`} />
            </div>
          </div>
          {showTips && (
            <CardContent>
              <ul className="text-purple-800 text-sm space-y-2">
                <li>Practice each sound carefully following the phonetic symbols</li>
                <li>Listen to the pronunciation by clicking the speaker icon</li>
                <li>Record yourself saying the words and compare with the audio</li>
                <li>Pay attention to how your mouth, tongue, and lips move</li>
              </ul>
            </CardContent>
          )}
        </Card>

        {isLoading ? (
          <div className="flex justify-center mt-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredLessons.map((lesson) => (
              <Card key={lesson.id} className="border-2 border-purple-300 shadow-md">
                <CardHeader className="bg-purple-50">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{lesson.title}</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      {getGradeDisplayName(lesson.gradeLevel)} • {lesson.subject}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  {/* Special display for Oral English lessons */}
                  {lesson.subject === "Oral English" ? (
                    <OralEnglishLessonContent lesson={lesson} />
                  ) : (
                    <StandardLessonContent lesson={lesson} />
                  )}
                </CardContent>
                {/* Add edit/delete buttons for teachers */}
                {user?.role === "teacher" && (
                  <CardFooter className="flex justify-end pt-2 pb-4 gap-2 border-t">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        setEditingLesson(lesson);
                        setEditDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => {
                        setLessonToDelete(lesson);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Edit Lesson Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="w-[95vw] sm:w-[90vw] md:w-[80vw] lg:w-[70vw] xl:w-[60vw] max-w-3xl mx-auto p-2 sm:p-4 md:p-6 max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Lesson</DialogTitle>
            <DialogDescription>
              Make changes to the lesson content and save them.
            </DialogDescription>
          </DialogHeader>
          {editingLesson ? (
            editingLesson.subject === "Oral English" ? (
              // Special form for editing Oral English lessons
              <OralEnglishEditForm 
                lesson={editingLesson}
                onSubmit={(data) => {
                  // Handle submission of oral English edit form
                  editLessonMutation.mutate({
                    ...data,
                    id: editingLesson.id
                  });
                }}
              />
            ) : (
              // Regular form for other subjects
              <LessonForm
                onSubmit={(data) => {
                  // Ensure the ID is included for the update
                  editLessonMutation.mutate({
                    ...data,
                    id: editingLesson.id
                  });
                }}
                defaultValues={editingLesson}
              />
            )
          ) : (
            <div className="py-4 text-center text-muted-foreground">
              Loading lesson details...
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="w-[92vw] md:w-[90vw] p-4 md:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the lesson
              "{lessonToDelete?.title}" and remove it from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (lessonToDelete) {
                  deleteLessonMutation.mutate(lessonToDelete.id);
                }
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}