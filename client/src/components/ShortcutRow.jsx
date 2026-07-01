import { FiCopy, FiDownload, FiEdit, FiEye, FiEyeOff } from 'react-icons/fi';
import { formatDate, truncate } from '../utils/formatDate';
import { copyToClipboard } from '../utils/api';
import { downloadQR } from './QRPreview';

export default function ShortcutRow({
  item, selected, onSelect, expanded, onToggle, onDeactivate, baseDomain,
}) {
  const shortUrl = `${baseDomain}/${item.slug}`;

  const handleCopy = async () => {
    await copyToClipboard(`https://${shortUrl}`);
    if (window.showToast) window.showToast('Ссылка скопирована');
  };

  return (
    <>
      <tr className={expanded ? 'expanded-row' : ''} onClick={onToggle} style={{ cursor: 'pointer' }}>
        <td className="checkbox-col" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={selected} onChange={onSelect} />
        </td>
        <td className="slug-cell">{item.slug}</td>
        <td>{item.title || '—'}</td>
        <td title={item.target_url}>{truncate(item.target_url, 35)}</td>
        <td>{item.clicks}</td>
        <td>{formatDate(item.created_at)}</td>
        <td>
          <span className={`badge ${item.is_active ? 'badge-active' : 'badge-inactive'}`}>
            {item.is_active ? 'Активен' : 'Неактивен'}
          </span>
        </td>
        <td onClick={(e) => e.stopPropagation()}>
          <div className="actions-cell">
            <button className="btn btn-ghost btn-sm" title="Копировать" onClick={handleCopy}>
              <FiCopy />
            </button>
            <button className="btn btn-ghost btn-sm" title="QR" onClick={() => downloadQR(item.slug)}>
              <FiDownload />
            </button>
            <a className="btn btn-ghost btn-sm" title="Редактировать" href={`/admin/shortcuts/${item.id}/edit`}>
              <FiEdit />
            </a>
            <button className="btn btn-ghost btn-sm" title={item.is_active ? 'Деактивировать' : 'Активировать'} onClick={() => onDeactivate(item)}>
              {item.is_active ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="expanded-row">
          <td colSpan={8}>
            <div className="expanded-content">
              <strong>Короткая ссылка:</strong> {shortUrl}<br />
              <strong>Целевой URL:</strong> {item.target_url}<br />
              {item.description && <><strong>Описание:</strong> {item.description}<br /></>}
              {item.expires_at && <><strong>Истекает:</strong> {formatDate(item.expires_at)}<br /></>}
              <a href={`/admin/shortcuts/${item.id}`} style={{ color: 'var(--primary)' }}>Подробнее →</a>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
