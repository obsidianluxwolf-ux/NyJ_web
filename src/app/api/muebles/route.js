import { NextResponse } from 'next/server';
import { MOCK_MUEBLES } from '@/data/mockMuebles';
import { getPublicStore } from '@/lib/serverStore';
import { toPublicMueble, validateMuebleInput } from '@/lib/muebles';
import { isAdminUser } from '@/lib/auth';
import { createServiceSupabaseClient, getAuthenticatedUser, isSupabaseAdminConfigured, isSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const MUEBLE_FIELDS = 'id,categoria,nombre,descripcion_corta,madera,color,activo,fotos,created_at';

function unauthorized() {
  return NextResponse.json({ error: 'Debes iniciar sesión como administrador.' }, { status: 401 });
}

export async function GET(request) {
  const includeInactive = new URL(request.url).searchParams.get('includeInactive') === '1';
  if (includeInactive) {
    const { user } = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (!isAdminUser(user)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Falta SUPABASE_SERVICE_ROLE_KEY para consultar el panel admin.' }, { status: 503 });

    const { data, error } = await createServiceSupabaseClient().from('muebles').select(MUEBLE_FIELDS).order('created_at', { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json((data || []).map(toPublicMueble));
  }

  if (!isSupabaseConfigured()) return NextResponse.json(MOCK_MUEBLES.map(toPublicMueble));
  const { muebles } = await getPublicStore();
  return NextResponse.json(muebles.filter((mueble) => mueble.activo));
}

export async function POST(request) {
  const { user } = await getAuthenticatedUser();
  if (!user) return unauthorized();
  if (!isAdminUser(user)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Falta SUPABASE_SERVICE_ROLE_KEY.' }, { status: 503 });

  try {
    const validation = validateMuebleInput(await request.json());
    if (!validation.valid) return NextResponse.json({ error: 'Revisa los campos del mueble.', fields: validation.errors }, { status: 422 });

    const { data, error } = await createServiceSupabaseClient().from('muebles').insert(validation.value).select(MUEBLE_FIELDS).single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(toPublicMueble(data), { status: 201 });
  } catch {
    return NextResponse.json({ error: 'No se pudo crear el mueble.' }, { status: 400 });
  }
}
