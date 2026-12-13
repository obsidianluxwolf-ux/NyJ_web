'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import MuebleCard from './MuebleCard';
import MuebleModal from './MuebleModal';

const FEATURED_AUTOPLAY_MS = 3500;
const FEATURED_RESUME_DELAY_MS = 5000;

export default function FeaturedMuebles({ muebles: fallbackMuebles }) {
  const { muebles: storeMuebles } = useStore();
  const sourceMuebles =
    Array.isArray(storeMuebles) && storeMuebles.length > 0
      ? storeMuebles
      : fallbackMuebles || [];
  const muebles = sourceMuebles.filter((m) => m.activo).slice(0, 3);

  const [modalState, setModalState] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const railRef = useRef(null);
  const activeSlideRef = useRef(0);
  const isPausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const scrollRafRef = useRef(null);

  const totalSlides = muebles.length;
  const safeActiveSlide = totalSlides > 0 ? activeSlide % totalSlides : 0;

  useEffect(() => {
    activeSlideRef.current = safeActiveSlide;
  }, [safeActiveSlide]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const scheduleResume = useCallback(() => {
    clearResumeTimer();
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false);
    }, FEATURED_RESUME_DELAY_MS);
  }, [clearResumeTimer]);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 639px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncViewport = () => setIsMobile(mobileQuery.matches);
    const syncMotion = () => setPrefersReducedMotion(motionQuery.matches);

    syncViewport();
    syncMotion();

    mobileQuery.addEventListener?.('change', syncViewport);
    motionQuery.addEventListener?.('change', syncMotion);

    return () => {
      mobileQuery.removeEventListener?.('change', syncViewport);
      motionQuery.removeEventListener?.('change', syncMotion);
      clearResumeTimer();
      if (scrollRafRef.current) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, [clearResumeTimer]);

  const scrollToSlide = useCallback((targetIndex) => {
    const rail = railRef.current;
    if (!rail) return;

    const cards = rail.querySelectorAll('.mueble-card');
    if (!cards.length) return;

    const clampedIndex = Math.max(0, Math.min(targetIndex, cards.length - 1));
    const firstOffset = cards[0].offsetLeft;
    const rawTarget =
      clampedIndex === 0 ? 0 : cards[clampedIndex].offsetLeft - firstOffset;
    const maxScrollLeft = Math.max(0, rail.scrollWidth - rail.clientWidth);

    rail.scrollTo({
      left: Math.min(rawTarget, maxScrollLeft),
      behavior: 'smooth',
    });
  }, []);

  const isAutoPlaying =
    isMobile &&
    !prefersReducedMotion &&
    !isPaused &&
    !modalState &&
    totalSlides > 1;

  useEffect(() => {
    if (!isAutoPlaying) return undefined;

    const timer = window.setTimeout(() => {
      const nextIndex = (activeSlideRef.current + 1) % totalSlides;
      setActiveSlide(nextIndex);
      scrollToSlide(nextIndex);
    }, FEATURED_AUTOPLAY_MS);

    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, safeActiveSlide, totalSlides, scrollToSlide]);

  const handleRailScroll = () => {
    if (!isMobile) return;
    if (isPausedRef.current) {
      scheduleResume();
    }

    if (scrollRafRef.current) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const rail = railRef.current;
      if (!rail) return;

      const cards = rail.querySelectorAll('.mueble-card');
      if (!cards.length) return;

      const firstOffset = cards[0].offsetLeft;
      const currentScroll = rail.scrollLeft;
      let closestIdx = 0;
      let smallestDist = Infinity;

      cards.forEach((card, idx) => {
        const snapPos = idx === 0 ? 0 : card.offsetLeft - firstOffset;
        const dist = Math.abs(currentScroll - snapPos);
        if (dist < smallestDist) {
          smallestDist = dist;
          closestIdx = idx;
        }
      });

      setActiveSlide(closestIdx);
    });
  };

  const handleInteractionStart = () => {
    if (!isMobile) return;
    clearResumeTimer();
    setIsPaused(true);
  };

  const handleInteractionEnd = () => {
    if (!isMobile) return;
    scheduleResume();
  };

  const handleIndicatorClick = (idx) => {
    setActiveSlide(idx);
    scrollToSlide(idx);
    setIsPaused(true);
    scheduleResume();
  };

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

        <div
          ref={railRef}
          className="muebles-grid home-featured-rail"
          onScroll={handleRailScroll}
          onTouchStart={handleInteractionStart}
          onTouchEnd={handleInteractionEnd}
          onTouchCancel={handleInteractionEnd}
          onPointerDown={handleInteractionStart}
          onPointerUp={handleInteractionEnd}
        >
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

        {totalSlides > 1 && (
          <div
            className="home-featured-indicators"
            role="tablist"
            aria-label="Seleccionar mueble destacado"
          >
            {muebles.map((mueble, idx) => {
              const isSelected = idx === safeActiveSlide;
              return (
                <button
                  key={`${mueble.id}-slide-dot`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Ir a ${mueble.nombre}`}
                  className={`home-featured-dot ${isSelected ? 'is-active' : ''}`}
                  onClick={() => handleIndicatorClick(idx)}
                >
                  <span className="home-featured-dot-track">
                    {isSelected && isAutoPlaying && (
                      <span
                        key={`feat-prog-${safeActiveSlide}`}
                        className="home-featured-dot-fill"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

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
