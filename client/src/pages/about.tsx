import React from 'react';
import { Info, School, BookOpen, Users, Award, Globe } from 'lucide-react';
import Layout from '@/components/Layout';

export default function About() {
  const currentYear = new Date().getFullYear();
  
  return (
    <Layout>
      <div className="container mx-auto py-8 px-4 space-y-10">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-purple-800">About FluentLearn</h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            An advanced educational platform designed to revolutionize exam preparation through innovative learning technologies
          </p>
        </div>

        {/* Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-lg shadow-md border-2 border-purple-200">
            <div className="flex items-center mb-4">
              <School className="h-8 w-8 text-purple-600 mr-3" />
              <h2 className="text-xl font-semibold">Our Mission</h2>
            </div>
            <p className="text-gray-600">
              To provide accessible, high-quality educational resources that help students excel in their examinations and academic pursuits.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-2 border-purple-200">
            <div className="flex items-center mb-4">
              <BookOpen className="h-8 w-8 text-purple-600 mr-3" />
              <h2 className="text-xl font-semibold">Comprehensive Learning</h2>
            </div>
            <p className="text-gray-600">
              FluentLearn covers multiple curricula with detailed lessons, practice questions, and mock exams designed by experienced educators.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-2 border-purple-200">
            <div className="flex items-center mb-4">
              <Users className="h-8 w-8 text-purple-600 mr-3" />
              <h2 className="text-xl font-semibold">For Students & Teachers</h2>
            </div>
            <p className="text-gray-600">
              Our platform connects students with teachers, providing tools for effective teaching and engaging learning experiences.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-2 border-purple-200">
            <div className="flex items-center mb-4">
              <Award className="h-8 w-8 text-purple-600 mr-3" />
              <h2 className="text-xl font-semibold">Exam Excellence</h2>
            </div>
            <p className="text-gray-600">
              Specially designed for WAEC, NECO, and other examination boards with focus on key subjects and topics.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-2 border-purple-200">
            <div className="flex items-center mb-4">
              <Globe className="h-8 w-8 text-purple-600 mr-3" />
              <h2 className="text-xl font-semibold">Accessible Anywhere</h2>
            </div>
            <p className="text-gray-600">
              Learn anytime, anywhere with our mobile-responsive platform designed for various devices and internet connections.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border-2 border-purple-200">
            <div className="flex items-center mb-4">
              <Info className="h-8 w-8 text-purple-600 mr-3" />
              <h2 className="text-xl font-semibold">Continuous Improvement</h2>
            </div>
            <p className="text-gray-600">
              We constantly update our content and features based on educational research and user feedback.
            </p>
          </div>
        </div>

        {/* Website Link and Contact */}
        <div className="mt-12 bg-purple-50 p-6 rounded-lg border border-purple-200 text-center">
          <div className="flex flex-col items-center justify-center space-y-2">
            <h3 className="text-xl font-semibold text-purple-700">Visit Our Official Website</h3>
            <a 
              href="https://www.fluentlearn.co.uk" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center text-purple-600 hover:text-purple-800 font-medium transition-colors"
            >
              <Globe className="mr-2 h-5 w-5" />
              www.fluentlearn.co.uk
            </a>
            <p className="text-sm text-gray-600 mt-2">
              For more resources, updates, and information about our educational services
            </p>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="mt-8 border-t pt-8 text-center">
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="flex items-center">
              <School className="h-6 w-6 text-purple-600 mr-2" />
              <h2 className="text-2xl font-bold text-purple-800">FluentLearn</h2>
            </div>
            <p className="text-gray-600">© {currentYear} FluentLearn Educational Platform</p>
            <p className="text-sm text-gray-500 max-w-md">
              All rights reserved. The content on this platform is protected by copyright and may not be reproduced without permission.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}