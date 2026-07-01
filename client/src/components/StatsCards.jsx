export default function StatsCards({ stats }) {
  if (!stats) return null;
  const cards = [
    { label: 'Всего шорткатов', value: stats.total_shortcuts },
    { label: 'Активных', value: stats.active_shortcuts },
    { label: 'Переходов сегодня', value: stats.clicks_today },
    { label: 'Всего переходов', value: stats.total_clicks },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c) => (
        <div key={c.label} className="card stat-card">
          <div className="stat-value">{c.value}</div>
          <div className="stat-label">{c.label}</div>
        </div>
      ))}
    </div>
  );
}
