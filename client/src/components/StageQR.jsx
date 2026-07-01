import QRPreview from './QRPreview';

export function StageQR({ slug, title, baseDomain, onClose }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000', color: '#fff',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', zIndex: 9999, padding: '2rem',
    }}>
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: '1rem', right: '1rem',
          background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff',
          padding: '0.5rem 1rem', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit',
        }}
      >
        ✕ Закрыть
      </button>
      {title && (
        <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 3rem)', marginBottom: '2rem', textAlign: 'center' }}>
          {title}
        </h1>
      )}
      <QRPreview slug={slug} size={Math.min(window.innerWidth * 0.5, 480)} />
      <p style={{
        fontFamily: 'monospace', fontSize: 'clamp(2rem, 6vw, 5rem)',
        fontWeight: 700, marginTop: '2rem', textAlign: 'center',
      }}>
        {baseDomain}/{slug}
      </p>
    </div>
  );
}

export function StageText({ slug, title, baseDomain, onClose }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#fff', color: '#000',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', zIndex: 9999, padding: '2rem',
    }}>
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: '1rem', right: '1rem',
          background: '#f1f5f9', border: 'none', color: '#000',
          padding: '0.5rem 1rem', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit',
        }}
      >
        ✕ Закрыть
      </button>
      <p style={{
        fontFamily: 'monospace', fontSize: 'clamp(3rem, 10vw, 8rem)',
        fontWeight: 800, textAlign: 'center', lineHeight: 1.1,
      }}>
        {baseDomain}/{slug}
      </p>
      {title && (
        <p style={{ fontSize: 'clamp(1.25rem, 3vw, 2.5rem)', color: '#64748b', marginTop: '1.5rem' }}>
          {title}
        </p>
      )}
    </div>
  );
}
