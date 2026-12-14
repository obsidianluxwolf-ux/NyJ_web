import { NextResponse } from 'next/server';
import {
  getPublicStore,
  updateWorkshopConfig,
} from '@/lib/serverStore';
import { isAdminUser } from '@/lib/auth';
import {
  getAuthenticatedUser,
  isSupabaseAdminConfigured,
} from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getPublicStore());
}

export async function PUT(request) {
  const { user, error: authError } = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: authError?.message || 'Debes iniciar sesión como administrador.' },
      { status: 401 }
    );
  }
  if (!isAdminUser(user)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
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
    const nextConfig = {
      ...currentStore.config,
      ...requestedConfig,
    };
    const config = await updateWorkshopConfig(nextConfig);

    return NextResponse.json({
      muebles: currentStore.muebles,
      config,
    });
  } catch (error) {
    const message =
      error?.message || 'No se pudo guardar la configuración del taller.';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
