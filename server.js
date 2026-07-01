const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const db = require('./database');
const slugGen = require('./slugGenerator');
const qrGen = require('./qrGenerator');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', true);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

function isValidUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function isExpired(shortcut) {
  if (!shortcut.expires_at) return false;
  return new Date(shortcut.expires_at) < new Date();
}

async function ensureQR(shortcut, host) {
  const shortUrl = buildShortUrl(host, shortcut.slug);
  if (shortcut.qr_code_base64) return shortcut.qr_code_base64;
  const base64 = await qrGen.generateQRBase64(shortUrl);
  db.updateShortcut(shortcut.id, { qr_code_base64: base64 });
  return base64;
}

function buildShortUrl(host, slug) {
  const protocol = host?.includes('localhost') ? 'http' : 'https';
  return `${protocol}://${host}/${slug}`;
}

function formatShortcut(shortcut, host) {
  const shortUrl = buildShortUrl(host, shortcut.slug);
  return {
    slug: shortcut.slug,
    target_url: shortcut.target_url,
    short_url: shortUrl,
    qr_code_base64: shortcut.qr_code_base64,
    clicks: shortcut.clicks,
  };
}

async function resolveUniqueSlug(preferred, title) {
  const settings = db.getSettings();
  const method = settings.slug_generation_method || 1;
  let slug = preferred ? slugGen.normalizeSlug(preferred) : slugGen.generateSlug({ method, title });
  if (!slugGen.isValidSlug(slug)) slug = slugGen.generateSlug({ method, title });
  if (!db.slugExists(slug)) return slug;

  for (const alt of slugGen.suggestAlternatives(slug)) {
    const normalized = slugGen.normalizeSlug(alt);
    if (slugGen.isValidSlug(normalized) && !db.slugExists(normalized)) return normalized;
  }

  for (let i = 0; i < 20; i++) {
    const candidate = slugGen.generateRandom();
    if (!db.slugExists(candidate)) return candidate;
  }
  throw new Error('Не удалось сгенерировать уникальный адрес');
}

function getHost(req) {
  return req.get('host') || db.getSettings().base_domain;
}

// --- API ---

app.post('/api/shorten', async (req, res) => {
  try {
    const { url, slug } = req.body;
    if (!url || !isValidUrl(url)) {
      return res.status(400).json({ error: 'Укажите корректный URL (http/https)' });
    }

    const host = getHost(req);
    const finalSlug = await resolveUniqueSlug(slug);
    const shortUrl = buildShortUrl(host, finalSlug);
    const qrBase64 = await qrGen.generateQRBase64(shortUrl);

    const created = db.createShortcut({
      slug: finalSlug,
      target_url: url,
      qr_code_base64: qrBase64,
    });

    res.status(201).json(formatShortcut(created, host));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/slug/check/:slug', (req, res) => {
  const slug = slugGen.normalizeSlug(req.params.slug);
  res.json({
    slug,
    valid: slugGen.isValidSlug(slug),
    available: slugGen.isValidSlug(slug) && !db.slugExists(slug),
  });
});

// --- Public slug routes ---

function render404Page(res, slug, settings) {
  const similar = slugGen.findSimilarSlugs(slug, db.getAllSlugs());
  const top = db.getTopShortcuts(5);
  const html = fs.readFileSync(path.join(__dirname, 'public', '404.html'), 'utf-8')
    .replace(/{{EVENT_NAME}}/g, settings.event_name || 'Сократитель ссылок')
    .replace(/{{SLUG}}/g, slug || '')
    .replace(/{{BASE_DOMAIN}}/g, settings.base_domain)
    .replace(/{{FALLBACK_URL}}/g, '/')
    .replace(/{{SIMILAR_JSON}}/g, JSON.stringify(similar))
    .replace(/{{TOP_JSON}}/g, JSON.stringify(top))
    .replace(/{{LOGO_URL}}/g, '');
  res.status(404).send(html);
}

app.get('/:slug/qr', async (req, res) => {
  const slug = req.params.slug;
  if (slugGen.isReserved(slug)) return res.status(404).end();

  const shortcut = db.getShortcutBySlug(slug);
  if (!shortcut || !shortcut.is_active) return res.status(404).end();

  const host = getHost(req);
  const shortUrl = buildShortUrl(host, shortcut.slug);
  const size = parseInt(req.query.size) || 512;

  if (req.query.format === 'svg') {
    const svg = await qrGen.generateQRSvg(shortUrl);
    res.setHeader('Content-Type', 'image/svg+xml');
    return res.send(svg);
  }

  const base64 = await ensureQR(shortcut, host);
  const buffer = Buffer.from(base64, 'base64');

  if (size !== 512) {
    const QRCode = require('qrcode');
    const resized = await QRCode.toBuffer(shortUrl, {
      type: 'png', width: size, errorCorrectionLevel: 'H', margin: 2,
    });
    res.setHeader('Content-Type', 'image/png');
    return res.send(resized);
  }

  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(buffer);
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// --- Frontend (before slug catch-all) ---
const clientDist = path.join(__dirname, 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { index: false }));
  app.get('/', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(express.static(path.join(__dirname, 'public')));

app.get('/:slug', (req, res) => {
  const slug = req.params.slug;
  if (slugGen.isReserved(slug)) return res.status(404).end();

  const settings = db.getSettings();
  const shortcut = db.getShortcutBySlug(slug);

  if (!shortcut || !shortcut.is_active) {
    return render404Page(res, slug, settings);
  }

  if (isExpired(shortcut)) {
    return res.status(410).send(`
      <!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>Срок истёк</title></head>
      <body style="font-family:system-ui;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center">
      <div><h1>Срок действия ссылки истёк</h1><p><a href="/">Сократить новую ссылку</a></p></div></body></html>
    `);
  }

  db.logClick(shortcut.id, {
    ip: req.ip || req.headers['x-forwarded-for'] || '',
    userAgent: req.headers['user-agent'] || '',
    referer: req.headers.referer || '',
  });

  res.redirect(301, shortcut.target_url);
});

app.listen(PORT, () => {
  db.getDb();
  console.log(`Shortcutter: http://localhost:${PORT}`);
});
