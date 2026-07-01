const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data', 'shortcutter.db');

let db;

function getDb() {
  if (!db) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS shortcuts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
      target_url TEXT NOT NULL,
      title TEXT DEFAULT '',
      description TEXT DEFAULT '',
      qr_code_base64 TEXT DEFAULT NULL,
      is_active INTEGER DEFAULT 1,
      deleted INTEGER DEFAULT 0,
      clicks INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS clicks_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shortcut_id INTEGER NOT NULL,
      ip TEXT DEFAULT '',
      user_agent TEXT DEFAULT '',
      referer TEXT DEFAULT '',
      clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (shortcut_id) REFERENCES shortcuts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      base_domain TEXT DEFAULT 'conf.ru',
      default_expiry_hours INTEGER DEFAULT 0,
      admin_password TEXT DEFAULT 'admin2024',
      allow_auto_slug INTEGER DEFAULT 1,
      slug_generation_method INTEGER DEFAULT 1,
      not_found_mode TEXT DEFAULT 'page',
      fallback_url TEXT DEFAULT '',
      intermediate_redirect INTEGER DEFAULT 0,
      event_name TEXT DEFAULT 'Мероприятие',
      event_logo_url TEXT DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_shortcuts_slug ON shortcuts(slug);
    CREATE INDEX IF NOT EXISTS idx_shortcuts_active ON shortcuts(is_active);
    CREATE INDEX IF NOT EXISTS idx_clicks_log_shortcut ON clicks_log(shortcut_id);
    CREATE INDEX IF NOT EXISTS idx_clicks_log_date ON clicks_log(clicked_at);
  `);

  const settings = db.prepare('SELECT id FROM settings WHERE id = 1').get();
  if (!settings) {
    db.prepare('INSERT INTO settings (id) VALUES (1)').run();
  }
}

function getSettings() {
  return getDb().prepare('SELECT * FROM settings WHERE id = 1').get();
}

function updateSettings(data) {
  const fields = [];
  const values = [];
  const allowed = [
    'base_domain', 'default_expiry_hours', 'admin_password', 'allow_auto_slug',
    'slug_generation_method', 'not_found_mode', 'fallback_url', 'intermediate_redirect',
    'event_name', 'event_logo_url',
  ];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getSettings();
  getDb().prepare(`UPDATE settings SET ${fields.join(', ')} WHERE id = 1`).run(...values);
  return getSettings();
}

function slugExists(slug, excludeId = null) {
  if (excludeId) {
    return !!getDb().prepare('SELECT id FROM shortcuts WHERE slug = ? COLLATE NOCASE AND id != ? AND deleted = 0').get(slug, excludeId);
  }
  return !!getDb().prepare('SELECT id FROM shortcuts WHERE slug = ? COLLATE NOCASE AND deleted = 0').get(slug);
}

function getShortcutBySlug(slug) {
  return getDb().prepare(`
    SELECT * FROM shortcuts
    WHERE slug = ? COLLATE NOCASE AND deleted = 0
  `).get(slug);
}

function getShortcutById(id) {
  return getDb().prepare('SELECT * FROM shortcuts WHERE id = ? AND deleted = 0').get(id);
}

function createShortcut(data) {
  const stmt = getDb().prepare(`
    INSERT INTO shortcuts (slug, target_url, title, description, qr_code_base64, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    data.slug,
    data.target_url,
    data.title || '',
    data.description || '',
    data.qr_code_base64 || null,
    data.expires_at || null
  );
  return getShortcutById(result.lastInsertRowid);
}

