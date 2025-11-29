import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Volume2, ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { BlendingLesson, BlendingItem } from "@shared/schema";

export default function StudentBlendingLessons() {
  const [selectedLesson, setSelectedLesson] = useState<BlendingLesson | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  // Fetch blending lessons
  const { data: lessons = [], isLoading } = useQuery<BlendingLesson[]>({
    queryKey: ['/api/blending-lessons'],
  });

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
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Blending Vowels and Consonants</h1>
          <p className="text-muted-foreground">
            Learn how letters blend together to form words
          </p>
        </div>
      </div>

      {lessons.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-muted-foreground">
              No blending lessons available yet. Please check back later.
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lessons.map((lesson) => (
            <Card key={lesson.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">{lesson.title}</CardTitle>
                <p className="text-sm text-muted-foreground capitalize">
                  {lesson.gradeLevel}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {lesson.description || "No description provided"}
                </p>
                <Button
                  className="w-full"
                  onClick={() => handleViewLesson(lesson)}
                >
                  Start Lesson
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View Lesson Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <span className="text-lg sm:text-xl">{selectedLesson?.title}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsViewDialogOpen(false)}
                className="w-full sm:w-auto"
              >
                Close Lesson
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedLesson && (
            <StudentBlendingLessonView lessonId={selectedLesson.id} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Component for students to view blending lessons (read-only)
function StudentBlendingLessonView({ lessonId }: { lessonId: number }) {
  // Fetch blending items for this lesson
  const { data: items = [], isLoading } = useQuery<BlendingItem[]>({
    queryKey: [`/api/blending-lessons/${lessonId}/items`],
  });

  const speakBlending = (blendedResult: string, phonetic?: string) => {
    if ('speechSynthesis' in window) {
      // If there's a phonetic pronunciation, try to use it, otherwise use the blended result
      const textToSpeak = phonetic ? phonetic.replace(/[\/]/g, '') : blendedResult;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.8;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="text-lg">Loading lesson content...</div>
      </div>
    );
  }

  const possibleItems = items.filter(item => item.category === 'possible');
  const impossibleItems = items.filter(item => item.category === 'impossible');

  return (
    <div className="space-y-6">
      <div className="text-center p-6 bg-blue-50 rounded-lg">
        <h3 className="text-xl font-semibold mb-2">How Letters Blend Together</h3>
        <p className="text-muted-foreground">
          Click the speaker icon next to each blending to hear how it sounds.
          Learn the difference between possible and impossible word combinations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Possible Words Section */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-green-700 text-xl">✓ Possible Words</CardTitle>
            <p className="text-sm text-muted-foreground">
              These letter combinations make real sounds in English
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {possibleItems.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No examples available yet
              </p>
            ) : (
              <div className="space-y-3">
                {possibleItems.map((item, index) => (
                  <div key={item.id} className="p-3 sm:p-4 border-2 border-green-200 rounded-lg bg-green-50">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex-1">
                        <div className="text-center mb-2">
                          <span className="text-xl sm:text-2xl font-bold text-green-800">
                            {index + 1}.
                          </span>
                        </div>
                        <div className="flex items-center justify-center space-x-2 sm:space-x-3 mb-2">
                          <span className="text-2xl sm:text-3xl font-bold text-blue-600">{item.firstLetter}</span>
                          <span className="text-xl sm:text-2xl text-red-500">+</span>
                          <span className="text-2xl sm:text-3xl font-bold text-blue-600">{item.secondLetter}</span>
                          <span className="text-xl sm:text-2xl text-green-600">=</span>
                          <span className="text-2xl sm:text-3xl font-bold text-green-700">{item.blendedResult}</span>
                        </div>
                        {item.phonetic && (
                          <div className="text-center">
                            <span className="text-xs sm:text-sm text-muted-foreground">
                              Sounds like: <span className="font-mono text-green-600">{item.phonetic}</span>
                            </span>
                          </div>
                        )}
                      </div>
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={() => speakBlending(item.blendedResult, item.phonetic || undefined)}
                        className="w-full sm:w-auto sm:ml-4 border-green-300 hover:bg-green-100"
                      >
                        <Volume2 className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                        <span className="ml-2 sm:hidden">Listen</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Impossible Words Section */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-red-700 text-xl">✗ Impossible Words</CardTitle>
            <p className="text-sm text-muted-foreground">
              These letter combinations don't work well in English
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {impossibleItems.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No examples available yet
              </p>
            ) : (
              <div className="space-y-3">
                {impossibleItems.map((item, index) => (
                  <div key={item.id} className="p-3 sm:p-4 border-2 border-red-200 rounded-lg bg-red-50">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex-1">
                        <div className="text-center mb-2">
                          <span className="text-xl sm:text-2xl font-bold text-red-800">
                            {index + 1}.
                          </span>
                        </div>
                        <div className="flex items-center justify-center space-x-2 sm:space-x-3 mb-2">
                          <span className="text-2xl sm:text-3xl font-bold text-blue-600">{item.firstLetter}</span>
                          <span className="text-xl sm:text-2xl text-red-500">+</span>
                          <span className="text-2xl sm:text-3xl font-bold text-blue-600">{item.secondLetter}</span>
                          <span className="text-xl sm:text-2xl text-red-600">=</span>
                          <span className="text-2xl sm:text-3xl font-bold text-red-700 line-through">{item.blendedResult}</span>
                        </div>
                        {item.phonetic && (
                          <div className="text-center">
                            <span className="text-xs sm:text-sm text-muted-foreground">
                              Would sound like: <span className="font-mono text-red-600">{item.phonetic}</span>
                            </span>
                          </div>
                        )}
                      </div>
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={() => speakBlending(item.blendedResult, item.phonetic || undefined)}
                        className="w-full sm:w-auto sm:ml-4 border-red-300 hover:bg-red-100"
                      >
                        <Volume2 className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
                        <span className="ml-2 sm:hidden">Listen</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {possibleItems.length === 0 && impossibleItems.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            This lesson doesn't have any exercises yet. Please check back later!
          </p>
        </div>
      )}
    </div>
  );
}