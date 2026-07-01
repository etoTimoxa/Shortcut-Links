import { useState } from 'react';
import { FiUpload } from 'react-icons/fi';
import { api } from '../utils/api';

export default function BatchImport({ onDone }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const parseLines = () => {
    return text.trim().split('\n').filter(Boolean).map((line) => {
      const parts = line.split(/[,;\t]/).map((p) => p.trim());
      return {
        target_url: parts[0],
        slug: parts[1] || undefined,
        title: parts[2] || undefined,
      };
    });
  };

  const handleImport = async () => {
    const items = parseLines();
    if (!items.length) return;
    setLoading(true);
    try {
      const res = await api.batchCreate(items);
      setResult(res);
      onDone?.(res);
    } catch (err) {
      if (window.showToast) window.showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-title">Пакетный импорт</div>
      <p className="form-hint" style={{ marginBottom: '0.75rem' }}>
        Формат: URL, slug, заголовок — по одной строке. Разделитель: запятая, точка с запятой или таб.
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="https://example.com/menu, меню, Меню обеда&#10;https://example.com/map, карта, Карта площадки"
        rows={5}
      />
      <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={handleImport} disabled={loading}>
        <FiUpload /> Импортировать
      </button>
      {result && (
        <p className="form-hint" style={{ marginTop: '0.75rem' }}>
          Создано: {result.created?.length || 0}, ошибок: {result.errors?.length || 0}
        </p>
      )}
    </div>
  );
}
