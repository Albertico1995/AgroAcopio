import { CALIDADES, ESTADOS } from '../../models/constants.js';
import { escapeHtml, estadoBadge, fecha, fechaDesdeInput, kilos, moneda, redPill, botonTema } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { fotosGrid, timeline } from '../components/cards.js';

export function loteHTML({ lote, producto, productor, tema, red }) {
  const estado = ESTADOS[lote.estado];
  const esAnunciado = lote.estado === 'anunciado';
  const esAceptado = lote.estado === 'aceptado';
  const calidad = lote.calidad ? CALIDADES[lote.calidad] : null;

  return `<section class="pantalla pantalla--detalle">
    <header class="pantalla-cabecera pantalla-cabecera--con-volver">
      <button class="icon-btn" type="button" data-action="volver" aria-label="Volver">${icon('arrowLeft', 21)}</button>
      <div>
        <p class="eyebrow">Lote ${escapeHtml(lote.codigo)}</p>
        <h1>${escapeHtml(producto?.nombre || 'Producto')}</h1>
      </div>
      <div class="cabecera-acciones">${redPill(red)}${botonTema(tema)}</div>
    </header>

    <div class="contenido contenido--angosto">
      <article class="detalle-estado detalle-estado--${estado.tono}">
        <div class="detalle-estado-cabecera">
          <span class="detalle-estado-icono">${icon(estado.icono, 23)}</span>
          ${estadoBadge(lote.estado)}
        </div>
        <h2>${escapeHtml(estado.etiqueta)}</h2>
        <p>${escapeHtml(estado.descripcion)}</p>
        ${
          esAceptado
            ? `<div class="detalle-valor"><span>Valor del lote</span><strong>${moneda(lote.valor)}</strong></div>`
            : `<div class="detalle-valor"><span>${lote.pesoNeto !== null ? 'Peso neto' : 'Cantidad estimada'}</span><strong>${kilos(lote.pesoNeto !== null ? lote.pesoNeto : lote.cantidadEstimada)}</strong></div>`
        }
      </article>

      ${
        lote.estado === 'rechazado'
          ? `<div class="aviso aviso--peligro">${icon('x', 18)}<p><strong>Motivo del rechazo:</strong> ${escapeHtml(lote.motivoRechazo || 'No especificado')}</p></div>`
          : ''
      }

      ${
        esAnunciado
          ? `<div class="detalle-acciones">
              <button class="btn btn--primary" type="button" data-action="abrir-centro" data-codigo="${escapeHtml(lote.codigo)}">${icon('building', 18)} Abrir simulador</button>
              <button class="btn btn--peligro-suave" type="button" data-action="cancelar-lote" data-codigo="${escapeHtml(lote.codigo)}">${icon('ban', 18)} Cancelar anuncio</button>
            </div>`
          : `<button class="btn btn--secondary btn--block" type="button" data-action="abrir-centro" data-codigo="${escapeHtml(lote.codigo)}">${icon('building', 18)} Ver en el simulador del centro</button>`
      }

      <section class="seccion">
        <div class="seccion-cabecera"><h2>Datos del lote</h2></div>
        <div class="detalle-grid">
          <div class="dato"><span>Productor</span><strong>${escapeHtml(productor?.nombre || '—')}</strong></div>
          <div class="dato"><span>Producto</span><strong>${escapeHtml(producto?.nombre || '—')}</strong></div>
          <div class="dato"><span>Cantidad estimada</span><strong>${kilos(lote.cantidadEstimada)}</strong></div>
          <div class="dato"><span>Fecha prevista</span><strong>${escapeHtml(fechaDesdeInput(lote.fechaPrevista))}</strong></div>
          <div class="dato"><span>Peso bruto</span><strong>${lote.pesoBruto !== null ? kilos(lote.pesoBruto) : '—'}</strong></div>
          <div class="dato"><span>Recipiente</span><strong>${lote.pesoRecipiente !== null ? kilos(lote.pesoRecipiente) : '—'}</strong></div>
          <div class="dato"><span>Peso neto</span><strong>${lote.pesoNeto !== null ? kilos(lote.pesoNeto) : '—'}</strong></div>
          <div class="dato"><span>Calidad</span><strong>${calidad ? `${calidad.id} · ${Math.round(calidad.factor * 100)}%` : 'Pendiente'}</strong></div>
        </div>
      </section>

      ${
        esAceptado
          ? `<section class="seccion">
              <div class="seccion-cabecera"><h2>Liquidación del lote</h2></div>
              <div class="liquidacion">
                <div><span>Peso neto</span><strong>${kilos(lote.pesoNeto)}</strong></div>
                <div><span>Precio aplicado</span><strong>${moneda(lote.precioKiloAplicado)}/kg</strong></div>
                <div><span>Factor de calidad</span><strong>${Math.round((lote.factorCalidad || 0) * 100)}%</strong></div>
                <div class="liquidacion-total"><span>Total acreditado</span><strong>${moneda(lote.valor)}</strong></div>
              </div>
              <p class="nota-precio">${icon('lock', 14)} El precio y la calidad quedaron fijados al aceptar el lote.</p>
            </section>`
          : ''
      }

      ${
        lote.fotos?.length
          ? `<section class="seccion">
              <div class="seccion-cabecera"><h2>Fotos del lote</h2><span class="seccion-meta">${lote.fotos.length} de 3</span></div>
              ${fotosGrid(lote.fotos)}
            </section>`
          : ''
      }

      <section class="seccion">
        <div class="seccion-cabecera"><h2>Seguimiento</h2></div>
        ${timeline(lote)}
      </section>

      <p class="pie-info">${icon('refresh', 14)} Esta pantalla se actualiza automáticamente cuando el centro cambia el lote.</p>
    </div>
  </section>`;
}
