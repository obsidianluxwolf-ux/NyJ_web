'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';
import { getOptimizedImageUrl } from '@/lib/imageUrl';

const AUTOPLAY_MS = 2800;
const MAX_SHOWCASE_ITEMS = 5;

export default function Hero() {
  const { muebles, config } = useStore();
  const showcaseItems = muebles
    .filter(
      (mueble) =>
        mueble.activo && Array.isArray(mueble.fotos) && mueble.fotos.length > 0
    )
    .slice(0, MAX_SHOWCASE_ITEMS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartXRef = useRef(null);
  const didSwipeRef = useRef(false);
  const whatsappUrl = buildGeneralWhatsAppUrl(undefined, config);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => setPrefersReducedMotion(mediaQuery.matches);
    handleMotionChange();
    mediaQuery.addEventListener?.('change', handleMotionChange);

    return () => {
      mediaQuery.removeEventListener?.('change', handleMotionChange);
    };
  }, []);

  useEffect(() => {
    if (showcaseItems.length <= 1 || prefersReducedMotion) return undefined;

    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % showcaseItems.length);
    }, AUTOPLAY_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, showcaseItems.length, prefersReducedMotion]);

  const safeActiveIndex =
    showcaseItems.length > 0 ? activeIndex % showcaseItems.length : 0;
  const currentItem = showcaseItems[safeActiveIndex] || showcaseItems[0];
  const currentItemHref = currentItem
    ? `/mueble/${encodeURIComponent(String(currentItem.id))}`
    : '/catalogo';

  const handleTouchStart = (event) => {
    didSwipeRef.current = false;
    if (showcaseItems.length <= 1) return;
    touchStartXRef.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (showcaseItems.length <= 1 || touchStartXRef.current === null) return;
    const deltaX = event.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) > 40) {
      didSwipeRef.current = true;
      if (deltaX < 0) {
        setActiveIndex((prev) => (prev + 1) % showcaseItems.length);
      } else {
        setActiveIndex(
          (prev) => (prev - 1 + showcaseItems.length) % showcaseItems.length
        );
      }
    }
  };

  const handleStageClick = (event) => {
    if (didSwipeRef.current) {
      event.preventDefault();
      didSwipeRef.current = false;
    }
  };

  return (
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-mobile-kicker">
            <span className="hero-mobile-kicker-line" aria-hidden="true" />
            <span>{config.navbarSubtitle || 'Tingo María · Madera Maciza'}</span>
          </div>

          <h1 className="hero-title">
            Muebles de madera maciza hechos a medida en cedro, tornillo y muena
          </h1>

          <p className="hero-subtitle">
            <span className="hero-desktop-inline">
              En <strong>Carpintería NyJ</strong> diseñamos y fabricamos
              mobiliario duradero para hogar y oficina en Tingo María, Huánuco,
              con madera seca y curada, ensambles sólidos y acabados
              profesionales.
            </span>
            <span className="hero-mobile-inline">
              Muebles para hogar y oficina en Tingo María, con madera seca y
              curada.
            </span>
          </p>

          <div className="hero-actions">
            <Link href="/catalogo" className="btn btn-primary">
              Ver catálogo
              <span className="hero-desktop-inline"> de muebles</span>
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

          <div className="hero-trust" aria-label="Garantías del taller NyJ">
            <div className="hero-trust-item">
              <span className="hero-trust-icon" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <span>Fabricación 100% a medida</span>
            </div>

            <div className="hero-trust-item">
              <span className="hero-trust-icon" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <span>Madera seca y curada</span>
            </div>

            <div className="hero-trust-item">
              <span className="hero-trust-icon" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <span>Envío e instalación</span>
            </div>
          </div>
        </div>

        <figure
          className="hero-visual hero-showcase"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          aria-label="Muestra animada de productos del catálogo NyJ"
        >
          <Link
            href={currentItemHref}
            className="hero-showcase-stage"
            onClick={handleStageClick}
            aria-label={
              currentItem
                ? `Ver detalle de ${currentItem.nombre}`
                : 'Ver catálogo de muebles'
            }
          >
            {showcaseItems.map((item, idx) => {
              const isActive = idx === safeActiveIndex;
              const isNext =
                showcaseItems.length > 1 &&
                idx === (safeActiveIndex + 1) % showcaseItems.length;
              const isPrev =
                showcaseItems.length > 1 &&
                idx ===
                  (safeActiveIndex - 1 + showcaseItems.length) %
                    showcaseItems.length;

              if (!isActive && !isNext && !isPrev) {
                return null;
              }

              return (
                <img
                  key={item.id}
                  src={getOptimizedImageUrl(item.fotos[0], { width: 1000 })}
                  alt={`${item.nombre} en ${item.madera}`}
                  className={`hero-showcase-slide ${isActive ? 'is-active' : ''}`}
                  loading={isActive ? 'eager' : 'lazy'}
                  fetchPriority={isActive ? 'high' : 'low'}
                  decoding="async"
                  aria-hidden={!isActive}
                />
              );
            })}
            <div className="hero-showcase-scrim" aria-hidden="true" />
            {showcaseItems.length > 1 && !prefersReducedMotion && (
              <div className="hero-showcase-progress-track" aria-hidden="true">
                <div
                  key={safeActiveIndex}
                  className="hero-showcase-progress-bar"
                />
              </div>
            )}
          </Link>

          {currentItem && (
            <figcaption className="hero-showcase-footer">
              <div className="hero-showcase-info" key={currentItem.id}>
                <span className="hero-showcase-meta">
                  {currentItem.categoria} · {currentItem.madera}
                </span>
                <Link href={currentItemHref} className="hero-showcase-title">
                  {currentItem.nombre}
                </Link>
              </div>

              {showcaseItems.length > 1 && (
                <div
                  className="hero-showcase-dots"
                  role="tablist"
                  aria-label="Seleccionar producto destacado"
                >
                  {showcaseItems.map((item, idx) => {
                    const isActive = idx === safeActiveIndex;
                    return (
                      <button
                        key={`${item.id}-indicator`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Ver ${item.nombre}`}
                        className={`hero-showcase-dot ${isActive ? 'is-active' : ''}`}
                        onClick={() => setActiveIndex(idx)}
                      />
                    );
                  })}
                </div>
              )}
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}
