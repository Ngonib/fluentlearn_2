import { useEffect, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import type { Editor as TinyMCEEditor } from 'tinymce';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  showMathTools?: boolean;
}

export default function RichTextEditor({ value, onChange, showMathTools = false }: RichTextEditorProps) {
  const editorRef = useRef<TinyMCEEditor | null>(null);

  useEffect(() => {
    if (showMathTools) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/mathquill/0.10.1/mathquill.min.js';
      document.head.appendChild(script);

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/mathquill/0.10.1/mathquill.css';
      document.head.appendChild(link);
    }
  }, [showMathTools]);

  const mathSymbols = [
    '±', '×', '÷', '≠', '≈', '≤', '≥', '∑', '∏', '√', '∛', '∜',
    'π', '∞', '∫', '∂', '∇', '∆', 'θ', 'α', 'β', 'γ', 'δ', 'ε'
  ];

  return (
    <div className="relative">
      {showMathTools && (
        <div className="mb-2 p-2 bg-muted rounded-md flex flex-wrap gap-2">
          {mathSymbols.map((symbol) => (
            <button
              key={symbol}
              type="button"
              onClick={() => {
                if (editorRef.current) {
                  const editor = editorRef.current;
                  editor.insertContent(symbol);
                }
              }}
              className="w-8 h-8 flex items-center justify-center border rounded hover:bg-primary/10"
            >
              {symbol}
            </button>
          ))}
        </div>
      )}
      <Editor
        apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
        init={{
          skin: false,
          content_css: false,
          height: 300,
          menubar: false,
          statusbar: false,
          plugins: ['lists', 'link', 'table'],
          toolbar: 'bold italic underline | bullist numlist | link table',
          content_style: `
            body { 
              font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif; 
              font-size: 16px;
              margin: 1rem;
            }
          `,
          setup: (editor: TinyMCEEditor) => {
            editor.on('init', () => {
              editorRef.current = editor;
            });
          }
        }}
        value={value}
        onEditorChange={onChange}
      />
    </div>
  );
}