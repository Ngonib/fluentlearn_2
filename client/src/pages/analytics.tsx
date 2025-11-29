import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Redirect } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Analytics() {
  const { user } = useAuth();

  // Redirect non-teachers
  if (user?.role !== "teacher") {
    return <Redirect to="/" />;
  }

  const { data: examQuestions = [], isLoading: isLoadingExams } = useQuery({
    queryKey: ["/api/exam-questions"],
  });

  const { data: primaryLessons = [], isLoading: isLoadingPrimary } = useQuery({
    queryKey: ["/api/primary-lessons"],
  });

  const { data: secondaryLessons = [], isLoading: isLoadingSecondary } = useQuery({
    queryKey: ["/api/secondary-lessons"],
  });

  // Compute statistics
  const totalQuestions = examQuestions.length + primaryLessons.length + secondaryLessons.length;

  const examsBySubject = examQuestions.reduce((acc: Record<string, number>, q) => {
    acc[q.subject] = (acc[q.subject] || 0) + 1;
    return acc;
  }, {});

  const examsBySyllabus = examQuestions.reduce((acc: Record<string, number>, q) => {
    acc[q.syllabus] = (acc[q.syllabus] || 0) + 1;
    return acc;
  }, {});

  const lessonsByGrade = [
    ...primaryLessons.map(l => ({ grade: l.gradeLevel, count: 1 })),
    ...secondaryLessons.map(l => ({ grade: l.gradeLevel, count: 1 }))
  ].reduce((acc: Record<string, number>, l) => {
    acc[l.grade] = (acc[l.grade] || 0) + 1;
    return acc;
  }, {});

  const subjectData = Object.entries(examsBySubject).map(([subject, count]) => ({
    subject,
    count
  }));

  const syllabusData = Object.entries(examsBySyllabus).map(([name, value]) => ({
    name,
    value
  }));

  const gradeData = Object.entries(lessonsByGrade).map(([grade, count]) => ({
    grade,
    count
  }));

  if (isLoadingExams || isLoadingPrimary || isLoadingSecondary) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <main className="flex-1 p-8 overflow-auto">
        <h1 className="text-2xl font-bold mb-8">Teacher Analytics Dashboard</h1>

        <div className="grid gap-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalQuestions}</div>
              </CardContent>
            </Card>
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Exam Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{examQuestions.length}</div>
              </CardContent>
            </Card>
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Lessons
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {primaryLessons.length + secondaryLessons.length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="col-span-1 bg-white">
              <CardHeader>
                <CardTitle>Questions by Subject</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="subject" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="col-span-1 bg-white">
              <CardHeader>
                <CardTitle>Exam Distribution by Syllabus</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={syllabusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {syllabusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="col-span-2 bg-white">
              <CardHeader>
                <CardTitle>Lessons by Grade Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gradeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="grade" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}