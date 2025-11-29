
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, Volume2 } from "lucide-react";
import { Link } from "wouter";

export default function ConsonantSounds() {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Consonant letters only (excluding vowels A, E, I, O, U)
  const consonants = ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z'];
  
  // Phonetic pronunciations for consonant letters
  const phoneticPronunciations: Record<string, string> = {
    'B': '/b/',
    'C': '/k/ or /s/',
    'D': '/d/',
    'F': '/f/',
    'G': '/g/ or /dʒ/',
    'H': '/h/',
    'J': '/dʒ/',
    'K': '/k/',
    'L': '/l/',
    'M': '/m/',
    'N': '/n/',
    'P': '/p/',
    'Q': '/kw/',
    'R': '/r/',
    'S': '/s/ or /z/',
    'T': '/t/',
    'V': '/v/',
    'W': '/w/',
    'X': '/ks/ or /gz/',
    'Y': '/j/',
    'Z': '/z/'
  };

  // Example words for each consonant with emoji representations
  const letterExamples: Record<string, Array<{word: string, emoji: string}>> = {
    'B': [
      { word: 'Bee', emoji: '🐝' },
      { word: 'Ball', emoji: '⚽' },
      { word: 'Banana', emoji: '🍌' },
      { word: 'Bear', emoji: '🐻' }
    ],
    'C': [
      { word: 'Cat', emoji: '🐱' },
      { word: 'Car', emoji: '🚗' },
      { word: 'Cake', emoji: '🎂' },
      { word: 'Crown', emoji: '👑' }
    ],
    'D': [
      { word: 'Dog', emoji: '🐕' },
      { word: 'Duck', emoji: '🦆' },
      { word: 'Diamond', emoji: '💎' },
      { word: 'Drum', emoji: '🥁' }
    ],
    'F': [
      { word: 'Fish', emoji: '🐠' },
      { word: 'Frog', emoji: '🐸' },
      { word: 'Fire', emoji: '🔥' },
      { word: 'Flower', emoji: '🌸' }
    ],
    'G': [
      { word: 'Giraffe', emoji: '🦒' },
      { word: 'Grapes', emoji: '🍇' },
      { word: 'Guitar', emoji: '🎸' },
      { word: 'Ghost', emoji: '👻' }
    ],
    'H': [
      { word: 'Horse', emoji: '🐴' },
      { word: 'House', emoji: '🏠' },
      { word: 'Hat', emoji: '🎩' },
      { word: 'Heart', emoji: '❤️' }
    ],
    'J': [
      { word: 'Jellyfish', emoji: '🎐' },
      { word: 'Juice', emoji: '🧃' },
      { word: 'Jacket', emoji: '🧥' },
      { word: 'Jar', emoji: '🏺' }
    ],
    'K': [
      { word: 'Kite', emoji: '🪁' },
      { word: 'Key', emoji: '🔑' },
      { word: 'Kangaroo', emoji: '🦘' },
      { word: 'King', emoji: '👑' }
    ],
    'L': [
      { word: 'Lion', emoji: '🦁' },
      { word: 'Lemon', emoji: '🍋' },
      { word: 'Leaf', emoji: '🍃' },
      { word: 'Lock', emoji: '🔒' }
    ],
    'M': [
      { word: 'Monkey', emoji: '🐵' },
      { word: 'Moon', emoji: '🌙' },
      { word: 'Mouse', emoji: '🐭' },
      { word: 'Mountain', emoji: '⛰️' }
    ],
    'N': [
      { word: 'Nest', emoji: '🪺' },
      { word: 'Nose', emoji: '👃' },
      { word: 'Net', emoji: '🥅' },
      { word: 'Nail', emoji: '💅' }
    ],
    'P': [
      { word: 'Penguin', emoji: '🐧' },
      { word: 'Pizza', emoji: '🍕' },
      { word: 'Pig', emoji: '🐷' },
      { word: 'Piano', emoji: '🎹' }
    ],
    'Q': [
      { word: 'Queen', emoji: '👸' },
      { word: 'Question', emoji: '❓' },
      { word: 'Quilt', emoji: '🛏️' },
      { word: 'Quail', emoji: '🐦' }
    ],
    'R': [
      { word: 'Rabbit', emoji: '🐰' },
      { word: 'Rainbow', emoji: '🌈' },
      { word: 'Robot', emoji: '🤖' },
      { word: 'Ring', emoji: '💍' }
    ],
    'S': [
      { word: 'Snake', emoji: '🐍' },
      { word: 'Sun', emoji: '☀️' },
      { word: 'Star', emoji: '⭐' },
      { word: 'Ship', emoji: '🚢' }
    ],
    'T': [
      { word: 'Tiger', emoji: '🐅' },
      { word: 'Tree', emoji: '🌳' },
      { word: 'Turtle', emoji: '🐢' },
      { word: 'Train', emoji: '🚂' }
    ],
    'V': [
      { word: 'Volcano', emoji: '🌋' },
      { word: 'Violin', emoji: '🎻' },
      { word: 'Vase', emoji: '🏺' },
      { word: 'Vehicle', emoji: '🚙' }
    ],
    'W': [
      { word: 'Whale', emoji: '🐋' },
      { word: 'Wolf', emoji: '🐺' },
      { word: 'Watch', emoji: '⌚' },
      { word: 'Wind', emoji: '💨' }
    ],
    'X': [
      { word: 'X-ray', emoji: '🩻' },
      { word: 'Xylophone', emoji: '🎵' },
      { word: 'Xenops', emoji: '🐦' },
      { word: 'Xerus', emoji: '🐿️' }
    ],
    'Y': [
      { word: 'Yacht', emoji: '🛥️' },
      { word: 'Yak', emoji: '🐂' },
      { word: 'Yarn', emoji: '🧶' },
      { word: 'Yellow', emoji: '💛' }
    ],
    'Z': [
      { word: 'Zebra', emoji: '🦓' },
      { word: 'Zoo', emoji: '🦁' },
      { word: 'Zipper', emoji: '🤐' },
      { word: 'Zero', emoji: '0️⃣' }
    ]
  };

  // Audio files for specific letters
  const audioFiles: Record<string, string> = {
    'Q': '/audio/alphasounds-q_1755027859585.mp3',
    'S': '/audio/alphasounds-s_1754994203913.mp3',
    'T': '/audio/alphasounds-t_1755027589360.mp3',
    'X': '/audio/alphasounds-x_1754994854029.mp3'
  };

  const speakLetter = async (letter: string) => {
    const upperLetter = letter.toUpperCase();
    
    // Check if we have a custom audio file for this letter
    const audioFile = audioFiles[upperLetter];
    
    if (audioFile) {
      try {
        const audio = new Audio(audioFile);
        audio.volume = 1;
        await audio.play();
        console.log(`Playing custom audio for letter ${upperLetter}`);
        return;
      } catch (error) {
        console.error(`Failed to play custom audio for ${upperLetter}:`, error);
        // Fall back to speech synthesis
      }
    }
    
    // Fall back to speech synthesis
    if ('speechSynthesis' in window) {
      const consonantSounds: Record<string, string> = {
        'B': 'buh',
        'C': 'kuh', 
        'D': 'duh',
        'F': 'fuh',
        'G': 'guh',
        'H': 'huh',
        'J': 'juh',
        'K': 'kuh',
        'L': 'luh',
        'M': 'muh',
        'N': 'nuh',
        'P': 'puh',
        'Q': 'kwuh',
        'R': 'ruh',
        'S': 'Sssss',
        'T': 'tuh',
        'V': 'vuh',
        'W': 'wuh',
        'X': 'ksuh',
        'Y': 'yuh',
        'Z': 'zuh'
      };
      
      const sound = consonantSounds[upperLetter] || letter.toLowerCase();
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
            <h1 className="text-xl md:text-2xl font-bold">Consonant Sounds</h1>
            <p className="text-gray-600 mt-1 text-sm md:text-base">Learn consonant letters and their sounds</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-4">
          {consonants.map((letter) => (
            <Card 
              key={letter} 
              className={`
                hover:shadow-lg transition-all duration-300 cursor-pointer border-2
                ${selectedLetter === letter 
                  ? 'bg-blue-50 border-blue-300 shadow-lg' 
                  : 'bg-white border-gray-200 hover:border-blue-200'
                }
              `}
              onClick={() => {
                setSelectedLetter(letter);
                setIsModalOpen(true);
              }}
            >
              <CardContent className="p-6 text-center">
                <div className="text-4xl md:text-5xl font-bold text-blue-700 mb-3">
                  {letter}
                </div>
                <div className="text-2xl md:text-3xl font-normal text-blue-600 mb-2">
                  {letter.toLowerCase()}
                </div>
                <div className="text-sm font-mono text-gray-600 mb-4">
                  {phoneticPronunciations[letter]}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-blue-200 text-blue-700 hover:bg-blue-50"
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
              <DialogTitle className="text-center text-xl font-semibold text-blue-700">
                Consonant {selectedLetter}
              </DialogTitle>
            </DialogHeader>
            {selectedLetter && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-lg font-medium text-gray-800 mb-2">Sound</div>
                  <div className="text-2xl font-mono text-blue-700 mb-4">
                    {phoneticPronunciations[selectedLetter]}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="text-center">
                    <h4 className="font-medium text-gray-800 mb-3">Uppercase</h4>
                    <div className="text-5xl font-bold text-blue-700 mb-3">
                      {selectedLetter}
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => speakLetter(selectedLetter)}
                      className="border-blue-200 text-blue-700 hover:bg-blue-100 w-full"
                    >
                      <Volume2 className="h-4 w-4 mr-2" />
                      Say "{selectedLetter}"
                    </Button>
                  </div>
                  <div className="text-center">
                    <h4 className="font-medium text-gray-800 mb-3">Lowercase</h4>
                    <div className="text-5xl font-bold text-blue-600 mb-3">
                      {selectedLetter.toLowerCase()}
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => speakLetter(selectedLetter.toLowerCase())}
                      className="border-blue-200 text-blue-700 hover:bg-blue-100 w-full"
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
                        className="flex flex-col items-center p-3 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
                        onClick={() => speakLetter(example.word)}
                      >
                        <div className="text-3xl mb-2">{example.emoji}</div>
                        <div className="text-sm font-medium text-blue-700 text-center">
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
