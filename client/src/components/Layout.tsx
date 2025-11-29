import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  Home, User, CreditCard, Info, Bell, Menu, LogOut, ChevronLeft,
  GraduationCap, BarChart
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Sidebar, { SidebarContent } from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/questions': 'Question Bank',
  '/assignments': 'Assignments',
  '/primary-lessons': 'Nursery and Primary Lessons',
  '/secondary-lessons': 'Secondary Lessons',
  '/analytics': 'Analytics',
  '/exams': 'Examinations',
  '/mock-exams': 'Mock Exams',
  '/mock-exams/create': 'Create Mock Exam',
  '/mock-exams/practice': 'Practice Exam',
  '/mock-exams/take': 'Take Exam',
  '/profile': 'Profile',
  '/subscription': 'Subscription',
  '/about': 'About FluentLearn'
};

export default function Layout({ children }: LayoutProps) {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      {/* Mobile Top Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-purple-600 md:hidden shadow-md">
        <div className="flex items-center justify-between p-3 sm:p-4">
          <div className="flex items-center">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white hover:text-purple-100 hover:bg-white/10 mr-3 p-2">
                  <Menu className="h-6 w-6 sm:h-7 sm:w-7" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 sm:w-72">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <div className="flex items-center">
              {location !== '/' && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-white hover:text-purple-100 hover:bg-white/10 mr-2 p-2"
                  onClick={() => window.history.back()}
                >
                  <ChevronLeft className="h-6 w-6 sm:h-7 sm:w-7" />
                </Button>
              )}
              <h1 className="text-lg sm:text-2xl font-bold text-white">{PAGE_TITLES[location] || 'FLUENTLEARN'}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <Button variant="ghost" size="icon" className="text-white hover:text-purple-100 hover:bg-white/10 p-2 h-10 w-10">
              <Bell className="h-6 w-6 sm:h-7 sm:w-7" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full hover:bg-white/10 p-0">
                  <Avatar className="h-9 w-9 sm:h-10 sm:w-10">
                    <AvatarFallback className="bg-purple-200 text-purple-700 text-sm sm:text-base">
                      {user?.displayName?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <User className="mr-2 h-6 w-6" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => logoutMutation.mutate()}>
                  <LogOut className="mr-2 h-6 w-6" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:ml-64">
        <main className="flex-1 p-4 md:p-8 pt-16 md:pt-8 mt-4 md:mt-4 overflow-auto pb-24 md:pb-12">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-purple-600 border-t border-purple-400 md:hidden shadow-lg">
          <div className="grid grid-cols-4 gap-0">
            <Link href="/" className="block">
              <button className="flex flex-col items-center justify-center w-full py-3 px-1 text-white">
                <Home className="h-6 w-6 sm:h-7 sm:w-7" />
                <span className="text-xs sm:text-sm mt-1 font-medium">HOME</span>
              </button>
            </Link>
            <Link href="/profile" className="block">
              <button className="flex flex-col items-center justify-center w-full py-3 px-1 text-purple-100/80 hover:text-white">
                <User className="h-6 w-6 sm:h-7 sm:w-7" />
                <span className="text-xs sm:text-sm mt-1 font-medium">PROFILE</span>
              </button>
            </Link>
            <Link href="/subscription" className="block">
              <button className="flex flex-col items-center justify-center w-full py-3 px-1 text-purple-100/80 hover:text-white">
                <CreditCard className="h-6 w-6 sm:h-7 sm:w-7" />
                <span className="text-xs sm:text-sm mt-1 font-medium">SUBSCRIBE</span>
              </button>
            </Link>
            <Link href="/about" className="block">
              <button className="flex flex-col items-center justify-center w-full py-3 px-1 text-purple-100/80 hover:text-white">
                <Info className="h-6 w-6 sm:h-7 sm:w-7" />
                <span className="text-xs sm:text-sm mt-1 font-medium">ABOUT</span>
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}