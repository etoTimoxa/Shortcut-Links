import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FiMonitor } from 'react-icons/fi';
import { api } from '../utils/api';
import { useShortcuts } from '../hooks/useShortcuts';
import Slideshow from '../components/Slideshow';
import { StageQR, StageText } from '../components/StageQR';

export default function StageView() {
  const { slug: paramSlug } = useParams();
  const [baseDomain, setBaseDomain] = useState('conf.ru');
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState('list');
  const { items } = useShortcuts({ active: '1', limit: 100 });

  useEffect(() => {
    api.getSettings().then((s) => setBaseDomain(s.base_domain));
  }, []);

  useEffect(() => {
    if (paramSlug && items.length) {
      const found = items.find((s) => s.slug === paramSlug);
      if (found) setSelected(found);
    }
  }, [paramSlug, items]);

  if (mode === 'slideshow') {
    return (
      <div style={{ padding: '1rem' }}>
        <button className="btn btn-secondary" onClick={() => setMode('list')} style={{ marginBottom: '1rem' }}>
          ← Назад
        </button>
        <Slideshow shortcuts={items} baseDomain={baseDomain} />
      </div>
    );
  }

  if (selected && mode === 'qr') {
    return (
      <StageQR
        slug={selected.slug}
        title={selected.title}
        baseDomain={baseDomain}
        onClose={() => { setSelected(null); setMode('list'); }}
      />
    );
  }

  if (selected && mode === 'text') {
    return (
      <StageText
        slug={selected.slug}
        title={selected.title}
        baseDomain={baseDomain}
        onClose={() => { setSelected(null); setMode('list'); }}
      />
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1><FiMonitor /> Режим для сцены</h1>
        <button className="btn btn-primary" onClick={() => setMode('slideshow')}>
          Слайдшоу
        </button>
      </div>

      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        Выберите шорткат для вывода на проектор. Режим «Крупный QR» — чёрный фон с QR-кодом.
        «Объявление» — белый фон с крупным текстом ссылки.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
        {items.map((s) => (
          <div key={s.id} className="card">
            <div className="slug-cell" style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>
              {baseDomain}/{s.slug}
            </div>
            {s.title && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>{s.title}</p>}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-primary btn-sm" onClick={() => { setSelected(s); setMode('qr'); }}>
                Крупный QR
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => { setSelected(s); setMode('text'); }}>
                Объявление
              </button>
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <div className="empty-state">Нет активных шорткатов</div>
      )}
    </div>
  );
}
