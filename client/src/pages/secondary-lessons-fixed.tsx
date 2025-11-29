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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { TagInput } from "@/components/TagInput";
import { useToast } from "@/hooks/use-toast";
import RichTextEditor from "@/components/RichTextEditor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import HtmlContent from "@/components/HtmlContent";
import PhoneticSymbolToolbar from "@/components/PhoneticSymbolToolbar";
import { 
  BookOpen, 
  FileText, 
  FilterIcon, 
  PlusCircle, 
  Trash2, 
  Volume2,
} from "lucide-react";

// Utility function for text-to-speech
function speakText(text: string) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }
}

// Utility function to parse phonetic data from content
function parsePhoneticData(text: string): { word: string, pronunciation: string }[] {
  if (!text) return [];

  const pattern = /Word (\d+): (.*)\nPronunciation \d+: (.*)/g;
  const matches = [...text.matchAll(pattern)];
  
  return matches.map(match => ({
    word: match[2],
    pronunciation: match[3]
  }));
}

// Helper function to convert grade level to display name
function getGradeDisplayName(grade: string) {
  const mapping: Record<string, string> = {
    'jss1': 'JSS 1',
    'jss2': 'JSS 2',
    'jss3': 'JSS 3',
    'ss1': 'SS 1',
    'ss2': 'SS 2',
    'ss3': 'SS 3',
  };
  return mapping[grade] || grade;
}

// Grade levels for secondary school
const gradeLevels = ['jss1', 'jss2', 'jss3', 'ss1', 'ss2', 'ss3'];

// Subjects
const subjects = [
  'English Language',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'Government',
  'Literature',
  'History',
  'Geography',
  'Civic Education',
  'Agricultural Science',
  'Computer Science',
  'Technical Drawing',
  'French',
  'Yoruba',
  'Igbo',
  'Hausa',
  'Music',
  'Visual Arts',
  'Physical Education',
  'Islamic Studies',
  'Christian Religious Studies',
  'Oral English'
];

