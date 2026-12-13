'use client';

import { useStore } from '@/context/StoreContext';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export default function ContactoClient() {
  const { config } = useStore();
  const whatsappUrl = buildGeneralWhatsAppUrl(undefined, config);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-eyebrow">Ubicación y contacto</span>
          <h1 className="page-hero-title">Visítanos en nuestro taller</h1>
          <p className="page-hero-subtitle">
            Atendemos directamente en <strong>{config.shortAddress}</strong> y
            coordinamos tus cotizaciones al instante por WhatsApp Business.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info-card">
              <div>
                <h2 className="contact-card-title">Datos del taller</h2>
                <p className="contact-card-subtitle">
                  {config.businessName} — {config.tagline}
                </p>

                <ul className="contact-details-list">
                  <li>
                    <span className="contact-detail-label">Dirección</span>
                    <strong className="contact-detail-value">
                      {config.shortAddress}
                    </strong>
                  </li>
                  <li>
                    <span className="contact-detail-label">
                      Teléfono / WhatsApp Business
                    </span>
                    <strong className="contact-detail-value">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-phone-link"
                      >
                        {config.phoneDisplay}
                      </a>
                    </strong>
                  </li>
                  <li>
                    <span className="contact-detail-label">
                      Horario de atención
                    </span>
                    <strong className="contact-detail-value">
                      {config.schedule}
                    </strong>
                  </li>
                </ul>
              </div>

              <div className="contact-direct-actions">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  Escribir por WhatsApp
                </a>
                <a
                  href={config.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  Cómo llegar en Google Maps
                </a>
              </div>
            </div>

            <div className="map-card">
              <div className="map-embed-wrap">
                <iframe
                  title={`Mapa de ubicación de ${config.businessName} en ${config.shortAddress}`}
                  src={config.mapsEmbedUrl}
                  className="map-iframe"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
