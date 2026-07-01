import { useState } from 'react';
import { FiLink, FiCopy, FiCheck } from 'react-icons/fi';

async function shorten(url, slug) {
  const res = await fetch('/api/shorten', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, slug: slug || undefined }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Ошибка');
  return data;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [slug, setSlug] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const data = await shorten(url.trim(), slug.trim());
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.short_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page">
      <div className="card">
        <div className="logo">
          <FiLink />
        </div>
        <h1>Сократитель ссылок</h1>
        <p className="subtitle">Вставьте длинную ссылку — получите короткую</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              type="url"
              placeholder="https://example.com/very/long/url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <input
              type="text"
              placeholder="Свой адрес (необязательно): столовая"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <p className="hint">Можно на русском: conf.ru/столовая</p>
          </div>
          <button type="submit" className="btn" disabled={loading || !url.trim()}>
            {loading ? 'Сокращаем…' : 'Сократить'}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {result && (
          <div className="result">
            <p className="result-label">Готово!</p>
            <a href={result.short_url} className="result-url" target="_blank" rel="noreferrer">
              {result.short_url}
            </a>
            <div className="result-actions">
              <button type="button" className="btn btn-secondary" onClick={handleCopy}>
                {copied ? <FiCheck /> : <FiCopy />}
                {copied ? 'Скопировано' : 'Копировать'}
              </button>
            </div>
            <img
              src={`${import.meta.env.DEV ? 'http://localhost:3000' : ''}/${result.slug}/qr?size=200`}
              alt="QR-код"
              className="qr"
              width={200}
              height={200}
            />
          </div>
        )}
      </div>
    </div>
  );
}
