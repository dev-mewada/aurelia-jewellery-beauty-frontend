export default function VoiceWaveform({ mode = 'idle' }) {
  const stateClass =
    mode === 'listening'
      ? 'voice-waveform voice-waveform--listening'
      : mode === 'speaking'
        ? 'voice-waveform voice-waveform--speaking'
        : 'voice-waveform';

  return (
    <div
      className={stateClass}
      role="status"
      aria-label={
        mode === 'listening'
          ? 'Listening to voice input'
          : mode === 'speaking'
            ? 'Speaking assistant response'
            : 'Voice assistant ready'
      }
    >
      <span className="voice-waveform__bar" />
      <span className="voice-waveform__bar" />
      <span className="voice-waveform__bar" />
      <span className="voice-waveform__bar" />
      <span className="voice-waveform__bar" />
    </div>
  );
}
