import { Mic, MicOff } from 'lucide-react';

export default function VoiceButton({ open, isListening, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={open ? 'Close voice shopping assistant' : 'Open voice shopping assistant'}
      aria-expanded={open}
      title="AURELIA Voice Concierge (Hindi / English / Hinglish)"
      className={`voice-fab ${open || isListening ? 'voice-fab--active' : ''}`}
      data-testid="voice-assistant-trigger"
    >
      {(open || isListening) && <span className="voice-fab__pulse" aria-hidden="true" />}
      {isListening ? <MicOff size={22} /> : <Mic size={22} />}
    </button>
  );
}