// Form component for creating/editing lessons
function LessonForm({ onSubmit, defaultValues }: { 
  onSubmit: (data: any) => void;
  defaultValues?: SecondaryLesson;
}) {
  const { user } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState(defaultValues?.subject || 'Mathematics');
  const [selectedGrade, setSelectedGrade] = useState(defaultValues?.gradeLevel || 'ss3');
  const [content, setContent] = useState(defaultValues?.content || '');
  const [question, setQuestion] = useState(defaultValues?.question || '');
  const [answer, setAnswer] = useState(defaultValues?.answer || '');
  const [classwork, setClasswork] = useState(defaultValues?.classwork || '');
  const [assignment, setAssignment] = useState(defaultValues?.assignment || '');
  const [resources, setResources] = useState<string[]>(defaultValues?.resources || []);
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Get form input values
    const title = (document.getElementById('title') as HTMLInputElement).value;
    
    // Check if we have valid title
    if (!title.trim()) {
      alert('Please provide a title for the lesson');
      return;
    }
    
    // Check if selected subject is Oral English, if so handle it differently
    if (selectedSubject === "Oral English") {
      // Create a special format for Oral English lessons
      const formData = {
        teacherId: user?.id || 0,
        title,
        content: "Oral English pronunciation practice",
        question: "Word 1: test\nPronunciation 1: ɔɪəʊ",
        answer: "Phonetic pronunciation practice",
        subject: "Oral English",
        gradeLevel: selectedGrade,
        classwork,
        assignment,
        resources
      };
      
      console.log('Submitting Oral English lesson:', formData);
      onSubmit(formData);
      return;
    }

    // For normal subjects, submit the standard form
    const formData = {
      teacherId: user?.id || 0,
      title,
      content,
      question,
      answer,
      subject: selectedSubject,
      gradeLevel: selectedGrade,
      classwork,
      assignment,
      resources
    };
    
    console.log('Submitting complete data:', formData);
    onSubmit(formData);
  };
  
  // Check if we're editing an Oral English lesson
  const isOralEnglish = selectedSubject === "Oral English";
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          Lesson Title <span className="text-red-500">*</span>
        </label>
        <Input 
          id="title" 
          defaultValue={defaultValues?.title || ''} 
          className="w-full h-10"
          placeholder="Enter lesson title" 
        />
      </div>
      
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium mb-1">Subject</label>
          <Select 
            value={selectedSubject} 
            onValueChange={setSelectedSubject}
          >
            <SelectTrigger className="h-10">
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
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Grade Level</label>
          <Select 
            value={selectedGrade} 
            onValueChange={setSelectedGrade}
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
      </div>
      
      {isOralEnglish ? (
        <div className="border rounded-md p-4 bg-purple-50">
          <div className="text-sm mb-3 text-purple-700">
            Oral English lessons are structured differently. After creation, you'll be able to add pronunciation words.
          </div>
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-medium mb-1">Lesson Content</label>
            <RichTextEditor value={content} onChange={setContent} />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Exercise Question</label>
            <Textarea 
              value={question} 
              onChange={(e) => setQuestion(e.target.value)} 
              placeholder="Add practice questions here" 
              className="min-h-[100px]"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Exercise Answer</label>
            <Textarea 
              value={answer} 
              onChange={(e) => setAnswer(e.target.value)} 
              placeholder="Add answers to practice questions" 
              className="min-h-[80px]"
            />
          </div>
        </>
      )}
      
      <div>
        <label className="block text-sm font-medium mb-1">Additional Resources</label>
        <TagInput 
          value={resources} 
          onChange={setResources} 
          placeholder="Add URLs, books, or other learning resources" 
        />
        <div className="text-xs text-gray-500 mt-1">
          Press Enter to add each resource
        </div>
      </div>
      
      <div className="pt-2 border-t flex justify-end gap-2">
        <Button type="submit">
          {defaultValues ? 'Update Lesson' : 'Create Lesson'}
        </Button>
      </div>
    </form>
  );
}

