import { CALIDADES, ESTADOS } from '../../models/constants.js';
import { escapeHtml, estadoBadge, fechaDesdeInput, fecha, kilos, moneda, cantidad } from './ui.js';
import { icon } from './icons.js';

export function loteCard(lote, producto, { mostrarProductor = false, productor = null } = {}) {
  const valor = lote.estado === 'aceptado' ? `<span class="lote-valor">${moneda(lote.valor)}</span>` : '';
  const peso =
    lote.pesoNeto !== null
      ? `<span class="lote-peso">${kilos(lote.pesoNeto)} netos</span>`
      : `<span class="lote-peso">${kilos(lote.cantidadEstimada)} estimados</span>`;
  const fechaLinea =
    lote.estado === 'anunciado'
      ? `Llegada prevista: ${fechaDesdeInput(lote.fechaPrevista)}`
      : `Actualizado: ${fecha(lote.actualizadoEn, { conHora: true })}`;
  return `<button type="button" class="lote-card" data-action="abrir-lote" data-codigo="${escapeHtml(lote.codigo)}">
    <span class="lote-card-top">
      <span class="lote-codigo">${escapeHtml(lote.codigo)}</span>
      ${estadoBadge(lote.estado)}
    </span>
    <span class="lote-producto">
      <span class="producto-dot" style="--dot:${escapeHtml(producto?.color || '#64748b')}"></span>
      <span class="lote-producto-nombre">${escapeHtml(producto?.nombre || 'Producto')}</span>
      ${peso}
    </span>
    ${mostrarProductor && productor ? `<span class="lote-productor">${escapeHtml(productor.nombre)} · ${escapeHtml(productor.codigo)}</span>` : ''}
    <span class="lote-card-bottom">
      <span class="lote-fecha">${icon('calendar', 13)} ${escapeHtml(fechaLinea)}</span>
      ${valor}
      ${icon('chevronRight', 18, 'lote-chevron')}
    </span>
  </button>`;
}

export function timeline(lote) {
  const eventos = [...(lote.historial || [])].sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  return `<ol class="timeline">
    ${eventos
      .map((evento) => {
        const estado = ESTADOS[evento.estado] || ESTADOS.anunciado;
        const actor = evento.actor === 'centro' ? 'Simulador del centro' : 'Productor';
        return `<li class="timeline-item timeline-item--${estado.tono}">
          <span class="timeline-dot">${icon(estado.icono, 13)}</span>
          <div class="timeline-contenido">
            <div class="timeline-cabecera">
              <strong>${escapeHtml(estado.etiqueta)}</strong>
              <time datetime="${escapeHtml(evento.fecha)}">${escapeHtml(fecha(evento.fecha, { conHora: true }))}</time>
            </div>
            <p>${escapeHtml(evento.nota || '')}</p>
            <span class="timeline-actor">${escapeHtml(actor)}</span>
          </div>
        </li>`;
      })
      .join('')}
  </ol>`;
}

export function fotosGrid(fotos) {
  if (!fotos?.length) return '';
  return `<div class="fotos-grid">
    ${fotos
      .map(
        (foto, indice) => `<button type="button" class="foto" data-action="ver-foto" data-src="${escapeHtml(foto)}" aria-label="Ver foto ${indice + 1} del lote">
          <img src="${escapeHtml(foto)}" alt="Foto ${indice + 1} del lote" loading="lazy" />
        </button>`,
      )
      .join('')}
  </div>`;
}

export function pagoItem(pago) {
  return `<article class="pago-item">
    <span class="pago-icono">${icon('money', 18)}</span>
    <span class="pago-info">
      <strong>${moneda(pago.monto)}</strong>
      <span>${escapeHtml(pago.nota || 'Pago registrado por el centro')}</span>
      <time datetime="${escapeHtml(pago.fecha)}">${escapeHtml(fecha(pago.fecha, { conHora: true }))}</time>
    </span>
  </article>`;
}

export function precioCard(producto) {
  return `<article class="precio-card">
    <span class="precio-color" style="--dot:${escapeHtml(producto.color)}"></span>
    <div class="precio-info">
      <div class="precio-cabecera">
        <h3>${escapeHtml(producto.nombre)}</h3>
        <strong>${moneda(producto.precioKilo)}<small>/kg</small></strong>
      </div>
      <p>${escapeHtml(producto.codigo)} · Actualizado ${escapeHtml(fecha(producto.actualizadoEn))}</p>
      <div class="precio-calidades">
        ${Object.values(CALIDADES)
          .map(
            (calidad) =>
              `<span class="calidad-chip calidad-chip--${calidad.id}"><b>${calidad.id}</b> ${Math.round(calidad.factor * 100)}% · ${moneda(producto.precioKilo * calidad.factor)}/kg</span>`,
          )
          .join('')}
      </div>
    </div>
  </article>`;
}

export function miniResumenLote(lote, producto) {
  return `<div class="mini-lote">
    <div>
      <span class="mini-lote-codigo">${escapeHtml(lote.codigo)}</span>
      <strong>${escapeHtml(producto?.nombre || 'Producto')}</strong>
      <span class="mini-lote-peso">${lote.pesoNeto !== null ? kilos(lote.pesoNeto) : cantidad(lote.cantidadEstimada, 'kg')} · ${escapeHtml(fecha(lote.actualizadoEn))}</span>
    </div>
    ${estadoBadge(lote.estado)}
  </div>`;
}
