'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import MuebleCard from './MuebleCard';
import MuebleModal from './MuebleModal';

export default function FeaturedMuebles({ muebles: fallbackMuebles }) {
  const { muebles: storeMuebles } = useStore();
  const sourceMuebles =
    Array.isArray(storeMuebles) && storeMuebles.length > 0
      ? storeMuebles
      : fallbackMuebles || [];
  const muebles = sourceMuebles.filter((m) => m.activo).slice(0, 3);
  const [modalState, setModalState] = useState(null);

  return (
    <section className="section home-featured-section">
      <div className="container">
        <div className="section-header-row">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <span className="section-eyebrow">Trabajos destacados</span>
            <h2 className="section-title">
              Algunos de los muebles que más nos piden en el taller
            </h2>
            <p className="section-subtitle">
              Cada pieza se arma desde cero según el espacio de tu casa u
              oficina, cuidando la veta natural de la madera, la firmeza de los
              ensambles y un acabado fácil de mantener.
            </p>
          </div>
          <Link
            href="/catalogo"
            className="btn btn-primary section-header-cta featured-header-cta"
          >
            Ver todo el catálogo
          </Link>
        </div>

        <div className="muebles-grid home-featured-rail">
          {muebles.map((mueble) => (
            <MuebleCard
              key={mueble.id}
              mueble={mueble}
              onVerDetalle={(selectedMueble, photoIndex) =>
                setModalState({ mueble: selectedMueble, photoIndex })
              }
            />
          ))}
        </div>

        <div className="section-center-cta">
          <Link href="/catalogo" className="btn btn-outline">
            Ver el catálogo completo →
          </Link>
        </div>
      </div>

      {modalState && (
        <MuebleModal
          mueble={modalState.mueble}
          initialPhotoIndex={modalState.photoIndex}
          onClose={() => setModalState(null)}
        />
      )}
    </section>
  );
}
