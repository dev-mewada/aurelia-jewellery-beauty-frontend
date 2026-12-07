import { useCallback, useEffect, useState } from 'react';
import { getVoiceLanguageMeta } from '../utils/voiceLanguage';

function isSpeechSynthesisAvailable() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.speechSynthesis) &&
    typeof window.SpeechSynthesisUtterance === 'function'
  );
}

export function useSpeechSynthesis({ language = 'en' } = {}) {
  const supported = isSpeechSynthesisAvailable();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);

  const stopSpeaking = useCallback(() => {
    if (!isSpeechSynthesisAvailable()) {
      setIsSpeaking(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore cancel errors
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => () => stopSpeaking(), [stopSpeaking]);

  const speak = useCallback(
    (text, overrideLang = null) => {
      const clean = String(text || '').trim();
      if (!clean || !autoSpeak || !isSpeechSynthesisAvailable()) return false;

      try {
        window.speechSynthesis.cancel();
        const utterance = new window.SpeechSynthesisUtterance(clean);
        const meta = getVoiceLanguageMeta(overrideLang || language);
        utterance.lang = meta.ttsLocale;
        utterance.rate = 0.98;
        utterance.pitch = 1.0;

        const voices =
          typeof window.speechSynthesis.getVoices === 'function'
            ? window.speechSynthesis.getVoices()
            : [];
        if (voices.length > 0) {
          const langPrefix = meta.ttsLocale.split('-')[0].toLowerCase();
          const preferred =
            voices.find((v) => v.lang?.toLowerCase() === meta.ttsLocale.toLowerCase()) ||
            voices.find((v) => v.lang?.toLowerCase().startsWith(langPrefix));
          if (preferred) utterance.voice = preferred;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        setIsSpeaking(false);
        return false;
      }
    },
    [autoSpeak, language]
  );

  return {
    supported,
    isSpeaking,
    autoSpeak,
    setAutoSpeak,
    speak,
    stopSpeaking,
  };
}
