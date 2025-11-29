
import React from 'react';

type ExamProgressIndicatorProps = {
  totalQuestions: number;
  currentQuestion: number;
  answeredQuestions: number[];
};

export function ExamProgressIndicator({
  totalQuestions,
  currentQuestion,
  answeredQuestions,
}: ExamProgressIndicatorProps) {
  return (
    <div className="bg-secondary/20 p-4 rounded-md mb-6">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium">Exam Progress</span>
        <span className="text-sm">
          {answeredQuestions.length} of {totalQuestions} answered
        </span>
      </div>
      
      <div className="flex gap-1 flex-wrap">
        {Array.from({ length: totalQuestions }).map((_, index) => (
          <button
            key={index}
            className={`w-8 h-8 rounded-md text-xs font-medium transition-colors ${
              currentQuestion === index
                ? 'bg-primary text-primary-foreground'
                : answeredQuestions.includes(index)
                ? 'bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-100'
                : 'bg-muted text-muted-foreground'
            }`}
            onClick={() => {
              // This component doesn't handle navigation directly
              // The parent component would need to update the currentQuestionIndex
            }}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
