import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Plus, Loader2 } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import type { MockExam } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function MockExams() {
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";

  const { data: mockExams = [], isLoading } = useQuery<MockExam[]>({
    queryKey: ["/api/mock-exams"],
  });

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-4 md:p-8 pt-16 md:pt-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-0 mb-8">
            <div>
              <div className="flex items-center mb-2">
                <Link href="/exams">
                  <Button variant="ghost" className="mr-4">
                    <ChevronLeft className="h-5 w-5 mr-2" />
                    Back to Exams
                  </Button>
                </Link>
              </div>
              <h1 className="text-2xl font-semibold">Mock Exams</h1>
              <p className="text-muted-foreground mt-2">Create and manage mock exams for your students</p>
            </div>
            {isTeacher && (
              <Link href="/mock-exams/create">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Mock Exam
                </Button>
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading mock exams...</span>
            </div>
          ) : mockExams.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">
                {isTeacher
                  ? "You haven't created any mock exams yet."
                  : "No mock exams are available at the moment."}
              </p>
              {isTeacher && (
                <Link href="/mock-exams/create">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Mock Exam
                  </Button>
                </Link>
              )}
            </Card>
          ) : (
            <div className="grid gap-4">
              {mockExams.map((exam) => (
                <Card key={exam.id} className="p-6 hover:shadow-lg transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-semibold mb-2">{exam.title}</h2>
                      <p className="text-muted-foreground mb-2">{exam.description}</p>
                      <div className="flex gap-2 mb-3">
                        <span className="bg-secondary/30 text-secondary-foreground text-xs px-2 py-1 rounded">
                          {exam.syllabus}
                        </span>
                        <span className="bg-secondary/30 text-secondary-foreground text-xs px-2 py-1 rounded">
                          {exam.subject}
                        </span>
                        <span className="bg-secondary/30 text-secondary-foreground text-xs px-2 py-1 rounded">
                          {exam.year}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {isTeacher ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                              Actions
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-32">
                            <Link href={`/mock-exams/${exam.id}/edit`}>
                              <DropdownMenuItem>
                                Edit Exam
                              </DropdownMenuItem>
                            </Link>
                            <Link href={`/mock-exams/${exam.id}/view`}>
                              <DropdownMenuItem>
                                View Results
                              </DropdownMenuItem>
                            </Link>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <Link href={`/mock-exams/take/${exam.id}`}>
                          <Button size="sm">
                            Take Exam
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}