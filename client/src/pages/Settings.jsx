import { useState, useEffect } from 'react';
import { FiSave, FiTrash2, FiDownload } from 'react-icons/fi';
import { api } from '../utils/api';

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.getSettings().then(setSettings);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const data = { ...settings };
      if (password) data.admin_password = password;
      const updated = await api.updateSettings(data);
      setSettings(updated);
      setPassword('');
      setMessage('Настройки сохранены');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleClearStats = async () => {
    if (!confirm('Очистить всю статистику переходов? Это необратимо.')) return;
    await api.clearStats();
    setMessage('Статистика очищена');
  };

  if (!settings) return <div className="empty-state">Загрузка…</div>;

  const update = (key, value) => setSettings({ ...settings, [key]: value });

  return (
    <div>
      <div className="page-header">
        <h1>Настройки</h1>
      </div>

      <form onSubmit={handleSave}>
        <div className="settings-section card">
          <h2>Основные</h2>
          <div className="form-group">
            <label>Базовый домен</label>
            <input value={settings.base_domain} onChange={(e) => update('base_domain', e.target.value)} placeholder="conf.ru" />
            <p className="form-hint">Без https:// — используется в QR-кодах и превью</p>
          </div>
          <div className="form-group">
            <label>Название мероприятия</label>
            <input value={settings.event_name || ''} onChange={(e) => update('event_name', e.target.value)} />
          </div>
          <div className="form-group">
            <label>URL логотипа</label>
            <input value={settings.event_logo_url || ''} onChange={(e) => update('event_logo_url', e.target.value)} placeholder="/logo.png" />
          </div>
          <div className="form-group">
            <label>URL главной страницы (fallback)</label>
            <input value={settings.fallback_url || ''} onChange={(e) => update('fallback_url', e.target.value)} placeholder="https://conf2026.ru" />
          </div>
        </div>

        <div className="settings-section card" style={{ marginTop: '1rem' }}>
          <h2>Поведение</h2>
          <div className="form-group">
            <label>При 404</label>
            <select value={settings.not_found_mode} onChange={(e) => update('not_found_mode', e.target.value)}>
              <option value="page">Показать страницу 404</option>
              <option value="redirect">Редирект на fallback URL</option>
            </select>
          </div>
          <div className="toggle-row">
            <span>Промежуточная страница перед редиректом (1.5 сек)</span>
            <button
              type="button"
              className={`toggle ${settings.intermediate_redirect ? 'on' : ''}`}
              onClick={() => update('intermediate_redirect', settings.intermediate_redirect ? 0 : 1)}
            />
          </div>
          <div className="form-group">
            <label>Срок действия по умолчанию (часы, 0 = бессрочно)</label>
            <input type="number" min="0" value={settings.default_expiry_hours} onChange={(e) => update('default_expiry_hours', Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label>Метод автогенерации slug</label>
            <select value={settings.slug_generation_method} onChange={(e) => update('slug_generation_method', Number(e.target.value))}>
              <option value={1}>Словарь (прилагательное-существительное)</option>
              <option value={2}>Транслит из заголовка</option>
              <option value={3}>Случайные символы</option>
            </select>
          </div>
          <div className="toggle-row">
            <span>Автогенерация slug</span>
            <button
              type="button"
              className={`toggle ${settings.allow_auto_slug ? 'on' : ''}`}
              onClick={() => update('allow_auto_slug', settings.allow_auto_slug ? 0 : 1)}
            />
          </div>
        </div>

        <div className="settings-section card" style={{ marginTop: '1rem' }}>
          <h2>Безопасность</h2>
          <div className="form-group">
            <label>Новый пароль администратора</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Оставьте пустым, чтобы не менять" />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving} style={{ marginTop: '1rem' }}>
          <FiSave /> {saving ? 'Сохранение…' : 'Сохранить настройки'}
        </button>
        {message && <p className="form-hint" style={{ marginTop: '0.75rem', color: 'var(--success)' }}>{message}</p>}
      </form>

      <div className="danger-zone" style={{ marginTop: '2rem' }}>
        <h3>Опасная зона</h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-danger" onClick={handleClearStats}>
            <FiTrash2 /> Очистить статистику
          </button>
          <button className="btn btn-secondary" onClick={() => api.exportCsv()}>
            <FiDownload /> Экспорт всех данных
          </button>
        </div>
      </div>
    </div>
  );
}
