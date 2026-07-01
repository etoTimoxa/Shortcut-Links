import { useRef, useEffect } from 'react';

export default function ClicksChart({ data, label = 'Переходы' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data?.length) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const padding = { top: 20, right: 10, bottom: 30, left: 10 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    ctx.clearRect(0, 0, w, h);

    const maxVal = Math.max(...data.map((d) => d.count), 1);
    const barW = chartW / data.length - 4;

    data.forEach((d, i) => {
      const barH = (d.count / maxVal) * chartH;
      const x = padding.left + i * (chartW / data.length) + 2;
      const y = padding.top + chartH - barH;

      ctx.fillStyle = '#4f46e5';
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 3);
      ctx.fill();

      const dateLabel = d.date?.slice(5) || '';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dateLabel, x + barW / 2, h - 8);
    });
  }, [data]);

  if (!data?.length) {
    return <div className="empty-state" style={{ padding: '2rem' }}>Нет данных за период</div>;
  }

  return (
    <div>
      <div className="card-title">{label}</div>
      <div className="chart-container">
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}

export function MiniBarChart({ items }) {
  if (!items?.length) return null;
  const max = Math.max(...items.map((i) => i.clicks), 1);

  return (
    <div>
      {items.map((item) => (
        <div key={item.slug || item.id} className="bar-chart-row">
          <span className="bar-chart-label">{item.slug}</span>
          <div className="bar-chart-bar-wrap">
            <div className="bar-chart-bar" style={{ width: `${(item.clicks / max) * 100}%` }} />
          </div>
          <span className="bar-chart-value">{item.clicks}</span>
        </div>
      ))}
    </div>
  );
}
