
import { useState } from "react";
import { ChevronLeft, Volume2, Users, MessageCircle, CheckCircle, X } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { useAuth } from "../../hooks/use-auth";
import { Link } from "wouter";
import { speakText as speechUtilSpeak } from "../../lib/speech-utils";

interface MCQQuestion {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: "A" | "B" | "C" | "D";
  explanation: string;
}

// Audio URLs for pre-recorded content (you can replace these with actual audio files)
const AUDIO_FILES = {
  "What's the weather like?": "/audio/whats-weather-like.mp3",
  "It's sunny today.": "/audio/its-sunny-today.mp3",
  "It's raining outside.": "/audio/its-raining-outside.mp3",
  "It's very cold.": "/audio/its-very-cold.mp3",
  "It's hot and humid.": "/audio/its-hot-humid.mp3",
  // Add more as needed
};

const SPEAKING_LISTENING_LESSON = {
  title: "Speaking and Listening Skills - Weather",
  objective: "Students will ask and answer simple questions about the weather.",
  speakingPractices: [
    {
      type: "pair_work",
      instruction: "Pair Work: One student asks, \"What's the weather like?\" The other replies.",
      examples: [
        { question: "What's the weather like?", answer: "It's sunny today." },
        { question: "What's the weather like?", answer: "It's raining outside." },
        { question: "What's the weather like?", answer: "It's very cold." },
        { question: "What's the weather like?", answer: "It's hot and humid." }
      ]
    },
    {
      type: "weather_responses",
      instruction: "Practice different ways to describe weather:",
      examples: [
        { situation: "When you see the sun", response: "It's sunny." },
        { situation: "When you see rain", response: "It's raining." },
        { situation: "When you feel cold", response: "It's cold." },
        { situation: "When you feel hot", response: "It's hot." }
      ]
    }
  ],
  mcqQuestions: [
    {
      question: "What do you say when you see dark clouds in the sky?",
      optionA: "It is going to rain.",
      optionB: "It is time to sleep.",
      optionC: "It is sunny.",
      optionD: "It is hot.",
      correctAnswer: "A" as const,
      explanation: "Dark clouds usually mean rain is coming."
    },
    {
      question: "How do you respond when someone asks 'What's the weather like?' on a sunny day?",
      optionA: "It's cold outside.",
      optionB: "It's sunny today.",
      optionC: "It's time to eat.",
      optionD: "It's very dark.",
      correctAnswer: "B" as const,
      explanation: "On a sunny day, we say 'It's sunny today' or 'It's sunny outside.'"
    },
    {
      question: "What question do you ask to know about the weather?",
      optionA: "What time is it?",
      optionB: "Where are you going?",
      optionC: "What's the weather like?",
      optionD: "What's your name?",
      correctAnswer: "C" as const,
      explanation: "'What's the weather like?' is the common question to ask about weather."
    },
    {
      question: "When it's raining, what do you say?",
      optionA: "It's very hot.",
      optionB: "It's snowing.",
      optionC: "It's raining.",
      optionD: "It's windy.",
      correctAnswer: "C" as const,
      explanation: "When water is falling from the sky, we say 'It's raining.'"
    }
  ]
};

// Cache for generated audio
// Simple audio handler using the enhanced speech utils
async function handleSpeak(text: string) {
  console.log('Speaking text:', text);
  
  // Check if we have a pre-recorded audio file for this text
  const audioUrl = AUDIO_FILES[text as keyof typeof AUDIO_FILES];
  
  if (audioUrl) {
    // Use pre-recorded audio
    const audio = new Audio(audioUrl);
    try {
      await audio.play();
    } catch (error) {
      console.error('Audio playback failed:', error);
      // Fallback to speech synthesis
      await speechUtilSpeak(text);
    }
    return;
  }

  // Use enhanced speech synthesis
  try {
    await speechUtilSpeak(text);
  } catch (error) {
    console.error('Speech synthesis failed:', error);
  }
}

