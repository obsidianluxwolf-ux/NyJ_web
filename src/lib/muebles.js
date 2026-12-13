import { CATEGORIAS, MADERAS } from '@/data/mockMuebles';

export const VALID_CATEGORIES = CATEGORIAS.filter((value) => value !== 'Todas');
export const VALID_WOODS = MADERAS.filter((value) => value !== 'Todas');

const MAX_DESCRIPTION_LENGTH = 140;

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateMuebleInput(input) {
  const value = input || {};
  const errors = {};
  const categoria = String(value.categoria || '').trim();
  const nombre = String(value.nombre || '').trim();
  const descripcion_corta = String(value.descripcion_corta || '').trim();
  const madera = String(value.madera || '').trim();
  const color = String(value.color || '').trim();
  const fotos = Array.isArray(value.fotos)
    ? value.fotos.map((foto) => String(foto || '').trim()).filter(Boolean)
    : [];

  if (!VALID_CATEGORIES.includes(categoria)) errors.categoria = 'Categoría inválida.';
  if (!nombre || nombre.length > 120) {
    errors.nombre = 'El nombre es obligatorio y debe tener hasta 120 caracteres.';
  }
  if (!descripcion_corta || descripcion_corta.length > MAX_DESCRIPTION_LENGTH) {
    errors.descripcion_corta = `La descripción debe tener entre 1 y ${MAX_DESCRIPTION_LENGTH} caracteres.`;
  }
  if (!VALID_WOODS.includes(madera)) errors.madera = 'Madera inválida.';
  if (!color || color.length > 80) errors.color = 'El color es obligatorio y debe tener hasta 80 caracteres.';
  if (fotos.length < 1 || fotos.length > 3 || fotos.some((foto) => !isHttpUrl(foto))) {
    errors.fotos = 'Debes indicar entre 1 y 3 URLs HTTP/HTTPS válidas.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: {
      categoria,
      nombre,
      descripcion_corta,
      madera,
      color,
      fotos,
      activo: value.activo !== false,
    },
  };
}

export function toPublicMueble(row) {
  return {
    id: row.id,
    categoria: row.categoria,
    nombre: row.nombre,
    descripcion_corta: row.descripcion_corta,
    madera: row.madera,
    color: row.color,
    activo: row.activo,
    fotos: Array.isArray(row.fotos) ? row.fotos : [],
  };
}
