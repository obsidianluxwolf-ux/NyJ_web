import AdminPanel from '@/components/AdminPanel';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Panel de Administración',
  description:
    'Administración de catálogo, fotos de productos, teléfono de contacto y dirección del taller.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const { user } = await getAuthenticatedUser();
  if (!user) redirect('/admin/login');

  return <AdminPanel userEmail={user.email || ''} />;
}
