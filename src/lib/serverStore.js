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
  createServiceSupabaseClient,
  createPublicSupabaseClient,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase/server';

const STORE_PATH = path.join(process.cwd(), 'data', 'store.json');
const MUEBLE_FIELDS =
  'id,categoria,nombre,descripcion_corta,madera,color,activo,fotos,created_at';

export const CONFIGURATION_FIELDS = [
  'business_name',
  'tagline',
  'navbar_subtitle',
  'address',
  'short_address',
  'phone_display',
  'whatsapp_number',
  'schedule',
  'maps_query',
  'default_whatsapp_message',
];

const CONFIGURATION_SELECT = `${CONFIGURATION_FIELDS.join(',')},updated_at`;

export function normalizeWorkshopConfig(rawConfig) {
  const base = { ...DEFAULT_WORKSHOP_CONFIG, ...(rawConfig || {}) };
  const phoneDisplay =
    String(base.phoneDisplay || '').trim() || DEFAULT_WORKSHOP_CONFIG.phoneDisplay;

  return resolveWorkshopConfig({
    businessName:
      String(base.businessName || '').trim() || DEFAULT_WORKSHOP_CONFIG.businessName,
    tagline: String(base.tagline || '').trim() || DEFAULT_WORKSHOP_CONFIG.tagline,
    navbarSubtitle:
      String(base.navbarSubtitle || '').trim() || DEFAULT_WORKSHOP_CONFIG.navbarSubtitle,
    address: String(base.address || '').trim() || DEFAULT_WORKSHOP_CONFIG.address,
    shortAddress:
      String(base.shortAddress || '').trim() || DEFAULT_WORKSHOP_CONFIG.shortAddress,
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
  });
}

export function mapSupabaseConfigRow(row) {
  if (!row) return null;

  return normalizeWorkshopConfig({
    businessName: row.business_name,
    tagline: row.tagline,
    navbarSubtitle: row.navbar_subtitle,
    address: row.address,
    shortAddress: row.short_address,
    phoneDisplay: row.phone_display,
    whatsappNumber: row.whatsapp_number,
    schedule: row.schedule,
    mapsQuery: row.maps_query,
    defaultWhatsappMessage: row.default_whatsapp_message,
  });
}

export function mapWorkshopConfigToSupabase(config) {
  const normalized = normalizeWorkshopConfig(config);

  return {
    id: 1,
    business_name: normalized.businessName,
    tagline: normalized.tagline,
    navbar_subtitle: normalized.navbarSubtitle,
    address: normalized.address,
    short_address: normalized.shortAddress,
    phone_display: normalized.phoneDisplay,
    whatsapp_number: normalized.whatsappNumber,
    schedule: normalized.schedule,
    maps_query: normalized.mapsQuery,
    default_whatsapp_message: normalized.defaultWhatsappMessage,
  };
}

export async function updateWorkshopConfig(config) {
  if (!isSupabaseAdminConfigured()) {
    throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY.');
  }

  const { data, error } = await createServiceSupabaseClient()
    .from('configuracion_taller')
    .upsert(mapWorkshopConfigToSupabase(config), { onConflict: 'id' })
    .select(CONFIGURATION_SELECT)
    .single();

  if (error) throw error;
  return mapSupabaseConfigRow(data);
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
    config: normalizeWorkshopConfig(local?.config),
  };
}

export async function getPublicStore() {
  const local = await getLocalStore();
  const fallback = {
    muebles: local.muebles.filter((mueble) => mueble.activo !== false),
    config: local.config,
  };

  if (!isSupabaseConfigured()) return fallback;

  const supabase = createPublicSupabaseClient();
  const [mueblesResult, configResult] = await Promise.all([
    supabase
      .from('muebles')
      .select(MUEBLE_FIELDS)
      .eq('activo', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('configuracion_taller')
      .select(CONFIGURATION_FIELDS.join(','))
      .eq('id', 1)
      .maybeSingle(),
  ]);

  return {
    muebles: mueblesResult.error
      ? fallback.muebles
      : (mueblesResult.data || []).map(toPublicMueble),
    config: configResult.error
      ? fallback.config
      : mapSupabaseConfigRow(configResult.data) || fallback.config,
  };
}

export async function getPublicMuebleById(id) {
  const normalizedId = String(id || '').trim();
  if (!normalizedId) return null;

  const local = await getLocalStore();

  if (isSupabaseConfigured()) {
    const { data, error } = await createPublicSupabaseClient()
      .from('muebles')
      .select(MUEBLE_FIELDS)
      .eq('id', normalizedId)
      .eq('activo', true)
      .maybeSingle();

    if (!error) return data ? toPublicMueble(data) : null;
  }

  const fallback = local.muebles.find(
    (mueble) => String(mueble.id) === normalizedId && mueble.activo !== false
  );
  return fallback ? toPublicMueble(fallback) : null;
}
