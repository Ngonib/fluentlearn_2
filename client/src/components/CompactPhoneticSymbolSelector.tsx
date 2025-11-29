import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronDown, ChevronUp, Keyboard } from 'lucide-react';

interface CompactPhoneticSymbolSelectorProps {
  onSymbolClick: (symbol: string) => void;
  position?: 'top' | 'bottom'; // where to place the dropdown
}

// Groups of phonetic symbols for better organization
const vowelSymbols = [
  'i:', 'ɪ', 'e', 'æ', 'ɑ:', 'ɒ', 'ɔ:', 'ʊ', 'u:', 'ʌ', 'ɜ:', 'ə', 'eɪ', 'aɪ', 'ɔɪ', 'əʊ', 'aʊ', 'ɪə', 'eə', 'ʊə'
];

const consonantSymbols = [
  'p', 'b', 't', 'd', 'k', 'g', 'f', 'v', 'θ', 'ð', 's', 'z', 'ʃ', 'ʒ', 'h', 'm', 'n', 'ŋ', 'l', 'r', 'j', 'w', 'tʃ', 'dʒ'
];

const stressAndIntonationSymbols = [
  'ˈ', 'ˌ', '↗', '↘', '→', '↑', '↓', '/', '\\', '|', '‖'
];

const diacriticSymbols = [
  '̩', '̯', '̥', '̊', '̬', '̤', '̰', '̼', '̪', '̺', '̻', '̹', '̜', '̟', '̠', '̈', '̽', '̃', '̝', '̞', '̘', '̙'
];

export default function CompactPhoneticSymbolSelector({ 
  onSymbolClick, 
  position = 'bottom' 
}: CompactPhoneticSymbolSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [popupStyle, setPopupStyle] = useState<React.CSSProperties>({});

  // Update popup position when button is clicked
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const popupWidth = 280; // Same as w-[280px] in the className
      const popupHeight = 200; // Approximate height of the popup
      
      // Calculate optimal left position to keep popup visible within viewport
      let leftPos = buttonRect.left;
      if (leftPos + popupWidth > viewportWidth) {
        leftPos = Math.max(0, viewportWidth - popupWidth - 10);
      }
      
      // Calculate vertical position based on available space
      let topPos;
      if (position === 'top') {
        // Try to position above, but if not enough space, position below
        if (buttonRect.top > popupHeight) {
          topPos = buttonRect.top - popupHeight;
        } else {
          topPos = buttonRect.bottom + 10;
        }
      } else {
        // Try to position below, but if not enough space, position above
        if (viewportHeight - buttonRect.bottom > popupHeight) {
          topPos = buttonRect.bottom + 10;
        } else {
          topPos = Math.max(10, buttonRect.top - popupHeight);
        }
      }
      
      setPopupStyle({
        position: 'fixed',
        top: `${topPos}px`,
        left: `${leftPos}px`,
        zIndex: 9999,
      });
    }
  }, [isOpen, position]);

  // Prevent form submission when clicking a symbol
  const handleSymbolClick = (e: React.MouseEvent, symbol: string) => {
    e.preventDefault();
    e.stopPropagation();
    onSymbolClick(symbol);
  };

  // Close popup when clicking outside
  const popupRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Don't close if clicking on the button (toggle behavior managed in onClick)
      if (buttonRef.current?.contains(event.target as Node)) {
        return;
      }
      
      // Close if clicking outside both button and popup
      if (
        isOpen && 
        popupRef.current && 
        !popupRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    // Add event listener with a small delay to prevent immediate closing
    // This helps with the initial click that opens the popup
    if (isOpen) {
      const timer = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 100);
      
      return () => {
        clearTimeout(timer);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
    
    return undefined;
  }, [isOpen]);

  return (
    <div className="relative w-full">
      <Button
        ref={buttonRef}
        type="button"
        variant="ghost"
        size="sm"
        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-1 text-gray-500 hover:text-primary"
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(!isOpen);
        }}
        title="IPA Symbols"
      >
        <Keyboard className="h-4 w-4" />
      </Button>

      {isOpen && (
        <Card 
          ref={popupRef}
          style={popupStyle}
          className="p-2 border border-gray-200 bg-white shadow-lg w-[280px]"
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-medium text-primary">IPA Symbols</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.preventDefault();
                setIsOpen(false);
              }}
            >
              {position === 'top' ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </Button>
          </div>

          <Tabs defaultValue="vowels" className="w-full">
            <TabsList className="mb-1 h-7">
              <TabsTrigger value="vowels" className="text-xs px-2 py-1">Vowels</TabsTrigger>
              <TabsTrigger value="consonants" className="text-xs px-2 py-1">Consonants</TabsTrigger>
              <TabsTrigger value="stress" className="text-xs px-2 py-1">Stress</TabsTrigger>
              <TabsTrigger value="diacritics" className="text-xs px-2 py-1">Diacritics</TabsTrigger>
            </TabsList>
            
            <ScrollArea className="h-[100px]">
              <TabsContent value="vowels" className="flex flex-wrap gap-1 m-0">
                {vowelSymbols.map((symbol) => (
                  <Button 
                    key={symbol}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 py-0 font-mono text-sm"
                    onClick={(e) => handleSymbolClick(e, symbol)}
                  >
                    {symbol}
                  </Button>
                ))}
              </TabsContent>
              
              <TabsContent value="consonants" className="flex flex-wrap gap-1 m-0">
                {consonantSymbols.map((symbol) => (
                  <Button 
                    key={symbol}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 py-0 font-mono text-sm"
                    onClick={(e) => handleSymbolClick(e, symbol)}
                  >
                    {symbol}
                  </Button>
                ))}
              </TabsContent>
              
              <TabsContent value="stress" className="flex flex-wrap gap-1 m-0">
                {stressAndIntonationSymbols.map((symbol) => (
                  <Button 
                    key={symbol}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 py-0 font-mono text-sm"
                    onClick={(e) => handleSymbolClick(e, symbol)}
                  >
                    {symbol}
                  </Button>
                ))}
              </TabsContent>
              
              <TabsContent value="diacritics" className="flex flex-wrap gap-1 m-0">
                {diacriticSymbols.map((symbol) => (
                  <Button 
                    key={symbol}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 py-0 font-mono text-sm"
                    onClick={(e) => handleSymbolClick(e, symbol)}
                  >
                    {symbol}
                  </Button>
                ))}
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </Card>
      )}
    </div>
  );
}