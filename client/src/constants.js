export const AUTH_KEY = 'shortcutter_auth';
export const AUTH_EXPIRY_KEY = 'shortcutter_auth_exp';
export const AUTH_DURATION_MS = 8 * 60 * 60 * 1000;

export const RESERVED_SLUGS = ['api', 'admin', 'login', 'qr', 'info', 'static', 'assets', 'health', 'ping', 'status'];

export const EXPIRY_OPTIONS = [
  { label: 'Нет', hours: 0 },
  { label: '24 часа', hours: 24 },
  { label: '7 дней', hours: 168 },
  { label: '30 дней', hours: 720 },
];
