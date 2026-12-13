import CatalogoClient from '@/components/CatalogoClient';
import { getPublicStore } from '@/lib/serverStore';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Catálogo de muebles a medida',
  description:
    'Conoce los muebles y trabajos en madera maciza que fabricamos a medida en cedro, tornillo y muena.',
};

export default async function CatalogoPage({ searchParams }) {
  const [{ muebles }, resolvedSearchParams] = await Promise.all([
    getPublicStore(),
    searchParams,
  ]);
  const mueblesActivos = muebles.filter((mueble) => mueble.activo);
  const initialMadera =
    typeof resolvedSearchParams?.madera === 'string'
      ? resolvedSearchParams.madera
      : '';

  return (
    <>
      <section className="page-hero catalogo-page-hero">
        <div className="container">
          <span className="section-eyebrow">Trabajos del taller</span>
          <h1 className="page-hero-title">
            Muebles y proyectos en madera hechos a tu medida
          </h1>
          <p className="page-hero-subtitle">
            Aquí puedes ver piezas reales que armamos en cedro, tornillo y
            muena para comedor, dormitorio, sala y oficina; si algún diseño te
            gusta, lo adaptamos a las medidas y al tono que mejor calcen en tu
            espacio.
          </p>
        </div>
      </section>

      <CatalogoClient
        muebles={mueblesActivos}
        initialMadera={initialMadera}
      />
    </>
  );
}
