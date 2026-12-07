import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { aiApi } from '../../services/aiApi';
import { setAssistantOpen, setCartDrawerOpen } from '../../redux/slices/uiSlice';
import { formatCurrency, getEffectivePrice } from '../../utils/formatters';

export default function AiAssistantWidget() {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.ui.assistantOpen);
  const cartDrawerOpen = useSelector((s) => s.ui.cartDrawerOpen);
  const cartHasFooter = useSelector((s) => Boolean(s.auth.user && s.cart.items.length > 0));
  const user = useSelector((s) => s.auth.user);

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const [sessionKey, setSessionKey] = useState(() => `sess-${Date.now()}`);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to AURELIA & CO. Ask me for jewellery gifting ideas, skincare rituals by budget, or material comparisons.',
      products: [],
    },
  ]);

  useEffect(() => {
    if (!open) return;
    aiApi
      .getStatus()
      .then((status) => setAiStatus(status))
      .catch(() => setAiStatus({ configured: false }));

    if (user) {
      aiApi
        .getHistory()
        .then((history) => {
          if (Array.isArray(history) && history.length > 0) {
            setMessages(
              history.map((m) => ({
                role: m.role,
                content: m.content,
                products: [],
              }))
            );
          }
        })
        .catch(() => {});
    }
  }, [open, user]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { role: 'user', content: trimmed, products: [] }]);
    setInput('');
    setSending(true);

    try {
      const res = await aiApi.chat({ message: trimmed, sessionKey });
      if (res.sessionKey) setSessionKey(res.sessionKey);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          products: res.recommendedProducts || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err.message || 'AI assistant is currently unavailable.',
          products: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const conciergeDockClass = [
    'concierge-dock-root',
    cartDrawerOpen ? 'concierge-dock-root--drawer-open' : '',
    cartDrawerOpen && cartHasFooter ? 'concierge-dock-root--has-footer' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={conciergeDockClass} data-testid="concierge-dock-root">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.24 }}
            style={{
              width: 'min(380px, calc(100vw - 32px))',
              height: 'min(520px, calc(100vh - 110px))',
              background: '#FFFFFF',
              border: '1px solid #C6A46A',
              boxShadow: '0 24px 60px rgba(32,32,32,0.22)',
              display: 'flex',
              flexDirection: 'column',
              marginBottom: 12,
            }}
          >
            <div
              style={{
                background: '#202020',
                color: '#F5EFE6',
                padding: '0.9rem 1.1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', fontWeight: 600 }}>
                  <Sparkles size={15} color="#C6A46A" /> Atelier AI Concierge
                </div>
                <div style={{ fontSize: '0.72rem', color: '#D9B8B0' }}>
                  {aiStatus?.configured ? `Connected (${aiStatus.provider})` : 'Standby — Provider Unconfigured'}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close AI Assistant"
                onClick={() => dispatch(setAssistantOpen(false))}
                style={{ background: 'none', border: 'none', color: '#F5EFE6', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {aiStatus && !aiStatus.configured && (
              <div style={{ background: '#F5EFE6', padding: '0.6rem 0.9rem', fontSize: '0.78rem', color: '#49372F', borderBottom: '1px solid #E5DCCD' }}>
                AI provider credentials are not configured on the server. Live search and filters remain fully active.
              </div>
            )}

            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '88%',
                    background: msg.role === 'user' ? '#202020' : '#F5EFE6',
                    color: msg.role === 'user' ? '#FFFFFF' : '#202020',
                    padding: '0.7rem 0.9rem',
                    fontSize: '0.86rem',
                    lineHeight: 1.5,
                    border: msg.role === 'user' ? 'none' : '1px solid #E5DCCD',
                  }}
                >
                  <div>{msg.content}</div>
                  {Array.isArray(msg.products) && msg.products.length > 0 && (
                    <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {msg.products.map((p) => (
                        <Link
                          key={p.id}
                          to={`/product/${p.slug}`}
                          onClick={() => dispatch(setAssistantOpen(false))}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 8,
                            padding: '0.45rem 0.6rem',
                            background: '#FFFFFF',
                            border: '1px solid #C6A46A',
                            fontSize: '0.78rem',
                          }}
                        >
                          <span style={{ fontWeight: 600 }}>{p.name}</span>
                          <span>{formatCurrency(getEffectivePrice(p))}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {sending && <div style={{ fontSize: '0.78rem', color: '#49372F' }}>Consulting the catalogue...</div>}
            </div>

            <form
              onSubmit={handleSend}
              style={{
                padding: '0.75rem',
                borderTop: '1px solid #E5DCCD',
                display: 'flex',
                gap: 8,
              }}
            >
              <input
                type="text"
                placeholder="Ask about gifts, serums, rings..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                style={{
                  flex: 1,
                  padding: '0.55rem 0.75rem',
                  border: '1px solid #E5DCCD',
                  fontSize: '0.85rem',
                }}
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="btn-luxury"
                style={{ padding: '0.55rem 0.85rem' }}
              >
                <Send size={15} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label="Toggle AI Shopping Assistant"
        data-testid="concierge-trigger"
        className="concierge-fab"
        onClick={() => {
          if (!open && cartDrawerOpen) {
            dispatch(setCartDrawerOpen(false));
          }
          dispatch(setAssistantOpen(!open));
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: '#202020',
          color: '#F5EFE6',
          border: '1px solid #C6A46A',
          padding: '0.8rem 1.2rem',
          borderRadius: 99,
          boxShadow: '0 12px 30px rgba(32,32,32,0.28)',
          cursor: 'pointer',
          fontSize: '0.8rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          fontWeight: 600,
        }}
      >
        <MessageSquare size={17} color="#C6A46A" />
        Concierge
      </motion.button>
    </div>
  );
}
