import { Lora, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { StoreProvider } from '@/context/StoreContext';
import { getPublicStore } from '@/lib/serverStore';

const lora = Lora({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-lora',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-jakarta',
});

export const dynamic = 'force-dynamic';

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://ny-j-web.vercel.app'
  ),
  title: {
    default: 'NyJ | Carpintería y Muebles de Madera a Medida',
    template: '%s | NyJ Carpintería y Muebles de Madera a Medida',
  },
  description:
    'Carpintería NyJ en Tingo María, Huánuco. Fabricantes de muebles de madera maciza a medida en Cedro, Tornillo y Muena. Cotiza directamente por WhatsApp Business.',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#4A2E1B',
};

export default async function RootLayout({ children }) {
  const initialStore = await getPublicStore();

  return (
    <html lang="es" className={`${lora.variable} ${plusJakarta.variable}`}>
      <body>
        <StoreProvider initialStore={initialStore}>
          <div className="site-shell">
            <Navbar />
            <main className="site-main">{children}</main>
            <Footer />
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
