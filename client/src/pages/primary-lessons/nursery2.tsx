
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Volume2, Plus, Edit, Save, X, BookOpen, FileText, CheckCircle, Play, Eye, Trash2, ChevronRight, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

interface NurseryPhonicsLesson {
  id: number;
  title: string;
  gradeLevel: "nursery1" | "nursery2";
  lessonType: "six_letter_words" | "word_usage" | "blending" | "sound_recognition";
  sequence: number;
  instructions?: string;
  baseLetters: string[];
  targetWords: {
    word: string;
    phonetics: string;
    audioUrl?: string;
  }[];
  exercises: {
    type: "fill_gap" | "spell_pronounce" | "usage_sentences";
    content: string;
    answer: string;
    example?: string;
    baseLetter?: string;
  }[];
  usageExamples: {
    sentence: string;
    highlightedWord: string;
  }[];
  assignmentExercises: {
    type: "fill_gap" | "spell_pronounce";
    content: string;
    answer: string;
  }[];
  isActive: boolean;
  createdAt: string;
  resources: string[];
}

export default function Nursery2Lessons() {
  const [lessons, setLessons] = useState<NurseryPhonicsLesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<NurseryPhonicsLesson | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchLessons();
  }, []);

  const fetchLessons = async () => {
    try {
      const response = await fetch("/api/nursery-phonics?gradeLevel=nursery2");
      if (response.ok) {
        const data = await response.json();
        setLessons(data);
      }
    } catch (error) {
      console.error("Error fetching lessons:", error);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      // Map letters to their phonetic sounds
      const phonemeMap: Record<string, string> = {
        'h': 'huh',
        'y': 'yuh', 
        'arr': 'ar',
        'ow': 'ow',
        'b': 'buh',
        'c': 'kuh',
        'd': 'duh',
        'f': 'fuh',
        'g': 'guh',
        'j': 'juh',
        'k': 'kuh',
        'l': 'luh',
        'm': 'muh',
        'n': 'nuh',
        'p': 'puh',
        'q': 'kwuh',
        'r': 'ruh',
        's': 'suh',
        't': 'tuh',
        'v': 'vuh',
        'w': 'wuh',
        'x': 'ksuh',
        'z': 'zuh',
        'a': 'ah',
        'e': 'eh',
        'i': 'ih',
        'o': 'oh',
        'u': 'uh'
      };
      
      // Check if it's a single letter/phoneme that should be mapped
      const lowerText = text.toLowerCase().trim();
      const phonemeSound = phonemeMap[lowerText];
      const textToSpeak = phonemeSound || text;
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.8;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleDeleteLesson = async (id: number) => {
    if (confirm("Are you sure you want to delete this lesson?")) {
      try {
        const response = await fetch(`/api/nursery-phonics/${id}`, {
          method: "DELETE"
        });
        if (response.ok) {
          await fetchLessons();
        }
      } catch (error) {
        console.error("Error deleting lesson:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <main className="flex-1 p-8 overflow-auto">
          <div className="text-center">Loading lessons...</div>
        </main>
      </div>
    );
  }

  if (isCreating || isEditing) {
    return (
      <LessonEditor
        lesson={isEditing ? selectedLesson : null}
        onSave={async (lessonData) => {
          try {
            const url = isEditing ? `/api/nursery-phonics/${selectedLesson?.id}` : "/api/nursery-phonics";
            const method = isEditing ? "PATCH" : "POST";

            // Convert base letters string to array before saving
            const processedData = {
              ...lessonData,
              baseLetters: typeof lessonData.baseLetters === 'string' 
                ? lessonData.baseLetters.split(",").map(s => s.trim()).filter(s => s.length > 0)
                : Array.isArray(lessonData.baseLetters) 
                  ? lessonData.baseLetters 
                  : []
            };

            const response = await fetch(url, {
              method,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(processedData)
            });

            if (response.ok) {
              await fetchLessons();
              setIsCreating(false);
              setIsEditing(false);
              setSelectedLesson(null);
            }
          } catch (error) {
            console.error("Error saving lesson:", error);
          }
        }}
        onCancel={() => {
          setIsCreating(false);
          setIsEditing(false);
          setSelectedLesson(null);
        }}
      />
    );
  }

  if (selectedLesson) {
    return <LessonView lesson={selectedLesson} onBack={() => setSelectedLesson(null)} onSpeak={speakText} />;
  }

  return (
    <div className="flex h-screen bg-background">
      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-8">
          <div className="mb-4">
            <Link href="/primary-lessons">
              <Button variant="outline" className="mb-3">
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to All Primary Lessons
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">Nursery 2 Phonics Lessons</h1>
            <p className="text-gray-600 mt-1">Sequenced phonics lessons for nursery 2 students</p>
          </div>
          <div className="flex justify-start">
            {user?.role === "teacher" && (
              <Button onClick={() => setIsCreating(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create New Lesson
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lessons.map((lesson) => (
            <Card key={lesson.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{lesson.title}</CardTitle>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="outline">Lesson {lesson.sequence}</Badge>
                    <Badge variant="secondary">
                      {lesson.lessonType.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={user?.role === "student" ? "default" : "outline"}
                    onClick={() => setSelectedLesson(lesson)}
                  >
                    {user?.role === "student" ? (
                      <>
                        <Play className="h-4 w-4 mr-1" />
                        Start Lesson
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </>
                    )}
                  </Button>
                  {user?.role === "teacher" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsEditing(true);
                          setSelectedLesson(lesson);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteLesson(lesson.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {lessons.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No phonics lessons available yet.</p>
            {user?.role === "teacher" && (
              <Button onClick={() => setIsCreating(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Lesson
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function LessonView({ lesson, onBack, onSpeak }: { 
  lesson: NurseryPhonicsLesson; 
  onBack: () => void; 
  onSpeak: (text: string) => void; 
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [showAnswers, setShowAnswers] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});

  const steps = [
    { id: 1, title: "Basic Information & Target Words", icon: BookOpen },
    { id: 2, title: "Class Work Exercises", icon: FileText },
    { id: 3, title: "Usage Examples", icon: Eye },
    { id: 4, title: "Assignment Exercises", icon: CheckCircle }
  ];

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepId: number) => {
    setCurrentStep(stepId);
  };

  return (
    <div className="flex h-screen bg-background">
      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-6">
          <Button variant="outline" onClick={onBack} className="mb-4">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Lessons
          </Button>
          <h1 className="text-2xl font-bold mb-2">{lesson.title}</h1>
          <Badge variant="outline" className="mb-4">
            Lesson {lesson.sequence} - {lesson.lessonType.replace('_', ' ').toUpperCase()}
          </Badge>
          {lesson.instructions && (
            <div className="bg-blue-50 p-4 rounded-lg mb-6">
              <p className="text-blue-800">{lesson.instructions}</p>
            </div>
          )}
        </div>

        {/* Step Navigation */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 mb-4">
            {steps.map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <Button
                  key={step.id}
                  variant={isActive ? "default" : isCompleted ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => goToStep(step.id)}
                  className="flex items-center gap-2"
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{step.title}</span>
                  <span className="sm:hidden">Step {step.id}</span>
                  {isCompleted && <CheckCircle className="h-3 w-3" />}
                </Button>
              );
            })}
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              {React.createElement(steps[currentStep - 1].icon, { className: "h-5 w-5" })}
              {steps[currentStep - 1].title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentStep === 1 && (
              <div className="space-y-6">
                {/* Base Letters */}
                <div>
                  <h4 className="font-medium mb-3">Letters and Sounds:</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {lesson.baseLetters.map((letter, index) => (
                      <div key={index} className="text-center p-3 border rounded-lg bg-yellow-50">
                        <div className="font-bold text-lg mb-1">{letter}</div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onSpeak(letter)}
                          className="h-8 w-8 p-0"
                        >
                          <Volume2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Target Words */}
                <div>
                  <h4 className="font-medium mb-3">Target Words:</h4>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {lesson.targetWords.map((word, index) => (
                      <div key={index} className="p-3 border rounded-lg bg-green-50 hover:bg-green-100 transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{word.word}</div>
                            <div className="text-sm text-gray-600">{word.phonetics}</div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onSpeak(word.word)}
                            className="h-8 w-8 p-0"
                          >
                            <Volume2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                {lesson.exercises.length > 0 ? (
                  <>
                    {/* Display available base letters for this lesson */}
                    {lesson.baseLetters && lesson.baseLetters.length > 0 && (
                      <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <h4 className="font-medium text-yellow-800 mb-2">Available Letters for this lesson:</h4>
                        <div className="flex flex-wrap gap-2">
                          {lesson.baseLetters.map((letter, index) => (
                            <div key={index} className="flex items-center gap-1 px-3 py-1 bg-yellow-200 text-yellow-800 rounded-full text-sm font-medium border border-yellow-300">
                              <strong>{letter}</strong>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onSpeak(letter)}
                                className="h-5 w-5 p-0 hover:bg-yellow-300"
                                title={`Listen to "${letter}"`}
                              >
                                <Volume2 className="h-2 w-2" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {lesson.exercises.map((exercise, index) => (
                      <div key={index} className="p-4 border rounded-lg bg-blue-50">
                        <div className="mb-3">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="font-medium text-blue-800">Exercise {index + 1}</span>
                          </div>
                          {exercise.baseLetter && (
                            <div className="flex items-center gap-2 mb-3">
                              <span className="px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-medium border border-green-300">
                                Base Letter: <strong>{exercise.baseLetter}</strong>
                              </span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onSpeak(exercise.baseLetter!)}
                                className="h-7 w-7 p-0 hover:bg-green-200"
                                title={`Listen to "${exercise.baseLetter}"`}
                              >
                                <Volume2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                          {!exercise.baseLetter && (
                            <div className="mb-3 p-2 bg-yellow-100 border border-yellow-300 rounded text-yellow-800 text-sm">
                              <strong>Note:</strong> No specific base letter assigned to this exercise
                            </div>
                          )}
                        </div>
                        <div className="mb-2">
                          <span dangerouslySetInnerHTML={{ __html: exercise.content }} />
                        </div>
                        {exercise.example && (
                          <div className="text-sm text-gray-600 mt-2 p-2 bg-blue-100 rounded border border-blue-200 italic">
                            <strong>Example:</strong> {exercise.example}
                          </div>
                        )}
                        {exercise.type === "fill_gap" && (
                          <Input
                            placeholder="Your answer..."
                            value={userAnswers[index] || ""}
                            onChange={(e) => setUserAnswers(prev => ({ ...prev, [index]: e.target.value }))}
                            className="mt-2 bg-white"
                          />
                        )}
                        {showAnswers && (
                          <div className="mt-2 p-2 bg-green-100 rounded text-green-800">
                            <strong>Answer:</strong> {exercise.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </>
                ) : (
                  <p className="text-gray-500 text-center py-8">No class work exercises available for this lesson.</p>
                )}
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-3">
                {lesson.usageExamples.length > 0 ? (
                  <>
                    <p className="text-gray-600 mb-4">Learn how to use these words in sentences:</p>
                    {lesson.usageExamples.map((example, index) => (
                      <div key={index} className="p-3 bg-purple-50 rounded-lg">
                        <p className="text-gray-700 flex flex-wrap items-center gap-1">
                          {example.sentence.split(example.highlightedWord).map((part, i, arr) => (
                            <span key={i} className="flex items-center gap-1">
                              <span>{part}</span>
                              {i < arr.length - 1 && (
                                <>
                                  <span className="inline-flex items-center gap-1">
                                    <strong className="text-purple-700 bg-purple-200 px-1 rounded">
                                      {example.highlightedWord}
                                    </strong>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => onSpeak(example.highlightedWord)}
                                      className="h-6 w-6 p-0 hover:bg-purple-200"
                                      title={`Listen to "${example.highlightedWord}"`}
                                    >
                                      <Volume2 className="h-3 w-3" />
                                    </Button>
                                  </span>
                                </>
                              )}
                            </span>
                          ))}
                        </p>
                      </div>
                    ))}
                  </>
                ) : (
                  <p className="text-gray-500 text-center py-8">No usage examples available for this lesson.</p>
                )}
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-4">
                {lesson.assignmentExercises.length > 0 ? (
                  <>
                    <div className="bg-amber-50 p-3 rounded-lg mb-4">
                      <p className="text-amber-800 font-medium">Take-Home Assignment</p>
                      <p className="text-amber-700 text-sm">Complete these exercises at home and bring them back to class.</p>
                    </div>
                    {lesson.assignmentExercises.map((exercise, index) => (
                      <div key={index} className="p-4 border rounded-lg bg-amber-50">
                        <div className="mb-2">
                          <span className="font-medium">{index + 1}. </span>
                          <span dangerouslySetInnerHTML={{ __html: exercise.content }} />
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <p className="text-gray-500 text-center py-8">No assignment exercises available for this lesson.</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Show Answers Section - Available after completing all steps */}
        {currentStep === steps.length && lesson.exercises.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Class Work Answers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button onClick={() => setShowAnswers(!showAnswers)} variant="outline">
                  {showAnswers ? "Hide" : "Show"} Class Work Answers
                </Button>
                {showAnswers && (
                  <div className="space-y-3">
                    {lesson.exercises.map((exercise, index) => (
                      <div key={index} className="p-3 bg-green-50 rounded-lg">
                        <div className="mb-2">
                          <span className="font-medium">{index + 1}. </span>
                          <span dangerouslySetInnerHTML={{ __html: exercise.content }} />
                        </div>
                        <div className="p-2 bg-green-100 rounded text-green-800 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <strong>Answer:</strong> 
                            <span>{exercise.answer}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {/* Extract only final complete English words (longer than 3 characters) and exclude base letters */}
                            {exercise.answer.split(/[\s,+=-]+/).filter(word => {
                              const cleanWord = word.trim();
                              const baseLetters = lesson.baseLetters || [];
                              // Only include words that are:
                              // 1. At least 4 characters long (complete words)
                              // 2. Not in the base letters list
                              // 3. Contain only alphabetic characters
                              return cleanWord.length >= 4 && 
                                     /^[a-zA-Z]+$/.test(cleanWord) &&
                                     !baseLetters.includes(cleanWord.toLowerCase()) &&
                                     !baseLetters.includes(cleanWord);
                            }).map((word, wordIndex) => (
                              <Button
                                key={wordIndex}
                                size="sm"
                                variant="ghost"
                                onClick={() => onSpeak(word.trim())}
                                className="h-7 w-7 p-0 hover:bg-green-200"
                                title={`Listen to "${word.trim()}"`}
                              >
                                <Volume2 className="h-3 w-3" />
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
          
          <div className="text-sm text-gray-500 flex items-center">
            Step {currentStep} of {steps.length}
          </div>

          <Button
            onClick={nextStep}
            disabled={currentStep === steps.length}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
}

function LessonEditor({ lesson, onSave, onCancel }: {
  lesson: NurseryPhonicsLesson | null;
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    title: lesson?.title || "",
    gradeLevel: lesson?.gradeLevel || "nursery2" as const,
    lessonType: lesson?.lessonType || "six_letter_words" as const,
    sequence: lesson?.sequence || 1,
    instructions: lesson?.instructions || "",
    baseLetters: Array.isArray(lesson?.baseLetters) ? lesson.baseLetters.join(", ") : (lesson?.baseLetters || ""),
    targetWords: lesson?.targetWords || [],
    exercises: lesson?.exercises?.map(ex => ({ 
      ...ex, 
      baseLetter: ex.baseLetter || "" 
    })) || [],
    usageExamples: lesson?.usageExamples || [],
    assignmentExercises: lesson?.assignmentExercises?.map(ex => ({ 
      ...ex, 
      baseLetter: ex.baseLetter || "" 
    })) || []
  });

  const addTargetWord = () => {
    setFormData(prev => ({
      ...prev,
      targetWords: [...prev.targetWords, { word: "", phonetics: "", audioUrl: "" }]
    }));
  };

  const updateTargetWord = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      targetWords: prev.targetWords.map((word, i) => 
        i === index ? { ...word, [field]: value } : word
      )
    }));
  };

  const addUsageExample = () => {
    setFormData(prev => ({
      ...prev,
      usageExamples: [...prev.usageExamples, { sentence: "", highlightedWord: "" }]
    }));
  };

  const updateUsageExample = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      usageExamples: prev.usageExamples.map((example, i) => 
        i === index ? { ...example, [field]: value } : example
      )
    }));
  };

  const addExercise = (type: "exercises" | "assignmentExercises") => {
    const newExercise = { 
      type: "fill_gap" as const, 
      content: "", 
      answer: "", 
      example: "",
      baseLetter: ""
    };
    setFormData(prev => ({
      ...prev,
      [type]: [...prev[type], newExercise]
    }));
  };

  const updateExercise = (type: "exercises" | "assignmentExercises", index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].map((exercise, i) => 
        i === index ? { ...exercise, [field]: value } : exercise
      )
    }));
  };

  return (
    <div className="flex h-screen bg-background">
      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-6">
          <Button variant="outline" onClick={onCancel} className="mb-4">
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <h1 className="text-2xl font-bold">
            {lesson ? "Edit Lesson" : "Create New Lesson"}
          </h1>
        </div>

        <div className="max-w-4xl space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Six Letter Words"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Lesson Type</label>
                  <select
                    value={formData.lessonType}
                    onChange={(e) => setFormData(prev => ({ ...prev, lessonType: e.target.value as any }))}
                    className="w-full p-2 border rounded"
                  >
                    <option value="six_letter_words">Six Letter Words</option>
                    <option value="word_usage">Word Usage</option>
                    <option value="blending">Blending</option>
                    <option value="sound_recognition">Sound Recognition</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Sequence</label>
                  <Input
                    type="number"
                    value={formData.sequence}
                    onChange={(e) => setFormData(prev => ({ ...prev, sequence: parseInt(e.target.value) }))}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Instructions</label>
                <Textarea
                  value={formData.instructions}
                  onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
                  placeholder="With the help of your teacher, fill in the gap (where necessary) spell and pronounce each of the following words..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Base Letters (comma separated)</label>
                <Input
                  value={formData.baseLetters}
                  onChange={(e) => setFormData(prev => ({ ...prev, baseLetters: e.target.value }))}
                  placeholder="h, y, arr, ow"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Target Words</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {formData.targetWords.map((word, index) => (
                  <div key={index} className="grid grid-cols-3 gap-2">
                    <Input
                      placeholder="Word"
                      value={word.word}
                      onChange={(e) => updateTargetWord(index, "word", e.target.value)}
                    />
                    <Input
                      placeholder="Phonetics (e.g., /ˈhærəʊ/)"
                      value={word.phonetics}
                      onChange={(e) => updateTargetWord(index, "phonetics", e.target.value)}
                    />
                    <Button
                      variant="outline"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        targetWords: prev.targetWords.filter((_, i) => i !== index)
                      }))}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button onClick={addTargetWord} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Target Word
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Usage Examples</CardTitle>
              <p className="text-sm text-gray-600">Create sentences showing how the words are used in context</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {formData.usageExamples.map((example, index) => (
                  <div key={index} className="space-y-2">
                    <Input
                      placeholder="Sentence (e.g., This flower smells like that of the plant called yarrow.)"
                      value={example.sentence}
                      onChange={(e) => updateUsageExample(index, "sentence", e.target.value)}
                    />
                    <Input
                      placeholder="Word to highlight (e.g., yarrow)"
                      value={example.highlightedWord}
                      onChange={(e) => updateUsageExample(index, "highlightedWord", e.target.value)}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        usageExamples: prev.usageExamples.filter((_, i) => i !== index)
                      }))}
                    >
                      Remove Example
                    </Button>
                  </div>
                ))}
                <Button onClick={addUsageExample} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Usage Example
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Class Work Exercises</CardTitle>
              <p className="text-sm text-gray-600">Create exercises for students to practice in class</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {formData.exercises.map((exercise, index) => (
                  <div key={index} className="space-y-3 p-4 border rounded-lg bg-blue-50">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium text-blue-800">Exercise {index + 1}</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFormData(prev => ({
                          ...prev,
                          exercises: prev.exercises.filter((_, i) => i !== index)
                        }))}
                        className="text-red-600 hover:text-red-700"
                      >
                        Remove Exercise
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-sm font-medium mb-1">Exercise Type</label>
                        <select
                          value={exercise.type}
                          onChange={(e) => updateExercise("exercises", index, "type", e.target.value)}
                          className="w-full p-2 border rounded"
                        >
                          <option value="fill_gap">Fill in the Gap</option>
                          <option value="spell_pronounce">Spell and Pronounce</option>
                          <option value="usage_sentences">Usage in Sentences</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1">Base Letter <span className="text-red-500">*</span></label>
                        <Input
                          placeholder="e.g., h, y, arr"
                          value={exercise.baseLetter || ""}
                          onChange={(e) => updateExercise("exercises", index, "baseLetter", e.target.value)}
                          className="bg-white"
                          required
                        />
                        <p className="text-xs text-gray-500 mt-1">Each exercise should focus on one specific base letter</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1">Example (optional)</label>
                        <Input
                          placeholder="e.g., h + arr + ow = harrow"
                          value={exercise.example || ""}
                          onChange={(e) => updateExercise("exercises", index, "example", e.target.value)}
                          className="bg-white"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-1">Exercise Content</label>
                      <Textarea
                        placeholder="e.g., __ + arr + __ = ______ (Use HTML like <u>___</u> for blanks)"
                        value={exercise.content}
                        onChange={(e) => updateExercise("exercises", index, "content", e.target.value)}
                        rows={2}
                        className="bg-white"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-1">Answer</label>
                      <Input
                        placeholder="e.g., h + arr + ow = harrow"
                        value={exercise.answer}
                        onChange={(e) => updateExercise("exercises", index, "answer", e.target.value)}
                        className="bg-white"
                      />
                    </div>
                  </div>
                ))}
                <Button onClick={() => addExercise("exercises")} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Class Work Exercise
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Assignment Exercises</CardTitle>
              <p className="text-sm text-gray-600">Create homework exercises for students to practice at home</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {formData.assignmentExercises.map((exercise, index) => (
                  <div key={index} className="space-y-2 p-3 border rounded-lg bg-amber-50">
                    <div>
                      <label className="block text-sm font-medium mb-1">Exercise Type</label>
                      <select
                        value={exercise.type}
                        onChange={(e) => updateExercise("assignmentExercises", index, "type", e.target.value)}
                        className="w-full p-2 border rounded"
                      >
                        <option value="fill_gap">Fill in the Gap</option>
                        <option value="spell_pronounce">Spell and Pronounce</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Exercise Content</label>
                      <Textarea
                        placeholder="e.g., __ + __ + __ = ______ (Use HTML like <u>___</u> for blanks)"
                        value={exercise.content}
                        onChange={(e) => updateExercise("assignmentExercises", index, "content", e.target.value)}
                        rows={2}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Answer</label>
                      <Input
                        placeholder="e.g., y + arr + ow = yarrow"
                        value={exercise.answer}
                        onChange={(e) => updateExercise("assignmentExercises", index, "answer", e.target.value)}
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        assignmentExercises: prev.assignmentExercises.filter((_, i) => i !== index)
                      }))}
                    >
                      Remove Exercise
                    </Button>
                  </div>
                ))}
                <Button onClick={() => addExercise("assignmentExercises")} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Assignment Exercise
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button onClick={() => onSave(formData)}>
              <Save className="h-4 w-4 mr-2" />
              Save Lesson
            </Button>
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
