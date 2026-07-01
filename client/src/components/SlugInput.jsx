import QRPreview from './QRPreview';

export default function SlugInput({ value, onChange, baseDomain, disabled, onGenerate }) {
  return (
    <div className="form-group">
      <label>Slug</label>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="столовая"
          disabled={disabled}
        />
        {!disabled && onGenerate && (
          <button type="button" className="btn btn-secondary" onClick={onGenerate}>
            Сгенерировать
          </button>
        )}
      </div>
      <p className="form-hint">
        Превью: <strong>{baseDomain}/{value || '…'}</strong>
      </p>
    </div>
  );
}

export function URLPreview({ baseDomain, slug }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
        Короткая ссылка
      </div>
      <div style={{ fontFamily: 'monospace', fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
        {baseDomain}/{slug || '…'}
      </div>
    </div>
  );
}

export { QRPreview };
