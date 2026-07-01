import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCopy, FiDownload, FiEdit, FiExternalLink, FiTrash2, FiMonitor, FiEyeOff } from 'react-icons/fi';
import { api, copyToClipboard, getShortUrl } from '../utils/api';
import { formatDate, truncate } from '../utils/formatDate';
import ClicksChart from '../components/ClicksChart';
import QRPreview, { downloadQR } from '../components/QRPreview';
import { StageQR, StageText } from '../components/StageQR';

export default function ShortcutDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [baseDomain, setBaseDomain] = useState('conf.ru');
  const [stageMode, setStageMode] = useState(null);
  const [qrSize, setQrSize] = useState(512);

  useEffect(() => {
    api.getSettings().then((s) => setBaseDomain(s.base_domain));
    api.getShortcut(id).then(setData).catch(console.error);
  }, [id]);

  if (!data) return <div className="empty-state">Загрузка…</div>;

  const shortUrl = getShortUrl(baseDomain, data.slug);

  const handleDeactivate = async () => {
    await api.updateShortcut(id, { is_active: data.is_active ? 0 : 1 });
    setData({ ...data, is_active: data.is_active ? 0 : 1 });
  };

  const handleDelete = async () => {
    if (!confirm('Удалить шорткат?')) return;
    await api.deleteShortcut(id);
    window.location.href = '/admin/shortcuts';
  };

  return (
    <div>
      <div className="page-header">
        <h1>{data.slug}</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => copyToClipboard(`https://${shortUrl}`).then(() => window.showToast?.('Скопировано'))}>
            <FiCopy /> Копировать
          </button>
          <Link to={`/shortcuts/${id}/edit`} className="btn btn-secondary"><FiEdit /> Редактировать</Link>
          <button className="btn btn-secondary" onClick={handleDeactivate}>
            <FiEyeOff /> {data.is_active ? 'Деактивировать' : 'Активировать'}
          </button>
          <button className="btn btn-danger" onClick={handleDelete}><FiTrash2 /> Удалить</button>
        </div>
      </div>

      <div className="grid-2">
        <div>
          <div className="card" style={{ marginBottom: '1rem' }}>
            <div className="card-title">Информация</div>
            <p><strong>Короткая ссылка:</strong> <span style={{ fontFamily: 'monospace', color: 'var(--primary)' }}>{shortUrl}</span></p>
            <p style={{ marginTop: '0.5rem' }}><strong>Целевой URL:</strong> <a href={data.target_url} target="_blank" rel="noreferrer">{data.target_url}</a></p>
            {data.title && <p style={{ marginTop: '0.5rem' }}><strong>Заголовок:</strong> {data.title}</p>}
            {data.description && <p style={{ marginTop: '0.5rem' }}><strong>Описание:</strong> {data.description}</p>}
            <p style={{ marginTop: '0.5rem' }}><strong>Создан:</strong> {formatDate(data.created_at)}</p>
            {data.expires_at && <p style={{ marginTop: '0.5rem' }}><strong>Истекает:</strong> {formatDate(data.expires_at)}</p>}
            <p style={{ marginTop: '0.5rem' }}>
              <strong>Статус:</strong>{' '}
              <span className={`badge ${data.is_active ? 'badge-active' : 'badge-inactive'}`}>
                {data.is_active ? 'Активен' : 'Неактивен'}
              </span>
            </p>
          </div>

          <div className="card">
            <div className="card-title">Статистика — {data.clicks} переходов</div>
            <ClicksChart data={data.stats?.daily} label="За 30 дней" />
          </div>
        </div>

        <div>
          <div className="card" style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <QRPreview slug={data.slug} base64={data.qr_code_base64} size={240} />
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <select value={qrSize} onChange={(e) => setQrSize(Number(e.target.value))} style={{ padding: '0.375rem' }}>
                <option value={512}>512px</option>
                <option value={1024}>1024px</option>
                <option value="svg">SVG</option>
              </select>
              <button className="btn btn-primary btn-sm" onClick={() => {
                if (qrSize === 'svg') downloadQR(data.slug, 'svg');
                else downloadQR(data.slug, 'png', qrSize);
              }}>
                <FiDownload /> Скачать QR
              </button>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setStageMode('qr')}>
                <FiMonitor /> Крупный QR
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => setStageMode('text')}>
                <FiMonitor /> Объявление
              </button>
              <a className="btn btn-ghost btn-sm" href={data.target_url} target="_blank" rel="noreferrer">
                <FiExternalLink /> Целевая ссылка
              </a>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Последние переходы</div>
            {!data.stats?.recent?.length ? (
              <div className="empty-state" style={{ padding: '1rem' }}>Пока нет переходов</div>
            ) : (
              <table>
                <thead>
                  <tr><th>Время</th><th>IP</th><th>User-Agent</th></tr>
                </thead>
                <tbody>
                  {data.stats.recent.map((r, i) => (
                    <tr key={i}>
                      <td>{formatDate(r.clicked_at)}</td>
                      <td>{r.ip || '—'}</td>
                      <td title={r.user_agent}>{truncate(r.user_agent, 30)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {stageMode === 'qr' && (
        <StageQR slug={data.slug} title={data.title} baseDomain={baseDomain} onClose={() => setStageMode(null)} />
      )}
      {stageMode === 'text' && (
        <StageText slug={data.slug} title={data.title} baseDomain={baseDomain} onClose={() => setStageMode(null)} />
      )}
    </div>
  );
}
