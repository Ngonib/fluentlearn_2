
import React, { useState } from "react";
import { useParams, useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Volume2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { OralEnglishQuestion } from "@shared/schema";
import { motion } from "framer-motion";

export default function WaecYearQuestions() {
  const [match, params] = useRoute("/oral-english/waec/years/:year");
  const year = params?.year;
  const [selectedQuestion, setSelectedQuestion] = useState<OralEnglishQuestion | null>(null);

  const { data: questions = [] } = useQuery<OralEnglishQuestion[]>({
    queryKey: ["/api/oral-english"],
  });

  // Debug logging
  console.log('All questions received:', questions.length);
  console.log('Year parameter:', year);
  console.log('Parsed year:', parseInt(year || '0', 10));
  console.log('Sample questions:', questions.slice(0, 3).map(q => ({
    id: q.id,
    syllabus: q.syllabus,
    year: q.year,
    subject: q.subject
  })));

  // Filter WAEC questions for the selected year
  const waecYearQuestions = questions.filter(q => {
    const matches = q.syllabus === "WAEC" && q.year === parseInt(year || '0', 10);
    if (q.syllabus === "WAEC") {
      console.log('WAEC question found:', {
        id: q.id,
        syllabus: q.syllabus,
        year: q.year,
        matches: matches,
        yearComparison: `${q.year} === ${parseInt(year || '0', 10)}`
      });
    }
    return matches;
  });

  console.log('Filtered WAEC questions:', waecYearQuestions.length);

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="p-4 md:p-8 pb-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <motion.div 
            className="bg-purple-600 text-white p-6 rounded-lg shadow-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-1">WAEC Oral English - {year}</h1>
                <p className="text-purple-100">
                  {waecYearQuestions.length} question{waecYearQuestions.length !== 1 ? 's' : ''} available
                </p>
              </div>
              <Button 
                variant="outline" 
                className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700"
                onClick={() => window.history.back()}
              >
                <ChevronLeft className="h-5 w-5 mr-2" />
                Back
              </Button>
            </div>
          </motion.div>

          {waecYearQuestions.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {waecYearQuestions.map((question, index) => (
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                >
                  <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>Question {index + 1}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded">
                            {question.topic.split(',').map(t => t.trim()).join(', ')}
                          </span>
                          <span className="text-sm bg-gray-100 text-gray-800 px-2 py-1 rounded">
                            {question.examDiet}
                          </span>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div 
                        className="text-gray-800"
                        dangerouslySetInnerHTML={{ __html: question.question }}
                      />
                      
                      {question.word && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium text-blue-800">Word:</span>
                            <span className="text-lg">{question.word}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSpeak(question.word || '')}
                              className="h-8 w-8 p-0 hover:bg-blue-100"
                            >
                              <Volume2 className="h-4 w-4 text-blue-600" />
                            </Button>
                          </div>
                          {question.pronunciation && (
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-blue-800">Pronunciation:</span>
                              <span className="font-mono text-lg">{question.pronunciation}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {question.questionType === 'multiple-choice' && (
                        <div className="space-y-2">
                          <p className="font-medium text-gray-700">Options:</p>
                          <div className="grid grid-cols-1 gap-2">
                            {['A', 'B', 'C', 'D', 'E'].map(option => {
                              const optionValue = question[`option${option}` as keyof OralEnglishQuestion];
                              if (!optionValue) return null;
                              return (
                                <div key={option} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                                  <span className="font-medium text-gray-600 w-6">{option}:</span>
                                  <span className="flex-1">{optionValue}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="border-t pt-4">
                        <Button
                          variant={selectedQuestion?.id === question.id ? "secondary" : "outline"}
                          onClick={() => setSelectedQuestion(
                            selectedQuestion?.id === question.id ? null : question
                          )}
                          className="w-full"
                        >
                          {selectedQuestion?.id === question.id ? "Hide Answer" : "Show Answer"}
                        </Button>
                        
                        {selectedQuestion?.id === question.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200"
                          >
                            <div className="space-y-2">
                              <div>
                                <span className="font-medium text-green-800">Answer: </span>
                                <span className="text-green-700">{question.answer}</span>
                              </div>
                              {question.detailedSolution && (
                                <div>
                                  <span className="font-medium text-green-800">Explanation:</span>
                                  <div 
                                    className="text-green-700 mt-1"
                                    dangerouslySetInnerHTML={{ __html: question.detailedSolution }}
                                  />
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center bg-white rounded-lg shadow-md">
              <p className="text-muted-foreground text-lg">
                No WAEC questions available for {year} yet.
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Check back later once teachers add questions for this year.
              </p>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
