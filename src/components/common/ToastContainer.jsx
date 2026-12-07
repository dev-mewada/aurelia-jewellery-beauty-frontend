import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { dismissToast } from '../../redux/slices/uiSlice';

export default function ToastContainer() {
  const dispatch = useDispatch();
  const toasts = useSelector((state) => state.ui.toasts);

  useEffect(() => {
    if (!toasts.length) return undefined;
    const timers = toasts.map((toast) =>
      setTimeout(() => dispatch(dismissToast(toast.id)), 4000)
    );
    return () => timers.forEach(clearTimeout);
  }, [toasts, dispatch]);

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 24,
        left: 24,
        zIndex: 1500,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 'min(380px, calc(100vw - 48px))',
      }}
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.severity === 'success'
              ? CheckCircle2
              : toast.severity === 'error'
              ? AlertCircle
              : Info;
          const accent =
            toast.severity === 'success'
              ? '#2E6B4F'
              : toast.severity === 'error'
              ? '#9B2C2C'
              : '#C6A46A';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              style={{
                background: '#202020',
                color: '#F5EFE6',
                borderLeft: `3px solid ${accent}`,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                boxShadow: '0 14px 36px rgba(0,0,0,0.22)',
                fontSize: '0.88rem',
              }}
            >
              <Icon size={18} color={accent} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{toast.message}</span>
              <button
                type="button"
                aria-label="Close notification"
                onClick={() => dispatch(dismissToast(toast.id))}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#D9B8B0',
                  cursor: 'pointer',
                  padding: 2,
                }}
              >
                <X size={15} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
