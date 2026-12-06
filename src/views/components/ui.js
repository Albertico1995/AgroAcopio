import { ESTADOS } from '../../models/constants.js';
import { icon } from './icons.js';

const numero = new Intl.NumberFormat('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const numeroEntero = new Intl.NumberFormat('es-DO', { maximumFractionDigits: 0 });
const numeroCorto = new Intl.NumberFormat('es-DO', { maximumFractionDigits: 1 });

export function escapeHtml(valor) {
  return String(valor ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function moneda(valor) {
  const monto = Number(valor);
  return `RD$ ${numero.format(Number.isFinite(monto) ? monto : 0)}`;
}

export function cantidad(valor, sufijo = '') {
  const numeroValor = Number(valor);
  const texto = Number.isFinite(numeroValor) ? numeroCorto.format(numeroValor) : '0';
  return `${texto}${sufijo ? ` ${sufijo}` : ''}`;
}

export function kilos(valor) {
  return cantidad(valor, 'kg');
}

export function entero(valor) {
  return numeroEntero.format(Number(valor) || 0);
}

export function fecha(iso, { conHora = false } = {}) {
  if (!iso) return '—';
  const valor = new Date(iso);
  if (Number.isNaN(valor.getTime())) return '—';
  const opciones = { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Santo_Domingo' };
  if (conHora) {
    opciones.hour = '2-digit';
    opciones.minute = '2-digit';
  }
  return new Intl.DateTimeFormat('es-DO', opciones).format(valor);
}

export function fechaDesdeInput(fechaIso) {
  if (!fechaIso) return '—';
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  if (!anio || !mes || !dia) return fechaIso;
  return new Intl.DateTimeFormat('es-DO', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(anio, mes - 1, dia, 12)),
  );
}

export function iniciales(nombre) {
  return String(nombre || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || '')
    .join('');
}

export function estadoBadge(estadoId) {
  const estado = ESTADOS[estadoId] || ESTADOS.anunciado;
  return `<span class="badge badge--${estado.tono}"><span class="badge-dot"></span>${escapeHtml(estado.etiqueta)}</span>`;
}

export function campoError(campo, errores = {}) {
  const texto = errores?.[campo] ? escapeHtml(errores[campo]) : '';
  return `<p class="field-error" data-error-for="${escapeHtml(campo)}" ${texto ? '' : 'hidden'}>${texto}</p>`;
}

export function estadoCarga(texto = 'Cargando datos…') {
  return `<div class="estado estado--carga" role="status">
    <span class="spinner" aria-hidden="true"></span>
    <p>${escapeHtml(texto)}</p>
  </div>`;
}

export function estadoVacio({ icono = 'leaf', titulo, texto, accion = '' }) {
  return `<div class="estado estado--vacio">
    <span class="estado-icono">${icon(icono, 30)}</span>
    <h3>${escapeHtml(titulo)}</h3>
    <p>${escapeHtml(texto)}</p>
    ${accion}
  </div>`;
}

export function estadoError(texto, accion = '') {
  return `<div class="estado estado--error" role="alert">
    <span class="estado-icono">${icon('alert', 30)}</span>
    <h3>No pudimos cargar la información</h3>
    <p>${escapeHtml(texto)}</p>
    ${accion || '<button class="btn btn--secondary" data-action="reintentar" type="button">Reintentar</button>'}
  </div>`;
}

export function alerta(texto, tipo = 'error') {
  if (!texto) return '';
  return `<div class="form-alert form-alert--${escapeHtml(tipo)}" role="alert">${icon(tipo === 'error' ? 'alert' : 'info', 16)}<span>${escapeHtml(texto)}</span></div>`;
}

export function stat({ etiqueta, valor, detalle = '', icono = 'leaf', tono = 'green' }) {
  return `<article class="stat stat--${tono}">
    <span class="stat-icono">${icon(icono, 18)}</span>
    <span class="stat-etiqueta">${escapeHtml(etiqueta)}</span>
    <strong class="stat-valor">${valor}</strong>
    ${detalle ? `<span class="stat-detalle">${escapeHtml(detalle)}</span>` : ''}
  </article>`;
}

export function avatar(nombre, clase = '') {
  return `<span class="avatar ${clase}" aria-hidden="true">${escapeHtml(iniciales(nombre))}</span>`;
}

export function redPill(red) {
  const enLinea = red?.connected !== false;
  return `<span class="red-pill ${enLinea ? 'red-pill--online' : 'red-pill--offline'}" data-red-pill title="${enLinea ? 'Con conexión' : 'Sin conexión: puedes seguir usando la app'}">
    ${icon(enLinea ? 'wifi' : 'wifiOff', 14)}
    <span>${enLinea ? 'En línea' : 'Sin conexión'}</span>
  </span>`;
}

export function botonTema(tema) {
  return `<button class="icon-btn" type="button" data-action="tema" aria-label="Cambiar a tema ${tema === 'oscuro' ? 'claro' : 'oscuro'}" title="Cambiar tema">
    ${icon(tema === 'oscuro' ? 'sun' : 'moon', 20)}
  </button>`;
}
