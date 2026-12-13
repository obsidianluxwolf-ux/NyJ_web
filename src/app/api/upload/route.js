import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { isCloudinaryConfigured, uploadImageToCloudinary } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_FILE_BYTES = 8 * 1024 * 1024;

export async function POST(request) {
  const { user } = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'No autorizado para subir imágenes.' }, { status: 401 });
  if (!isCloudinaryConfigured()) return NextResponse.json({ error: 'Cloudinary todavía no está configurado en .env.local.' }, { status: 503 });

  try {
    const formData = await request.formData();
    const file = formData.get('file') || formData.get('files');
    if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ error: 'Selecciona una imagen.' }, { status: 400 });
    if (!ALLOWED_MIME.has(file.type)) return NextResponse.json({ error: 'Formato no permitido. Usa JPG, PNG, WEBP o AVIF.' }, { status: 400 });
    if (file.size > MAX_FILE_BYTES) return NextResponse.json({ error: 'Cada imagen debe pesar menos de 8 MB.' }, { status: 400 });

    const result = await uploadImageToCloudinary(Buffer.from(await file.arrayBuffer()), file.name);
    return NextResponse.json({ url: result.secure_url || result.url });
  } catch {
    return NextResponse.json({ error: 'Error al subir la imagen a Cloudinary.' }, { status: 500 });
  }
}
