'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';
import { getOptimizedImageUrl } from '@/lib/imageUrl';

const COMPARATOR_ROWS = [
  {
    criterio: 'Resistencia',
    valores: {
      Cedro: 'Media-alta y estable',
      Tornillo: 'Muy alta (carga pesada)',
      Muena: 'Media-alta uniforme',
    },
  },
  {
    criterio: 'Durabilidad',
    valores: {
      Cedro: 'Excelente (anti-polilla)',
      Tornillo: 'Muy alta (curada)',
      Muena: 'Alta (seca y curada)',
    },
  },
  {
    criterio: 'Veta y acabado',
    valores: {
      Cedro: 'Fina, rojiza elegante',
      Tornillo: 'Marcada y robusta',
      Muena: 'Suave, miel cálido',
    },
  },
  {
    criterio: 'Usos ideales',
    valores: {
      Cedro: 'Sala, comedor y oficina',
      Tornillo: 'Camas, roperos y mesas',
      Muena: 'Dormitorio y estudio',
    },
  },
  {
    criterio: 'Inversión',
    valores: {
      Cedro: 'Gama superior',
      Tornillo: 'Gama intermedia-alta',
      Muena: 'Mejor calidad / precio',
    },
  },
];

export default function MaderasGuideClient({
  maderas = [],
  initialMuebles = [],
  initialConfig,
}) {
  const { muebles: storeMuebles, config: storeConfig } = useStore();
  const activeConfig = storeConfig || initialConfig;
  const sourceMuebles =
    Array.isArray(storeMuebles) && storeMuebles.length > 0
      ? storeMuebles
      : initialMuebles;

  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartRef = useRef(null);
  const didSwipeRef = useRef(false);

  const total = maderas.length;
  const safeIndex =
    total > 0 ? Math.max(0, Math.min(activeIndex, total - 1)) : 0;
  const activeWoodName = maderas[safeIndex]?.nombre || 'Cedro';

  const sampleByWood = useMemo(() => {
    const map = {};
    maderas.forEach((madera) => {
      const match = sourceMuebles.find(
        (mueble) =>
          mueble.activo !== false &&
          mueble.madera === madera.nombre &&
          Array.isArray(mueble.fotos) &&
          mueble.fotos.length > 0
      );
      map[madera.nombre] = match || null;
    });
    return map;
  }, [maderas, sourceMuebles]);

  const handleSelectTab = (idx) => {
    touchStartRef.current = null;
    didSwipeRef.current = false;
    setActiveIndex(idx);
  };

  const handleTouchStart = (event) => {
    didSwipeRef.current = false;
    if (total <= 1 || event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
    didSwipeRef.current = false;
  };

  const handleTouchEnd = (event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (
      didSwipeRef.current ||
      start === null ||
      total <= 1 ||
      event.changedTouches.length === 0
    ) {
      return;
    }

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (
      Math.abs(deltaX) > 45 &&
      Math.abs(deltaX) > Math.abs(deltaY) * 1.2
    ) {
      didSwipeRef.current = true;
      if (deltaX < 0) {
        setActiveIndex((prev) => Math.min(prev + 1, total - 1));
      } else {
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      }
    }
  };

  const handleSampleClick = (event) => {
    if (didSwipeRef.current) {
      event.preventDefault();
      didSwipeRef.current = false;
    }
  };

  const generalWhatsappUrl = buildGeneralWhatsAppUrl(
    `Hola ${activeConfig?.businessName || 'Carpintería NyJ'}, necesito asesoría para elegir entre cedro, tornillo o muena para mi mueble a medida.`,
    activeConfig
  );

  return (
    <>
      <section className="section maderas-explorer-section">
        <div className="container">
          {/* Vista Escritorio y Tablet (>= 640px): 100% intacta */}
          <div className="maderas-grid maderas-guide-desktop-grid">
            {maderas.map((item) => (
              <article key={item.nombre} className="madera-card madera-card-full">
                <div
                  className={`madera-swatch ${item.swatchClass}`}
                  aria-hidden="true"
                />
                <div className="madera-card-header">
                  <h2 className="madera-name">{item.nombre}</h2>
                  <span className="madera-tag">{item.etiqueta}</span>
                </div>
                <p className="madera-desc">{item.descripcion}</p>

                <dl className="madera-specs-list">
                  <div>
                    <dt>Resistencia</dt>
                    <dd>{item.resistencia}</dd>
                  </div>
                  <div>
                    <dt>Veta y tono</dt>
                    <dd>{item.veta}</dd>
                  </div>
                  <div>
                    <dt>Durabilidad</dt>
                    <dd>{item.durabilidad}</dd>
                  </div>
                  <div>
                    <dt>Usos recomendados</dt>
                    <dd>{item.usos}</dd>
                  </div>
                  <div>
                    <dt>Acabados sugeridos</dt>
                    <dd>{item.acabados}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>

          {/* Vista Móvil (< 640px): Explorador interactivo con muestras reales */}
          <div className="maderas-guide-mobile">
            <div
              className="maderas-tabs-bar"
              role="tablist"
              aria-label="Explorar fichas de madera"
              style={{ '--active-wood-index': safeIndex }}
            >
              <span className="maderas-tabs-glider" aria-hidden="true" />
              {maderas.map((item, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={`${item.nombre}-guide-tab`}
                    type="button"
                    role="tab"
                    id={`guide-wood-tab-${idx}`}
                    aria-selected={isSelected}
                    aria-controls={`guide-wood-panel-${idx}`}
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

            <div
              className="maderas-guide-stage"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchCancel}
            >
              {maderas.map((item, idx) => {
                const isActive = idx === safeIndex;
                const stateClass = isActive
                  ? 'is-active'
                  : idx < safeIndex
                    ? 'is-prev'
                    : 'is-next';
                const sampleMueble = sampleByWood[item.nombre];
                const woodWhatsappUrl = buildGeneralWhatsAppUrl(
                  `Hola ${activeConfig?.businessName || 'Carpintería NyJ'}, me gustaría cotizar un mueble a medida en madera ${item.nombre}. ¿Podrían brindarme asesoría?`,
                  activeConfig
                );

                return (
                  <article
                    key={`${item.nombre}-guide-card`}
                    id={`guide-wood-panel-${idx}`}
                    role="tabpanel"
                    aria-labelledby={`guide-wood-tab-${idx}`}
                    aria-hidden={!isActive}
                    className={`maderas-guide-card ${stateClass}`}
                  >
                    {sampleMueble ? (
                      <Link
                        href={`/mueble/${encodeURIComponent(
                          String(sampleMueble.id)
                        )}`}
                        className="maderas-sample-visual"
                        onClick={handleSampleClick}
                        tabIndex={isActive ? 0 : -1}
                      >
                        <img
                          src={getOptimizedImageUrl(sampleMueble.fotos[0], { width: 600 })}
                          alt={`Muestra en ${item.nombre}: ${sampleMueble.nombre}`}
                          className="maderas-sample-img"
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          decoding="async"
                        />
                        <div
                          className="maderas-sample-scrim"
                          aria-hidden="true"
                        />
                        <div className="maderas-sample-caption">
                          <span className="maderas-sample-kicker">
                            Trabajo real en {item.nombre} ·{' '}
                            {sampleMueble.categoria}
                          </span>
                          <span className="maderas-sample-name">
                            {sampleMueble.nombre} →
                          </span>
                        </div>
                      </Link>
                    ) : (
                      <div
                        className={`maderas-sample-swatch-banner ${item.swatchClass}`}
                        aria-hidden="true"
                      >
                        <span className="maderas-sample-kicker">
                          Madera maciza seca y curada
                        </span>
                      </div>
                    )}

                    <div className="maderas-guide-card-body">
                      <div className="maderas-guide-header">
                        <div className="maderas-guide-title-wrap">
                          <span
                            className={`madera-swatch ${item.swatchClass}`}
                            aria-hidden="true"
                          />
                          <h2 className="maderas-guide-name">{item.nombre}</h2>
                        </div>
                        <span className="maderas-guide-tag">
                          {item.etiqueta}
                        </span>
                      </div>

                      <p className="maderas-guide-desc">{item.descripcion}</p>

                      <div className="maderas-key-stats-grid">
                        <div className="maderas-key-stat">
                          <span className="maderas-key-label">Resistencia</span>
                          <strong className="maderas-key-value">
                            {item.resistenciaCorta}
                          </strong>
                        </div>

                        <div className="maderas-key-stat">
                          <span className="maderas-key-label">Durabilidad</span>
                          <strong className="maderas-key-value">
                            {item.durabilidadCorta}
                          </strong>
                        </div>

                        <div className="maderas-key-stat maderas-key-stat-wide">
                          <span className="maderas-key-label">Inversión</span>
                          <strong className="maderas-key-value">
                            {item.inversion}
                          </strong>
                        </div>
                      </div>

                      <dl className="maderas-detail-list">
                        <div>
                          <dt>Veta y tono</dt>
                          <dd>{item.veta}</dd>
                        </div>
                        <div>
                          <dt>Usos recomendados</dt>
                          <dd>{item.usos}</dd>
                        </div>
                        <div>
                          <dt>Acabados sugeridos</dt>
                          <dd>{item.acabados}</dd>
                        </div>
                      </dl>

                      <div className="maderas-guide-actions">
                        <Link
                          href={`/catalogo?madera=${encodeURIComponent(
                            item.nombre
                          )}`}
                          className="btn maderas-btn-catalog"
                          tabIndex={isActive ? 0 : -1}
                        >
                          Ver muebles en {item.nombre}
                        </Link>
                        <a
                          href={woodWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-whatsapp"
                          tabIndex={isActive ? 0 : -1}
                        >
                          Cotizar en {item.nombre}
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="section maderas-section maderas-compare-section">
        <div className="container">
          <div className="section-header maderas-compare-header">
            <span className="section-eyebrow">Comparativa rápida</span>
            <h2 className="section-title">
              ¿Qué madera conviene más según el tipo de mueble?
            </h2>
          </div>

          {/* Vista Escritorio y Tablet (>= 640px): Tabla comparativa original intacta */}
          <div className="comparison-table-wrap">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Criterio</th>
                  <th>Cedro</th>
                  <th>Tornillo</th>
                  <th>Muena</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Resistencia estructural</strong>
                  </td>
                  <td>Media-alta</td>
                  <td>Muy alta</td>
                  <td>Media-alta</td>
                </tr>
                <tr>
                  <td>
                    <strong>Veta y apariencia</strong>
                  </td>
                  <td>Fina y rojiza elegante</td>
                  <td>Marcada y robusta</td>
                  <td>Uniforme y cálida</td>
                </tr>
                <tr>
                  <td>
                    <strong>Resistencia a polillas</strong>
                  </td>
                  <td>Excelente (natural)</td>
                  <td>Muy buena (curada)</td>
                  <td>Muy buena (curada)</td>
                </tr>
                <tr>
                  <td>
                    <strong>Uso ideal</strong>
                  </td>
                  <td>Muebles principales y ejecutivos</td>
                  <td>Camas, roperos y uso intensivo</td>
                  <td>Dormitorios, estudio y hogar</td>
                </tr>
                <tr>
                  <td>
                    <strong>Inversión</strong>
                  </td>
                  <td>Gama superior</td>
                  <td>Gama intermedia-alta</td>
                  <td>Mejor equilibrio calidad/precio</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Vista Móvil (< 640px): Comparador directo de las 3 maderas sin scroll horizontal */}
          <div
            className="maderas-mobile-comparator"
            aria-label="Comparativa directa entre Cedro, Tornillo y Muena"
          >
            {COMPARATOR_ROWS.map((row) => (
              <div key={row.criterio} className="comparator-row-card">
                <h3 className="comparator-row-title">{row.criterio}</h3>
                <div className="comparator-cols">
                  {maderas.map((madera, idx) => {
                    const isHighlighted = madera.nombre === activeWoodName;
                    return (
                      <button
                        key={`${row.criterio}-${madera.nombre}`}
                        type="button"
                        className={`comparator-col ${
                          isHighlighted ? 'is-highlighted' : ''
                        }`}
                        onClick={() => handleSelectTab(idx)}
                      >
                        <span className="comparator-wood-head">
                          <span
                            className={`maderas-tab-dot ${madera.swatchClass}`}
                            aria-hidden="true"
                          />
                          <span>{madera.nombre}</span>
                        </span>
                        <span className="comparator-wood-val">
                          {row.valores[madera.nombre]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="cta-banner maderas-cta-banner">
            <div className="cta-banner-content">
              <h3 className="section-title maderas-cta-heading">
                ¿Todavía no sabes si elegir cedro, tornillo o muena?
              </h3>
              <p className="section-subtitle">
                Cuéntanos qué mueble quieres armar y te recomendamos la madera y
                el acabado que mejor funcionen para tu ambiente.
              </p>
            </div>
            <div className="cta-banner-actions">
              <Link href="/catalogo" className="btn btn-outline">
                Explorar catálogo
              </Link>
              <a
                href={generalWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
