import { useState } from 'react';
import { formatEffectiveInr } from '../../utils/voiceAction';

export default function VoiceActionConfirmation({
  pendingAction,
  user,
  actionBusy,
  onConfirm,
  onDismiss,
  onLoginRedirect,
}) {
  const candidates = pendingAction?.candidates || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  if (!pendingAction) return null;

  const chosen = candidates[selectedIdx] || candidates[0] || null;
  const actionLabel =
    pendingAction.action === 'remove_from_cart'
      ? 'Confirm Remove'
      : pendingAction.action === 'update_cart_qty'
        ? 'Confirm Quantity Update'
        : 'Confirm Add to Bag';

  return (
    <div
      data-testid="voice-action-confirmation"
      style={{
        marginTop: '0.65rem',
        padding: '0.65rem',
        background: '#1E1B16',
        border: '1px solid #C6A46A',
        borderRadius: '8px',
        color: '#F5EFE6',
        fontSize: '0.76rem',
      }}
    >
      {candidates.length > 1 && (
        <div style={{ marginBottom: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <span style={{ color: '#C6A46A', fontWeight: 600 }}>Select item to confirm:</span>
          {candidates.map((c, idx) => (
            <label
              key={`${c.id}-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer',
              }}
            >
              <input
                type="radio"
                name="voice-candidate"
                checked={selectedIdx === idx}
                onChange={() => setSelectedIdx(idx)}
              />
              <span>
                {c.name} ({formatEffectiveInr(c)})
              </span>
            </label>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {!user ? (
          <button
            type="button"
            onClick={onLoginRedirect}
            style={{
              background: '#C6A46A',
              color: '#141414',
              border: 'none',
              borderRadius: '6px',
              padding: '0.4rem 0.75rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Sign In to Continue
          </button>
        ) : (
          <button
            type="button"
            disabled={actionBusy}
            onClick={() => onConfirm(chosen)}
            style={{
              background: '#C6A46A',
              color: '#141414',
              border: 'none',
              borderRadius: '6px',
              padding: '0.4rem 0.75rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: actionBusy ? 'wait' : 'pointer',
            }}
          >
            {actionBusy ? 'Updating...' : actionLabel}
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          style={{
            background: 'transparent',
            color: '#D8CDB9',
            border: '1px solid rgba(245, 239, 230, 0.25)',
            borderRadius: '6px',
            padding: '0.4rem 0.65rem',
            fontSize: '0.74rem',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
