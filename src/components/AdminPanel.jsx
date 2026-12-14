'use client';

import { useEffect, useMemo, useState } from 'react';
import { CATEGORIAS, MADERAS } from '@/data/mockMuebles';
import { useStore } from '@/context/StoreContext';
import { DEFAULT_WORKSHOP_CONFIG, resolveWorkshopConfig } from '@/lib/whatsapp';
import { getOptimizedImageUrl } from '@/lib/imageUrl';

const CATEGORIAS_ADMIN = CATEGORIAS.filter((value) => value !== 'Todas');
const MADERAS_ADMIN = MADERAS.filter((value) => value !== 'Todas');

function emptyMueble() {
  return {
    categoria: CATEGORIAS_ADMIN[0],
    nombre: '',
    descripcion_corta: '',
    madera: MADERAS_ADMIN[0],
    color: '',
    fotos: [],
    activo: true,
  };
}

export default function AdminPanel({ userEmail }) {
  const { refreshStore } = useStore();
  const [activeTab, setActiveTab] = useState('catalogo');
  const [muebles, setMuebles] = useState([]);
  const [configForm, setConfigForm] = useState(() =>
    resolveWorkshopConfig(DEFAULT_WORKSHOP_CONFIG)
  );
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [storeResponse, mueblesResponse] = await Promise.all([
        fetch('/api/store', { cache: 'no-store' }),
        fetch('/api/muebles?includeInactive=1', { cache: 'no-store' }),
      ]);
      const storeData = await storeResponse.json();
      const mueblesData = await mueblesResponse.json();
      if (!storeResponse.ok) throw new Error(storeData.error || 'No se pudo cargar la configuración.');
      if (!mueblesResponse.ok) throw new Error(mueblesData.error || 'No se pudo cargar el catálogo.');

      setConfigForm(resolveWorkshopConfig(storeData.config));
      setMuebles(Array.isArray(mueblesData) ? mueblesData : []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const visibleMuebles = useMemo(() => {
    const normalized = filter.trim().toLowerCase();
    if (!normalized) return muebles;
    return muebles.filter((mueble) =>
      `${mueble.nombre} ${mueble.categoria} ${mueble.madera}`
        .toLowerCase()
        .includes(normalized)
    );
  }, [muebles, filter]);

  const totalFotos = muebles.reduce(
    (total, mueble) => total + (Array.isArray(mueble.fotos) ? mueble.fotos.length : 0),
    0
  );
  const visibles = muebles.filter((mueble) => mueble.activo).length;
  const ocultos = muebles.length - visibles;

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateConfig(field, value) {
    setConfigForm((current) => ({ ...current, [field]: value }));
  }

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3500);
  }

  async function saveMueble(event) {
    event.preventDefault();
    if (!form || form.fotos.length < 1 || form.fotos.length > 3) {
      setError('El mueble debe tener entre 1 y 3 fotos.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const isEditing = Boolean(form.id);
      const response = await fetch(isEditing ? `/api/muebles/${form.id}` : '/api/muebles', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo guardar el mueble.');
      setForm(null);
      await loadData();
      await refreshStore();
      showNotice(isEditing ? 'Mueble actualizado.' : 'Mueble creado.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhotos(event) {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = '';
    if (!selectedFiles.length || !form) return;
    if (form.fotos.length + selectedFiles.length > 3) {
      setError('Solo puedes tener hasta 3 fotos por mueble.');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const uploadedUrls = [];
      for (const file of selectedFiles) {
        const body = new FormData();
        body.append('file', file);
        const response = await fetch('/api/upload', { method: 'POST', body });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'No se pudo subir la imagen.');
        uploadedUrls.push(data.url);
      }
      updateForm('fotos', [...form.fotos, ...uploadedUrls]);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
    }
  }

  function movePhoto(index, direction) {
    const nextIndex = index + direction;
    if (!form || nextIndex < 0 || nextIndex >= form.fotos.length) return;
    const photos = [...form.fotos];
    [photos[index], photos[nextIndex]] = [photos[nextIndex], photos[index]];
    updateForm('fotos', photos);
  }

  async function toggleMueble(mueble) {
    setError('');
    try {
      const response = await fetch(`/api/muebles/${mueble.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...mueble, activo: !mueble.activo }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo cambiar la visibilidad.');
      await loadData();
      await refreshStore();
    } catch (toggleError) {
      setError(toggleError.message);
    }
  }

  async function deleteMueble(mueble) {
    if (!window.confirm(`¿Eliminar “${mueble.nombre}”? Esta acción no se puede deshacer.`)) return;
    setError('');
    try {
      const response = await fetch(`/api/muebles/${mueble.id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo eliminar el mueble.');
      await loadData();
      await refreshStore();
      showNotice('Mueble eliminado.');
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function saveConfig(event) {
    event.preventDefault();
    setSavingConfig(true);
    setError('');
    try {
      const response = await fetch('/api/store', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: configForm }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || data.detail || 'No se pudo guardar la configuración.'
        );
      }
      setConfigForm(resolveWorkshopConfig(data.config));
      await refreshStore();
      showNotice('Configuración del taller actualizada.');
    } catch (configError) {
      setError(configError.message);
    } finally {
      setSavingConfig(false);
    }
  }

  async function logout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    window.location.href = '/admin/login';
  }

  return (
    <section className="admin-page">
      <div className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div className="admin-brand-header">
            <img src="/logo.png" alt="Carpintería NyJ" className="admin-topbar-logo" />
            <div>
              <span className="section-eyebrow">Panel privado</span>
              <h1 className="admin-page-title">Administración del taller</h1>
            </div>
          </div>
          <div className="admin-topbar-actions">
            <span className="admin-muted">{userEmail}</span>
            <button type="button" className="btn btn-outline" onClick={logout}>Cerrar sesión</button>
          </div>
        </div>
      </div>

      <div className="container admin-main-container">
        {notice && <div className="admin-toast is-success">{notice}</div>}
        {error && (
          <div className="admin-toast is-error">
            <span>{error}</span>
            <button type="button" className="admin-toast-close" onClick={() => setError('')} aria-label="Cerrar aviso">×</button>
          </div>
        )}

        <div className="admin-stats-grid">
          <div className="admin-stat-card"><span className="admin-stat-label">Total de muebles</span><strong className="admin-stat-value">{muebles.length}</strong></div>
          <div className="admin-stat-card"><span className="admin-stat-label">Visibles / ocultos</span><strong className="admin-stat-value is-green">{visibles} / {ocultos}</strong></div>
          <div className="admin-stat-card"><span className="admin-stat-label">Total de fotos</span><strong className="admin-stat-value">{totalFotos}</strong></div>
          <div className="admin-stat-card"><span className="admin-stat-label">WhatsApp activo</span><strong className="admin-stat-phone">{configForm.phoneDisplay || 'No configurado'}</strong></div>
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Secciones de administración">
          <button type="button" role="tab" aria-selected={activeTab === 'catalogo'} className={`admin-tab-btn ${activeTab === 'catalogo' ? 'is-active' : ''}`} onClick={() => setActiveTab('catalogo')}>Catálogo de muebles</button>
          <button type="button" role="tab" aria-selected={activeTab === 'configuracion'} className={`admin-tab-btn ${activeTab === 'configuracion' ? 'is-active' : ''}`} onClick={() => setActiveTab('configuracion')}>Configuración del taller</button>
        </div>

        {activeTab === 'catalogo' && (
          <>
            {form && (
              <section className="admin-config-card" aria-labelledby="admin-form-title">
                <div className="admin-photos-header">
                  <div>
                    <h2 id="admin-form-title" className="admin-card-heading">{form.id ? 'Editar mueble' : 'Nuevo mueble'}</h2>
                    <p className="admin-card-sub">Completa los datos y agrega entre 1 y 3 fotos.</p>
                  </div>
                  <button type="button" className="btn btn-outline" onClick={() => setForm(null)}>Cancelar</button>
                </div>

                <form onSubmit={saveMueble} className="admin-form-grid">
                  <label className="admin-field"><span className="admin-label">Categoría</span><select className="admin-select" value={form.categoria} onChange={(event) => updateForm('categoria', event.target.value)}>{CATEGORIAS_ADMIN.map((value) => <option key={value}>{value}</option>)}</select></label>
                  <label className="admin-field"><span className="admin-label">Madera</span><select className="admin-select" value={form.madera} onChange={(event) => updateForm('madera', event.target.value)}>{MADERAS_ADMIN.map((value) => <option key={value}>{value}</option>)}</select></label>
                  <label className="admin-field admin-field-full"><span className="admin-label">Nombre</span><input className="admin-input" value={form.nombre} onChange={(event) => updateForm('nombre', event.target.value)} maxLength={120} required /></label>
                  <label className="admin-field admin-field-full"><span className="admin-label">Descripción corta</span><textarea className="admin-textarea" value={form.descripcion_corta} onChange={(event) => updateForm('descripcion_corta', event.target.value)} maxLength={140} required /><span className="admin-field-hint">{form.descripcion_corta.length}/140 caracteres</span></label>
                  <label className="admin-field"><span className="admin-label">Color</span><input className="admin-input" value={form.color} onChange={(event) => updateForm('color', event.target.value)} maxLength={80} required /></label>
                  <label className="admin-checkbox-row"><input type="checkbox" checked={form.activo} onChange={(event) => updateForm('activo', event.target.checked)} /><span><strong>Visible en el catálogo</strong><br /><small>Desactívalo para ocultarlo sin eliminarlo.</small></span></label>

                  <div className="admin-field admin-field-full">
                    <div className="admin-photos-header"><span className="admin-label">Fotos ({form.fotos.length}/3)</span><span className="admin-field-hint">La primera será la portada.</span></div>
                    <div className="admin-upload-box"><label className={`btn btn-outline admin-upload-trigger ${uploading || form.fotos.length >= 3 ? 'is-disabled' : ''}`}>{uploading ? 'Subiendo…' : 'Subir imágenes'}<input className="admin-file-hidden" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading || form.fotos.length >= 3} onChange={uploadPhotos} /></label><span className="admin-field-hint">JPG, PNG o WEBP. Máximo 8 MB por archivo.</span></div>
                    {form.fotos.length > 0 && <div className="admin-photos-grid">{form.fotos.map((photo, index) => <div className="admin-photo-card" key={`${photo}-${index}`}><img src={getOptimizedImageUrl(photo, { width: 320 })} alt={`Foto ${index + 1} de ${form.nombre || 'mueble'}`} loading="lazy" decoding="async" /><span className="admin-photo-slot-tag">{index === 0 ? 'Portada' : `Foto ${index + 1}`}</span><div className="admin-photo-card-controls"><button type="button" className="admin-photo-mini-btn" onClick={() => movePhoto(index, -1)} disabled={index === 0} aria-label="Mover a la izquierda">←</button><button type="button" className="admin-photo-mini-btn is-remove" onClick={() => updateForm('fotos', form.fotos.filter((_, photoIndex) => photoIndex !== index))} aria-label="Quitar foto">×</button><button type="button" className="admin-photo-mini-btn" onClick={() => movePhoto(index, 1)} disabled={index === form.fotos.length - 1} aria-label="Mover a la derecha">→</button></div></div>)}</div>}
                  </div>
                  <div className="admin-editor-actions admin-field-full"><button type="button" className="btn btn-outline" onClick={() => setForm(null)}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={saving || uploading}>{saving ? 'Guardando…' : 'Guardar mueble'}</button></div>
                </form>
              </section>
            )}

            <section className="admin-panel-section">
              <div className="admin-toolbar"><div className="admin-toolbar-filters"><label className="admin-field"><span className="admin-label">Buscar</span><input className="admin-input" placeholder="Nombre, categoría o madera" value={filter} onChange={(event) => setFilter(event.target.value)} /></label></div><button type="button" className="btn btn-primary admin-new-btn" onClick={() => { setError(''); setForm(emptyMueble()); }}>+ Nuevo mueble</button></div>
            {loading ? <p className="admin-muted">Cargando muebles…</p> : visibleMuebles.length === 0 ? <p className="admin-muted">No hay muebles para mostrar.</p> : <div className="admin-products-list">{visibleMuebles.map((mueble) => <article className={`admin-product-row ${mueble.activo ? '' : 'is-hidden-item'}`} key={mueble.id}><div className="admin-product-media">{mueble.fotos?.[0] ? <img src={getOptimizedImageUrl(mueble.fotos[0], { width: 240 })} alt="" className="admin-product-thumb" loading="lazy" decoding="async" /> : <span className="admin-muted">Sin foto</span>}<span className="admin-photo-badge">{mueble.fotos?.length || 0} foto{mueble.fotos?.length === 1 ? '' : 's'}</span></div><div className="admin-product-info"><div className="admin-product-badges"><span className={`admin-status-pill ${mueble.activo ? 'is-visible' : 'is-hidden'}`}>{mueble.activo ? 'Visible' : 'Oculto'}</span><span className="admin-status-pill is-hidden">{mueble.categoria}</span><span className="admin-status-pill is-hidden">{mueble.madera}</span></div><h2 className="admin-product-title">{mueble.nombre}</h2><p className="admin-product-desc">{mueble.descripcion_corta}</p></div><div className="admin-product-actions"><label className="admin-toggle-label"><input type="checkbox" checked={mueble.activo} onChange={() => toggleMueble(mueble)} /><span>{mueble.activo ? 'Ocultar' : 'Activar'}</span></label><button type="button" className="btn btn-outline admin-action-btn" onClick={() => { setError(''); setForm({ ...mueble, fotos: [...(mueble.fotos || [])] }); }}>Editar</button><button type="button" className="btn admin-danger-outline admin-action-btn" onClick={() => deleteMueble(mueble)}>Eliminar</button></div></article>)}</div>}
            </section>
          </>
        )}

        {activeTab === 'configuracion' && (
          <form onSubmit={saveConfig} className="admin-config-layout">
            <section className="admin-config-card"><h2 className="admin-card-heading">Identidad</h2><p className="admin-card-sub">Estos textos aparecen en la navegación y en el encabezado del sitio.</p><div className="admin-form-grid"><label className="admin-field"><span className="admin-label">Nombre del negocio</span><input className="admin-input" value={configForm.businessName} onChange={(event) => updateConfig('businessName', event.target.value)} required /></label><label className="admin-field"><span className="admin-label">Subtítulo de navegación</span><input className="admin-input" value={configForm.navbarSubtitle} onChange={(event) => updateConfig('navbarSubtitle', event.target.value)} required /></label><label className="admin-field admin-field-full"><span className="admin-label">Tagline</span><input className="admin-input" value={configForm.tagline} onChange={(event) => updateConfig('tagline', event.target.value)} required /></label></div></section>
            <section className="admin-config-card"><h2 className="admin-card-heading">Contacto y horario</h2><div className="admin-form-grid"><label className="admin-field"><span className="admin-label">Teléfono visible</span><input className="admin-input" value={configForm.phoneDisplay} onChange={(event) => updateConfig('phoneDisplay', event.target.value)} required /></label><label className="admin-field"><span className="admin-label">WhatsApp en formato internacional</span><input className="admin-input" value={configForm.whatsappNumber} onChange={(event) => updateConfig('whatsappNumber', event.target.value)} required /></label><label className="admin-field admin-field-full"><span className="admin-label">Horario</span><input className="admin-input" value={configForm.schedule} onChange={(event) => updateConfig('schedule', event.target.value)} required /></label></div></section>
            <section className="admin-config-card"><h2 className="admin-card-heading">Ubicación</h2><div className="admin-form-grid"><label className="admin-field admin-field-full"><span className="admin-label">Dirección completa</span><input className="admin-input" value={configForm.address} onChange={(event) => updateConfig('address', event.target.value)} required /></label><label className="admin-field"><span className="admin-label">Dirección corta</span><input className="admin-input" value={configForm.shortAddress} onChange={(event) => updateConfig('shortAddress', event.target.value)} required /></label><label className="admin-field"><span className="admin-label">Búsqueda/coordenadas de Google Maps</span><input className="admin-input" value={configForm.mapsQuery} onChange={(event) => updateConfig('mapsQuery', event.target.value)} required /></label></div><div className="admin-map-preview"><span className="admin-label">Vista previa</span><iframe className="admin-map-iframe" title="Vista previa de ubicación" src={resolveWorkshopConfig(configForm).mapsEmbedUrl} loading="lazy" /></div></section>
            <section className="admin-config-card"><h2 className="admin-card-heading">WhatsApp</h2><label className="admin-field"><span className="admin-label">Mensaje predeterminado</span><textarea className="admin-textarea" value={configForm.defaultWhatsappMessage} onChange={(event) => updateConfig('defaultWhatsappMessage', event.target.value)} maxLength={300} required /></label></section>
            <div className="admin-config-footer"><span className="admin-reset-warn">Los cambios se reflejan en Navbar, Footer, Hero, Contacto y botones de WhatsApp.</span><button type="submit" className="btn btn-primary admin-save-cfg-btn" disabled={savingConfig}>{savingConfig ? 'Guardando configuración…' : 'Guardar configuración'}</button></div>
          </form>
        )}
      </div>
    </section>
  );
}
