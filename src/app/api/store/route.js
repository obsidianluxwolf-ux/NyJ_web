import { NextResponse } from 'next/server';
import {
  CONFIGURATION_FIELDS,
  getPublicStore,
  mapSupabaseConfigRow,
  mapWorkshopConfigToSupabase,
} from '@/lib/serverStore';
import {
  createServiceSupabaseClient,
  getAuthenticatedUser,
  isSupabaseAdminConfigured,
} from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getPublicStore());
}

export async function PUT(request) {
  const { user } = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Debes iniciar sesión como administrador.' },
      { status: 401 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Falta SUPABASE_SERVICE_ROLE_KEY.' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const currentStore = await getPublicStore();
    const requestedConfig = body?.config || body;
    const payload = mapWorkshopConfigToSupabase({
      ...currentStore.config,
      ...requestedConfig,
    });

    const { data, error } = await createServiceSupabaseClient()
      .from('configuracion_taller')
      .update(payload)
      .eq('id', 1)
      .select(`${CONFIGURATION_FIELDS.join(',')},updated_at`)
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'No se pudo guardar la configuración del taller.', detail: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      muebles: currentStore.muebles,
      config: mapSupabaseConfigRow(data),
    });
  } catch {
    return NextResponse.json(
      { error: 'La configuración enviada no es válida.' },
      { status: 400 }
    );
  }
}
