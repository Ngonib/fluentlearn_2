import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Volume2, Clock, BookOpen, ClipboardList } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

export default function StudentOralEnglish() {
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
                <h1 className="text-2xl md:text-3xl font-bold mb-1">Oral English Practice</h1>
                <p className="text-purple-100">Choose your study method below</p>
              </div>
              <Link href="/">
                <Button
                  variant="outline"
                  className="bg-purple-500 text-white border-purple-400 hover:bg-purple-700"
                >
                  <ChevronLeft className="h-5 w-5 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            {...fadeIn}
          >
            <Link href="/oral-english/exam">
              <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer">
                <div className="flex items-center p-6">
                  <div className="bg-purple-100 p-3 rounded-full mr-4">
                    <BookOpen className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Take Exam</h2>
                    <p className="text-gray-600">
                      Practice with filtered exam questions. Filter by topic or year and test your knowledge.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link href="/oral-english/practice">
              <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer">
                <div className="flex items-center p-6">
                  <div className="bg-indigo-100 p-3 rounded-full mr-4">
                    <BookOpen className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Timed Practice</h2>
                    <p className="text-gray-600">
                      Test yourself with timed practice sessions. Configure by topic, year, and duration.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link href="/oral-english/waec">
              <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer">
                <div className="flex items-center p-6">
                  <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <ClipboardList className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">WAEC Questions</h2>
                    <p className="text-gray-600">
                      Browse and study WAEC oral English questions by year or topic.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link href="/oral-english/neco">
              <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer">
                <div className="flex items-center p-6">
                  <div className="bg-green-100 p-3 rounded-full mr-4">
                    <ClipboardList className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">NECO Questions</h2>
                    <p className="text-gray-600">
                      Browse and study NECO oral English questions by year or topic.
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Card className="bg-purple-600 rounded-lg shadow-md overflow-hidden">
              <div className="p-4 text-white">
                <h2 className="flex items-center text-xl font-bold mb-3">
                  <BookOpen className="h-5 w-5 mr-2" />
                  Study Tips for Oral English
                </h2>
                <div className="space-y-2">
                  {[
                    "Browse questions by year to study systematically",
                    "Focus on the topics that are most challenging for you",
                    "Review explanations for questions you answered incorrectly",
                    "Practice regularly to improve your phonetics recognition"
                  ].map((tip, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-yellow-300" />
                      <span className="text-sm">{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}