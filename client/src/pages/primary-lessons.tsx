import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { BookOpen, Users, GraduationCap } from "lucide-react";

export default function PrimaryLessons() {
  const [, setLocation] = useLocation();

  const categories = [
    {
      title: "Nursery 1",
      description: "Early learning activities and basic concepts for the youngest learners",
      icon: <Users className="h-8 w-8" />,
      path: "/primary-lessons/nursery1",
      color: "bg-blue-50 border-blue-200"
    },
    {
      title: "Nursery 2", 
      description: "Building foundational skills and preparing for primary education",
      icon: <BookOpen className="h-8 w-8" />,
      path: "/primary-lessons/nursery2",
      color: "bg-green-50 border-green-200"
    },
    {
      title: "Primary",
      description: "Comprehensive primary education curriculum and lessons",
      icon: <GraduationCap className="h-8 w-8" />,
      path: "/primary-lessons/primary",
      color: "bg-purple-50 border-purple-200"
    }
  ];

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Nursery and Primary</h1>
        <p className="text-gray-600">Select a category to access lessons and activities</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Card key={category.title} className={`${category.color} hover:shadow-lg transition-shadow cursor-pointer`}>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4 text-gray-700">
                {category.icon}
              </div>
              <CardTitle className="text-xl font-semibold">{category.title}</CardTitle>
              <CardDescription className="text-gray-600">
                {category.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button 
                onClick={() => setLocation(category.path)}
                className="w-full"
                variant="default"
              >
                Access {category.title}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}