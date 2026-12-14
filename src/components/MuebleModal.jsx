'use client';

import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { buildMuebleWhatsAppUrl } from '@/lib/whatsapp';
import { getOptimizedImageUrl } from '@/lib/imageUrl';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function MuebleModal({ mueble, initialPhotoIndex = 0, onClose }) {
  const { config } = useStore();
  const fotos =
    mueble && Array.isArray(mueble.fotos) ? mueble.fotos.slice(0, 3) : [];
  const [activeIndex, setActiveIndex] = useState(initialPhotoIndex);
  const touchStartXRef = useRef(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    setActiveIndex(initialPhotoIndex);
  }, [mueble, initialPhotoIndex]);

  useEffect(() => {
    if (!mueble) return undefined;

    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (closeBtnRef.current) {
      closeBtnRef.current.focus();
    } else if (dialogRef.current) {
      dialogRef.current.focus();
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key === 'ArrowRight' && fotos.length > 1) {
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % fotos.length);
        return;
      }

      if (event.key === 'ArrowLeft' && fotos.length > 1) {
        event.preventDefault();
        setActiveIndex((prev) => (prev - 1 + fotos.length) % fotos.length);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (
        previouslyFocused &&
        typeof previouslyFocused.focus === 'function' &&
        document.contains(previouslyFocused)
      ) {
        previouslyFocused.focus();
      }
    };
  }, [mueble, fotos.length, onClose]);

  if (!mueble || fotos.length === 0) return null;

  const safeIndex = activeIndex < fotos.length ? activeIndex : 0;
  const fotoUrl = getOptimizedImageUrl(fotos[safeIndex], { width: 1200 });
  const hasMultiplePhotos = fotos.length > 1;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + fotos.length) % fotos.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % fotos.length);
  };

  const handleTouchStart = (event) => {
    if (!hasMultiplePhotos) return;
    touchStartXRef.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (!hasMultiplePhotos || touchStartXRef.current === null) return;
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

  const clientOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';

  const whatsappUrl = buildMuebleWhatsAppUrl(
    {
      id: mueble.id,
      nombre: mueble.nombre,
      madera: mueble.madera,
      color: mueble.color,
    },
    config,
    clientOrigin
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-mueble-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-dialog" ref={dialogRef} tabIndex={-1}>
        <div className="modal-header">
          <span className="modal-header-title">
            Ficha Técnica • {mueble.categoria}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Cerrar ventana de detalle"
          >
            ✕
          </button>
        </div>

        <div className="modal-content">
          <div>
            <div
              className="modal-main-img-wrap"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <img
                src={fotoUrl}
                alt={`${mueble.nombre} en madera ${mueble.madera} — Foto ${safeIndex + 1} de ${fotos.length}`}
                className="modal-main-img"
                decoding="async"
                loading={safeIndex === 0 ? 'eager' : 'lazy'}
                fetchPriority={safeIndex === 0 ? 'high' : 'auto'}
              />

              {hasMultiplePhotos && (
                <>
                  <span className="mueble-photo-counter" aria-live="polite">
                    {safeIndex + 1} / {fotos.length}
                  </span>

                  <button
                    type="button"
                    className="carousel-nav-btn carousel-nav-prev"
                    onClick={handlePrev}
                    aria-label="Foto anterior"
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
                    aria-label="Siguiente foto"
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
                </>
              )}
            </div>

            {hasMultiplePhotos && (
              <div
                className="modal-gallery-thumbs"
                role="tablist"
                aria-label="Fotos disponibles del mueble"
              >
                {fotos.map((url, idx) => {
                  const isSelected = idx === safeIndex;
                  return (
                    <button
                      key={`${mueble.id}-thumb-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`modal-thumb-card ${isSelected ? 'is-active' : ''}`}
                      onClick={() => setActiveIndex(idx)}
                    >
                      <img
                        src={getOptimizedImageUrl(url, { width: 320 })}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                      />
                      <span>Foto {idx + 1}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="modal-details">
            <div className="mueble-specs modal-duplicate-specs">
              <span className="wood-tag">Madera: {mueble.madera}</span>
              <span className="color-tag">Color: {mueble.color}</span>
            </div>

            <h3 id="modal-mueble-title" className="modal-title">
              {mueble.nombre}
            </h3>

            <ul className="modal-spec-list">
              <li className="modal-spec-item">
                <span className="modal-spec-key">Categoría</span>
                <span className="modal-spec-val">{mueble.categoria}</span>
              </li>
              <li className="modal-spec-item">
                <span className="modal-spec-key">Tipo de madera</span>
                <span className="modal-spec-val">{mueble.madera} maciza</span>
              </li>
              <li className="modal-spec-item">
                <span className="modal-spec-key">Color / Tono</span>
                <span className="modal-spec-val">{mueble.color}</span>
              </li>
              {(mueble.descripcion_corta || '').trim() && (
                <li className="modal-spec-item modal-description-item">
                  <span className="modal-spec-key">Descripción</span>
                  <span className="modal-spec-val">
                    {mueble.descripcion_corta.trim()}
                  </span>
                </li>
              )}
            </ul>

            <div className="modal-cta-stack">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Cotizar este mueble por WhatsApp
              </a>
              <button
                type="button"
                className="btn btn-soft modal-back-btn"
                onClick={onClose}
              >
                Volver al catálogo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
