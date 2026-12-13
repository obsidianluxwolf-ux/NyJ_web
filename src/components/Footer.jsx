'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export default function Footer() {
  const pathname = usePathname();
  const { config } = useStore();

  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const whatsappUrl = buildGeneralWhatsAppUrl(undefined, config);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="footer-brand">
              <img
                src="/logo.png"
                alt={`Logo ${config.businessName}`}
                className="footer-logo"
                loading="lazy"
                decoding="async"
              />
              <div>
                <div className="footer-brand-title">{config.businessName}</div>
                <div className="footer-brand-sub">{config.tagline}</div>
              </div>
            </Link>
            <p className="footer-about">
              Taller especializado en muebles y proyectos de madera maciza a
              medida en cedro, tornillo y muena, con estructura firme, acabados
              cuidados y trato directo.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Secciones</h3>
            <ul className="footer-links">
              <li>
                <Link href="/">Inicio</Link>
              </li>
              <li>
                <Link href="/catalogo">Catálogo de muebles</Link>
              </li>
              <li>
                <Link href="/maderas">Nuestras maderas</Link>
              </li>
              <li>
                <Link href="/proceso">Proceso de trabajo</Link>
              </li>
              <li>
                <Link href="/contacto">Ubicación y contacto</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Taller y contacto</h3>
            <ul className="footer-contact-list">
              <li>
                <strong>Dirección:</strong> {config.address}
              </li>
              <li>
                <strong>Horario:</strong> {config.schedule}
              </li>
              <li>
                <strong>WhatsApp Business:</strong> {config.phoneDisplay}
              </li>
            </ul>

            <div className="footer-cta-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Cotizar por WhatsApp
              </a>
              <a
                href={config.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-footer-map"
              >
                Cómo llegar en Google Maps
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {config.businessName} —{' '}
            {config.tagline}.
          </p>
          <p>Cedro · Tornillo · Muena</p>
        </div>
      </div>
    </footer>
  );
}
