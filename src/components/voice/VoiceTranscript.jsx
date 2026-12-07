export default function VoiceTranscript({
  interimTranscript,
  error,
  supported,
  permissionState,
  language,
}) {
  if (!interimTranscript && !error && supported) return null;

  return (
    <div
      style={{
        padding: '0.5rem 0.9rem',
        background: error || !supported ? '#261816' : '#1F1D19',
        borderTop: '1px solid rgba(198, 164, 106, 0.2)',
        fontSize: '0.76rem',
      }}
    >
      {interimTranscript && (
        <div data-testid="voice-live-transcript" style={{ color: '#F5EFE6' }}>
          <span style={{ color: '#C6A46A', fontWeight: 600 }}>Live: </span>
          {interimTranscript}
        </div>
      )}

      {!supported && !error && (
        <div role="status" style={{ color: '#E8C590' }}>
          {language === 'hi'
            ? 'इस ब्राउज़र में वॉइस रिकग्निशन उपलब्ध नहीं है — नीचे टाइप करके बात करें।'
            : language === 'hinglish'
              ? 'Browser speech recognition available nahi hai — neeche text input se chat karein.'
              : 'Speech recognition is unavailable in this browser. Type your message below.'}
        </div>
      )}

      {error && (
        <div role="alert" style={{ color: '#F3B4AF' }}>
          {error}
          {permissionState === 'denied' && ' (Mic permission blocked)'}
        </div>
      )}
    </div>
  );
}
