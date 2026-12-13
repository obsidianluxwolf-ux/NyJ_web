import AdminLoginForm from '@/components/AdminLoginForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Acceso administrativo',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <section className="section admin-section">
      <div className="container">
        <AdminLoginForm />
      </div>
    </section>
  );
}
