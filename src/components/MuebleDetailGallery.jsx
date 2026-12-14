'use client';

import { useCallback, useRef, useState } from 'react';
import { getOptimizedImageUrl } from '@/lib/imageUrl';

export default function MuebleDetailGallery({ fotos, nombre }) {
  const galleryRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const hasMultiplePhotos = fotos.length > 1;

  const goToPhoto = useCallback((index) => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const nextIndex = Math.max(0, Math.min(index, fotos.length - 1));
    gallery.scrollTo({
      left: nextIndex * gallery.clientWidth,
      behavior: 'smooth',
    });
    setActiveIndex(nextIndex);
  }, [fotos.length]);

  const handleScroll = () => {
    const gallery = galleryRef.current;
    if (!gallery || gallery.clientWidth === 0) return;

    const index = Math.round(gallery.scrollLeft / gallery.clientWidth);
    setActiveIndex(Math.max(0, Math.min(index, fotos.length - 1)));
  };

  return (
    <div className={`mueble-detail-gallery${hasMultiplePhotos ? ' has-carousel' : ' is-single'}`}>
      <div
        ref={galleryRef}
        className="mueble-detail-track"
        onScroll={handleScroll}
        role={hasMultiplePhotos ? 'region' : undefined}
        aria-roledescription={hasMultiplePhotos ? 'carrusel' : undefined}
        aria-label={hasMultiplePhotos ? `Galería de ${nombre}` : undefined}
      >
        {fotos.map((foto, index) => (
          <div
            className="mueble-detail-slide"
            key={`${foto}-${index}`}
            role={hasMultiplePhotos ? 'group' : undefined}
            aria-roledescription={hasMultiplePhotos ? 'diapositiva' : undefined}
            aria-label={hasMultiplePhotos ? `${index + 1} de ${fotos.length}` : undefined}
          >
            <img
              src={getOptimizedImageUrl(foto, { width: 1200 })}
              alt={`${nombre} — foto ${index + 1}`}
              className={`mueble-detail-image${!hasMultiplePhotos && index === 0 ? ' mueble-detail-image-main' : ''}`}
              decoding="async"
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
            />
          </div>
        ))}
      </div>

      {hasMultiplePhotos && (
        <>
          <span className="mueble-detail-counter" aria-live="polite">
            {activeIndex + 1} / {fotos.length}
          </span>
          <button
            type="button"
            className="carousel-nav-btn carousel-nav-prev mueble-detail-nav"
            onClick={() => goToPhoto(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Foto anterior"
          >
            ‹
          </button>
          <button
            type="button"
            className="carousel-nav-btn carousel-nav-next mueble-detail-nav"
            onClick={() => goToPhoto(activeIndex + 1)}
            disabled={activeIndex === fotos.length - 1}
            aria-label="Foto siguiente"
          >
            ›
          </button>
          <div className="mueble-detail-dots" role="tablist" aria-label="Elegir foto">
            {fotos.map((foto, index) => (
              <button
                key={`${foto}-dot-${index}`}
                type="button"
                role="tab"
                aria-label={`Ver foto ${index + 1}`}
                aria-selected={activeIndex === index}
                className={`mueble-detail-dot${activeIndex === index ? ' is-active' : ''}`}
                onClick={() => goToPhoto(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
