import fs from 'fs/promises';
import path from 'path';
import { MOCK_MUEBLES } from '@/data/mockMuebles';
import { toPublicMueble } from '@/lib/muebles';
import {
  DEFAULT_WORKSHOP_CONFIG,
  normalizeWhatsAppNumber,
  resolveWorkshopConfig,
} from '@/lib/whatsapp';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';

const STORE_PATH = path.join(process.cwd(), 'data', 'store.json');

function sanitizeConfig(rawConfig) {
  const base = { ...DEFAULT_WORKSHOP_CONFIG, ...(rawConfig || {}) };
  const phoneDisplay =
    String(base.phoneDisplay || '').trim() || DEFAULT_WORKSHOP_CONFIG.phoneDisplay;

  return {
    businessName: String(base.businessName || '').trim() || DEFAULT_WORKSHOP_CONFIG.businessName,
    tagline: String(base.tagline || '').trim() || DEFAULT_WORKSHOP_CONFIG.tagline,
    navbarSubtitle: String(base.navbarSubtitle || '').trim() || DEFAULT_WORKSHOP_CONFIG.navbarSubtitle,
    address: String(base.address || '').trim() || DEFAULT_WORKSHOP_CONFIG.address,
    shortAddress: String(base.shortAddress || '').trim() || DEFAULT_WORKSHOP_CONFIG.shortAddress,
    phoneDisplay,
    whatsappNumber: normalizeWhatsAppNumber(
      rawConfig?.whatsappNumber || phoneDisplay,
      DEFAULT_WORKSHOP_CONFIG.whatsappNumber
    ),
    schedule: String(base.schedule || '').trim() || DEFAULT_WORKSHOP_CONFIG.schedule,
    mapsQuery: String(base.mapsQuery || '').trim() || DEFAULT_WORKSHOP_CONFIG.mapsQuery,
    defaultWhatsappMessage:
      String(base.defaultWhatsappMessage || '').trim() ||
      DEFAULT_WORKSHOP_CONFIG.defaultWhatsappMessage,
  };
}

let localStorePromise;

async function getLocalStore() {
  if (!localStorePromise) {
    localStorePromise = fs
      .readFile(STORE_PATH, 'utf8')
      .then((content) => JSON.parse(content))
      .catch(() => ({ muebles: MOCK_MUEBLES, config: DEFAULT_WORKSHOP_CONFIG }));
  }

  const local = await localStorePromise;
  return {
    muebles: Array.isArray(local?.muebles) ? local.muebles : MOCK_MUEBLES,
    config: resolveWorkshopConfig(sanitizeConfig(local?.config)),
  };
}

export async function getPublicStore() {
  const local = await getLocalStore();

  if (!isSupabaseConfigured()) return local;

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from('muebles')
      .select('id,categoria,nombre,descripcion_corta,madera,color,activo,fotos,created_at')
      .eq('activo', true)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      muebles: (data || []).map(toPublicMueble),
      config: local.config,
    };
  } catch {
    return local;
  }
}
