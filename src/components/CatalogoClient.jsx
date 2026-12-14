'use client';

import { useEffect, useMemo, useState } from 'react';
import { CATEGORIAS, MADERAS } from '@/data/mockMuebles';
import { useStore } from '@/context/StoreContext';
import MuebleCard from './MuebleCard';
import MuebleModal from './MuebleModal';

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function muebleMatchesSearch(mueble, queryNorm) {
  if (!queryNorm) return true;
  const haystack = normalizeText(
    `${mueble.nombre} ${mueble.descripcion_corta} ${mueble.madera} ${mueble.color} ${mueble.categoria}`
  );
  return haystack.includes(queryNorm);
}

function resolveValidMadera(rawValue) {
  const normalized = normalizeText(String(rawValue || '').trim());
  if (!normalized) return 'Todas';
  const matched = MADERAS.find((madera) => normalizeText(madera) === normalized);
  return matched || 'Todas';
}

export default function CatalogoClient({
  muebles: fallbackMuebles,
  initialMadera = '',
}) {
  const { muebles: storeMuebles } = useStore();
  const muebles = Array.isArray(storeMuebles) ? storeMuebles : fallbackMuebles || [];
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [maderaActiva, setMaderaActiva] = useState(() =>
    resolveValidMadera(initialMadera)
  );
  const [busqueda, setBusqueda] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [modalState, setModalState] = useState(null);

  useEffect(() => {
    setMaderaActiva(resolveValidMadera(initialMadera));
  }, [initialMadera]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 639px)');
    const handleViewportChange = () => setIsMobile(mediaQuery.matches);
    handleViewportChange();
    mediaQuery.addEventListener?.('change', handleViewportChange);

    return () => {
      mediaQuery.removeEventListener?.('change', handleViewportChange);
    };
  }, []);

  const resultados = useMemo(() => {
    const queryNorm = normalizeText(busqueda.trim());

    return muebles.filter((mueble) => {
      if (!mueble.activo) return false;
      if (categoriaActiva !== 'Todas' && mueble.categoria !== categoriaActiva) {
        return false;
      }
      if (maderaActiva !== 'Todas' && mueble.madera !== maderaActiva) {
        return false;
      }
      return muebleMatchesSearch(mueble, queryNorm);
    });
  }, [muebles, categoriaActiva, maderaActiva, busqueda]);

  const hasActiveFilters =
    categoriaActiva !== 'Todas' ||
    maderaActiva !== 'Todas' ||
    busqueda.trim() !== '';
  const activeMobileFilterCount = maderaActiva !== 'Todas' ? 1 : 0;

  const handleResetFilters = () => {
    setCategoriaActiva('Todas');
    setMaderaActiva('Todas');
    setBusqueda('');
  };

  return (
    <section id="catalogo" className="section">
      <div className="container">
        <div className="catalogo-controls">
          <div className="catalogo-category-group">
            <span className="filter-group-label">Categoría</span>
            <div
              className="category-tabs"
              role="tablist"
              aria-label="Filtrar por categoría"
            >
              {CATEGORIAS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={categoriaActiva === cat}
                  className={`category-tab ${
                    categoriaActiva === cat ? 'is-active' : ''
                  }`}
                  onClick={() => setCategoriaActiva(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="filters-row-bottom">
            <div
              id="catalogo-wood-filter"
              className={`catalogo-wood-group ${
                mobileFiltersOpen ? 'is-mobile-open' : ''
              }`}
            >
              <span className="filter-group-label">Tipo de madera</span>
              <div
                className="wood-pills"
                role="group"
                aria-label="Filtrar por tipo de madera"
              >
                {MADERAS.map((madera) => (
                  <button
                    key={madera}
                    type="button"
                    aria-pressed={maderaActiva === madera}
                    className={`wood-pill ${
                      maderaActiva === madera ? 'is-active' : ''
                    }`}
                    onClick={() => setMaderaActiva(madera)}
                  >
                    {madera}
                  </button>
                ))}
              </div>
            </div>

            <div className="search-box">
              <label htmlFor="catalogo-search" className="filter-group-label">
                Buscar mueble, color o detalle
              </label>
              <div className="catalogo-search-row">
                <div className="search-input-wrap">
                  <svg
                    className="search-icon"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    id="catalogo-search"
                    type="search"
                    className={`search-input ${busqueda ? 'has-value' : ''}`}
                    placeholder={
                      isMobile
                        ? 'Buscar cama, cedro...'
                        : 'Ej. "cama", "cedro", "nogal"...'
                    }
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                  />
                  {busqueda && (
                    <button
                      type="button"
                      className="search-clear"
                      onClick={() => setBusqueda('')}
                      aria-label="Limpiar búsqueda"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className={`catalogo-filters-toggle ${
                    mobileFiltersOpen || activeMobileFilterCount > 0
                      ? 'is-active'
                      : ''
                  }`}
                  aria-expanded={mobileFiltersOpen}
                  aria-controls="catalogo-wood-filter"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="4" y1="6" x2="20" y2="6" />
                    <line x1="7" y1="12" x2="17" y2="12" />
                    <line x1="10" y1="18" x2="14" y2="18" />
                  </svg>
                  <span>Filtros</span>
                  {activeMobileFilterCount > 0 && (
                    <span className="catalogo-filters-badge">
                      {activeMobileFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="catalogo-meta">
          <div className="catalogo-meta-summary">
            <p className="catalogo-count" aria-live="polite">
              Mostrando {resultados.length}{' '}
              {resultados.length === 1 ? 'trabajo' : 'trabajos'}
            </p>

            {maderaActiva !== 'Todas' && (
              <button
                type="button"
                className="catalogo-active-wood-chip"
                onClick={() => setMaderaActiva('Todas')}
                aria-label={`Quitar filtro de madera ${maderaActiva}`}
              >
                <span>Madera: {maderaActiva}</span>
                <span aria-hidden="true">✕</span>
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="catalogo-reset-btn"
              onClick={handleResetFilters}
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {resultados.length > 0 ? (
          <div className="muebles-grid">
            {resultados.map((mueble, index) => (
              <MuebleCard
                key={mueble.id}
                mueble={mueble}
                imageLoading={index < 6 ? 'eager' : 'lazy'}
                onVerDetalle={(selectedMueble, photoIndex) =>
                  setModalState({ mueble: selectedMueble, photoIndex })
                }
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No encontramos muebles con esos filtros</h3>
            <p>
              Prueba con otra madera, categoría o palabra clave. Recuerda que
              también fabricamos cualquier diseño especial bajo pedido.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleResetFilters}
            >
              Ver todos los muebles
            </button>
          </div>
        )}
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
