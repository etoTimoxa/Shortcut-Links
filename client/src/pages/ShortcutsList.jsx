import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiDownload } from 'react-icons/fi';
import { useShortcuts } from '../hooks/useShortcuts';
import { api } from '../utils/api';
import ShortcutRow from '../components/ShortcutRow';
import BatchImport from '../components/BatchImport';

export default function ShortcutsList() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('date');
  const [order, setOrder] = useState('desc');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(new Set());
  const [expanded, setExpanded] = useState(null);
  const [baseDomain, setBaseDomain] = useState('conf.ru');

  const { items, total, limit, loading, refresh } = useShortcuts({
    search, sort, order, active, page, limit: 20,
  });

  useEffect(() => {
    api.getSettings().then((s) => setBaseDomain(s.base_domain)).catch(() => {});
  }, []);

  const totalPages = Math.ceil(total / limit);

  const toggleSort = (col) => {
    if (sort === col) setOrder(order === 'asc' ? 'desc' : 'asc');
    else { setSort(col); setOrder('desc'); }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeactivate = async (item) => {
    await api.updateShortcut(item.id, { is_active: item.is_active ? 0 : 1 });
    refresh();
  };

  const handleBulkDeactivate = async () => {
    for (const id of selected) {
      await api.updateShortcut(id, { is_active: 0 });
    }
    setSelected(new Set());
    refresh();
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Удалить ${selected.size} шорткат(ов)?`)) return;
    for (const id of selected) {
      await api.deleteShortcut(id);
    }
    setSelected(new Set());
    refresh();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Все шорткаты</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary" onClick={() => api.exportCsv()}>
            <FiDownload /> Экспорт CSV
          </button>
          <Link to="/shortcuts/new" className="btn btn-primary">
            <FiPlus /> Создать
          </Link>
        </div>
      </div>

      <div className="filters-bar">
        <input
          className="search-input"
          placeholder="Поиск по slug, заголовку, URL…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Все</option>
          <option value="1">Активные</option>
          <option value="0">Неактивные</option>
        </select>
        {selected.size > 0 && (
          <>
            <button className="btn btn-secondary btn-sm" onClick={handleBulkDeactivate}>
              Деактивировать ({selected.size})
            </button>
            <button className="btn btn-danger btn-sm" onClick={handleBulkDelete}>
              Удалить ({selected.size})
            </button>
          </>
        )}
      </div>

      <div className="card table-wrap">
        {loading ? (
          <div className="empty-state">Загрузка…</div>
        ) : items.length === 0 ? (
          <div className="empty-state">Шорткаты не найдены</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th className="checkbox-col">
                  <input
                    type="checkbox"
                    checked={selected.size === items.length && items.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) setSelected(new Set(items.map((i) => i.id)));
                      else setSelected(new Set());
                    }}
                  />
                </th>
                <th onClick={() => toggleSort('slug')}>Slug {sort === 'slug' && (order === 'asc' ? '↑' : '↓')}</th>
                <th onClick={() => toggleSort('title')}>Заголовок</th>
                <th>Целевая ссылка</th>
                <th onClick={() => toggleSort('clicks')}>Клики {sort === 'clicks' && (order === 'asc' ? '↑' : '↓')}</th>
                <th onClick={() => toggleSort('date')}>Создан {sort === 'date' && (order === 'asc' ? '↑' : '↓')}</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <ShortcutRow
                  key={item.id}
                  item={item}
                  baseDomain={baseDomain}
                  selected={selected.has(item.id)}
                  onSelect={() => toggleSelect(item.id)}
                  expanded={expanded === item.id}
                  onToggle={() => setExpanded(expanded === item.id ? null : item.id)}
                  onDeactivate={handleDeactivate}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>←</button>
          <span>Стр. {page} из {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>→</button>
        </div>
      )}

      <div style={{ marginTop: '1.5rem' }}>
        <BatchImport onDone={refresh} />
      </div>
    </div>
  );
}
