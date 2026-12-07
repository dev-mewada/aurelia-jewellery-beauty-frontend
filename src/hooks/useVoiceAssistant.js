import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { voiceAssistantService } from '../services/voiceAssistantService';
import { fetchCart, syncCartSnapshot } from '../redux/slices/cartSlice';
import { pushToast } from '../redux/slices/uiSlice';
import { useSpeechRecognition } from './useSpeechRecognition';
import { useSpeechSynthesis } from './useSpeechSynthesis';
import { getGreetingMessage } from '../utils/voiceLanguage';
import {
  createVoiceRequestId,
  isDuplicateVoiceCommand,
  normalizeVoiceCommand,
} from '../utils/voiceAction';

export function useVoiceAssistant() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((s) => s.auth.user);

  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState('en');
  const [textInput, setTextInput] = useState('');
  const [sending, setSending] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [statusInfo, setStatusInfo] = useState(null);
  const [sessionKey, setSessionKey] = useState(() => createVoiceRequestId('vsess'));
  const [messages, setMessages] = useState(() => [
    {
      id: createVoiceRequestId('msg'),
      role: 'assistant',
      text: getGreetingMessage('en'),
      products: [],
      orders: [],
      pendingAction: null,
      authRequired: false,
      suggestedRoute: null,
      comparison: null,
    },
  ]);

  const lastSubmittedRef = useRef(null);
  const speechSynth = useSpeechSynthesis({ language });

  const submitMessage = useCallback(
    async (rawText, { fromSpeech = false } = {}) => {
      const cleanText = String(rawText || '').trim();
      if (!cleanText || sending) return;

      if (fromSpeech && isDuplicateVoiceCommand(cleanText, lastSubmittedRef.current)) {
        return;
      }
      lastSubmittedRef.current = {
        normalized: normalizeVoiceCommand(cleanText),
        timestamp: Date.now(),
      };

      const userMsgId = createVoiceRequestId('msg');
      setMessages((prev) => [
        ...prev,
        {
          id: userMsgId,
          role: 'user',
          text: cleanText,
          products: [],
          orders: [],
          pendingAction: null,
        },
      ]);
      if (!fromSpeech) setTextInput('');
      setSending(true);

      try {
        const recentHistory = messages
          .slice(-6)
          .map((m) => ({ role: m.role, text: String(m.text || '').slice(0, 350) }));

        const currentProductSlug = location.pathname.startsWith('/product/')
          ? location.pathname.slice('/product/'.length).split('/')[0] || undefined
          : undefined;

        const res = await voiceAssistantService.sendMessage({
          message: cleanText,
          language,
          sessionKey,
          currentProductSlug,
          history: recentHistory,
        });

        const replyMsg = {
          id: createVoiceRequestId('msg'),
          role: 'assistant',
          text: res.reply,
          products: res.products || [],
          orders: res.orders || [],
          pendingAction: res.pendingAction || null,
          authRequired: Boolean(res.authRequired),
          requiresManualUiAction: Boolean(res.requiresManualUiAction),
          suggestedRoute: res.suggestedRoute || null,
          comparison: res.comparison || null,
          aiProviderConfigured: Boolean(res.aiProviderConfigured),
          fallbackNotice: res.fallbackNotice || null,
        };

        setMessages((prev) => [...prev, replyMsg]);
        if (res.cart) {
          dispatch(syncCartSnapshot(res.cart));
        }
        speechSynth.speak(res.reply, res.language || language);
      } catch (err) {
        const errText = err?.message || 'Unable to process voice request right now.';
        setMessages((prev) => [
          ...prev,
          {
            id: createVoiceRequestId('msg'),
            role: 'assistant',
            text: errText,
            products: [],
            orders: [],
            pendingAction: null,
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    [dispatch, language, location.pathname, messages, sending, sessionKey, speechSynth]
  );

  const speechRec = useSpeechRecognition({
    language,
    onFinalTranscript: (transcript) => submitMessage(transcript, { fromSpeech: true }),
  });

  useEffect(() => {
    if (!open) return;
    voiceAssistantService
      .getStatus()
      .then((data) => setStatusInfo(data))
      .catch(() => setStatusInfo({ configured: false, provider: 'none' }));
  }, [open]);

  const handleClose = useCallback(() => {
    speechRec.stopListening();
    speechSynth.stopSpeaking();
    setOpen(false);
  }, [speechRec, speechSynth]);

  const handleLanguageChange = useCallback(
    (nextLang) => {
      if (nextLang === language) return;
      speechRec.stopListening();
      speechSynth.stopSpeaking();
      setLanguage(nextLang);
    },
    [language, speechRec, speechSynth]
  );

  const handleClear = useCallback(() => {
    speechRec.stopListening();
    speechSynth.stopSpeaking();
    setSessionKey(createVoiceRequestId('vsess'));
    lastSubmittedRef.current = null;
    setMessages([
      {
        id: createVoiceRequestId('msg'),
        role: 'assistant',
        text: getGreetingMessage(language),
        products: [],
        orders: [],
        pendingAction: null,
      },
    ]);
  }, [language, speechRec, speechSynth]);

  const handleLoginRedirect = useCallback(() => {
    handleClose();
    navigate('/login', { state: { from: location } });
  }, [handleClose, location, navigate]);

  const handleConfirmAction = useCallback(
    async (msgId, selectedCandidate, pendingAction) => {
      if (!user) {
        handleLoginRedirect();
        return;
      }
      if (actionBusy || !pendingAction) return;
      setActionBusy(true);
      try {
        const res = await voiceAssistantService.executeAction({
          action: pendingAction.action,
          language,
          productId: selectedCandidate?.id ?? pendingAction.productId,
          variantId: pendingAction.variantId ?? null,
          itemId: selectedCandidate?.itemId ?? pendingAction.itemId,
          quantity: selectedCandidate?.quantity ?? pendingAction.quantity ?? 1,
          confirmed: true,
          requestId: createVoiceRequestId('vact'),
        });

        if (res.cart) {
          dispatch(syncCartSnapshot(res.cart));
        } else {
          dispatch(fetchCart());
        }

        setMessages((prev) =>
          prev
            .map((m) => (m.id === msgId ? { ...m, pendingAction: null } : m))
            .concat({
              id: createVoiceRequestId('msg'),
              role: 'assistant',
              text: res.reply,
              products: [],
              orders: [],
              pendingAction: null,
              suggestedRoute: '/cart',
            })
        );
        dispatch(pushToast({ severity: 'success', message: res.reply }));
        speechSynth.speak(res.reply, language);
      } catch (err) {
        const msg = err?.message || 'Unable to update shopping bag.';
        dispatch(pushToast({ severity: 'error', message: msg }));
        setMessages((prev) => [
          ...prev,
          {
            id: createVoiceRequestId('msg'),
            role: 'assistant',
            text: msg,
            products: [],
            orders: [],
            pendingAction: null,
          },
        ]);
      } finally {
        setActionBusy(false);
      }
    },
    [actionBusy, dispatch, handleLoginRedirect, language, speechSynth, user]
  );

  const handleDismissAction = useCallback((msgId) => {
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, pendingAction: null } : m)));
  }, []);

  const toggleMic = useCallback(() => {
    if (speechRec.isListening) {
      speechRec.stopListening();
    } else {
      speechSynth.stopSpeaking();
      speechRec.startListening();
    }
  }, [speechRec, speechSynth]);

  return {
    open,
    setOpen,
    language,
    handleLanguageChange,
    textInput,
    setTextInput,
    sending,
    actionBusy,
    statusInfo,
    messages,
    user,
    speechRec,
    speechSynth,
    toggleMic,
    submitMessage,
    handleClose,
    handleClear,
    handleLoginRedirect,
    handleConfirmAction,
    handleDismissAction,
  };
}
