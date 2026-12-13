import MaderasGuideClient from '@/components/MaderasGuideClient';
import { getPublicStore } from '@/lib/serverStore';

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
    resistenciaCorta: 'Media-alta y estable',
    veta: 'Fina, recta y decorativa en tono natural rojizo',
    durabilidad: 'Muy alta; repelencia natural frente a polillas e insectos',
    durabilidadCorta: 'Muy alta (anti-polilla)',
    inversion: 'Gama superior',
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
    resistenciaCorta: 'Alta densidad y carga',
    veta: 'Entrecruzada marcada con carácter sobrio y robusto',
    durabilidad: 'Muy alta ante el desgaste diario y esfuerzos mecánicos',
    durabilidadCorta: 'Muy alta (uso intensivo)',
    inversion: 'Gama intermedia-alta',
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
    resistenciaCorta: 'Media-alta uniforme',
    veta: 'Suave y uniforme en tonalidades miel y caramelo cálido',
    durabilidad: 'Alta para mobiliario residencial y de oficina',
    durabilidadCorta: 'Alta (seca y curada)',
    inversion: 'Mejor relación calidad / precio',
    usos: 'Dormitorios completos, cómodas, closets a medida, escritorios home office y comedores familiares.',
    acabados:
      'Miel satinado, natural cálido, caramelo mate o teñido ligero.',
  },
];

export default async function MaderasPage() {
  const { muebles, config } = await getPublicStore();

  return (
    <div className="maderas-workshop">
      <section className="page-hero maderas-page-hero">
        <div className="container">
          <span className="section-eyebrow">Guía de maderas</span>
          <h1 className="page-hero-title">
            <span className="maderas-desktop-inline">
              Conoce las maderas que trabajamos: cedro, tornillo y muena
            </span>
            <span className="maderas-mobile-inline">
              Cedro, tornillo y muena
            </span>
          </h1>
          <p className="page-hero-subtitle">
            <span className="maderas-desktop-inline">
              En el taller solo usamos madera maciza seca y bien curada, y aquí
              te contamos de forma clara cómo se comporta cada una para que
              elijas la que mejor va con tu mueble y tu presupuesto.
            </span>
            <span className="maderas-mobile-inline">
              Compara resistencia, veta y usos de nuestras maderas secas y
              curadas.
            </span>
          </p>
        </div>
      </section>

      <MaderasGuideClient
        maderas={MADERAS_DETALLE}
        initialMuebles={muebles}
        initialConfig={config}
      />
    </div>
  );
}
