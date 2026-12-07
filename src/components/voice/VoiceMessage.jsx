import { Link } from 'react-router-dom';
import VoiceProductResults from './VoiceProductResults';
import VoiceActionConfirmation from './VoiceActionConfirmation';
import { formatCurrency } from '../../utils/formatters';

export default function VoiceMessage({
  msg,
  user,
  actionBusy,
  onNavigate,
  onConfirmAction,
  onDismissAction,
  onLoginRedirect,
}) {
  const isUser = msg.role === 'user';

  return (
    <div
      style={{
        alignSelf: isUser ? 'flex-end' : 'flex-start',
        maxWidth: '92%',
        background: isUser ? '#C6A46A' : '#211F1C',
        color: isUser ? '#141414' : '#F5EFE6',
        border: isUser ? 'none' : '1px solid rgba(198, 164, 106, 0.28)',
        borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
        padding: '0.65rem 0.8rem',
        fontSize: '0.84rem',
        lineHeight: 1.5,
      }}
    >
      <div>{msg.text}</div>

      {Array.isArray(msg.orders) && msg.orders.length > 0 && (
        <div style={{ marginTop: '0.55rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {msg.orders.map((ord) => (
            <Link
              key={ord.id}
              to={`/orders/${ord.id}`}
              onClick={onNavigate}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.45rem 0.6rem',
                background: '#171512',
                border: '1px solid rgba(198, 164, 106, 0.4)',
                borderRadius: '6px',
                color: '#F5EFE6',
                textDecoration: 'none',
                fontSize: '0.75rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{ord.order_number}</div>
                <div style={{ color: '#C6A46A', textTransform: 'capitalize' }}>
                  {ord.status} • {ord.payment_status}
                </div>
              </div>
              <div style={{ fontWeight: 700 }}>{formatCurrency(ord.total_amount)}</div>
            </Link>
          ))}
        </div>
      )}

      <VoiceProductResults
        products={msg.products}
        comparison={msg.comparison}
        onNavigate={onNavigate}
      />

      {msg.pendingAction && (
        <VoiceActionConfirmation
          pendingAction={msg.pendingAction}
          user={user}
          actionBusy={actionBusy}
          onConfirm={(candidate) => onConfirmAction(msg.id, candidate, msg.pendingAction)}
          onDismiss={() => onDismissAction(msg.id)}
          onLoginRedirect={onLoginRedirect}
        />
      )}

      {msg.authRequired && !msg.pendingAction && (
        <div style={{ marginTop: '0.5rem' }}>
          <button
            type="button"
            onClick={onLoginRedirect}
            data-testid="voice-login-redirect-btn"
            style={{
              background: '#C6A46A',
              color: '#141414',
              border: 'none',
              borderRadius: '6px',
              padding: '0.4rem 0.75rem',
              fontSize: '0.76rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Sign In to Continue
          </button>
        </div>
      )}

      {!msg.authRequired && msg.suggestedRoute && (
        <div style={{ marginTop: '0.45rem' }}>
          <Link
            to={msg.suggestedRoute}
            onClick={onNavigate}
            style={{
              color: '#C6A46A',
              fontSize: '0.74rem',
              fontWeight: 600,
              textDecoration: 'underline',
            }}
          >
            Open {msg.suggestedRoute.replace('/', '') || 'page'} →
          </Link>
        </div>
      )}
    </div>
  );
}
