import { BRAND_INFO, CHANNELS, contact } from '../data/cardData';

function escapeVCardValue(value: string): string {
  return String(value)
    .replace(/[\r\n]/g, ' ')
    .replace(/[;,\\]/g, (match) => '\\' + match);
}

function foldVCardLine(line: string): string {
  return line.replace(/(.{72})(?=.)/g, '$1\r\n ');
}

export async function generateVCardBlob(shareUrl: string): Promise<Blob> {
  let embeddedPhotoBase64 = '';

  try {
    embeddedPhotoBase64 = await loadLogoAsBase64Jpeg(contact.photo || BRAND_INFO.logoUrl);
  } catch {
    embeddedPhotoBase64 = '';
  }

  const name = escapeVCardValue(BRAND_INFO.brand);
  const urls = [
    BRAND_INFO.websiteUrl,
    shareUrl,
    new URL(BRAND_INFO.callingCardUrl,location.href).href, ...contact.sites, contact.channel || "",
    ...CHANNELS.map((c) => c.url),
  ].filter((u, idx, arr) => u.startsWith('https://') && arr.indexOf(u) === idx);

  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${name};;;`,
    `FN:${name}`,
    `ORG:${name}`,
    `NOTE:${escapeVCardValue(BRAND_INFO.tagline)}`,
    `TEL;TYPE=CELL,WORK:${escapeVCardValue(BRAND_INFO.phoneRaw)}`,
    `EMAIL;TYPE=WORK:${escapeVCardValue(BRAND_INFO.email)}`,
    ...contact.phones.map(n=>"TEL;TYPE=WORK:"+escapeVCardValue(n)), ...contact.emails.map(m=>"EMAIL;TYPE=WORK:"+escapeVCardValue(m)),
    ...urls.map((u) => `URL:${escapeVCardValue(u)}`),
  ];

  if (embeddedPhotoBase64) {
    lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${embeddedPhotoBase64}`);
  }

  lines.push('END:VCARD', '');

  const payload = lines.map(foldVCardLine).join('\r\n');
  return new Blob([payload], { type: 'text/vcard;charset=utf-8' });
}

function loadLogoAsBase64Jpeg(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 400;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No 2D context'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        const scale = 340 / Math.max(img.width, img.height);
        const w = scale * img.width;
        const h = scale * img.height;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        resolve(dataUrl.split(',')[1] || '');
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load brand logo'));
    img.src = src;
  });
}

export function buildWhatsAppUrls(message: string) {
  const digits = BRAND_INFO.whatsappDigits;
  const encoded = encodeURIComponent(message || BRAND_INFO.defaultMessage);
  const directUrl = `https://wa.me/${digits}?text=${encoded}`;
  const webUrl = `https://web.whatsapp.com/send?phone=${digits}&text=${encoded}`;
  const androidIntentUrl = `intent://send?phone=${digits}&text=${encoded}#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url=${encodeURIComponent(webUrl)};end`;

  return {
    directUrl,
    webUrl,
    androidIntentUrl,
  };
}
