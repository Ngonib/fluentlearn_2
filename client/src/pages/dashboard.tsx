import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { 
  BookOpen, 
  FileText, 
  PlusCircle, 
  Users, 
  BarChart3, 
  GraduationCap,
  School,
  ClipboardList,
  Target,
  Trophy,
  BookMarked,
  PenTool,
  Shield,
  Settings,
  Database,
  UserCheck,
  HelpCircle,
  Mic
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { 
  Book, 
  Clock, Lightbulb, Volume2,
  Zap as Lightning
} from "lucide-react";
import { SiLinkedin, SiInstagram, SiX } from "react-icons/si";
import { FaTiktok } from "react-icons/fa6";
import { Link } from "wouter";
import { motion } from "framer-motion";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

export default function Dashboard() {
  const { user } = useAuth();

  if (user?.role === "student") {
    return <StudentDashboard />;
  }

  if (user?.role === "master_admin") {
    return <MasterAdminDashboard />;
  }

  return <TeacherDashboard />;
}

function StudentDashboard() {
  const [, setLocation] = useLocation();

  const studentFeatures = [
    {
      title: "Nursery & Primary Lessons",
      description: "Access interactive phonics and primary lessons",
      icon: <BookOpen className="h-8 w-8 text-emerald-600" />,
      path: "/primary-lessons",
      color: "bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
    },
    {
      title: "Secondary School Lessons",
      description: "Comprehensive secondary education lessons and oral English practice",
      icon: <GraduationCap className="h-8 w-8 text-red-600" />,
      path: "/secondary-lessons",
      color: "bg-red-50 border-red-200 hover:bg-red-100"
    },
    {
      title: "Oral English Practice",
      description: "Practice oral English questions and pronunciation",
      icon: <PenTool className="h-8 w-8 text-green-600" />,
      path: "/oral-english/practice",
      color: "bg-green-50 border-green-200 hover:bg-green-100"
    },
    {
      title: "Examinations (WAEC, NECO and JAMB)",
      description: "Practice with past questions and exam resources",
      icon: <FileText className="h-8 w-8 text-indigo-600" />,
      path: "/exams",
      color: "bg-indigo-50 border-indigo-200 hover:bg-indigo-100"
    }
  ];

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Dashboard</h1>
        <p className="text-gray-600">Welcome to your learning portal</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {studentFeatures.map((feature, index) => (
          <Card 
            key={index} 
            className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${feature.color}`}
            onClick={() => setLocation(feature.path)}
          >
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-3">
                {feature.icon}
              </div>
              <CardTitle className="text-lg font-semibold text-gray-800">
                {feature.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center pt-0">
              <CardDescription className="text-sm text-gray-600">
                {feature.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MasterAdminDashboard() {
  const [, setLocation] = useLocation();

  const { data: systemStats } = useQuery({
    queryKey: ["/api/master-admin/system-stats"],
  });

  const { data: allUsers } = useQuery({
    queryKey: ["/api/master-admin/users"],
  });

  const adminFeatures = [
    {
      title: "User Management",
      description: "Manage all users, roles, and permissions",
      icon: <Users className="h-8 w-8 text-red-600" />,
      path: "/master-admin/users",
      color: "bg-red-50 border-red-200 hover:bg-red-100"
    },
    {
      title: "System Analytics",
      description: "View comprehensive system statistics and metrics",
      icon: <BarChart3 className="h-8 w-8 text-blue-600" />,
      path: "/master-admin/analytics",
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100"
    },
    {
      title: "Content Management",
      description: "Oversee all questions, lessons, and assignments",
      icon: <Database className="h-8 w-8 text-green-600" />,
      path: "/master-admin/content",
      color: "bg-green-50 border-green-200 hover:bg-green-100"
    },
    {
      title: "System Settings",
      description: "Configure global system settings and preferences",
      icon: <Settings className="h-8 w-8 text-purple-600" />,
      path: "/master-admin/settings",
      color: "bg-purple-50 border-purple-200 hover:bg-purple-100"
    }
  ];

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8 flex items-center gap-3">
        <Shield className="h-8 w-8 text-red-600" />
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Master Admin Dashboard</h1>
          <p className="text-gray-600">Full system control and management</p>
        </div>
      </div>

      {/* System Statistics */}
      {systemStats && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">System Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{systemStats.users}</div>
                <div className="text-sm text-gray-600">Users</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{systemStats.questions}</div>
                <div className="text-sm text-gray-600">Questions</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{systemStats.exams}</div>
                <div className="text-sm text-gray-600">Exams</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{systemStats.primaryLessons}</div>
                <div className="text-sm text-gray-600">Primary Lessons</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-cyan-600">{systemStats.secondaryLessons}</div>
                <div className="text-sm text-gray-600">Secondary Lessons</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-indigo-600">{systemStats.oralEnglishQuestions}</div>
                <div className="text-sm text-gray-600">Oral English</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-pink-600">{systemStats.assignments}</div>
                <div className="text-sm text-gray-600">Assignments</div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Admin Features */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Administration Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {adminFeatures.map((feature, index) => (
            <Card 
              key={index} 
              className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${feature.color}`}
              onClick={() => setLocation(feature.path)}
            >
              <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-3">
                  {feature.icon}
                </div>
                <CardTitle className="text-lg font-semibold text-gray-800">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center pt-0">
                <CardDescription className="text-sm text-gray-600">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Users */}
      {allUsers && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Recent Users</h2>
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Display Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Grade Level</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allUsers.slice(0, 5).map((user: any) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.username}</TableCell>
                      <TableCell>{user.displayName}</TableCell>
                      <TableCell>
                        <Badge variant={user.role === 'master_admin' ? 'destructive' : 
                                      user.role === 'teacher' ? 'default' : 'secondary'}>
                          {user.role.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.gradeLevel || 'N/A'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Access to All Features */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Quick Access</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/questions")}
          >
            <FileText className="h-5 w-5" />
            <span className="text-xs">Questions</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/mock-exams")}
          >
            <Target className="h-5 w-5" />
            <span className="text-xs">Exams</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/primary-lessons")}
          >
            <School className="h-5 w-5" />
            <span className="text-xs">Primary</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/secondary-lessons")}
          >
            <GraduationCap className="h-5 w-5" />
            <span className="text-xs">Secondary</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/oral-english")}
          >
            <PenTool className="h-5 w-5" />
            <span className="text-xs">Oral English</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/analytics")}
          >
            <BarChart3 className="h-5 w-5" />
            <span className="text-xs">Analytics</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

function TeacherDashboard() {
  const [, setLocation] = useLocation();

  const teacherFeatures = [
    {
      title: "Oral English",
      description: "Manage oral English practice questions",
      icon: <Mic className="h-8 w-8 text-red-600" />,
      path: "/oral-english",
      color: "bg-red-50 border-red-200 hover:bg-red-100"
    },
    {
      title: "Nursery and Primary Lessons",
      description: "Create lessons for nursery and primary students",
      icon: <BookOpen className="h-8 w-8 text-green-600" />,
      path: "/primary-lessons",
      color: "bg-green-50 border-green-200 hover:bg-green-100"
    },
    {
      title: "Secondary Lessons", 
      description: "Create lessons for secondary school students",
      icon: <GraduationCap className="h-8 w-8 text-purple-600" />,
      path: "/secondary-lessons",
      color: "bg-purple-50 border-purple-200 hover:bg-purple-100"
    },
    {
      title: "Examinations",
      description: "WAEC, NECO and JAMB exam papers",
      icon: <FileText className="h-8 w-8 text-orange-600" />,
      path: "/exams",
      color: "bg-orange-50 border-orange-200 hover:bg-orange-100"
    },
    {
      title: "Question Bank",
      description: "Create and manage exam questions",
      icon: <HelpCircle className="h-8 w-8 text-blue-600" />,
      path: "/questions",
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100"
    },
    {
      title: "Assignments",
      description: "Create and assign homework tasks",
      icon: <ClipboardList className="h-8 w-8 text-cyan-600" />,
      path: "/assignments",
      color: "bg-cyan-50 border-cyan-200 hover:bg-cyan-100"
    }
  ];

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-lg">
        <h1 className="text-2xl font-bold mb-2">Teacher Dashboard</h1>
        <p className="text-purple-100">Manage your educational content and track student progress</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teacherFeatures.map((feature, index) => (
          <motion.div key={index} {...fadeIn} transition={{ delay: index * 0.1 }}>
            <Card 
              className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${feature.color}`}
              onClick={() => setLocation(feature.path)}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{feature.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/questions")}
          >
            <HelpCircle className="h-5 w-5" />
            <span className="text-xs">Add Question</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/primary-lessons")}
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-xs">Primary Lesson</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/secondary-lessons")}
          >
            <GraduationCap className="h-5 w-5" />
            <span className="text-xs">Secondary Lesson</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-20 flex flex-col gap-2"
            onClick={() => setLocation("/exams")}
          >
            <FileText className="h-5 w-5" />
            <span className="text-xs">Create Exam</span>
          </Button>
        </div>
      </div>
    </div>
  );
}