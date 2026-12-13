import Link from 'next/link';
import { getPublicStore } from '@/lib/serverStore';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Proceso de fabricación a medida',
  description:
    'Conoce cómo trabajamos en Carpintería NyJ, los tiempos estimados de entrega, nuestra garantía de taller y respuestas a dudas frecuentes.',
};

const PASOS_DETALLE = [
  {
    numero: '01',
    titulo: 'Elige el modelo y la madera',
    tiempo: 'Día 1',
    descripcion:
      'Revisa nuestro catálogo o mándanos una foto de referencia por WhatsApp, y juntos vemos si conviene hacerlo en cedro, tornillo o muena según el uso que le vas a dar.',
  },
  {
    numero: '02',
    titulo: 'Medidas y cotización',
    tiempo: 'En 24 horas',
    descripcion:
      'Definimos las medidas exactas, la distribución interior, el tono y el acabado, y te enviamos el presupuesto claro por WhatsApp sin compromiso.',
  },
  {
    numero: '03',
    titulo: 'Fabricación en taller',
    tiempo: '7 a 20 días hábiles',
    descripcion:
      'Trabajamos con madera seca y curada, cuidamos cada ensamble para que el mueble quede firme y aplicamos el sellado y barniz en taller para un acabado parejo.',
  },
  {
    numero: '04',
    titulo: 'Entrega e instalación',
    tiempo: 'Fecha acordada',
    descripcion:
      'Llevamos el mueble terminado a tu casa u oficina en Tingo María, lo dejamos instalado, nivelado y con todos sus herrajes bien regulados.',
  },
];

const GARANTIAS = [
  {
    titulo: 'Estructura firme y duradera',
    detalle:
      'Cuidamos los ensambles y el armado desde la base para que tus muebles no crujan, no se aflojen y respondan al uso diario.',
  },
  {
    titulo: 'Madera seca y bien curada',
    detalle:
      'Revisamos y tratamos cada tabla contra humedad e insectos antes de trabajarla, evitando torceduras o rajaduras con el paso del tiempo.',
  },
  {
    titulo: 'Acabado parejo y fácil de cuidar',
    detalle:
      'Aplicamos selladores y barnices de poliuretano en tono mate o satinado que protegen la veta natural y facilitan la limpieza diaria.',
  },
];

const FAQS = [
  {
    pregunta: '¿Cuánto tiempo demora fabricar un mueble a medida?',
    respuesta:
      'Depende del tamaño y del acabado que elijas: una cómoda, escritorio o rack suele tomar entre 7 y 12 días hábiles, mientras que un comedor completo o un ropero grande toma entre 15 y 20 días hábiles.',
  },
  {
    pregunta: '¿Puedo enviar mi propio diseño o medidas personalizadas?',
    respuesta:
      'Sí, claro, trabajamos todo a medida; puedes mandarnos una foto de referencia, un dibujo simple o las medidas de tu espacio por WhatsApp y te cotizamos en cedro, tornillo o muena.',
  },
  {
    pregunta: '¿Cómo funciona el pago y el adelanto?',
    respuesta:
      'Al aprobar la cotización y las medidas se coordina un adelanto del 50% para empezar en taller, y la diferencia se cancela cuando te entregamos e instalamos el mueble.',
  },
  {
    pregunta: '¿Hacen entregas fuera de Tingo María?',
    respuesta:
      'Nuestro taller está en Jirón Varsovia, Tingo María, donde hacemos entrega e instalación directa; si estás en distritos cercanos o provincia, también coordinamos el envío bien embalado.',
  },
  {
    pregunta: '¿Trabajan con melamina o MDF?',
    respuesta:
      'No, nos dedicamos solo a madera maciza (cedro, tornillo y muena), porque buscamos que cada mueble sea resistente y te dure muchos años.',
  },
];

export default async function ProcesoPage() {
  const { config } = await getPublicStore();
  const whatsappUrl = buildGeneralWhatsAppUrl(
    `Hola ${config.businessName}, quiero consultar sobre tiempos de fabricación y cotizar un mueble a medida.`,
    config
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-eyebrow">Cómo trabajamos</span>
          <h1 className="page-hero-title">
            Así fabricamos tu mueble a medida paso a paso
          </h1>
          <p className="page-hero-subtitle">
            Coordinamos cada detalle directo por WhatsApp, con fechas claras y
            trabajo propio en nuestro taller de Tingo María.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="proceso-grid">
            {PASOS_DETALLE.map((paso) => (
              <article key={paso.numero} className="paso-card">
                <div className="paso-top-row">
                  <span className="paso-num">{paso.numero}</span>
                  <span className="paso-time-badge">{paso.tiempo}</span>
                </div>
                <h2 className="paso-title">{paso.titulo}</h2>
                <p className="paso-desc">{paso.descripcion}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section maderas-section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Compromiso y garantía</span>
            <h2 className="section-title">
              Respaldo real en cada mueble que sale del taller
            </h2>
          </div>

          <div className="maderas-grid">
            {GARANTIAS.map((item) => (
              <article key={item.titulo} className="madera-card">
                <h3 className="madera-name" style={{ fontSize: '1.15rem' }}>
                  {item.titulo}
                </h3>
                <p className="madera-desc">{item.detalle}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Preguntas frecuentes</span>
            <h2 className="section-title">
              Dudas comunes antes de hacer tu pedido
            </h2>
          </div>

          <div className="faq-list">
            {FAQS.map((faq) => {
              const respuesta =
                faq.pregunta === '¿Hacen entregas fuera de Tingo María?'
                  ? `Nuestro taller está en ${config.shortAddress}, donde hacemos entrega e instalación directa; si estás en distritos cercanos o provincia, también coordinamos el envío bien embalado.`
                  : faq.respuesta;
              return (
                <details key={faq.pregunta} className="faq-item">
                  <summary className="faq-question">{faq.pregunta}</summary>
                  <p className="faq-answer">{respuesta}</p>
                </details>
              );
            })}
          </div>

          <div className="cta-banner" style={{ marginTop: '36px' }}>
            <div className="cta-banner-content">
              <h3 className="section-title" style={{ fontSize: '1.45rem' }}>
                ¿Tienes un mueble o proyecto en mente?
              </h3>
              <p className="section-subtitle">
                Escríbenos con tu idea o elige un modelo del catálogo y te
                enviamos la cotización sin compromiso.
              </p>
            </div>
            <div className="cta-banner-actions">
              <Link href="/catalogo" className="btn btn-outline">
                Ver catálogo
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Solicitar cotización
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
