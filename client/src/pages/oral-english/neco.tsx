import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import type { OralEnglishQuestion } from "@shared/schema";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

export default function NecoOralEnglish() {
  const { data: questions = [] } = useQuery<OralEnglishQuestion[]>({
    queryKey: ["/api/oral-english/questions/all"],
  });

  // Filter only NECO questions
  const necoQuestions = questions.filter(q => q.syllabus === "NECO");

  // Get unique topics and years
  const uniqueTopics = Array.from(
    new Set(necoQuestions.map(q => q.topic))
  ).filter(Boolean);

  const uniqueYears = Array.from(
    new Set(necoQuestions.map(q => q.year))
  ).sort((a, b) => b - a); // Sort years in descending order

  return (
    <div>
      <main className="p-0 md:p-0 overflow-auto pb-20 bg-gray-50">
        <div className="max-w-4xl mx-auto space-y-8">
          <motion.div 
            className="bg-purple-600 text-white p-6 rounded-lg mb-6 shadow-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-1">NECO Oral English</h1>
                <p className="text-purple-100">Browse questions by topic or year ({necoQuestions.length} questions available)</p>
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

          <Tabs defaultValue="topic" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px] mx-auto">
              <TabsTrigger value="topic">By Topic</TabsTrigger>
              <TabsTrigger value="year">By Year</TabsTrigger>
            </TabsList>

            <TabsContent value="topic">
              <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto"
                {...fadeIn}
              >
                {uniqueTopics.length > 0 ? (
                  uniqueTopics.map((topic, index) => (
                    <motion.div 
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 * index }}
                    >
                      <Link href={`/oral-english/neco/topics/${topic.toLowerCase().replace(/\s+/g, '-')}`}>
                        <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
                          <div className="flex items-center p-4">
                            <div className="bg-purple-100 p-3 rounded-full mr-4">
                              <span className="h-6 w-6 text-purple-600 font-bold flex items-center justify-center">{index + 1}</span>
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-bold text-gray-800">{topic}</h3>
                              <p className="text-sm text-gray-600">Practice {topic.toLowerCase()} questions from NECO</p>
                            </div>
                          </div>
                        </Card>
                      </Link>
                    </motion.div>
                  ))
                ) : (
                  <Card className="col-span-full p-8 text-center bg-white rounded-lg shadow-md">
                    <p className="text-muted-foreground">
                      No topics available yet. Please check back later.
                    </p>
                  </Card>
                )}
              </motion.div>
            </TabsContent>

            <TabsContent value="year">
              <motion.div 
                className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto"
                {...fadeIn}
              >
                {uniqueYears.length > 0 ? (
                  uniqueYears.map((year, index) => (
                    <motion.div 
                      key={year}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 * index }}
                    >
                      <Link href={`/oral-english/neco/years/${year}`}>
                        <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden p-3">
                          <div className="flex flex-col items-center justify-center text-center">
                            <div className="bg-indigo-100 p-2 rounded-full w-12 h-12 flex items-center justify-center mb-2">
                              <span className="text-indigo-600 font-bold">{year}</span>
                            </div>
                            <h3 className="font-bold text-gray-800">NECO {year}</h3>
                            <p className="text-xs text-gray-600 mt-1">Past Questions</p>
                          </div>
                        </Card>
                      </Link>
                    </motion.div>
                  ))
                ) : (
                  <Card className="col-span-full p-8 text-center bg-white rounded-lg shadow-md">
                    <p className="text-muted-foreground">
                      No questions available yet. Please check back later.
                    </p>
                  </Card>
                )}
              </motion.div>
            </TabsContent>
          </Tabs>

          {uniqueTopics.length === 0 && uniqueYears.length === 0 && (
            <div className="text-center text-muted-foreground">
              <p>No questions available yet. Check back later once teachers add content.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}