// Component to display standard lesson content
function StandardLessonContent({ lesson }: { lesson: SecondaryLesson }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium mb-2 text-lg">Lesson Content</h3>
        <div className="prose prose-sm max-w-none">
          <HtmlContent html={lesson.content} />
        </div>
      </div>
      
      {lesson.question && (
        <div className="mt-8 pt-6 border-t">
          <h3 className="font-medium mb-2 text-lg">Practice Exercise</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="whitespace-pre-wrap">{lesson.question}</div>
          </div>
        </div>
      )}
      
      {lesson.answer && (
        <div className="mt-6">
          <h3 className="font-medium mb-2 text-lg">Answer</h3>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="whitespace-pre-wrap">{lesson.answer}</div>
          </div>
        </div>
      )}
      
      {lesson.resources && lesson.resources.length > 0 && (
        <div className="mt-8 pt-6 border-t">
          <h3 className="font-medium mb-2 text-lg">Additional Resources</h3>
          <div className="flex flex-wrap gap-2">
            {lesson.resources.map((resource, index) => (
              <Badge key={index} variant="outline" className="p-2">
                {resource}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Component to display Oral English lesson content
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

          <div className="mt-4 text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
            <p>These words are for classroom practice. Listen carefully to the pronunciation and repeat.</p>
          </div>
        </div>
      )}

      {/* Assignment section */}
      {assignmentWords.length > 0 && (
        <div className="mt-8 pt-6 border-t">
          <h3 className="font-medium mb-3 text-lg text-amber-600 flex items-center gap-2">
            <FileText className="h-5 w-5" /> Homework Assignment
          </h3>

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

          <div className="mt-4 text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
            <p>Practice these words at home. Record yourself pronouncing them and compare to the examples.</p>
          </div>
        </div>
      )}
      
      {/* Instructions or additional information */}
      <div className="bg-blue-50 p-4 rounded-lg mt-6">
        <h3 className="font-medium mb-2 text-blue-700">Study Tips</h3>
        <ul className="text-blue-600 text-sm space-y-2">
          <li>Practice each sound carefully following the phonetic symbols</li>
          <li>Listen to the pronunciation by clicking the speaker icon</li>
          <li>Record yourself saying the words and compare with the audio</li>
          <li>Pay attention to how your mouth, tongue, and lips move</li>
        </ul>
      </div>
    </div>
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
  const [currentTab, setCurrentTab] = useState<'classwork' | 'assignment'>('classwork');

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

    // Create submission data
    const submissionData = {
      ...lesson,
      title,
      gradeLevel,
      subject: "Oral English",
      // Format classwork and assignment fields
      classwork: formatClassworkData(),
      assignment: formatAssignmentData(),
      // Keep the content placeholder consistent
      content: "Oral English pronunciation practice"
    };

    onSubmit(submissionData);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      <div className="space-y-4 max-h-[calc(80vh-10rem)] overflow-y-auto pr-2 sm:pr-4 pb-2">
        {/* Title and grade level */}
        <div className="space-y-4">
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
            <label className="block text-sm font-medium mb-1">Grade Level</label>
            <Select 
              value={gradeLevel} 
              onValueChange={(value: "jss1" | "jss2" | "jss3" | "ss1" | "ss2" | "ss3") => setGradeLevel(value)}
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
        </div>

        {/* Tabs for Classwork and Assignment */}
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

        {/* Classwork tab content */}
        {currentTab === 'classwork' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4 p-3 bg-blue-50 rounded-lg">
              <BookOpen className="h-5 w-5 text-blue-500" />
              <p className="text-sm text-blue-700">
                These words will be used for classroom practice activities.
              </p>
            </div>
            
            <PhoneticSymbolToolbar onSymbolClick={(symbol) => handleInsertClassworkSymbol(0, symbol)} />
            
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
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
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
                      className="h-10"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      IPA Pronunciation
                    </label>
                    <div className="flex items-center">
                      <Input
                        className="flex-1 font-mono h-10"
                        value={wordData.pronunciation}
                        onChange={(e) => {
                          const updated = [...classworkWords];
                          updated[index].pronunciation = e.target.value;
                          setClassworkWords(updated);
                        }}
                        placeholder="IPA symbols (e.g. /kæt/)"
                      />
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
              onClick={addClassworkWord}
              className="w-full"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Add Word
            </Button>
          </div>
        )}
        
        {/* Assignment tab content */}
        {currentTab === 'assignment' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4 p-3 bg-amber-50 rounded-lg">
              <FileText className="h-5 w-5 text-amber-500" />
              <p className="text-sm text-amber-700">
                These words will be assigned to students for homework.
              </p>
            </div>
            
            <PhoneticSymbolToolbar onSymbolClick={(symbol) => handleInsertAssignmentSymbol(0, symbol)} />
            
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
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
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
                      className="h-10"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      IPA Pronunciation
                    </label>
                    <div className="flex items-center">
                      <Input
                        className="flex-1 font-mono h-10"
                        value={wordData.pronunciation}
                        onChange={(e) => {
                          const updated = [...assignmentWords];
                          updated[index].pronunciation = e.target.value;
                          setAssignmentWords(updated);
                        }}
                        placeholder="IPA symbols (e.g. /kæt/)"
                      />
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

export default function SecondaryLessons() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [editingLesson, setEditingLesson] = useState<SecondaryLesson | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [lessonToDelete, setLessonToDelete] = useState<SecondaryLesson | null>(null);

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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Secondary School Lessons</h1>
          {user?.role === "teacher" && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add New Lesson
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[92vw] md:max-w-2xl p-3 md:p-6">
                <DialogHeader>
                  <DialogTitle>Create New Lesson</DialogTitle>
                  <DialogDescription>
                    Add a new lesson for your students. Fill in all the required fields.
                  </DialogDescription>
                </DialogHeader>
                <LessonForm 
                  onSubmit={(data) => {
                    console.log('Form submission attempt with data:', data);
                    createLessonMutation.mutate(data);
                  }} 
                />
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Filter section */}
        <div className="mb-8 bg-purple-50 p-4 rounded-lg border border-purple-100 shadow-sm">
          <div className="flex items-center mb-4">
            <FilterIcon className="h-5 w-5 text-purple-500 mr-2" />
            <h2 className="text-lg font-medium text-purple-800">Filter Lessons</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-purple-700">Grade Level</label>
              <Select 
                value={selectedGrade || ""} 
                onValueChange={(value) => setSelectedGrade(value === "" ? null : value)}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All Grades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Grades</SelectItem>
                  {gradeLevels.map((grade) => (
                    <SelectItem key={grade} value={grade}>
                      {getGradeDisplayName(grade)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-purple-700">Subject</label>
              <Select 
                value={selectedSubject || ""} 
                onValueChange={(value) => setSelectedSubject(value === "" ? null : value)}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All Subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Subjects</SelectItem>
                  {subjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={resetFilters}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Lesson cards */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-pulse text-center">
              <p className="text-gray-500">Loading lessons...</p>
            </div>
          </div>
        ) : filteredLessons.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500">No lessons found. {selectedGrade || selectedSubject ? 'Try clearing the filters or ' : ''} 
              {user?.role === "teacher" && <span>create a new lesson.</span>}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredLessons.map((lesson) => (
              <Card key={lesson.id} className="overflow-hidden border-2 border-purple-200 shadow-md">
                <CardHeader className="bg-purple-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge variant="outline" className="mb-2">
                        {getGradeDisplayName(lesson.gradeLevel)}
                      </Badge>
                      <CardTitle className="text-lg">{lesson.title}</CardTitle>
                      <CardDescription>{lesson.subject}</CardDescription>
                    </div>
                    
                    {user?.role === "teacher" && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditingLesson(lesson);
                            setEditDialogOpen(true);
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500"
                          onClick={() => {
                            setLessonToDelete(lesson);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                          </svg>
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <ScrollArea className="h-48">
                    {lesson.subject === "Oral English" ? (
                      <OralEnglishLessonContent lesson={lesson} />
                    ) : (
                      <StandardLessonContent lesson={lesson} />
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {/* Edit lesson dialog */}
        <Dialog 
          open={editDialogOpen} 
          onOpenChange={(open) => {
            setEditDialogOpen(open);
            if (!open) setEditingLesson(null);
          }}
        >
          <DialogContent className="w-[92vw] md:max-w-2xl p-3 md:p-6">
            <DialogHeader>
              <DialogTitle>Edit Lesson</DialogTitle>
              <DialogDescription>
                Make changes to the lesson content and details.
              </DialogDescription>
            </DialogHeader>
            
            {editingLesson && editingLesson.subject === "Oral English" ? (
              <OralEnglishEditForm 
                lesson={editingLesson} 
                onSubmit={(data) => {
                  editLessonMutation.mutate(data);
                }} 
              />
            ) : (
              editingLesson && (
                <LessonForm 
                  defaultValues={editingLesson} 
                  onSubmit={(data) => {
                    editLessonMutation.mutate({
                      ...data,
                      id: editingLesson.id,
                    });
                  }} 
                />
              )
            )}
          </DialogContent>
        </Dialog>
        
        {/* Delete lesson dialog */}
        <AlertDialog 
          open={deleteDialogOpen} 
          onOpenChange={(open) => {
            setDeleteDialogOpen(open);
            if (!open) setLessonToDelete(null);
          }}
        >
          <AlertDialogContent className="w-[92vw] md:max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the 
                lesson "{lessonToDelete?.title}" and remove it from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                className="bg-red-500 hover:bg-red-600"
                onClick={() => {
                  if (lessonToDelete) {
                    deleteLessonMutation.mutate(lessonToDelete.id);
                  }
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
}