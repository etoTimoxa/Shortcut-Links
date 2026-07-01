const db = require('../database');
const qrGen = require('../qrGenerator');
const slugGen = require('../slugGenerator');

const TEST_SHORTCUTS = [
  { slug: 'столовая', target_url: 'https://example.com/canteen', title: 'Столовая' },
  { slug: 'расписание', target_url: 'https://example.com/schedule', title: 'Расписание' },
  { slug: 'спикеры', target_url: 'https://example.com/speakers', title: 'Спикеры' },
  { slug: 'меню', target_url: 'https://example.com/menu', title: 'Меню обеда' },
  { slug: 'опрос', target_url: 'https://example.com/poll', title: 'Опрос участников' },
  { slug: 'wifi', target_url: 'https://example.com/wifi', title: 'Wi-Fi пароль' },
  { slug: 'карта', target_url: 'https://example.com/map', title: 'Карта площадки' },
  { slug: 'регистрация', target_url: 'https://example.com/register', title: 'Регистрация' },
];

async function seed() {
  db.getDb();
  const settings = db.getSettings();

  for (const item of TEST_SHORTCUTS) {
    if (db.slugExists(item.slug)) continue;
    const shortUrl = qrGen.buildShortUrl(settings.base_domain, item.slug);
    const qrBase64 = await qrGen.generateQRBase64(shortUrl);
    db.createShortcut({
      slug: item.slug,
      target_url: item.target_url,
      title: item.title,
      qr_code_base64: qrBase64,
    });
    console.log(`+ ${item.slug}`);
  }

  console.log('Тестовые данные добавлены.');
}

seed().catch(console.error);
