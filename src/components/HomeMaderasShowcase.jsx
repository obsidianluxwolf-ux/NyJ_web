'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const MADERAS_AUTOPLAY_MS = 3800;
const MADERAS_RESUME_DELAY_MS = 6000;

export default function HomeMaderasShowcase({ maderas = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef(null);
  const resumeTimerRef = useRef(null);

  const total = maderas.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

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
    }, MADERAS_RESUME_DELAY_MS);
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
    };
  }, [clearResumeTimer]);

  const isAutoPlaying =
    isMobile && !prefersReducedMotion && !isPaused && total > 1;

  useEffect(() => {
    if (!isAutoPlaying) return undefined;

    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, MADERAS_AUTOPLAY_MS);

    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, safeIndex, total]);

  const handleSelectTab = (index) => {
    setActiveIndex(index);
    setIsPaused(true);
    scheduleResume();
  };

  const handleInteractionStart = () => {
    clearResumeTimer();
    setIsPaused(true);
  };

  const handleInteractionEnd = () => {
    scheduleResume();
  };

  const handleTouchStart = (event) => {
    handleInteractionStart();
    if (total <= 1) return;
    touchStartXRef.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (total > 1 && touchStartXRef.current !== null) {
      const deltaX = event.changedTouches[0].clientX - touchStartXRef.current;
      touchStartXRef.current = null;

      if (Math.abs(deltaX) > 36) {
        if (deltaX < 0) {
          setActiveIndex((prev) => (prev + 1) % total);
        } else {
          setActiveIndex((prev) => (prev - 1 + total) % total);
        }
      }
    }
    handleInteractionEnd();
  };

  if (total === 0) return null;

  return (
    <>
      <div className="maderas-grid">
        {maderas.map((item) => (
          <article key={item.nombre} className="madera-card">
            <div
              className={`madera-swatch ${item.swatchClass}`}
              aria-hidden="true"
            />
            <div className="madera-card-header">
              <h3 className="madera-name">{item.nombre}</h3>
              <span className="madera-tag">{item.etiqueta}</span>
            </div>
            <p className="madera-desc">{item.resumen}</p>
          </article>
        ))}
      </div>

      <div
        className="maderas-mobile-carousel"
        onPointerDown={handleInteractionStart}
        onPointerUp={handleInteractionEnd}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleInteractionEnd}
      >
        <div
          className="maderas-tabs-bar"
          role="tablist"
          aria-label="Seleccionar tipo de madera"
          style={{ '--active-wood-index': safeIndex }}
        >
          <span className="maderas-tabs-glider" aria-hidden="true" />
          {maderas.map((item, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={`${item.nombre}-tab`}
                type="button"
                role="tab"
                id={`madera-tab-${idx}`}
                aria-selected={isSelected}
                aria-controls={`madera-panel-${idx}`}
                className={`maderas-tab-btn ${isSelected ? 'is-active' : ''}`}
                onClick={() => handleSelectTab(idx)}
              >
                <span
                  className={`maderas-tab-dot ${item.swatchClass}`}
                  aria-hidden="true"
                />
                <span>{item.nombre}</span>
              </button>
            );
          })}
        </div>

        <div className="maderas-stage">
          {maderas.map((item, idx) => {
            const isActive = idx === safeIndex;
            const isPrev = idx === (safeIndex - 1 + total) % total;
            const stateClass = isActive
              ? 'is-active'
              : isPrev
                ? 'is-prev'
                : 'is-next';

            return (
              <article
                key={`${item.nombre}-slide`}
                id={`madera-panel-${idx}`}
                role="tabpanel"
                aria-labelledby={`madera-tab-${idx}`}
                aria-hidden={!isActive}
                className={`madera-card maderas-slide-card ${stateClass}`}
              >
                <div className="maderas-slide-top">
                  <div
                    className={`madera-swatch ${item.swatchClass}`}
                    aria-hidden="true"
                  />
                  <span className="maderas-slide-index">
                    0{idx + 1} / 0{total}
                  </span>
                </div>

                <div className="madera-card-header">
                  <h3 className="madera-name">{item.nombre}</h3>
                  <span className="madera-tag">{item.etiqueta}</span>
                </div>

                <p className="madera-desc">{item.resumen}</p>

                {isActive && isAutoPlaying && (
                  <div
                    className="maderas-autoplay-track"
                    aria-hidden="true"
                  >
                    <span
                      key={`progress-${safeIndex}`}
                      className="maderas-autoplay-bar"
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </>
  );
}
