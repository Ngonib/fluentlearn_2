
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, Volume2 } from "lucide-react";
import { Link } from "wouter";

export default function Letters() {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Generate array of letters A-Z with their phonetic pronunciations
  const letters = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
  
  // Phonetic pronunciations for each letter
  const phoneticPronunciations: Record<string, string> = {
    'A': '/eɪ/',
    'B': '/biː/',
    'C': '/siː/',
    'D': '/diː/',
    'E': '/iː/',
    'F': '/ɛf/',
    'G': '/dʒiː/',
    'H': '/eɪtʃ/',
    'I': '/aɪ/',
    'J': '/dʒeɪ/',
    'K': '/keɪ/',
    'L': '/ɛl/',
    'M': '/ɛm/',
    'N': '/ɛn/',
    'O': '/oʊ/',
    'P': '/piː/',
    'Q': '/kjuː/',
    'R': '/ɑːr/',
    'S': '/ɛs/',
    'T': '/tiː/',
    'U': '/juː/',
    'V': '/viː/',
    'W': '/ˈdʌbəl juː/',
    'X': '/ɛks/',
    'Y': '/waɪ/',
    'Z': '/ziː/'
  };

  // Example words for each letter with emoji representations
  const letterExamples: Record<string, Array<{word: string, emoji: string}>> = {
    'A': [
      { word: 'Apple', emoji: '🍎' },
      { word: 'Ant', emoji: '🐜' },
      { word: 'Airplane', emoji: '✈️' },
      { word: 'Anchor', emoji: '⚓' }
    ],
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
    'E': [
      { word: 'Elephant', emoji: '🐘' },
      { word: 'Eagle', emoji: '🦅' },
      { word: 'Egg', emoji: '🥚' },
      { word: 'Earth', emoji: '🌍' }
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
    'I': [
      { word: 'Ice Cream', emoji: '🍦' },
      { word: 'Iguana', emoji: '🦎' },
      { word: 'Island', emoji: '🏝️' },
      { word: 'Ink', emoji: '🖋️' }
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
    'O': [
      { word: 'Owl', emoji: '🦉' },
      { word: 'Orange', emoji: '🍊' },
      { word: 'Ocean', emoji: '🌊' },
      { word: 'Octopus', emoji: '🐙' }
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
    'U': [
      { word: 'Umbrella', emoji: '☂️' },
      { word: 'Unicorn', emoji: '🦄' },
      { word: 'Universe', emoji: '🌌' },
      { word: 'Uniform', emoji: '👔' }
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

  const speakLetter = (letter: string) => {
    if ('speechSynthesis' in window) {
      // Use lowercase to avoid "capital" prefix and just say the letter sound
      const utterance = new SpeechSynthesisUtterance(letter.toLowerCase());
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
            <h1 className="text-xl md:text-2xl font-bold">Letters</h1>
            <p className="text-gray-600 mt-1 text-sm md:text-base">Learn the alphabet and letter recognition</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {letters.map((letter) => (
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
                Letter {selectedLetter}
              </DialogTitle>
            </DialogHeader>
            {selectedLetter && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-lg font-medium text-gray-800 mb-2">Pronunciation</div>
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
