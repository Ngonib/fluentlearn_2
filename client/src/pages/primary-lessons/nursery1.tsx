import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, BookOpen, Volume2, FileText, Users 
} from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Nursery1Lessons() {
  const [, setLocation] = useLocation();

  const topics = [
    {
      title: "Letters",
      description: "Learn the alphabet and letter recognition",
      icon: <FileText className="h-8 w-8" />,
      color: "bg-blue-50 border-blue-200",
      textColor: "text-blue-700"
    },
    {
      title: "Consonants Sounds",
      description: "Practice consonant pronunciation and sounds",
      icon: <Volume2 className="h-8 w-8" />,
      color: "bg-green-50 border-green-200",
      textColor: "text-green-700"
    },
    {
      title: "Vowel Sounds",
      description: "Master vowel pronunciation and recognition",
      icon: <Volume2 className="h-8 w-8" />,
      color: "bg-purple-50 border-purple-200",
      textColor: "text-purple-700"
    },
    {
      title: "Blending Vowels and Consonants",
      description: "Combine sounds to form basic words",
      icon: <Users className="h-8 w-8" />,
      color: "bg-orange-50 border-orange-200",
      textColor: "text-orange-700"
    }
  ];

  return (
    <div className="flex h-screen bg-background">
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex flex-col items-center text-center space-y-4 mb-8">
          <div className="w-full flex justify-center">
            <Link href="/primary-lessons">
              <Button variant="outline" size="sm" className="text-sm md:text-base">
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to All Primary Lessons
              </Button>
            </Link>
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Nursery 1 School Lessons</h1>
            <p className="text-gray-600 mt-1 text-sm md:text-base">Foundation learning materials for nursery 1 students</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {topics.map((topic) => (
            <Card 
              key={topic.title} 
              className={`${topic.color} hover:shadow-lg transition-shadow cursor-pointer`}
              onClick={() => {
                if (topic.title === "Letters") {
                  setLocation("/primary-lessons/letters");
                } else if (topic.title === "Consonants Sounds") {
                  setLocation("/primary-lessons/consonant-sounds");
                } else if (topic.title === "Vowel Sounds") {
                  setLocation("/primary-lessons/vowel-sounds");
                } else if (topic.title === "Blending Vowels and Consonants") {
                  setLocation("/primary-lessons/blending");
                }
              }}
            >
              <CardHeader className="text-center">
                <div className={`flex justify-center mb-4 ${topic.textColor}`}>
                  {topic.icon}
                </div>
                <CardTitle className={`text-xl font-semibold ${topic.textColor}`}>
                  {topic.title}
                </CardTitle>
                <p className="text-gray-600 text-sm mt-2">
                  {topic.description}
                </p>
              </CardHeader>
              <CardContent className="text-center">
              </CardContent>
            </Card>
          ))}
        </div>

        
      </main>
    </div>
  );
}