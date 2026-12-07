import { VOICE_LANGUAGES } from '../../utils/voiceLanguage';

export default function VoiceLanguageSelector({ language, onChange }) {
  return (
    <div
      role="group"
      aria-label="Voice assistant language"
      style={{
        display: 'flex',
        gap: '0.4rem',
        padding: '0.55rem 0.9rem',
        background: '#1C1B19',
        borderBottom: '1px solid rgba(198, 164, 106, 0.2)',
      }}
    >
      {VOICE_LANGUAGES.map((lang) => {
        const active = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(lang.code)}
            style={{
              flex: 1,
              padding: '0.35rem 0.5rem',
              borderRadius: '6px',
              border: active ? '1px solid #C6A46A' : '1px solid rgba(245, 239, 230, 0.18)',
              background: active ? '#C6A46A' : 'transparent',
              color: active ? '#141414' : '#F5EFE6',
              fontSize: '0.74rem',
              fontWeight: 600,
              letterSpacing: '0.04em',
              cursor: 'pointer',
            }}
          >
            {lang.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
