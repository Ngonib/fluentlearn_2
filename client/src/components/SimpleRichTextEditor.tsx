import React, { useState, useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, ListOrdered } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface SimpleRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function SimpleRichTextEditor({ 
  value, 
  onChange, 
  className = '' 
}: SimpleRichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const applyFormatting = (format: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    let formattedText = '';
    let cursorPosition = 0;
    
    switch (format) {
      case 'bold':
        formattedText = `<strong>${selectedText}</strong>`;
        cursorPosition = start + 8 + selectedText.length;
        break;
      case 'italic':
        formattedText = `<em>${selectedText}</em>`;
        cursorPosition = start + 4 + selectedText.length;
        break;
      case 'underline':
        formattedText = `<u>${selectedText}</u>`;
        cursorPosition = start + 3 + selectedText.length;
        break;
      case 'ul':
        formattedText = `<ul>\n  <li>${selectedText}</li>\n</ul>`;
        cursorPosition = start + 13 + selectedText.length;
        break;
      case 'ol':
        formattedText = `<ol>\n  <li>${selectedText}</li>\n</ol>`;
        cursorPosition = start + 13 + selectedText.length;
        break;
      default:
        return;
    }
    
    const newValue = value.substring(0, start) + formattedText + value.substring(end);
    onChange(newValue);
    
    // Set cursor position after the operation
    setTimeout(() => {
      if (textarea) {
        textarea.focus();
        textarea.setSelectionRange(cursorPosition, cursorPosition);
      }
    }, 0);
  };
  
  return (
    <div className={`border rounded-md ${className}`}>
      <div className="flex gap-1 p-2 border-b bg-muted/50">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => applyFormatting('bold')}
          title="Bold"
          type="button"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => applyFormatting('italic')}
          title="Italic"
          type="button"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => applyFormatting('underline')}
          title="Underline"
          type="button"
        >
          <Underline className="h-4 w-4" />
        </Button>
        <div className="w-px h-4 bg-border my-auto mx-1" />
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => applyFormatting('ul')}
          title="Bullet List"
          type="button"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => applyFormatting('ol')}
          title="Numbered List"
          type="button"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
      </div>
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[180px] border-0 focus-visible:ring-0 resize-y rounded-none rounded-b-md"
      />
    </div>
  );
}