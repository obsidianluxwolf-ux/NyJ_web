export const DEFAULT_WORKSHOP_CONFIG = {
  businessName: 'Carpintería NyJ',
  tagline: 'Fabricantes de mobiliario a medida',
  navbarSubtitle: 'Tingo María · Madera Maciza',
  address:
    'Jirón Varsovia, Tingo María, Provincia de Leoncio Prado, Huánuco, Perú',
  shortAddress: 'Jirón Varsovia, Tingo María, Huánuco',
  phoneDisplay: '+51 984 765 444',
  whatsappNumber: '51984765444',
  schedule: 'Lunes a Sábado hasta las 18:00 hrs.',
  mapsQuery: '-9.288312,-75.988471',
  defaultWhatsappMessage:
    'Hola Carpintería NyJ, me gustaría solicitar una cotización para un mueble de madera maciza a medida.',
};

export function normalizeWhatsAppNumber(rawPhone, fallback = '51984765444') {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return fallback;
  if (digits.length === 9 && digits.startsWith('9')) {
    return `51${digits}`;
  }
  return digits;
}

export function resolveWorkshopConfig(customConfig) {
  const merged = {
    ...DEFAULT_WORKSHOP_CONFIG,
    ...(customConfig || {}),
  };

  const whatsappNumber = normalizeWhatsAppNumber(
    customConfig?.whatsappNumber || merged.phoneDisplay,
    DEFAULT_WORKSHOP_CONFIG.whatsappNumber
  );

  const rawQuery =
    String(merged.mapsQuery || '').trim() ||
    String(merged.shortAddress || '').trim() ||
    DEFAULT_WORKSHOP_CONFIG.mapsQuery;
  const encodedQuery = encodeURIComponent(rawQuery);

  return {
    ...merged,
    whatsappNumber,
    mapsQuery: rawQuery,
    mapsEmbedUrl: `https://maps.google.com/maps?q=${encodedQuery}&z=17&output=embed`,
    mapsDirectionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}`,
  };
}

export const WORKSHOP_INFO = resolveWorkshopConfig(DEFAULT_WORKSHOP_CONFIG);
export const WHATSAPP_NUMBER = WORKSHOP_INFO.whatsappNumber;

export function getSiteUrl() {
  const configuredUrl = String(process.env.NEXT_PUBLIC_SITE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  if (configuredUrl) return configuredUrl;

  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }

  return 'http://localhost:3000';
}

export function buildGeneralWhatsAppUrl(message, config) {
  const resolved = resolveWorkshopConfig(config);
  const text =
    message ||
    resolved.defaultWhatsappMessage ||
    DEFAULT_WORKSHOP_CONFIG.defaultWhatsappMessage;
  return `https://wa.me/${resolved.whatsappNumber}?text=${encodeURIComponent(
    text
  )}`;
}

export function buildMuebleWhatsAppUrl({ id, nombre, madera, color }, config) {
  const resolved = resolveWorkshopConfig(config);
  const detailUrl = id
    ? `${getSiteUrl()}/mueble/${encodeURIComponent(String(id))}`
    : '';
  const detailLine = detailUrl ? `\n• Ver ficha y fotos: ${detailUrl}` : '';
  const message = `Hola ${resolved.businessName}, deseo cotizar este trabajo a medida:\n• Modelo: ${nombre}\n• Madera: ${madera}\n• Color: ${color}\n¿Podrían brindarme asesoría y presupuesto?${detailLine}`;
  return `https://wa.me/${resolved.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}
