import { NextResponse } from 'next/server';
import { toPublicMueble, validateMuebleInput } from '@/lib/muebles';
import { isAdminUser } from '@/lib/auth';
import { createServiceSupabaseClient, getAuthenticatedUser, isSupabaseAdminConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const MUEBLE_FIELDS = 'id,categoria,nombre,descripcion_corta,madera,color,activo,fotos,created_at';

async function getAdminClientOrError() {
  const { user } = await getAuthenticatedUser();
  if (!user) return { response: NextResponse.json({ error: 'No autorizado.' }, { status: 401 }) };
  if (!isAdminUser(user)) return { response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  if (!isSupabaseAdminConfigured()) return { response: NextResponse.json({ error: 'Falta SUPABASE_SERVICE_ROLE_KEY.' }, { status: 503 }) };
  return { client: createServiceSupabaseClient() };
}

export async function PUT(request, { params }) {
  const { client, response } = await getAdminClientOrError();
  if (response) return response;

  try {
    const { id } = await params;
    const validation = validateMuebleInput(await request.json());
    if (!validation.valid) return NextResponse.json({ error: 'Revisa los campos del mueble.', fields: validation.errors }, { status: 422 });

    const { data, error } = await client.from('muebles').update(validation.value).eq('id', id).select(MUEBLE_FIELDS).single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(toPublicMueble(data));
  } catch {
    return NextResponse.json({ error: 'No se pudo actualizar el mueble.' }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const { client, response } = await getAdminClientOrError();
  if (response) return response;

  try {
    const { id } = await params;
    const { error } = await client.from('muebles').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'No se pudo eliminar el mueble.' }, { status: 400 });
  }
}
