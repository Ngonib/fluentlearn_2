import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState, useEffect } from "react";
import {
  BookOpen,
  GraduationCap,
  ClipboardList,
  LogOut,
  Menu,
  School,
  Building,
  BarChart,
  Database,
  Users,
  Settings
} from "lucide-react";

export function SidebarContent() {
  const { user, logoutMutation } = useAuth();

  const getMenuItems = () => {
    const baseItems = [
      { icon: BarChart, label: 'Dashboard', path: '/' },
    ];

    if (user?.role === 'master_admin') {
      return [
        ...baseItems,
        { icon: Users, label: 'User Management', path: '/master-admin/users' },
        { icon: BookOpen, label: 'Questions', path: '/questions' },
        { icon: GraduationCap, label: 'Mock Exams', path: '/mock-exams' },
        { icon: School, label: 'Primary Lessons', path: '/primary-lessons' },
        { icon: GraduationCap, label: 'Secondary Lessons', path: '/secondary-lessons' },
        // { icon: PenTool, label: 'Oral English', path: '/oral-english' },  No PenTool Icon
        { icon: ClipboardList, label: 'Assignments', path: '/assignments' },
        { icon: BarChart, label: 'Analytics', path: '/analytics' },
        { icon: Settings, label: 'System Settings', path: '/master-admin/settings' },
      ];
    }

    if (user?.role === 'teacher') {
      return [
        ...baseItems,
        { icon: GraduationCap, label: 'Mock Exams', path: '/mock-exams' },
        { icon: School, label: 'Primary Lessons', path: '/primary-lessons' },
        { icon: GraduationCap, label: 'Secondary Lessons', path: '/secondary-lessons' },
        { icon: BookOpen, label: 'Blending Lessons', path: '/blending-lessons' },
        // { icon: PenTool, label: 'Oral English', path: '/oral-english' },  No PenTool Icon
        { icon: BarChart, label: 'Analytics', path: '/analytics' },
      ];
    }

    // Student menu items
    return [
      ...baseItems,
      { icon: School, label: 'Nursery and Primary', path: '/primary-lessons' },
      { icon: GraduationCap, label: 'Secondary Lessons', path: '/secondary-lessons' },
      // { icon: PenTool, label: 'Oral English', path: '/oral-english/student' },  No PenTool Icon
    ];
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b bg-purple-600">
        <h1 className="text-xl md:text-2xl font-bold text-white">FLUENTLEARN</h1>
      </div>

      <div className="p-4 border-b bg-purple-600/90">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback className="bg-purple-200 text-purple-700">
              {user?.displayName?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-white">{user?.displayName}</p>
            <p className="text-sm text-purple-100/80 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 bg-white">
        <div className="space-y-2">
          {getMenuItems().map((item) => (
            <Link key={item.label} href={item.path}>
              <Button variant="ghost" className="w-full justify-start">
                {item.icon && <item.icon className="mr-2 h-4 w-4" />}
                {item.label}
              </Button>
            </Link>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t bg-white">
        <Button
          variant="ghost"
          className="w-full justify-start text-red-500 hover:text-red-600"
          onClick={() => logoutMutation.mutate()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) {
    return null; 
  }

  return (
    <div className="hidden md:flex flex-col fixed left-0 top-0 h-screen w-64 border-r bg-white z-40">
      <SidebarContent />
    </div>
  );
}