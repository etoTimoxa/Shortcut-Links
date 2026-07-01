export default function QRPreview({ slug, base64, size = 200 }) {
  if (base64) {
    return (
      <img
        src={`data:image/png;base64,${base64}`}
        alt={`QR ${slug}`}
        width={size}
        height={size}
        style={{ borderRadius: 8 }}
      />
    );
  }

  if (slug) {
    const base = import.meta.env.DEV ? 'http://localhost:3000' : '';
    return (
      <img
        src={`${base}/${slug}/qr?size=${size}`}
        alt={`QR ${slug}`}
        width={size}
        height={size}
        style={{ borderRadius: 8 }}
      />
    );
  }

  return (
    <div style={{
      width: size, height: size, background: 'var(--bg)', borderRadius: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--text-muted)', fontSize: '0.8125rem',
    }}>
      QR-код
    </div>
  );
}

export function downloadQR(slug, format = 'png', size = 512) {
  const base = import.meta.env.DEV ? 'http://localhost:3000' : '';
  const url = format === 'svg'
    ? `${base}/${slug}/qr?format=svg`
    : `${base}/${slug}/qr?size=${size}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}-qr.${format === 'svg' ? 'svg' : 'png'}`;
  a.click();
}
