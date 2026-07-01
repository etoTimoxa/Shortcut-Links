import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { useStats } from '../hooks/useStats';
import { useShortcuts } from '../hooks/useShortcuts';
import StatsCards from '../components/StatsCards';
import ClicksChart, { MiniBarChart } from '../components/ClicksChart';
import { formatDate } from '../utils/formatDate';

export default function Dashboard() {
  const { stats, loading } = useStats();
  const { items: recent } = useShortcuts({ sort: 'date', order: 'desc', limit: 5 });

  if (loading) return <div className="empty-state">Загрузка…</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Дашборд</h1>
        <Link to="/shortcuts/new" className="btn btn-primary">
          <FiPlus /> Новый шорткат
        </Link>
      </div>

      <StatsCards stats={stats} />

      <div className="grid-2">
        <div className="card">
          <ClicksChart data={stats?.weekly} label="Переходы за неделю" />
        </div>
        <div className="card">
          <div className="card-title">Топ-5 по кликам</div>
          <MiniBarChart items={stats?.top_10_shortcuts?.slice(0, 5)} />
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-title">Последние созданные</div>
        {recent.length === 0 ? (
          <div className="empty-state">Пока нет шорткатов</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Slug</th>
                <th>Заголовок</th>
                <th>Клики</th>
                <th>Создан</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((s) => (
                <tr key={s.id}>
                  <td className="slug-cell">
                    <Link to={`/shortcuts/${s.id}`}>{s.slug}</Link>
                  </td>
                  <td>{s.title || '—'}</td>
                  <td>{s.clicks}</td>
                  <td>{formatDate(s.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
