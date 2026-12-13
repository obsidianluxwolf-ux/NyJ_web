import { NextResponse } from 'next/server';
import { getPublicStore } from '@/lib/serverStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getPublicStore());
}
