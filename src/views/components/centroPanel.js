import { CALIDADES, ESTADOS } from '../../models/constants.js';
import { hoyISO } from '../../models/rules.js';
import { escapeHtml, estadoBadge, fecha, kilos, moneda, campoError } from './ui.js';
import { icon } from './icons.js';
import { miniResumenLote } from './cards.js';

function productorDe(productores, codigo) {
  return productores.find((productor) => productor.codigo === codigo);
}

function productoDe(productos, id) {
  return productos.find((producto) => producto.id === id);
}

function accionesLote(lote) {
  if (lote.estado === 'anunciado') {
    return `<form id="form-centro-recibir" class="formulario formulario--compacto" novalidate>
      <input type="hidden" name="codigo" value="${escapeHtml(lote.codigo)}" />
      <div class="campo-doble">
        <div class="campo">
          <label for="pesoBruto">Peso bruto (kg)</label>
          <input id="pesoBruto" name="pesoBruto" type="number" inputmode="decimal" min="0.01" step="0.01" placeholder="Ej. 125" />
          ${campoError('pesoBruto')}
        </div>
        <div class="campo">
          <label for="pesoRecipiente">Recipiente (kg)</label>
          <input id="pesoRecipiente" name="pesoRecipiente" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Ej. 5" />
          ${campoError('pesoRecipiente')}
        </div>
      </div>
      <button class="btn btn--primary btn--block" type="submit">${icon('scale', 18)} Recibir lote</button>
    </form>`;
  }
  if (lote.estado === 'recibido') {
    return `<form id="form-centro-control" novalidate>
      <input type="hidden" name="codigo" value="${escapeHtml(lote.codigo)}" />
      <p class="panel-ayuda">El lote ya está pesado. Inicia la revisión de calidad.</p>
      <button class="btn btn--primary btn--block" type="submit">${icon('search', 18)} Pasar a control</button>
    </form>`;
  }
  if (lote.estado === 'en_control') {
    return `<div class="panel-control">
      <form id="form-centro-aceptar" class="formulario formulario--compacto" novalidate>
        <input type="hidden" name="codigo" value="${escapeHtml(lote.codigo)}" />
        <p class="panel-etiqueta">Aceptar con calidad</p>
        <div class="calidades-opciones">
          ${Object.values(CALIDADES)
            .map(
              (calidad, indice) => `<label class="calidad-opcion calidad-opcion--${calidad.id}">
                <input type="radio" name="calidad" value="${calidad.id}" ${indice === 0 ? 'checked' : ''} />
                <span class="calidad-opcion-contenido">
                  <b>${calidad.id}</b>
                  <span>${Math.round(calidad.factor * 100)}%</span>
                </span>
              </label>`,
            )
            .join('')}
        </div>
        ${campoError('calidad')}
        <button class="btn btn--primary btn--block" type="submit">${icon('check', 18)} Aceptar lote</button>
      </form>
      <details class="panel-rechazo">
        <summary>${icon('x', 15)} Rechazar lote</summary>
        <form id="form-centro-rechazar" class="formulario formulario--compacto" novalidate>
          <input type="hidden" name="codigo" value="${escapeHtml(lote.codigo)}" />
          <div class="campo">
            <label for="motivo">Motivo del rechazo</label>
            <textarea id="motivo" name="motivo" rows="3" placeholder="Describe por qué no pasa el control"></textarea>
            ${campoError('motivo')}
          </div>
          <button class="btn btn--peligro-suave btn--block" type="submit">${icon('ban', 18)} Confirmar rechazo</button>
        </form>
      </details>
    </div>`;
  }
  const estado = ESTADOS[lote.estado];
  return `<div class="panel-terminal panel-terminal--${estado.tono}">
    ${icon(estado.icono, 22)}
    <p>Este lote está en estado <strong>${escapeHtml(estado.etiqueta)}</strong> y no admite más acciones del centro.</p>
  </div>`;
}

