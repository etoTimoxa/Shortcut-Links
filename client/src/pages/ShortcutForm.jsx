import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave, FiCopy, FiDownload, FiMonitor } from 'react-icons/fi';
import { api, copyToClipboard, getShortUrl } from '../utils/api';
import SlugInput, { URLPreview } from '../components/SlugInput';
import QRPreview, { downloadQR } from '../components/QRPreview';
import ExpiryPicker, { hoursFromExpiry } from '../components/ExpiryPicker';
import { StageQR, StageText } from '../components/StageQR';

export default function ShortcutForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [targetUrl, setTargetUrl] = useState('');
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [expiryHours, setExpiryHours] = useState(0);
  const [customDate, setCustomDate] = useState('');
  const [baseDomain, setBaseDomain] = useState('conf.ru');
  const [slugStatus, setSlugStatus] = useState(null);
  const [qrBase64, setQrBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(null);
  const [stageMode, setStageMode] = useState(null);

  useEffect(() => {
    api.getSettings().then((s) => setBaseDomain(s.base_domain));
    if (isEdit) {
      api.getShortcut(id).then((s) => {
        setTargetUrl(s.target_url);
        setSlug(s.slug);
        setTitle(s.title);
        setDescription(s.description);
        setQrBase64(s.qr_code_base64);
      });
    }
  }, [id, isEdit]);

  const checkSlug = useCallback(async (s) => {
    if (!s || isEdit) return;
    try {
      const result = await api.checkSlug(s);
      setSlugStatus(result);
    } catch {
      setSlugStatus(null);
    }
  }, [isEdit]);

  useEffect(() => {
    if (isEdit || !slug) return;
    const timer = setTimeout(() => checkSlug(slug), 500);
    return () => clearTimeout(timer);
  }, [slug, checkSlug, isEdit]);

  const handleGenerateSlug = async () => {
    const random = ['зелёный-стол', 'быстрый-зал', 'главный-вход'];
    setSlug(random[Math.floor(Math.random() * random.length)]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const hours = hoursFromExpiry(expiryHours, customDate);
      const data = {
        target_url: targetUrl,
        title,
        description,
        expires_in_hours: hours,
      };
      if (!isEdit) data.slug = slug;

      const result = isEdit
        ? await api.updateShortcut(id, data)
        : await api.createShortcut(data);

      setQrBase64(result.qr_code_base64);
      setSaved(result);
    } catch (err) {
      if (window.showToast) window.showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const shortUrl = getShortUrl(baseDomain, saved?.slug || slug);

  return (
    <div>
      <div className="page-header">
        <h1>{isEdit ? 'Редактирование' : 'Новый шорткат'}</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid-2">
          <div>
            <div className="card">
              <div className="form-group">
                <label>Длинная ссылка *</label>
                <input
                  type="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://conf2026.ru/schedule/day2"
                  required
                />
              </div>

              {!isEdit && (
                <SlugInput
                  value={slug}
                  onChange={setSlug}
                  baseDomain={baseDomain}
                  onGenerate={handleGenerateSlug}
                />
              )}

              {!isEdit && slugStatus && (
                <p className="form-hint" style={{
                  color: slugStatus.available ? 'var(--success)' : 'var(--danger)',
                  marginBottom: '1rem',
                }}>
                  {slugStatus.available ? '✓ Slug свободен' : '✗ Slug занят или недопустим'}
                </p>
              )}

              {isEdit && (
                <div className="form-group">
                  <label>Slug</label>
                  <input value={slug} disabled />
                  <p className="form-hint">Slug нельзя изменить после создания</p>
                </div>
              )}

              <div className="form-group">
                <label>Заголовок</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Меню обеда" maxLength={100} />
              </div>

              <div className="form-group">
                <label>Описание</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
              </div>

              {!isEdit && (
                <ExpiryPicker
                  value={expiryHours}
                  onChange={setExpiryHours}
                  customDate={customDate}
                  onCustomDateChange={setCustomDate}
                />
              )}

              <button type="submit" className="btn btn-primary" disabled={loading}>
                <FiSave /> {loading ? 'Сохранение…' : 'Сохранить'}
              </button>
            </div>
          </div>

          <div>
            <URLPreview baseDomain={baseDomain} slug={slug} />
            <div className="card" style={{ marginTop: '1rem', textAlign: 'center' }}>
              <div className="card-title">QR-код</div>
              <QRPreview slug={slug} base64={qrBase64} size={220} />
            </div>
          </div>
        </div>
      </form>

      {saved && (
        <div className="modal-overlay" onClick={() => setSaved(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>✅ Готово!</h2>
            <p>Короткая ссылка:</p>
            <div className="modal-url">{shortUrl}</div>
            <QRPreview slug={saved.slug} base64={saved.qr_code_base64} size={160} />
            <div className="modal-actions">
              <button className="btn btn-primary" onClick={() => copyToClipboard(`https://${shortUrl}`).then(() => window.showToast?.('Скопировано'))}>
                <FiCopy /> Копировать
              </button>
              <button className="btn btn-secondary" onClick={() => downloadQR(saved.slug)}>
                <FiDownload /> QR
              </button>
              <button className="btn btn-secondary" onClick={() => setStageMode('qr')}>
                <FiMonitor /> На экран
              </button>
              <button className="btn btn-ghost" onClick={() => navigate(`/shortcuts/${saved.id}`)}>
                Подробнее
              </button>
            </div>
          </div>
        </div>
      )}

      {stageMode === 'qr' && saved && (
        <StageQR slug={saved.slug} title={saved.title} baseDomain={baseDomain} onClose={() => setStageMode(null)} />
      )}
      {stageMode === 'text' && saved && (
        <StageText slug={saved.slug} title={saved.title} baseDomain={baseDomain} onClose={() => setStageMode(null)} />
      )}
    </div>
  );
}
