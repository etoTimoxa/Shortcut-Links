import { EXPIRY_OPTIONS } from '../constants';

export default function ExpiryPicker({ value, onChange, customDate, onCustomDateChange }) {
  const isCustom = !EXPIRY_OPTIONS.some((o) => o.hours === value && value !== -1);

  return (
    <div className="form-group">
      <label>Срок действия</label>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {EXPIRY_OPTIONS.map((opt) => (
          <button
            key={opt.hours}
            type="button"
            className={`btn btn-sm ${value === opt.hours ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onChange(opt.hours)}
          >
            {opt.label}
          </button>
        ))}
        <button
          type="button"
          className={`btn btn-sm ${isCustom ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => onChange(-1)}
        >
          Своя дата
        </button>
      </div>
      {isCustom && (
        <input
          type="datetime-local"
          value={customDate}
          onChange={(e) => onCustomDateChange(e.target.value)}
          style={{ marginTop: '0.5rem' }}
        />
      )}
    </div>
  );
}

export function hoursFromExpiry(value, customDate) {
  if (value === -1 && customDate) {
    const diff = new Date(customDate) - Date.now();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60)));
  }
  return value;
}
