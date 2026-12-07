import { Volume2, VolumeX, Square } from 'lucide-react';
import VoiceWaveform from './VoiceWaveform';

export default function VoiceAssistantStatus({
  isListening,
  isSpeaking,
  sending,
  statusInfo,
  autoSpeak,
  onToggleAutoSpeak,
  onStopSpeaking,
}) {
  const mode = isListening ? 'listening' : isSpeaking ? 'speaking' : 'idle';
  const label = isListening
    ? 'Listening...'
    : sending
      ? 'Consulting catalogue...'
      : isSpeaking
        ? 'Speaking...'
        : statusInfo?.configured
          ? 'AI Concierge Ready'
          : 'Curated Voice Search Ready';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.5rem',
        padding: '0.45rem 0.9rem',
        background: '#181715',
        borderBottom: '1px solid rgba(198, 164, 106, 0.15)',
        fontSize: '0.73rem',
        color: '#D8CDB9',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
        <VoiceWaveform mode={mode} />
        <span>{label}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        {isSpeaking && (
          <button
            type="button"
            onClick={onStopSpeaking}
            aria-label="Stop speaking"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: '#9B2C2C',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '4px',
              padding: '0.2rem 0.45rem',
              fontSize: '0.68rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Square size={10} fill="#FFFFFF" />
            Stop
          </button>
        )}

        <button
          type="button"
          onClick={onToggleAutoSpeak}
          aria-label={autoSpeak ? 'Mute spoken replies' : 'Unmute spoken replies'}
          aria-pressed={autoSpeak}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
            background: 'transparent',
            color: autoSpeak ? '#C6A46A' : '#8D8477',
            border: '1px solid rgba(198, 164, 106, 0.28)',
            borderRadius: '4px',
            padding: '0.2rem 0.45rem',
            fontSize: '0.68rem',
            cursor: 'pointer',
          }}
        >
          {autoSpeak ? <Volume2 size={13} /> : <VolumeX size={13} />}
          <span>{autoSpeak ? 'Voice On' : 'Muted'}</span>
        </button>
      </div>
    </div>
  );
}
