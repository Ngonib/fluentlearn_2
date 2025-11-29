
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, Volume2 } from "lucide-react";
import { Link } from "wouter";

export default function VowelSounds() {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Vowel letters only
  const vowels = ['A', 'E', 'I', 'O', 'U'];
  
  // Phonetic pronunciations for vowel letters
  const phoneticPronunciations: Record<string, string> = {
    'A': '/æ/ or /eɪ/',
    'E': '/ɛ/ or /iː/',
    'I': '/ɪ/ or /aɪ/',
    'O': '/ɒ/ or /oʊ/',
    'U': '/ʌ/ or /juː/'
  };

  // Example words for each vowel with emoji representations
  const letterExamples: Record<string, Array<{word: string, emoji: string}>> = {
    'A': [
      { word: 'Apple', emoji: '🍎' },
      { word: 'Ant', emoji: '🐜' },
      { word: 'Airplane', emoji: '✈️' },
      { word: 'Alligator', emoji: '🐊' }
    ],
    'E': [
      { word: 'Elephant', emoji: '🐘' },
      { word: 'Egg', emoji: '🥚' },
      { word: 'Eagle', emoji: '🦅' },
      { word: 'Ear', emoji: '👂' }
    ],
    'I': [
      { word: 'Ice cream', emoji: '🍦' },
      { word: 'Igloo', emoji: '🏠' },
      { word: 'Insect', emoji: '🐛' },
      { word: 'Island', emoji: '🏝️' }
    ],
    'O': [
      { word: 'Orange', emoji: '🍊' },
      { word: 'Octopus', emoji: '🐙' },
      { word: 'Owl', emoji: '🦉' },
      { word: 'Ocean', emoji: '🌊' }
    ],
    'U': [
      { word: 'Umbrella', emoji: '☂️' },
      { word: 'Unicorn', emoji: '🦄' },
      { word: 'Under', emoji: '⬇️' },
      { word: 'Uniform', emoji: '👕' }
    ]
  };

  // Audio files for specific vowel letters
  const audioFiles: Record<string, string> = {
    'U': '/audio/btalpha-13-u-dotted_1754995061559.mp3'
  };

  const speakLetter = async (letter: string) => {
    const upperLetter = letter.toUpperCase();
    
    // Check if we have a custom audio file for this vowel
    const audioFile = audioFiles[upperLetter];
    
    if (audioFile) {
      try {
        const audio = new Audio(audioFile);
        audio.volume = 1;
        await audio.play();
        console.log(`Playing custom audio for vowel ${upperLetter}`);
        return;
      } catch (error) {
        console.error(`Failed to play custom audio for ${upperLetter}:`, error);
        // Fall back to speech synthesis
      }
    }
    
    // Fall back to speech synthesis
    if ('speechSynthesis' in window) {
      // Map vowels to their phonetic sounds
      const vowelSounds: Record<string, string> = {
        'A': 'ah',
        'E': 'eh', 
        'I': 'ih',
        'O': 'oh',
        'U': 'uh'
      };
      
      const sound = vowelSounds[upperLetter] || letter.toLowerCase();
      const utterance = new SpeechSynthesisUtterance(sound);
      utterance.rate = 0.8;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex flex-col items-center text-center space-y-4 mb-8">
          <div className="w-full flex justify-center">
            <Link href="/primary-lessons/nursery1">
              <Button variant="outline" size="sm" className="text-sm md:text-base">
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to Nursery 1 Lessons
              </Button>
            </Link>
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Vowel Sounds</h1>
            <p className="text-gray-600 mt-1 text-sm md:text-base">Learn vowel letters and their sounds</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {vowels.map((letter) => (
            <Card 
              key={letter} 
              className={`
                hover:shadow-lg transition-all duration-300 cursor-pointer border-2
                ${selectedLetter === letter 
                  ? 'bg-purple-50 border-purple-300 shadow-lg' 
                  : 'bg-white border-gray-200 hover:border-purple-200'
                }
              `}
              onClick={() => {
                setSelectedLetter(letter);
                setIsModalOpen(true);
              }}
            >
              <CardContent className="p-6 text-center">
                <div className="text-4xl md:text-5xl font-bold text-purple-700 mb-3">
                  {letter}
                </div>
                <div className="text-2xl md:text-3xl font-normal text-purple-600 mb-2">
                  {letter.toLowerCase()}
                </div>
                <div className="text-sm font-mono text-gray-600 mb-4">
                  {phoneticPronunciations[letter]}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-purple-200 text-purple-700 hover:bg-purple-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakLetter(letter);
                  }}
                >
                  <Volume2 className="h-3 w-3 mr-1" />
                  Play
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-center text-xl font-semibold text-purple-700">
                Vowel {selectedLetter}
              </DialogTitle>
            </DialogHeader>
            {selectedLetter && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-lg font-medium text-gray-800 mb-2">Sound</div>
                  <div className="text-2xl font-mono text-purple-700 mb-4">
                    {phoneticPronunciations[selectedLetter]}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="text-center">
                    <h4 className="font-medium text-gray-800 mb-3">Uppercase</h4>
                    <div className="text-5xl font-bold text-purple-700 mb-3">
                      {selectedLetter}
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => speakLetter(selectedLetter)}
                      className="border-purple-200 text-purple-700 hover:bg-purple-100 w-full"
                    >
                      <Volume2 className="h-4 w-4 mr-2" />
                      Say "{selectedLetter}"
                    </Button>
                  </div>
                  <div className="text-center">
                    <h4 className="font-medium text-gray-800 mb-3">Lowercase</h4>
                    <div className="text-5xl font-bold text-purple-600 mb-3">
                      {selectedLetter.toLowerCase()}
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => speakLetter(selectedLetter.toLowerCase())}
                      className="border-purple-200 text-purple-700 hover:bg-purple-100 w-full"
                    >
                      <Volume2 className="h-4 w-4 mr-2" />
                      Say "{selectedLetter.toLowerCase()}"
                    </Button>
                  </div>
                </div>
                
                {/* Examples Section */}
                <div className="border-t pt-4">
                  <h4 className="text-lg font-medium text-gray-800 mb-4 text-center">
                    Words that start with "{selectedLetter}"
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {letterExamples[selectedLetter]?.map((example, index) => (
                      <div 
                        key={index}
                        className="flex flex-col items-center p-3 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors cursor-pointer"
                        onClick={() => speakLetter(example.word)}
                      >
                        <div className="text-3xl mb-2">{example.emoji}</div>
                        <div className="text-sm font-medium text-purple-700 text-center">
                          {example.word}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 text-center mt-3">
                    Click on any image to hear the word
                  </p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
