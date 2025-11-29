// Enhanced speech synthesis utility with better browser compatibility

export class SpeechManager {
  private static instance: SpeechManager;
  private isInitialized = false;
  private voices: SpeechSynthesisVoice[] = [];
  private preferredVoice: SpeechSynthesisVoice | null = null;

  private constructor() {
    this.initialize();
  }

  public static getInstance(): SpeechManager {
    if (!SpeechManager.instance) {
      SpeechManager.instance = new SpeechManager();
    }
    return SpeechManager.instance;
  }

  private initialize() {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this browser');
      return;
    }

    // Load voices
    this.loadVoices();
    
    // Listen for voice changes
    speechSynthesis.addEventListener('voiceschanged', () => {
      this.loadVoices();
    });

    this.isInitialized = true;
  }

  private loadVoices() {
    this.voices = speechSynthesis.getVoices();
    this.selectPreferredVoice();
  }

  private selectPreferredVoice() {
    if (this.voices.length === 0) return;

    // Priority order for voice selection
    const voicePreferences = [
      // High quality voices
      (voice: SpeechSynthesisVoice) => voice.name.toLowerCase().includes('enhanced') && voice.lang.startsWith('en'),
      (voice: SpeechSynthesisVoice) => voice.name.toLowerCase().includes('premium') && voice.lang.startsWith('en'),
      (voice: SpeechSynthesisVoice) => voice.name.toLowerCase().includes('neural') && voice.lang.startsWith('en'),
      
      // Platform specific quality voices
      (voice: SpeechSynthesisVoice) => voice.name.includes('Google') && voice.lang.startsWith('en'),
      (voice: SpeechSynthesisVoice) => voice.name.includes('Microsoft') && voice.lang.startsWith('en'),
      (voice: SpeechSynthesisVoice) => voice.name.includes('Apple') && voice.lang.startsWith('en'),
      
      // Default English voices
      (voice: SpeechSynthesisVoice) => voice.lang === 'en-US',
      (voice: SpeechSynthesisVoice) => voice.lang === 'en-GB',
      (voice: SpeechSynthesisVoice) => voice.lang.startsWith('en'),
      
      // Any available voice as fallback
      () => true
    ];

    for (const preference of voicePreferences) {
      const voice = this.voices.find(preference);
      if (voice) {
        this.preferredVoice = voice;
        console.log('Selected voice:', voice.name, voice.lang);
        break;
      }
    }
  }

  public async speak(text: string): Promise<void> {
    if (!text || !this.isInitialized || !('speechSynthesis' in window)) {
      console.warn('Cannot speak: Speech synthesis not available or text is empty');
      return;
    }

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    // Wait a bit for cancel to complete
    await new Promise(resolve => setTimeout(resolve, 10));

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configure utterance
      if (this.preferredVoice) {
        utterance.voice = this.preferredVoice;
      }
      
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      utterance.pitch = 1.0;
      utterance.volume = 0.9;

      // Event handlers
      utterance.onstart = () => {
        console.log('Speech started:', text.substring(0, 50));
      };

      utterance.onend = () => {
        console.log('Speech ended');
        resolve();
      };

      utterance.onerror = (event) => {
        // Don't treat interruption as an error - it's normal behavior
        if (event.error === 'interrupted' || event.error === 'canceled') {
          console.log('Speech was interrupted (normal behavior)');
          resolve();
        } else {
          console.error('Speech error:', event.error);
          reject(new Error(`Speech synthesis error: ${event.error}`));
        }
      };

      // Speak the text
      try {
        speechSynthesis.speak(utterance);
        
        // Fallback timeout in case onend doesn't fire
        setTimeout(() => {
          if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
            resolve();
          }
        }, Math.max(text.length * 100, 3000)); // Estimate based on text length, minimum 3 seconds
        
      } catch (error) {
        console.error('Failed to speak:', error);
        reject(error);
      }
    });
  }

  public stop() {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  public isSupported(): boolean {
    return this.isInitialized && 'speechSynthesis' in window;
  }
}

// Debounce speech requests to prevent rapid clicking issues
let speechTimeout: NodeJS.Timeout | null = null;

// Convenience function for easy usage
export const speakText = async (text: string): Promise<void> => {
  const speechManager = SpeechManager.getInstance();
  
  // Clear any pending speech request
  if (speechTimeout) {
    clearTimeout(speechTimeout);
  }
  
  // Debounce speech requests by 100ms
  return new Promise((resolve, reject) => {
    speechTimeout = setTimeout(async () => {
      try {
        // Ensure voices are loaded
        if (speechManager.getAvailableVoices().length === 0) {
          // Wait for voices to load
          await new Promise(voiceResolve => {
            const checkVoices = () => {
              if (speechSynthesis.getVoices().length > 0) {
                voiceResolve(true);
              } else {
                setTimeout(checkVoices, 100);
              }
            };
            checkVoices();
          });
        }
        
        await speechManager.speak(text);
        resolve();
      } catch (error) {
        reject(error);
      }
    }, 100);
  });
};

export const stopSpeech = () => {
  const speechManager = SpeechManager.getInstance();
  speechManager.stop();
};