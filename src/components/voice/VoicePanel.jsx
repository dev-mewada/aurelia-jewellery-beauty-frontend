import { useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Sparkles, Trash2, X } from 'lucide-react';
import VoiceLanguageSelector from './VoiceLanguageSelector';
import VoiceAssistantStatus from './VoiceAssistantStatus';
import VoiceTranscript from './VoiceTranscript';
import VoiceMessage from './VoiceMessage';
import { getVoiceLanguageMeta, getVoiceQuickPrompts } from '../../utils/voiceLanguage';

export default function VoicePanel({
  language,
  onLanguageChange,
  textInput,
  onTextInputChange,
  sending,
  actionBusy,
  statusInfo,
  messages,
  user,
  speechRec,
  speechSynth,
  onToggleMic,
  onSubmitText,
  onClose,
  onClear,
  onLoginRedirect,
  onConfirmAction,
  onDismissAction,
}) {
  const scrollRef = useRef(null);
  const langMeta = getVoiceLanguageMeta(language);
  const quickPrompts = getVoiceQuickPrompts(language);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    onSubmitText(textInput, { fromSpeech: false });
  };

  return (
    <section
      role="dialog"
      aria-label="AURELIA Voice Shopping Concierge"
      className="voice-panel"
      data-testid="voice-assistant-panel"
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.8rem 0.95rem',
          background: '#11100E',
          borderBottom: '1px solid rgba(198, 164, 106, 0.45)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={16} color="#C6A46A" />
          <span
            className="font-display"
            style={{ fontSize: '1.05rem', letterSpacing: '0.06em', color: '#F5EFE6' }}
          >
            AURELIA Voice Concierge
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear conversation"
            title="Clear conversation"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#D8CDB9',
              cursor: 'pointer',
              padding: '0.2rem',
            }}
          >
            <Trash2 size={15} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice assistant"
            title="Close"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#F5EFE6',
              cursor: 'pointer',
              padding: '0.2rem',
            }}
          >
            <X size={18} />
          </button>
        </div>
      </header>

      <VoiceLanguageSelector language={language} onChange={onLanguageChange} />

      <VoiceAssistantStatus
        isListening={speechRec.isListening}
        isSpeaking={speechSynth.isSpeaking}
        sending={sending}
        statusInfo={statusInfo}
        autoSpeak={speechSynth.autoSpeak}
        onToggleAutoSpeak={() => speechSynth.setAutoSpeak(!speechSynth.autoSpeak)}
        onStopSpeaking={speechSynth.stopSpeaking}
      />

      {statusInfo && !statusInfo.configured && (
        <div
          style={{
            padding: '0.38rem 0.9rem',
            background: '#1C1914',
            color: '#C6A46A',
            fontSize: '0.7rem',
            borderBottom: '1px solid rgba(198, 164, 106, 0.14)',
          }}
        >
          Curated deterministic search active (AI provider key not configured).
        </div>
      )}

      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0.85rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
          minHeight: '220px',
        }}
      >
        {messages.map((msg) => (
          <VoiceMessage
            key={msg.id}
            msg={msg}
            user={user}
            actionBusy={actionBusy}
            onNavigate={onClose}
            onConfirmAction={onConfirmAction}
            onDismissAction={onDismissAction}
            onLoginRedirect={onLoginRedirect}
          />
        ))}
        {sending && (
          <div style={{ fontSize: '0.75rem', color: '#C6A46A' }}>
            Searching AURELIA & CO. catalogue...
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          gap: '0.35rem',
          overflowX: 'auto',
          padding: '0.45rem 0.85rem',
          borderTop: '1px solid rgba(198, 164, 106, 0.14)',
        }}
      >
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSubmitText(prompt, { fromSpeech: false })}
            style={{
              whiteSpace: 'nowrap',
              background: '#1F1D19',
              color: '#E5DCCD',
              border: '1px solid rgba(198, 164, 106, 0.3)',
              borderRadius: '99px',
              padding: '0.25rem 0.65rem',
              fontSize: '0.7rem',
              cursor: 'pointer',
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      <VoiceTranscript
        interimTranscript={speechRec.interimTranscript}
        error={speechRec.error}
        supported={speechRec.supported}
        permissionState={speechRec.permissionState}
        language={language}
      />

      <form
        onSubmit={handleFormSubmit}
        style={{
          padding: '0.7rem 0.85rem',
          background: '#11100E',
          borderTop: '1px solid rgba(198, 164, 106, 0.35)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
        }}
      >
        <button
          type="button"
          onClick={onToggleMic}
          aria-label={speechRec.isListening ? 'Stop voice listening' : 'Start voice listening'}
          data-testid="voice-panel-mic-btn"
          style={{
            width: 38,
            height: 38,
            borderRadius: '999px',
            border: '1px solid #C6A46A',
            background: speechRec.isListening ? '#C6A46A' : '#1F1D19',
            color: speechRec.isListening ? '#141414' : '#C6A46A',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            cursor: 'pointer',
          }}
        >
          {speechRec.isListening ? <MicOff size={17} /> : <Mic size={17} />}
        </button>

        <input
          type="text"
          value={textInput}
          onChange={(e) => onTextInputChange(e.target.value)}
          placeholder={langMeta.placeholder}
          aria-label="Type message to voice assistant"
          style={{
            flex: 1,
            minWidth: 0,
            padding: '0.52rem 0.7rem',
            background: '#1F1D19',
            color: '#F5EFE6',
            border: '1px solid rgba(198, 164, 106, 0.32)',
            borderRadius: '8px',
            fontSize: '0.82rem',
          }}
        />

        <button
          type="submit"
          disabled={sending || !textInput.trim()}
          aria-label="Send text request"
          style={{
            width: 38,
            height: 38,
            borderRadius: '8px',
            border: 'none',
            background: '#C6A46A',
            color: '#141414',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            cursor: sending || !textInput.trim() ? 'not-allowed' : 'pointer',
            opacity: sending || !textInput.trim() ? 0.55 : 1,
          }}
        >
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
