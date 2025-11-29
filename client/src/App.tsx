import React from "react";
import { Route, Switch, Router, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import Layout from "@/components/Layout";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Questions from "@/pages/questions";
import Assignments from "@/pages/assignments";
import PrimaryLessons from "@/pages/primary-lessons";
import Nursery1 from "@/pages/primary-lessons/nursery1";
import Nursery2 from "@/pages/primary-lessons/nursery2";
import Primary from "@/pages/primary-lessons/primary";
import SecondaryLessons from "@/pages/secondary-lessons";
import Analytics from "@/pages/analytics";
import Exams from "@/pages/exams";
import CreateMockExam from "@/pages/mock-exams/create";
import TakeExam from "@/pages/mock-exams/take";
import ExamPractice from "@/pages/mock-exams/practice";
import Profile from "@/pages/profile";
import About from "@/pages/about";
import OralEnglish from "@/pages/oral-english";
import StudentOralEnglish from "@/pages/oral-english/student";
import OralEnglishPractice from "@/pages/oral-english/practice";
import WaecOralEnglish from "@/pages/oral-english/waec";
import NecoOralEnglish from "@/pages/oral-english/neco";
import WaecTopicQuestions from "@/pages/oral-english/waec/topics/[topic]";
import WaecYearQuestions from "@/pages/oral-english/waec/years/[year]";
import NecoTopicQuestions from "@/pages/oral-english/neco/topics/[topic]";
import NecoYearQuestions from "@/pages/oral-english/neco/years/[year]";
import MockExams from "@/pages/mock-exams";
import Letters from "@/pages/primary-lessons/letters";
import ConsonantSounds from "@/pages/primary-lessons/consonant-sounds";
import VowelSounds from "@/pages/primary-lessons/vowel-sounds";
import VocabularyBuilding from "@/pages/primary-lessons/vocabulary";
import GrammarAndSentenceStructure from "@/pages/primary-lessons/grammar";
import ReadingComprehension from "@/pages/primary-lessons/reading-comprehension";
import CreativeWriting from "@/pages/primary-lessons/creative-writing";
import SpeakingAndListening from "@/pages/primary-lessons/speaking-listening";
import AssessmentRevision from "@/pages/assessment-revision";
import StudentAssessments from "@/pages/student-assessments";
import BlendingLessons from "@/pages/blending-lessons";
import StudentBlendingLessons from "@/pages/student-blending-lessons";
import TeacherBlendingLessons from "@/pages/teacher-blending-lessons";

// Role-based component for blending lessons
function RoleBasedBlendingLessons() {
  const { user } = useAuth();
  
  if (user?.role === "teacher" || user?.role === "master_admin") {
    return <TeacherBlendingLessons />;
  }
  
  return <StudentBlendingLessons />;
}

function ProtectedRoute({ component: Component, ...props }: any) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  return <Component {...props} />;
}

function RouterComponent() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <Router>
      <Switch>
        <Route path="/auth">
          {user ? <Redirect to="/" /> : <AuthPage />}
        </Route>
        <Route>
          <Layout>
            <Switch>
              <ProtectedRoute path="/primary-lessons/nursery1" component={Nursery1} />
              <ProtectedRoute path="/primary-lessons/nursery2" component={Nursery2} />
              <ProtectedRoute path="/primary-lessons/primary" component={Primary} />
              <ProtectedRoute path="/primary-lessons/letters" component={Letters} />
              <ProtectedRoute path="/primary-lessons/consonant-sounds" component={ConsonantSounds} />
              <ProtectedRoute path="/primary-lessons/vowel-sounds" component={VowelSounds} />
              <ProtectedRoute path="/primary-lessons/vocabulary" component={VocabularyBuilding} />
              <ProtectedRoute path="/primary-lessons/grammar" component={GrammarAndSentenceStructure} />
              <ProtectedRoute path="/primary-lessons/reading-comprehension" component={ReadingComprehension} />
              <ProtectedRoute path="/primary-lessons/creative-writing" component={CreativeWriting} />
              <ProtectedRoute path="/primary-lessons/speaking-listening" component={SpeakingAndListening} />
              <ProtectedRoute path="/primary-lessons/speaking" component={SpeakingAndListening} />
              <ProtectedRoute path="/primary-lessons/blending" component={RoleBasedBlendingLessons} />
              <ProtectedRoute path="/blending-lessons" component={BlendingLessons} />
              <ProtectedRoute path="/oral-english/waec/topics/:topic" component={WaecTopicQuestions} />
              <ProtectedRoute path="/oral-english/waec/years/:year" component={WaecYearQuestions} />
              <ProtectedRoute path="/oral-english/neco/topics/:topic" component={NecoTopicQuestions} />
              <ProtectedRoute path="/oral-english/neco/years/:year" component={NecoYearQuestions} />
              <ProtectedRoute path="/oral-english/student" component={StudentOralEnglish} />
              <ProtectedRoute path="/oral-english/practice" component={OralEnglishPractice} />
              <ProtectedRoute path="/oral-english/waec" component={WaecOralEnglish} />
              <ProtectedRoute path="/oral-english/neco" component={NecoOralEnglish} />
              <ProtectedRoute path="/oral-english" component={OralEnglish} />
              <ProtectedRoute path="/mock-exams/create" component={CreateMockExam} />
              <ProtectedRoute path="/mock-exams/take/:id" component={TakeExam} />
              <ProtectedRoute path="/mock-exams/practice" component={ExamPractice} />
              <ProtectedRoute path="/mock-exams" component={MockExams} />
              <ProtectedRoute path="/questions" component={Questions} />
              <ProtectedRoute path="/assignments" component={Assignments} />
              <ProtectedRoute path="/primary-lessons" component={PrimaryLessons} />
              <ProtectedRoute path="/secondary-lessons" component={SecondaryLessons} />
              <ProtectedRoute path="/analytics" component={Analytics} />
              <ProtectedRoute path="/exams" component={Exams} />
              <ProtectedRoute path="/profile" component={Profile} />
              <ProtectedRoute path="/about" component={About} />
              <ProtectedRoute path="/assessment-revision" component={AssessmentRevision} />
              <ProtectedRoute path="/student-assessments" component={StudentAssessments} />
              <ProtectedRoute path="/" component={Dashboard} />
              <Route component={NotFound} />
            </Switch>
          </Layout>
        </Route>
      </Switch>
    </Router>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterComponent />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;