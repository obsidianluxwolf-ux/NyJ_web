import Link from 'next/link';
import { getPublicStore } from '@/lib/serverStore';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Maderas Cedro, Tornillo y Muena',
  description:
    'Guía técnica comparativa de nuestras tres maderas macizas: Cedro, Tornillo y Muena. Conoce su resistencia, veta, durabilidad y usos recomendados.',
};

const MADERAS_DETALLE = [
  {
    nombre: 'Cedro',
    etiqueta: 'Acabado Superior',
    swatchClass: 'madera-swatch-cedro',
    descripcion:
      'Veta fina y elegante, aroma natural, alta resistencia a polillas y acabado superior para muebles principales.',
    resistencia: 'Media-alta, excelente estabilidad dimensional',
    veta: 'Fina, recta y decorativa en tono natural rojizo',
    durabilidad: 'Muy alta; repelencia natural frente a polillas e insectos',
    usos: 'Comedores principales, escritorios ejecutivos, centros de entretenimiento, libreros y muebles de sala.',
    acabados:
      'Sellado mate, poro semiabierto, natural rojizo o nogal clásico en poliuretano.',
  },
  {
    nombre: 'Tornillo',
    etiqueta: 'Máxima Resistencia',
    swatchClass: 'madera-swatch-tornillo',
    descripcion:
      'Gran resistencia estructural y firmeza, ideal para camas, comedores pesados y estructuras de uso intensivo.',
    resistencia: 'Alta densidad y gran soporte estructural de carga',
    veta: 'Entrecruzada marcada con carácter sobrio y robusto',
    durabilidad: 'Muy alta ante el desgaste diario y esfuerzos mecánicos',
    usos: 'Camas matrimoniales y Queen, roperos de gran formato, mesas de comedor robustas y mesas de trabajo.',
    acabados:
      'Nogal oscuro, chocolate, natural mate o satinado de alta protección.',
  },
  {
    nombre: 'Muena',
    etiqueta: 'Equilibrio y Calidez',
    swatchClass: 'madera-swatch-muena',
    descripcion:
      'Excelente estabilidad, tono cálido uniforme y gran equilibrio entre durabilidad y presupuesto.',
    resistencia: 'Media-alta, muy estable al secado y curado en taller',
    veta: 'Suave y uniforme en tonalidades miel y caramelo cálido',
    durabilidad: 'Alta para mobiliario residencial y de oficina',
    usos: 'Dormitorios completos, cómodas, closets a medida, escritorios home office y comedores familiares.',
    acabados:
      'Miel satinado, natural cálido, caramelo mate o teñido ligero.',
  },
];

export default async function MaderasPage() {
  const { config } = await getPublicStore();
  const whatsappUrl = buildGeneralWhatsAppUrl(
    `Hola ${config.businessName}, necesito asesoría para elegir entre cedro, tornillo o muena para mi mueble a medida.`,
    config
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-eyebrow">Guía de maderas</span>
          <h1 className="page-hero-title">
            Conoce las maderas que trabajamos: cedro, tornillo y muena
          </h1>
          <p className="page-hero-subtitle">
            En el taller solo usamos madera maciza seca y bien curada, y aquí te
            contamos de forma clara cómo se comporta cada una para que elijas la
            que mejor va con tu mueble y tu presupuesto.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="maderas-grid">
            {MADERAS_DETALLE.map((item) => (
              <article key={item.nombre} className="madera-card madera-card-full">
                <div
                  className={`madera-swatch ${item.swatchClass}`}
                  aria-hidden="true"
                />
                <div className="madera-card-header">
                  <h2 className="madera-name">{item.nombre}</h2>
                  <span className="madera-tag">{item.etiqueta}</span>
                </div>
                <p className="madera-desc">{item.descripcion}</p>

                <dl className="madera-specs-list">
                  <div>
                    <dt>Resistencia</dt>
                    <dd>{item.resistencia}</dd>
                  </div>
                  <div>
                    <dt>Veta y tono</dt>
                    <dd>{item.veta}</dd>
                  </div>
                  <div>
                    <dt>Durabilidad</dt>
                    <dd>{item.durabilidad}</dd>
                  </div>
                  <div>
                    <dt>Usos recomendados</dt>
                    <dd>{item.usos}</dd>
                  </div>
                  <div>
                    <dt>Acabados sugeridos</dt>
                    <dd>{item.acabados}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section maderas-section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Comparativa rápida</span>
            <h2 className="section-title">
              ¿Qué madera conviene más según el tipo de mueble?
            </h2>
          </div>

          <p className="comparison-scroll-hint" aria-hidden="true">
            ↔ Desliza horizontalmente para comparar las 3 maderas
          </p>

          <div className="comparison-table-wrap">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Criterio</th>
                  <th>Cedro</th>
                  <th>Tornillo</th>
                  <th>Muena</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Resistencia estructural</strong>
                  </td>
                  <td>Media-alta</td>
                  <td>Muy alta</td>
                  <td>Media-alta</td>
                </tr>
                <tr>
                  <td>
                    <strong>Veta y apariencia</strong>
                  </td>
                  <td>Fina y rojiza elegante</td>
                  <td>Marcada y robusta</td>
                  <td>Uniforme y cálida</td>
                </tr>
                <tr>
                  <td>
                    <strong>Resistencia a polillas</strong>
                  </td>
                  <td>Excelente (natural)</td>
                  <td>Muy buena (curada)</td>
                  <td>Muy buena (curada)</td>
                </tr>
                <tr>
                  <td>
                    <strong>Uso ideal</strong>
                  </td>
                  <td>Muebles principales y ejecutivos</td>
                  <td>Camas, roperos y uso intensivo</td>
                  <td>Dormitorios, estudio y hogar</td>
                </tr>
                <tr>
                  <td>
                    <strong>Inversión</strong>
                  </td>
                  <td>Gama superior</td>
                  <td>Gama intermedia-alta</td>
                  <td>Mejor equilibrio calidad/precio</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="cta-banner" style={{ marginTop: '36px' }}>
            <div className="cta-banner-content">
              <h3 className="section-title" style={{ fontSize: '1.45rem' }}>
                ¿Todavía no sabes si elegir cedro, tornillo o muena?
              </h3>
              <p className="section-subtitle">
                Cuéntanos qué mueble quieres armar y te recomendamos la madera y
                el acabado que mejor funcionen para tu ambiente.
              </p>
            </div>
            <div className="cta-banner-actions">
              <Link href="/catalogo" className="btn btn-outline">
                Explorar catálogo
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
