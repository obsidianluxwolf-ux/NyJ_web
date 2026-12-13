import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getPublicMuebleById, getPublicStore } from '@/lib/serverStore';
import { buildMuebleWhatsAppUrl, getSiteUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

async function getRequestOrigin() {
  try {
    const headerList = await headers();
    const host =
      headerList.get('x-forwarded-host') || headerList.get('host') || '';
    if (!host) return '';
    const proto =
      headerList.get('x-forwarded-proto') ||
      (host.startsWith('localhost') || host.startsWith('127.0.0.1')
        ? 'http'
        : 'https');
    return `${proto}://${host}`;
  } catch {
    return '';
  }
}

function absoluteImageUrl(photoUrl, siteOrigin) {
  const value = String(photoUrl || '').trim();
  if (!value) return '';

  let imageUrl;
  try {
    imageUrl = new URL(value, `${getSiteUrl(siteOrigin)}/`);
  } catch {
    return value;
  }

  if (
    imageUrl.hostname.endsWith('res.cloudinary.com') &&
    imageUrl.pathname.includes('/image/upload/')
  ) {
    imageUrl.pathname = imageUrl.pathname.replace(
      '/image/upload/',
      '/image/upload/f_jpg,q_auto,w_1200,h_630,c_fill/'
    );
  }

  return imageUrl.toString();
}

async function getPageData(params) {
  const { id } = await params;
  const [mueble, store] = await Promise.all([
    getPublicMuebleById(id),
    getPublicStore(),
  ]);

  return { mueble, config: store.config };
}

export async function generateMetadata({ params }) {
  const [{ mueble, config }, requestOrigin] = await Promise.all([
    getPageData(params),
    getRequestOrigin(),
  ]);
  if (!mueble) return { title: 'Mueble no encontrado' };

  const title = `${mueble.nombre} | ${config.businessName}`;
  const description = `${mueble.descripcion_corta} · Madera: ${mueble.madera} · Color: ${mueble.color}`;
  const imageUrl = absoluteImageUrl(mueble.fotos?.[0], requestOrigin);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: imageUrl
        ? [{ url: imageUrl, width: 1200, height: 630, alt: mueble.nombre }]
        : [],
    },
  };
}

export default async function MueblePage({ params }) {
  const [{ mueble, config }, requestOrigin] = await Promise.all([
    getPageData(params),
    getRequestOrigin(),
  ]);
  if (!mueble || !mueble.activo) notFound();

  const fotos = Array.isArray(mueble.fotos) ? mueble.fotos : [];
  if (fotos.length === 0) notFound();

  const whatsappUrl = buildMuebleWhatsAppUrl(mueble, config, requestOrigin);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-eyebrow">Ficha del catálogo</span>
          <h1 className="page-hero-title">{mueble.nombre}</h1>
          <p className="page-hero-subtitle">
            Una pieza de {mueble.madera.toLowerCase()} hecha a medida por {config.businessName}.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container mueble-detail-layout">
          <div className="mueble-detail-gallery">
            {fotos.map((foto, index) => (
              <img
                key={`${foto}-${index}`}
                src={foto}
                alt={`${mueble.nombre} — foto ${index + 1}`}
                className={index === 0 ? 'mueble-detail-image mueble-detail-image-main' : 'mueble-detail-image'}
              />
            ))}
          </div>

          <article className="mueble-detail-card">
            <span className="section-eyebrow">Trabajo NyJ</span>
            <h2 className="mueble-detail-title">{mueble.nombre}</h2>
            <p className="mueble-detail-description">{mueble.descripcion_corta}</p>

            <dl className="mueble-detail-specs">
              <div><dt>Madera</dt><dd>{mueble.madera}</dd></div>
              <div><dt>Color</dt><dd>{mueble.color}</dd></div>
              <div><dt>Categoría</dt><dd>{mueble.categoria}</dd></div>
            </dl>

            <div className="mueble-detail-actions">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                Cotizar este mueble
              </a>
              <Link href="/catalogo" className="btn btn-outline">
                Volver al catálogo
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