export default function SpeakingAndListening() {
  console.log('SpeakingAndListening component loaded');
  const { user } = useAuth();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState<Record<number, boolean>>({});

  const handleAnswerSelect = (questionIndex: number, answer: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }));
  };

  const handleSubmitAnswer = (questionIndex: number) => {
    setShowResults(prev => ({
      ...prev,
      [questionIndex]: true
    }));
  };

  const isCorrect = (questionIndex: number) => {
    const question = SPEAKING_LISTENING_LESSON.mcqQuestions[questionIndex];
    return selectedAnswers[questionIndex] === question.correctAnswer;
  };

  return (
    <div className="flex h-screen bg-background">
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex flex-col items-center text-center space-y-4 mb-8">
          <div className="w-full flex justify-center">
            <Link href="/primary-lessons/primary">
              <Button variant="outline" size="sm" className="text-sm md:text-base">
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to Primary Lessons
              </Button>
            </Link>
          </div>
          
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              🗣️ {SPEAKING_LISTENING_LESSON.title}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {SPEAKING_LISTENING_LESSON.objective}
            </p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Speaking Practice Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6 text-blue-600" />
                🧩 Speaking Practice
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {SPEAKING_LISTENING_LESSON.speakingPractices.map((practice, index) => (
                <div key={index} className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-800 mb-3">{practice.instruction}</h4>
                    
                    {practice.type === "pair_work" && (
                      <div className="space-y-3">
                        {practice.examples?.map((example, exIndex) => {
                          if ('question' in example && 'answer' in example) {
                            const qaExample = example as { question: string; answer: string };
                            return (
                              <div key={exIndex} className="bg-white border rounded-lg p-3">
                                <div className="flex items-center gap-4 mb-2">
                                  <div className="flex items-center gap-2">
                                    <MessageCircle className="h-4 w-4 text-green-600" />
                                    <span className="font-medium text-green-800">Student A:</span>
                                    <span>"{qaExample.question}"</span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleSpeak(qaExample.question)}
                                      className="h-6 w-6 p-0 hover:bg-green-100"
                                      title={`Listen to question`}
                                    >
                                      <Volume2 className="h-3 w-3 text-green-600" />
                                    </Button>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MessageCircle className="h-4 w-4 text-purple-600" />
                                  <span className="font-medium text-purple-800">Student B:</span>
                                  <span>"{qaExample.answer}"</span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleSpeak(qaExample.answer)}
                                    className="h-6 w-6 p-0 hover:bg-purple-100"
                                    title={`Listen to answer`}
                                  >
                                    <Volume2 className="h-3 w-3 text-purple-600" />
                                  </Button>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })}
                      </div>
                    )}

                    {practice.type === "weather_responses" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {practice.examples?.map((example, exIndex) => {
                          if ('situation' in example && 'response' in example) {
                            const responseExample = example as { situation: string; response: string };
                            return (
                              <div key={exIndex} className="bg-white border rounded-lg p-3">
                                <div className="text-sm text-gray-600 mb-1">{responseExample.situation}</div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-blue-800">Say: "{responseExample.response}"</span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleSpeak(responseExample.response)}
                                    className="h-6 w-6 p-0 hover:bg-blue-100"
                                    title={`Listen to response`}
                                  >
                                    <Volume2 className="h-3 w-3 text-blue-600" />
                                  </Button>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* MCQ Practice Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
                ✅ Practice Questions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {SPEAKING_LISTENING_LESSON.mcqQuestions.map((question, questionIndex) => (
                <div key={questionIndex} className="border rounded-lg p-4">
                  <div className="flex items-start gap-2 mb-4">
                    <h4 className="font-medium text-gray-800 flex-1">
                      {questionIndex + 1}. {question.question}
                    </h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSpeak(question.question)}
                      className="h-6 w-6 p-0 hover:bg-gray-100 flex-shrink-0"
                      title="Listen to question"
                    >
                      <Volume2 className="h-3 w-3 text-gray-600" />
                    </Button>
                  </div>

                  <div className="space-y-2 mb-4">
                    {[
                      { key: 'A', text: question.optionA },
                      { key: 'B', text: question.optionB },
                      { key: 'C', text: question.optionC },
                      { key: 'D', text: question.optionD }
                    ].map((option) => (
                      <div
                        key={option.key}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedAnswers[questionIndex] === option.key
                            ? showResults[questionIndex]
                              ? isCorrect(questionIndex) && selectedAnswers[questionIndex] === option.key
                                ? 'bg-green-50 border-green-300'
                                : selectedAnswers[questionIndex] === option.key && !isCorrect(questionIndex)
                                ? 'bg-red-50 border-red-300'
                                : option.key === question.correctAnswer
                                ? 'bg-green-50 border-green-300'
                                : 'bg-gray-50 border-gray-200'
                              : 'bg-blue-50 border-blue-300'
                            : 'hover:bg-gray-50'
                        }`}
                        onClick={() => !showResults[questionIndex] && handleAnswerSelect(questionIndex, option.key)}
                      >
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                          selectedAnswers[questionIndex] === option.key
                            ? showResults[questionIndex]
                              ? isCorrect(questionIndex) && selectedAnswers[questionIndex] === option.key
                                ? 'bg-green-100 border-green-500 text-green-700'
                                : selectedAnswers[questionIndex] === option.key && !isCorrect(questionIndex)
                                ? 'bg-red-100 border-red-500 text-red-700'
                                : option.key === question.correctAnswer
                                ? 'bg-green-100 border-green-500 text-green-700'
                                : 'bg-gray-100 border-gray-400 text-gray-600'
                              : 'bg-blue-100 border-blue-500 text-blue-700'
                            : 'bg-white border-gray-300'
                        }`}>
                          {option.key}
                        </div>
                        <span className="flex-1">{option.text}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSpeak(option.text);
                          }}
                          className="h-6 w-6 p-0 hover:bg-gray-100"
                          title={`Listen to option ${option.key}`}
                        >
                          <Volume2 className="h-3 w-3 text-gray-600" />
                        </Button>
                        {showResults[questionIndex] && option.key === question.correctAnswer && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                        {showResults[questionIndex] && 
                         selectedAnswers[questionIndex] === option.key && 
                         option.key !== question.correctAnswer && (
                          <X className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                    ))}
                  </div>

                  {selectedAnswers[questionIndex] && !showResults[questionIndex] && (
                    <Button
                      onClick={() => handleSubmitAnswer(questionIndex)}
                      className="w-full"
                    >
                      Submit Answer
                    </Button>
                  )}

                  {showResults[questionIndex] && (
                    <div className={`mt-4 p-3 rounded-lg ${
                      isCorrect(questionIndex) ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                    }`}>
                      <div className="flex items-center gap-2 mb-2">
                        {isCorrect(questionIndex) ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <X className="h-4 w-4 text-red-600" />
                        )}
                        <span className={`font-medium ${
                          isCorrect(questionIndex) ? 'text-green-800' : 'text-red-800'
                        }`}>
                          {isCorrect(questionIndex) ? 'Correct!' : 'Incorrect'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">
                        <strong>Correct Answer:</strong> {question.correctAnswer}. {question.explanation}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="pt-6">
              <h3 className="font-medium mb-2 text-amber-700">Speaking Practice Tips</h3>
              <ul className="text-amber-600 text-sm space-y-2">
                <li>• Practice asking "What's the weather like?" with different tones</li>
                <li>• Look outside and describe what you see</li>
                <li>• Take turns being the person who asks and the person who answers</li>
                <li>• Listen carefully to your partner's pronunciation</li>
                <li>• Use gestures to help express the weather (point to sun, make rain motions)</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
