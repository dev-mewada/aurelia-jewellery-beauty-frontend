import { useCallback, useEffect, useRef, useState } from 'react';
import { formatMicError, getVoiceLanguageMeta } from '../utils/voiceLanguage';

function getRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function useSpeechRecognition({ language = 'en', onFinalTranscript } = {}) {
  const RecognitionCtor = getRecognitionConstructor();
  const supported = Boolean(RecognitionCtor);

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState('');
  const [permissionState, setPermissionState] = useState(supported ? 'idle' : 'unsupported');

  const recognitionRef = useRef(null);
  const lastDeliveredRef = useRef({ text: '', ts: 0 });
  const onFinalRef = useRef(onFinalTranscript);
  onFinalRef.current = onFinalTranscript;

  const stopListening = useCallback(() => {
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.abort();
      } catch {
        // ignore cleanup error
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  useEffect(() => () => stopListening(), [stopListening]);

  const startListening = useCallback(() => {
    const Ctor = getRecognitionConstructor();
    if (!Ctor) {
      setPermissionState('unsupported');
      setError(formatMicError('unsupported', language));
      return false;
    }

    stopListening();
    setError('');
    setInterimTranscript('');

    try {
      const rec = new Ctor();
      const meta = getVoiceLanguageMeta(language);
      rec.lang = meta.speechLocale;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
        setPermissionState('granted');
      };

      rec.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += piece;
          } else {
            interim += piece;
          }
        }
        setInterimTranscript(interim.trim());

        const cleanFinal = finalText.trim();
        if (cleanFinal) {
          const now = Date.now();
          const prev = lastDeliveredRef.current;
          if (prev.text === cleanFinal.toLowerCase() && now - prev.ts < 2000) {
            return;
          }
          lastDeliveredRef.current = { text: cleanFinal.toLowerCase(), ts: now };
          setInterimTranscript('');
          if (typeof onFinalRef.current === 'function') {
            onFinalRef.current(cleanFinal);
          }
        }
      };

      rec.onerror = (event) => {
        const code = event?.error || 'unknown';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setPermissionState('denied');
        }
        if (code !== 'aborted') {
          setError(formatMicError(code, language));
        }
        setIsListening(false);
        setInterimTranscript('');
      };

      rec.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
        recognitionRef.current = null;
      };

      recognitionRef.current = rec;
      rec.start();
      return true;
    } catch {
      setIsListening(false);
      setError(formatMicError('unknown', language));
      return false;
    }
  }, [language, stopListening]);

  return {
    supported,
    permissionState,
    isListening,
    interimTranscript,
    error,
    setError,
    startListening,
    stopListening,
  };
}
