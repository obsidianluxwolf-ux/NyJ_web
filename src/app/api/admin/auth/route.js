import { NextResponse } from 'next/server';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: 'Supabase todavía no está configurado en .env.local.' }, { status: 503 });
  }

  try {
    const body = await request.json();
    const email = String(body?.email || '').trim();
    const password = String(body?.password || '');
    if (!email || !password) {
      return NextResponse.json({ ok: false, error: 'Ingresa tu correo y contraseña.' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return NextResponse.json({ ok: false, error: 'Correo o contraseña incorrectos.' }, { status: 401 });

    return NextResponse.json({ ok: true, user: { id: data.user.id, email: data.user.email } });
  } catch {
    return NextResponse.json({ ok: false, error: 'No se pudo iniciar sesión.' }, { status: 400 });
  }
}

export async function DELETE() {
  const supabase = await createServerSupabaseClient();
  if (supabase) await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
