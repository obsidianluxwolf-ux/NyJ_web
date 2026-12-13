import Link from 'next/link';
import Hero from '@/components/Hero';
import FeaturedMuebles from '@/components/FeaturedMuebles';
import { getPublicStore } from '@/lib/serverStore';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

const MADERAS_RESUMEN = [
  {
    nombre: 'Cedro',
    etiqueta: 'Acabado Superior',
    swatchClass: 'madera-swatch-cedro',
    resumen:
      'Veta fina, aroma natural y alta resistencia a polillas para muebles principales de sala, comedor y oficina.',
  },
  {
    nombre: 'Tornillo',
    etiqueta: 'Máxima Resistencia',
    swatchClass: 'madera-swatch-tornillo',
    resumen:
      'Gran firmeza estructural ideal para camas, comedores pesados, roperos y piezas de uso intensivo.',
  },
  {
    nombre: 'Muena',
    etiqueta: 'Equilibrio y Calidez',
    swatchClass: 'madera-swatch-muena',
    resumen:
      'Tono cálido uniforme, gran estabilidad dimensional y excelente relación entre durabilidad y presupuesto.',
  },
];

export default async function HomePage() {
  const { muebles, config } = await getPublicStore();
  const mueblesDestacados = muebles
    .filter((mueble) => mueble.activo)
    .slice(0, 3);
  const whatsappUrl = buildGeneralWhatsAppUrl(undefined, config);

  return (
    <div className="home-artisan">
      <Hero />

      <FeaturedMuebles muebles={mueblesDestacados} />

      <section className="section maderas-section home-maderas-section">
        <div className="container">
          <div className="section-header-row">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <span className="section-eyebrow">Nuestras maderas</span>
              <h2 className="section-title">
                Trabajamos solo con cedro, tornillo y muena
              </h2>
              <p className="section-subtitle">
                Usamos madera maciza seca y bien curada en taller, elegida tabla
                por tabla para que tus muebles no se tuerzan ni pierdan firmeza
                con los años.
              </p>
            </div>
            <Link href="/maderas" className="btn btn-outline section-header-cta">
              Ver guía de maderas
            </Link>
          </div>

          <div className="maderas-grid home-maderas-rail">
            {MADERAS_RESUMEN.map((item) => (
              <article key={item.nombre} className="madera-card">
                <div
                  className={`madera-swatch ${item.swatchClass}`}
                  aria-hidden="true"
                />
                <div className="madera-card-header">
                  <h3 className="madera-name">{item.nombre}</h3>
                  <span className="madera-tag">{item.etiqueta}</span>
                </div>
                <p className="madera-desc">{item.resumen}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="home-artisan-seal" aria-hidden="true">
        <div className="container home-artisan-seal-inner">
          <span className="home-artisan-seal-rule" />
          <span className="home-artisan-seal-badge">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 22 12 12 22 2 12 12 2" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span>Taller Artesanal · Ensamble Macizo</span>
          </span>
          <span className="home-artisan-seal-rule" />
        </div>
      </div>

      <section className="section home-closing-section">
        <div className="container">
          <div className="cta-banner">
            <div className="cta-banner-content">
              <span className="section-eyebrow">Visítanos o escríbenos</span>
              <h2 className="section-title">
                ¿Tienes un proyecto o medidas especiales en mente?
              </h2>
              <p className="section-subtitle">
                Te asesoramos sin compromiso desde nuestro taller en{' '}
                <strong>{config.shortAddress}</strong> ({config.schedule}).
              </p>
            </div>
            <div className="cta-banner-actions">
              <Link href="/contacto" className="btn btn-primary">
                Ver ubicación y contacto
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Escribir por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
