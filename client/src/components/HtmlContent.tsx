import React from 'react';

interface HtmlContentProps {
  html: string;
  className?: string;
}

/**
 * A component to safely render HTML content from TinyMCE or other rich text editors
 */
export default function HtmlContent({ html, className = '' }: HtmlContentProps) {
  return (
    <div 
      className={className}
      dangerouslySetInnerHTML={{ __html: html }} 
    />
  );
}