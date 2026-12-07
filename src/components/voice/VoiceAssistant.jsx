import { useDispatch, useSelector } from 'react-redux';
import './voiceAssistant.css';
import VoiceButton from './VoiceButton';
import VoicePanel from './VoicePanel';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant';
import { setCartDrawerOpen } from '../../redux/slices/uiSlice';

export default function VoiceAssistant() {
  const dispatch = useDispatch();
  const voice = useVoiceAssistant();
  const cartDrawerOpen = useSelector((s) => s.ui.cartDrawerOpen);
  const cartHasFooter = useSelector((s) => Boolean(s.auth.user && s.cart.items.length > 0));

  const dockClass = [
    'voice-dock-root',
    cartDrawerOpen ? 'voice-dock-root--drawer-open' : '',
    cartDrawerOpen && cartHasFooter ? 'voice-dock-root--has-footer' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleTriggerClick = () => {
    if (voice.open) {
      voice.handleClose();
      return;
    }
    if (cartDrawerOpen) {
      dispatch(setCartDrawerOpen(false));
    }
    voice.setOpen(true);
  };

  return (
    <div className={dockClass} data-testid="voice-dock-root">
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
        onClick={handleTriggerClick}
      />
    </div>
  );
}
