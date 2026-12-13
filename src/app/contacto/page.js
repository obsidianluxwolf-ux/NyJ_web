import ContactoClient from '@/components/ContactoClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ubicación y Contacto',
  description:
    'Visítanos en nuestro taller o escríbenos directo por WhatsApp Business.',
};

export default function ContactoPage() {
  return <ContactoClient />;
}
