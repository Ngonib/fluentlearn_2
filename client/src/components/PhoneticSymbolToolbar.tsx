import React from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PhoneticSymbolToolbarProps {
  onSymbolClick: (symbol: string) => void;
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

export default function PhoneticSymbolToolbar({ onSymbolClick }: PhoneticSymbolToolbarProps) {
  // Prevent form submission when clicking a symbol
  const handleSymbolClick = (e: React.MouseEvent, symbol: string) => {
    e.preventDefault();
    e.stopPropagation();
    onSymbolClick(symbol);
  };

  return (
    <Card className="p-3 mb-4 border-2 border-primary bg-primary/5">
      <h3 className="text-sm font-medium mb-2 text-primary">Phonetic IPA Symbols</h3>
      <Tabs defaultValue="vowels" className="w-full">
        <TabsList className="mb-2">
          <TabsTrigger value="vowels">Vowels</TabsTrigger>
          <TabsTrigger value="consonants">Consonants</TabsTrigger>
          <TabsTrigger value="stress">Stress/Intonation</TabsTrigger>
          <TabsTrigger value="diacritics">Diacritics</TabsTrigger>
        </TabsList>
        
        <ScrollArea className="h-[100px]">
          <TabsContent value="vowels" className="flex flex-wrap gap-1">
            {vowelSymbols.map((symbol) => (
              <Button 
                key={symbol}
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2 py-1 font-mono text-sm"
                onClick={(e) => handleSymbolClick(e, symbol)}
              >
                {symbol}
              </Button>
            ))}
          </TabsContent>
          
          <TabsContent value="consonants" className="flex flex-wrap gap-1">
            {consonantSymbols.map((symbol) => (
              <Button 
                key={symbol}
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2 py-1 font-mono text-sm"
                onClick={(e) => handleSymbolClick(e, symbol)}
              >
                {symbol}
              </Button>
            ))}
          </TabsContent>
          
          <TabsContent value="stress" className="flex flex-wrap gap-1">
            {stressAndIntonationSymbols.map((symbol) => (
              <Button 
                key={symbol}
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2 py-1 font-mono text-sm"
                onClick={(e) => handleSymbolClick(e, symbol)}
              >
                {symbol}
              </Button>
            ))}
          </TabsContent>
          
          <TabsContent value="diacritics" className="flex flex-wrap gap-1">
            {diacriticSymbols.map((symbol) => (
              <Button 
                key={symbol}
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2 py-1 font-mono text-sm"
                onClick={(e) => handleSymbolClick(e, symbol)}
              >
                {symbol}
              </Button>
            ))}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </Card>
  );
}