function updateShortcut(id, data) {
  const fields = ['updated_at = CURRENT_TIMESTAMP'];
  const values = [];
  const allowed = ['target_url', 'title', 'description', 'is_active', 'expires_at', 'qr_code_base64'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  values.push(id);
  getDb().prepare(`UPDATE shortcuts SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getShortcutById(id);
}

function softDeleteShortcut(id) {
  getDb().prepare(`
    UPDATE shortcuts SET is_active = 0, deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?
  `).run(id);
}

function hardDeleteShortcut(id) {
  getDb().prepare('DELETE FROM clicks_log WHERE shortcut_id = ?').run(id);
  getDb().prepare('DELETE FROM shortcuts WHERE id = ?').run(id);
}

function logClick(shortcutId, meta) {
  getDb().prepare(`
    INSERT INTO clicks_log (shortcut_id, ip, user_agent, referer) VALUES (?, ?, ?, ?)
  `).run(shortcutId, meta.ip || '', meta.userAgent || '', meta.referer || '');
  getDb().prepare(`
    UPDATE shortcuts SET clicks = clicks + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?
  `).run(shortcutId);
}

function listShortcuts(options = {}) {
  const {
    search = '', sort = 'date', order = 'desc', active = 'all',
    page = 1, limit = 20,
  } = options;

  const conditions = ['deleted = 0'];
  const params = [];

  if (search) {
    conditions.push('(slug LIKE ? OR title LIKE ? OR target_url LIKE ?)');
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  if (active === '1' || active === 1) conditions.push('is_active = 1');
  else if (active === '0' || active === 0) conditions.push('is_active = 0');

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortMap = {
    clicks: 'clicks',
    date: 'created_at',
    slug: 'slug',
    title: 'title',
  };
  const sortCol = sortMap[sort] || 'created_at';
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';

  const total = getDb().prepare(`SELECT COUNT(*) as count FROM shortcuts ${where}`).get(...params).count;
  const offset = (Math.max(1, page) - 1) * limit;

  const items = getDb().prepare(`
    SELECT * FROM shortcuts ${where}
    ORDER BY ${sortCol} ${sortOrder}
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  return { items, total, page: Math.max(1, page), limit };
}

function getShortcutStats(id) {
  const daily = getDb().prepare(`
    SELECT DATE(clicked_at) as date, COUNT(*) as count
    FROM clicks_log
    WHERE shortcut_id = ? AND clicked_at >= datetime('now', '-30 days')
    GROUP BY DATE(clicked_at)
    ORDER BY date ASC
  `).all(id);

  const recent = getDb().prepare(`
    SELECT ip, user_agent, referer, clicked_at
    FROM clicks_log
    WHERE shortcut_id = ?
    ORDER BY clicked_at DESC
    LIMIT 20
  `).all(id);

  return { daily, recent };
}

function getGlobalStats() {
  const db = getDb();
  const total_shortcuts = db.prepare('SELECT COUNT(*) as c FROM shortcuts WHERE deleted = 0').get().c;
  const active_shortcuts = db.prepare('SELECT COUNT(*) as c FROM shortcuts WHERE deleted = 0 AND is_active = 1').get().c;
  const total_clicks = db.prepare('SELECT COALESCE(SUM(clicks), 0) as c FROM shortcuts WHERE deleted = 0').get().c;
  const clicks_today = db.prepare(`
    SELECT COUNT(*) as c FROM clicks_log WHERE DATE(clicked_at) = DATE('now')
  `).get().c;
  const clicks_this_week = db.prepare(`
    SELECT COUNT(*) as c FROM clicks_log WHERE clicked_at >= datetime('now', '-7 days')
  `).get().c;

  const top_10_shortcuts = db.prepare(`
    SELECT id, slug, title, clicks FROM shortcuts
    WHERE deleted = 0 AND is_active = 1
    ORDER BY clicks DESC LIMIT 10
  `).all();

  const weekly = db.prepare(`
    SELECT DATE(clicked_at) as date, COUNT(*) as count
    FROM clicks_log
    WHERE clicked_at >= datetime('now', '-7 days')
    GROUP BY DATE(clicked_at)
    ORDER BY date ASC
  `).all();

  return {
    total_shortcuts,
    active_shortcuts,
    total_clicks,
    clicks_today,
    clicks_this_week,
    top_10_shortcuts,
    weekly,
  };
}

function getAllSlugs() {
  return getDb().prepare('SELECT slug FROM shortcuts WHERE deleted = 0 AND is_active = 1').all().map((r) => r.slug);
}

function getTopShortcuts(limit = 5) {
  return getDb().prepare(`
    SELECT slug, title, clicks FROM shortcuts
    WHERE deleted = 0 AND is_active = 1
    ORDER BY clicks DESC LIMIT ?
  `).all(limit);
}

function clearStats() {
  getDb().prepare('DELETE FROM clicks_log').run();
  getDb().prepare('UPDATE shortcuts SET clicks = 0').run();
}

function exportAll() {
  return getDb().prepare(`
    SELECT slug, title, target_url, description, clicks, is_active, created_at, expires_at
    FROM shortcuts WHERE deleted = 0 ORDER BY created_at DESC
  `).all();
}

function resetDatabase() {
  const database = getDb();
  database.exec('DELETE FROM clicks_log; DELETE FROM shortcuts;');
  database.prepare(`
    UPDATE settings SET
      base_domain = 'conf.ru',
      default_expiry_hours = 0,
      admin_password = 'admin2024',
      allow_auto_slug = 1,
      slug_generation_method = 1,
      not_found_mode = 'page',
      fallback_url = '',
      intermediate_redirect = 0,
      event_name = 'Мероприятие',
      event_logo_url = ''
    WHERE id = 1
  `).run();
}

module.exports = {
  getDb,
  getSettings,
  updateSettings,
  slugExists,
  getShortcutBySlug,
  getShortcutById,
  createShortcut,
  updateShortcut,
  softDeleteShortcut,
  hardDeleteShortcut,
  logClick,
  listShortcuts,
  getShortcutStats,
  getGlobalStats,
  getAllSlugs,
  getTopShortcuts,
  clearStats,
  exportAll,
  resetDatabase,
};
