import { useState, useEffect } from 'react';
import QRPreview from './QRPreview';

export default function Slideshow({ shortcuts, baseDomain, interval = 5000 }) {
  const [index, setIndex] = useState(0);
  const active = shortcuts.filter((s) => s.is_active);

  useEffect(() => {
    if (active.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % active.length);
    }, interval);
    return () => clearInterval(timer);
  }, [active.length, interval]);

  if (!active.length) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
        Нет активных шорткатов для слайдшоу
      </div>
    );
  }

  const current = active[index];

  return (
    <div style={{
      background: '#000', color: '#fff', minHeight: '80vh',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', borderRadius: 12, padding: '2rem',
    }}>
      <QRPreview slug={current.slug} size={320} />
      <p style={{ fontFamily: 'monospace', fontSize: '2.5rem', fontWeight: 700, marginTop: '1.5rem' }}>
        {baseDomain}/{current.slug}
      </p>
      {current.title && (
        <p style={{ fontSize: '1.25rem', color: '#94a3b8', marginTop: '0.5rem' }}>{current.title}</p>
      )}
      <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '2rem' }}>
        {index + 1} / {active.length}
      </p>
    </div>
  );
}
