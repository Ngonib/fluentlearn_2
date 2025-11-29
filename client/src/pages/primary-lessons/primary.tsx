import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { BookOpen, Users, PenTool, Volume2, FileText, CheckCircle } from "lucide-react";

export default function Primary() {
  const [, setLocation] = useLocation();

  const modules = [
    {
      title: "Vocabulary Building",
      description: "Expand word knowledge and understanding through interactive exercises",
      icon: <BookOpen className="h-8 w-8" />,
      path: "/primary-lessons/vocabulary",
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100",
      textColor: "text-blue-600"
    },
    {
      title: "Grammar and Sentence Structure",
      description: "Learn proper grammar rules and sentence construction techniques",
      icon: <FileText className="h-8 w-8" />,
      path: "/primary-lessons/grammar",
      color: "bg-green-50 border-green-200 hover:bg-green-100",
      textColor: "text-green-600"
    },
    {
      title: "Reading Comprehension",
      description: "Develop reading skills and text understanding abilities",
      icon: <Users className="h-8 w-8" />,
      path: "/primary-lessons/reading-comprehension",
      color: "bg-purple-50 border-purple-200 hover:bg-purple-100",
      textColor: "text-purple-600"
    },
    {
      title: "Speaking and Listening Skills",
      description: "Practice oral communication and active listening techniques",
      icon: <Volume2 className="h-8 w-8" />,
      path: "/primary-lessons/speaking",
      color: "bg-orange-50 border-orange-200 hover:bg-orange-100",
      textColor: "text-orange-600"
    },
    {
      title: "Creative Writing and Composition",
      description: "Express ideas through creative writing and structured composition",
      icon: <PenTool className="h-8 w-8" />,
      path: "/primary-lessons/creative-writing",
      color: "bg-red-50 border-red-200 hover:bg-red-100",
      textColor: "text-red-600"
    },
    {
      title: "Assessment and Revision",
      description: "Test knowledge and review learned concepts systematically",
      icon: <CheckCircle className="h-8 w-8" />,
      path: "/assessment-revision",
      color: "bg-indigo-50 border-indigo-200 hover:bg-indigo-100",
      textColor: "text-indigo-600"
    }
  ];

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Primary Education Modules</h1>
        <p className="text-gray-600">Comprehensive learning modules for primary school students (Grades 1-6)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((module) => (
          <Card 
            key={module.title} 
            className={`${module.color} hover:shadow-lg transition-shadow cursor-pointer`}
            onClick={() => setLocation(module.path)}
          >
            <CardHeader className="text-center">
              <div className={`flex justify-center mb-4 ${module.textColor}`}>
                {module.icon}
              </div>
              <CardTitle className={`text-xl font-semibold ${module.textColor}`}>
                {module.title}
              </CardTitle>
              <CardDescription className="text-gray-600">
                {module.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button 
                className="w-full"
                variant="default"
              >
                Access Module
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}