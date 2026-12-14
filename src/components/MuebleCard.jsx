'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { buildMuebleWhatsAppUrl } from '@/lib/whatsapp';
import { getOptimizedImageUrl } from '@/lib/imageUrl';

function isTypingElement(target) {
  if (!target) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export default function MuebleCard({ mueble, onVerDetalle, imageLoading = 'lazy' }) {
  const { config } = useStore();
  const fotos = Array.isArray(mueble.fotos) ? mueble.fotos.slice(0, 3) : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [siteOrigin, setSiteOrigin] = useState('');
  const [loadedPhotoUrl, setLoadedPhotoUrl] = useState('');
  const touchStartXRef = useRef(null);
  const mediaRef = useRef(null);

  const safeIndex = activeIndex < fotos.length ? activeIndex : 0;
  const fotoUrl = fotos[safeIndex] || '';
  const optimizedFotoUrl = getOptimizedImageUrl(fotoUrl, { width: 600 });
  const currentImageLoading = imageLoading === 'eager' && safeIndex === 0 ? 'eager' : 'lazy';
  const isCurrentImageLoaded = fotoUrl !== '' && loadedPhotoUrl === fotoUrl;
  const hasMultiplePhotos = fotos.length > 1;

  useEffect(() => {
    setSiteOrigin(window.location.origin);
    const mediaQuery = window.matchMedia('(max-width: 639px)');
    const handleViewportChange = () => {
      setIsMobile(mediaQuery.matches);
      if (mediaQuery.matches) {
        touchStartXRef.current = null;
      }
    };
    handleViewportChange();
    mediaQuery.addEventListener?.('change', handleViewportChange);

    return () => {
      mediaQuery.removeEventListener?.('change', handleViewportChange);
    };
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + fotos.length) % fotos.length);
  }, [fotos.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % fotos.length);
  }, [fotos.length]);

  useEffect(() => {
    if (!isHovered || !hasMultiplePhotos) return undefined;

    const handleHoverKeyDown = (event) => {
      if (event.defaultPrevented) return;
      if (isTypingElement(event.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (mediaRef.current && mediaRef.current.contains(document.activeElement)) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleHoverKeyDown);
    return () => {
      window.removeEventListener('keydown', handleHoverKeyDown);
    };
  }, [isHovered, hasMultiplePhotos, handleNext, handlePrev]);

  const handleGalleryKeyDown = (event) => {
    if (isMobile && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      onVerDetalle(mueble, safeIndex);
      return;
    }

    if (!hasMultiplePhotos) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    }
  };

  const handleMobileCardClick = (event) => {
    if (!isMobile || event.target.closest('button, a')) return;
    onVerDetalle(mueble, safeIndex);
  };

  const handleMobileTitleKeyDown = (event) => {
    if (!isMobile || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    onVerDetalle(mueble, safeIndex);
  };

  const handleTouchStart = (event) => {
    if (isMobile || !hasMultiplePhotos) return;
    touchStartXRef.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (isMobile || !hasMultiplePhotos || touchStartXRef.current === null) {
      touchStartXRef.current = null;
      return;
    }
    const deltaX = event.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const whatsappUrl = buildMuebleWhatsAppUrl(
    {
      id: mueble.id,
      nombre: mueble.nombre,
      madera: mueble.madera,
      color: mueble.color,
    },
    config,
    siteOrigin
  );

  return (
    <article
      className="mueble-card"
      onClick={handleMobileCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        ref={mediaRef}
        className={`mueble-media ${fotoUrl && !isCurrentImageLoaded ? 'is-image-loading' : ''}`}
        tabIndex={0}
        role="region"
        aria-roledescription="carrusel"
        aria-label={
          isMobile
            ? `Ver detalle y fotos de ${mueble.nombre}`
            : hasMultiplePhotos
              ? `Galería de ${mueble.nombre}, foto ${safeIndex + 1} de ${fotos.length}. Usa las flechas izquierda y derecha para cambiar de foto.`
              : `Foto de ${mueble.nombre}`
        }
        onKeyDown={handleGalleryKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={optimizedFotoUrl}
          alt={`${mueble.nombre} en madera ${mueble.madera} color ${mueble.color} — Foto ${safeIndex + 1} de ${fotos.length}`}
          className={`mueble-img ${isCurrentImageLoaded ? 'is-loaded' : ''}`}
          loading={currentImageLoading}
          fetchPriority={currentImageLoading === 'eager' ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => setLoadedPhotoUrl(fotoUrl)}
          onError={() => setLoadedPhotoUrl(fotoUrl)}
        />

        <span className="mueble-cat-badge hidden sm:inline-flex">{mueble.categoria}</span>

        {hasMultiplePhotos && (
          <>
            <span
              className="mueble-photo-counter"
              aria-live="polite"
              aria-label={`Foto ${safeIndex + 1} de ${fotos.length}`}
            >
              {safeIndex + 1} / {fotos.length}
            </span>

            <button
              type="button"
              className="carousel-nav-btn carousel-nav-prev"
              onClick={handlePrev}
              aria-label={`Foto anterior de ${mueble.nombre}`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <button
              type="button"
              className="carousel-nav-btn carousel-nav-next"
              onClick={handleNext}
              aria-label={`Siguiente foto de ${mueble.nombre}`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            <div
              className="carousel-dots"
              role="tablist"
              aria-label={`Seleccionar foto de ${mueble.nombre}`}
            >
              {fotos.map((url, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={`${mueble.id}-dot-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Ver foto ${idx + 1} de ${fotos.length}`}
                    className={`carousel-dot ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="mueble-body">
        <div className="mueble-specs mueble-desktop-specs">
          <span className="wood-tag">Madera: {mueble.madera}</span>
          <span className="color-tag">Color: {mueble.color}</span>
        </div>

        <p className="mueble-mobile-specs">
          {mueble.madera} · {mueble.color}
        </p>

        <h3
          className="mueble-title mueble-title-trigger"
          onKeyDown={handleMobileTitleKeyDown}
          role={isMobile ? 'button' : undefined}
          tabIndex={isMobile ? 0 : undefined}
        >
          {mueble.nombre}
        </h3>
        <p className="mueble-desc">{mueble.descripcion_corta}</p>

        <div className="mueble-actions">
          <button
            type="button"
            className="btn btn-outline mueble-details-btn"
            onClick={() => onVerDetalle(mueble, safeIndex)}
          >
            <span className="mueble-action-label-full">Ver detalle</span>
            <span className="mueble-action-label-short">Detalles</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
          >
            <span className="mueble-action-label-full">Cotizar este mueble</span>
            <span className="mueble-action-label-short">Cotizar</span>
          </a>
        </div>
      </div>
    </article>
  );
}
