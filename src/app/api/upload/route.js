import { NextResponse } from 'next/server';
import { isAdminUser } from '@/lib/auth';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { isCloudinaryConfigured, uploadImageToCloudinary } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_REQUEST_BYTES = Math.ceil(8.5 * 1024 * 1024);

function hasMatchingImageSignature(buffer, mimeType) {
  if (mimeType === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    );
  }

  if (mimeType === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    );
  }

  return false;
}

async function readBodyWithinLimit(body, maxBytes) {
  if (!body) return new Uint8Array();

  const reader = body.getReader();
  const chunks = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const bodyBytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bodyBytes;
}

export async function POST(request) {
  const { user } = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'No autorizado para subir imágenes.' }, { status: 401 });
  if (!isAdminUser(user)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!isCloudinaryConfigured()) return NextResponse.json({ error: 'Cloudinary todavía no está configurado en .env.local.' }, { status: 503 });

  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: 'La solicitud supera el límite de 8.5 MB.' }, { status: 413 });
  }

  try {
    const requestBody = await readBodyWithinLimit(request.body, MAX_REQUEST_BYTES);
    if (!requestBody) {
      return NextResponse.json({ error: 'La solicitud supera el límite de 8.5 MB.' }, { status: 413 });
    }

    const boundedRequest = new Request(request.url, {
      method: request.method,
      headers: request.headers,
      body: requestBody,
    });
    const formData = await boundedRequest.formData();
    const file = formData.get('file') || formData.get('files');
    if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ error: 'Selecciona una imagen.' }, { status: 400 });
    if (!ALLOWED_MIME.has(file.type)) return NextResponse.json({ error: 'Formato no permitido. Usa JPG, PNG o WEBP.' }, { status: 400 });
    if (file.size > MAX_FILE_BYTES) return NextResponse.json({ error: 'Cada imagen debe pesar menos de 8 MB.' }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!hasMatchingImageSignature(buffer, file.type)) {
      return NextResponse.json({ error: 'El contenido del archivo no coincide con una imagen JPG, PNG o WEBP válida.' }, { status: 400 });
    }

    const result = await uploadImageToCloudinary(buffer, file.name);
    return NextResponse.json({ url: result.secure_url || result.url });
  } catch {
    return NextResponse.json({ error: 'Error al subir la imagen a Cloudinary.' }, { status: 500 });
  }
}
