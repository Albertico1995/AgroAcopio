const SECCIONES = new Set(['cuenta', 'lotes', 'precios']);

export function parsearRuta(hash = window.location.hash) {
  const limpio = String(hash || '')
    .replace(/^#\/?/, '')
    .split('?')[0];
  const partes = limpio.split('/').filter(Boolean);
  const seccion = partes[0] || '';
  if (!seccion) return { nombre: '', parametro: null };
  if (seccion === 'lote') return { nombre: 'lote', parametro: decodeURIComponent(partes[1] || '') };
  if (seccion === 'anuncio') return { nombre: 'anuncio', parametro: null };
  if (seccion === 'login') return { nombre: 'login', parametro: null };
  if (SECCIONES.has(seccion)) return { nombre: seccion, parametro: null };
  return { nombre: 'desconocida', parametro: seccion };
}

export function esSeccion(nombre) {
  return SECCIONES.has(nombre);
}

export function navegar(ruta, { reemplazar = false } = {}) {
  const destino = ruta.startsWith('#') ? ruta : `#/${ruta.replace(/^\//, '')}`;
  if (window.location.hash === destino) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  if (reemplazar) {
    const url = `${window.location.pathname}${window.location.search}${destino}`;
    window.history.replaceState(null, '', url);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = destino;
}

export function rutaSeccion(nombre) {
  return `#/${nombre}`;
}