export function centroHTML({ abierto, codigo, lotes, productos, productores }) {
  if (!abierto) return '';
  const seleccionado = codigo ? lotes.find((lote) => lote.codigo === codigo) : null;
  const abiertos = lotes.filter((lote) => ['anunciado', 'recibido', 'en_control'].includes(lote.estado));
  const productoSeleccionado = seleccionado ? productoDe(productos, seleccionado.productoId) : null;
  const productorSeleccionado = seleccionado ? productorDe(productores, seleccionado.productorCodigo) : null;

  return `<div class="panel-fondo" data-action="cerrar-centro"></div>
  <aside class="panel-centro" role="dialog" aria-modal="true" aria-labelledby="panel-centro-titulo">
    <header class="panel-cabecera">
      <div>
        <p class="eyebrow">Vista de personal</p>
        <h2 id="panel-centro-titulo">Simulador del centro</h2>
      </div>
      <button class="icon-btn" type="button" data-action="cerrar-centro" aria-label="Cerrar simulador">${icon('x', 21)}</button>
    </header>

    <div class="panel-cuerpo">
      <div class="panel-aviso">
        ${icon('building', 18)}
        <p>Actúa como personal del centro. Cada cambio se guarda y se refleja al instante en la vista del productor.</p>
      </div>

      ${
        seleccionado
          ? `<section class="panel-lote">
              <button class="panel-volver" type="button" data-action="seleccionar-lote-centro" data-codigo="">${icon('arrowLeft', 15)} Ver todos los lotes</button>
              ${miniResumenLote(seleccionado, productoSeleccionado)}
              <div class="panel-datos">
                <div><span>Productor</span><strong>${escapeHtml(productorSeleccionado?.nombre || '—')}</strong></div>
                <div><span>Estimado</span><strong>${kilos(seleccionado.cantidadEstimada)}</strong></div>
                <div><span>Peso neto</span><strong>${seleccionado.pesoNeto !== null ? kilos(seleccionado.pesoNeto) : '—'}</strong></div>
                <div><span>Calidad</span><strong>${seleccionado.calidad || '—'}</strong></div>
                <div><span>Valor</span><strong>${seleccionado.valor !== null ? moneda(seleccionado.valor) : '—'}</strong></div>
                <div><span>Actualizado</span><strong>${escapeHtml(fecha(seleccionado.actualizadoEn, { conHora: true }))}</strong></div>
              </div>
              ${accionesLote(seleccionado)}
              <button class="enlace enlace--centro" type="button" data-action="ver-lote" data-codigo="${escapeHtml(seleccionado.codigo)}">Ver ficha completa ${icon('arrowRight', 14)}</button>
            </section>`
          : `<section class="panel-lista">
              <div class="panel-lista-cabecera">
                <h3>Lotes por atender</h3>
                <span class="badge badge--info">${abiertos.length}</span>
              </div>
              ${
                abiertos.length
                  ? abiertos
                      .map((lote) => {
                        const producto = productoDe(productos, lote.productoId);
                        const productor = productorDe(productores, lote.productorCodigo);
                        return `<button class="panel-lote-fila" type="button" data-action="seleccionar-lote-centro" data-codigo="${escapeHtml(lote.codigo)}">
                          <span class="producto-dot" style="--dot:${escapeHtml(producto?.color || '#64748b')}"></span>
                          <span class="panel-lote-info">
                            <strong>${escapeHtml(lote.codigo)} · ${escapeHtml(producto?.nombre || 'Producto')}</strong>
                            <span>${escapeHtml(productor?.nombre || '—')} · ${lote.pesoNeto !== null ? kilos(lote.pesoNeto) : kilos(lote.cantidadEstimada)}</span>
                          </span>
                          ${estadoBadge(lote.estado)}
                          ${icon('chevronRight', 16)}
                        </button>`;
                      })
                      .join('')
                  : `<div class="panel-vacio">${icon('check', 22)}<p>No hay lotes pendientes por atender.</p></div>`
              }
            </section>`
      }

      <section class="panel-pago">
        <div class="panel-lista-cabecera">
          <h3>Registrar pago</h3>
          <span class="panel-tag">${icon('money', 14)} Centro</span>
        </div>
        <p class="panel-ayuda">Registra un pago a cualquier productor. Se sumará a su historial al instante.</p>
        <form id="form-centro-pago" class="formulario formulario--compacto" novalidate>
          <div class="campo">
            <label for="pago-productor">Productor</label>
            <select id="pago-productor" name="productorCodigo">
              ${productores
                .map((productor) => `<option value="${escapeHtml(productor.codigo)}" ${seleccionado?.productorCodigo === productor.codigo ? 'selected' : ''}>${escapeHtml(productor.nombre)} · ${escapeHtml(productor.codigo)}</option>`)
                .join('')}
            </select>
            ${campoError('productorCodigo')}
          </div>
          <div class="campo-doble">
            <div class="campo">
              <label for="pago-monto">Monto (RD$)</label>
              <input id="pago-monto" name="monto" type="number" inputmode="decimal" min="0.01" step="0.01" placeholder="Ej. 1500" />
              ${campoError('monto')}
            </div>
            <div class="campo">
              <label for="pago-fecha">Fecha</label>
              <input id="pago-fecha" name="fecha" type="date" max="${hoyISO()}" value="${hoyISO()}" />
              ${campoError('fecha')}
            </div>
          </div>
          <div class="campo">
            <label for="pago-nota">Nota <span class="campo-opcional">(opcional)</span></label>
            <input id="pago-nota" name="nota" type="text" maxlength="120" placeholder="Ej. Pago por transferencia" />
          </div>
          <button class="btn btn--secondary btn--block" type="submit">${icon('receipt', 18)} Registrar pago</button>
        </form>
      </section>

      <p class="panel-pie">${icon('refresh', 13)} Los cambios aparecen en vivo en la pantalla del productor.</p>
    </div>
  </aside>`;
}
