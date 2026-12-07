import './voiceAssistant.css';
import VoiceButton from './VoiceButton';
import VoicePanel from './VoicePanel';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant';

export default function VoiceAssistant() {
  const voice = useVoiceAssistant();

  return (
    <div className="voice-dock-root">
      {voice.open && (
        <VoicePanel
          language={voice.language}
          onLanguageChange={voice.handleLanguageChange}
          textInput={voice.textInput}
          onTextInputChange={voice.setTextInput}
          sending={voice.sending}
          actionBusy={voice.actionBusy}
          statusInfo={voice.statusInfo}
          messages={voice.messages}
          user={voice.user}
          speechRec={voice.speechRec}
          speechSynth={voice.speechSynth}
          onToggleMic={voice.toggleMic}
          onSubmitText={voice.submitMessage}
          onClose={voice.handleClose}
          onClear={voice.handleClear}
          onLoginRedirect={voice.handleLoginRedirect}
          onConfirmAction={voice.handleConfirmAction}
          onDismissAction={voice.handleDismissAction}
        />
      )}

      <VoiceButton
        open={voice.open}
        isListening={voice.speechRec.isListening}
        onClick={() => (voice.open ? voice.handleClose() : voice.setOpen(true))}
      />
    </div>
  );
}
