import { useState } from 'react';
import { FiPlus, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { api } from '../utils/api';

export default function QuickCreate({ onCreated }) {
  const [url, setUrl] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    try {
      const data = { target_url: url.trim() };
      if (slug.trim()) data.slug = slug.trim();
      if (title.trim()) data.title = title.trim();
      const created = await api.createShortcut(data);
      setUrl('');
      setSlug('');
      setTitle('');
      onCreated?.(created);
      if (window.showToast) window.showToast(`Создан: ${created.short_url}`);
    } catch (err) {
      if (window.showToast) window.showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="quick-create" onSubmit={handleCreate}>
      <div style={{ display: 'flex', gap: '0.5rem', flex: 1, alignItems: 'center' }}>
        <input
          type="url"
          placeholder="Быстрое создание: вставьте длинную ссылку…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ flex: 1, padding: '0.5rem 0.875rem', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.875rem', fontFamily: 'inherit' }}
        />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExpanded(!expanded)}>
          {expanded ? <FiChevronUp /> : <FiChevronDown />}
        </button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !url.trim()}>
          <FiPlus /> Создать
        </button>
      </div>
      {expanded && (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <input
            placeholder="Slug (опционально)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            style={{ flex: 1, padding: '0.5rem 0.875rem', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.875rem', fontFamily: 'inherit' }}
          />
          <input
            placeholder="Заголовок (опционально)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ flex: 1, padding: '0.5rem 0.875rem', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.875rem', fontFamily: 'inherit' }}
          />
        </div>
      )}
    </form>
  );
}
