import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { ChevronLeft, FileText, PenLine, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";

export default function Exams() {
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  return (
    <div className="h-screen bg-gray-50">
      <main className="p-4 md:p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          {/* Page Title Banner */}
          <div className="bg-purple-600 text-white p-6 rounded-lg shadow-md mb-8">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-2">
              <div>
                <h1 className="text-2xl font-bold">Examinations</h1>
                <p className="text-purple-100">Prepare for your exams with comprehensive practice resources</p>
              </div>
              <Link href="/">
                <Button variant="outline" className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700 self-start md:self-auto">
                  <ChevronLeft className="h-5 w-5 mr-2" />
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>

          {/* Exam Options */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            {...fadeIn}
          >
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Link href="/questions">
                <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
                  <div className="flex items-center p-6">
                    <div className="bg-purple-100 p-3 rounded-full mr-4">
                      <PenLine className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-gray-800 mb-2">Study Past Questions</h2>
                      <p className="text-gray-600">
                        Study past questions from WAEC, NECO, and JAMB examinations. Test your knowledge and improve your exam readiness.
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Link href={isTeacher ? "/mock-exams/create" : "/mock-exams/practice"}>
                <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
                  <div className="flex items-center p-6">
                    <div className="bg-purple-100 p-3 rounded-full mr-4">
                      <FileText className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-gray-800 mb-2">Exam Practice</h2>
                      <p className="text-gray-600">
                        {isTeacher 
                          ? "Create and manage mock exams for your students." 
                          : "Practice exam questions and get instant feedback on your answers."
                        }
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          </motion.div>

          {/* Exam Information */}
          <div className="mt-12 space-y-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">About Our Exam Preparation</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: <BookOpen className="h-6 w-6 text-purple-600" />,
                  title: "Comprehensive Coverage",
                  description: "Access questions from multiple exam boards including WAEC, NECO, and JAMB."
                },
                {
                  icon: <FileText className="h-6 w-6 text-purple-600" />,
                  title: "Expert Solutions",
                  description: "Detailed explanations and step-by-step solutions for every question."
                },
                {
                  icon: <PenLine className="h-6 w-6 text-purple-600" />,
                  title: "Progress Tracking",
                  description: "Monitor your performance and identify areas for improvement."
                }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * (index + 3) }}
                >
                  <Card className="p-6 bg-white rounded-lg shadow-md border-0">
                    <div className="flex items-center mb-3">
                      <div className="bg-purple-100 p-2 rounded-full mr-3">
                        {item.icon}
                      </div>
                      <h3 className="font-bold text-gray-800">{item.title}</h3>
                    </div>
                    <p className="text-gray-600 ml-12">{item.description}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}