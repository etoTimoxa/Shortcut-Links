const QRCode = require('qrcode');

async function generateQRBase64(url, size = 512) {
  const buffer = await QRCode.toBuffer(url, {
    type: 'png',
    width: size,
    errorCorrectionLevel: 'H',
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' },
  });
  return buffer.toString('base64');
}

async function generateQRSvg(url) {
  return QRCode.toString(url, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' },
  });
}

function buildShortUrl(baseDomain, slug) {
  const domain = baseDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `https://${domain}/${slug}`;
}

module.exports = { generateQRBase64, generateQRSvg, buildShortUrl };
