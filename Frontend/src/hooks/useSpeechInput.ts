import { useCallback, useRef, useState } from 'react';

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const langTags: Record<string, string> = {
  en: 'en-US',
  ta: 'ta-IN',
  tanglish: 'en-IN',
};

/**
 * Voice input with a guaranteed text fallback. If the browser has no speech
 * recognition (or permission is denied), `supported` is false and the UI
 * simply points users at the text field.
 */
export function useSpeechInput(lang: string, onTranscript: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const w = window as SpeechWindow;
  const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  const supported = Boolean(Recognition);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    if (!Recognition) return;
    setError('');
    try {
      const rec = new Recognition();
      recognitionRef.current = rec;
      rec.lang = langTags[lang] ?? 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) onTranscript(transcript);
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => {
        setError('Voice input is unavailable here — please type your goal instead.');
        setListening(false);
      };
      setListening(true);
      rec.start();
    } catch {
      setError('Voice input is unavailable here — please type your goal instead.');
      setListening(false);
    }
  }, [Recognition, lang, onTranscript]);

  const toggle = useCallback(() => {
    if (listening) stop();
    else start();
  }, [listening, start, stop]);

  return { supported, listening, error, toggle, stop };
}
