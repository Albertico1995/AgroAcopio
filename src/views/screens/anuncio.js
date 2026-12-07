import { MAX_FOTOS } from '../../models/constants.js';
import { hoyISO } from '../../models/rules.js';
import { alerta, campoError, escapeHtml, moneda, redPill, botonTema } from '../components/ui.js';
import { icon } from '../components/icons.js';

export function fotosAnuncioHTML(fotos = []) {
  return `${fotos
    .map(
      (foto, indice) => `<div class="foto-edit">
        <img src="${escapeHtml(foto)}" alt="Foto ${indice + 1} del lote" />
        <button class="foto-quitar" type="button" data-action="quitar-foto" data-indice="${indice}" aria-label="Quitar foto ${indice + 1}">${icon('x', 14)}</button>
      </div>`,
    )
    .join('')}${
    fotos.length < MAX_FOTOS
      ? `<div class="foto-acciones">
          <button class="foto-boton" type="button" data-action="foto" data-fuente="camara">
            ${icon('camera', 24)}<span>Tomar foto</span>
          </button>
          <button class="foto-boton" type="button" data-action="foto" data-fuente="galeria">
            ${icon('image', 24)}<span>Desde galería</span>
          </button>
        </div>`
      : ''
  }`;
}

export function anuncioHTML({ productos, fotos = [], errores = {}, general = '', tema, red }) {
  return `<section class="pantalla pantalla--formulario">
    <header class="pantalla-cabecera pantalla-cabecera--con-volver">
      <button class="icon-btn" type="button" data-action="volver" aria-label="Volver">${icon('arrowLeft', 21)}</button>
      <div>
        <p class="eyebrow">Nueva entrega</p>
        <h1>Anunciar lote</h1>
      </div>
      <div class="cabecera-acciones">${redPill(red)}${botonTema(tema)}</div>
    </header>

    <div class="contenido contenido--angosto">
      <div class="aviso aviso--info">
        ${icon('info', 18)}
        <p>El centro verá este anuncio y podrá recibirlo el día indicado. Al aceptarlo, el precio quedará fijado.</p>
      </div>

      ${alerta(general, 'error')}

      <form id="form-anuncio" class="formulario formulario--tarjeta" novalidate>
        <div class="campo">
          <label for="productoId">Producto</label>
          <div class="select-con-icono">
            ${icon('leaf', 18)}
            <select id="productoId" name="productoId">
              <option value="">Selecciona un producto</option>
              ${productos
                .map(
                  (producto) =>
                    `<option value="${escapeHtml(producto.id)}">${escapeHtml(producto.nombre)} — ${moneda(producto.precioKilo)}/kg</option>`,
                )
                .join('')}
            </select>
          </div>
          ${campoError('productoId', errores)}
        </div>

        <div class="campo">
          <label for="cantidad">Cantidad estimada (kg)</label>
          <div class="input-con-icono">
            ${icon('scale', 18)}
            <input id="cantidad" name="cantidad" type="number" inputmode="decimal" min="0.01" max="50000" step="0.01" placeholder="Ej. 120" />
          </div>
          <p class="field-hint">Es una estimación. El peso final se registra cuando el centro recibe el lote.</p>
          ${campoError('cantidad', errores)}
        </div>

        <div class="campo">
          <label for="fechaPrevista">Fecha prevista de llegada</label>
          <div class="input-con-icono">
            ${icon('calendar', 18)}
            <input id="fechaPrevista" name="fechaPrevista" type="date" min="${hoyISO()}" value="${hoyISO()}" />
          </div>
          ${campoError('fechaPrevista', errores)}
        </div>

        <div class="campo">
          <div class="campo-cabecera">
            <label>Fotos del lote <span class="campo-opcional">(opcional, hasta ${MAX_FOTOS})</span></label>
            <span class="contador-fotos" id="contador-fotos">${fotos.length}/${MAX_FOTOS}</span>
          </div>
          <div class="fotos-grid fotos-grid--formulario" id="fotos-anuncio">
            ${fotosAnuncioHTML(fotos)}
          </div>
          <input type="file" id="foto-input" accept="image/*" multiple hidden />
          <p class="field-hint">Puedes adjuntar hasta ${MAX_FOTOS} fotos para que el centro conozca el producto.</p>
          ${campoError('fotos', errores)}
        </div>

        <div class="formulario-acciones">
          <button class="btn btn--ghost" type="button" data-action="volver">Cancelar</button>
          <button class="btn btn--primary" type="submit" id="btn-anunciar">${icon('megaphone', 18)} Anunciar entrega</button>
        </div>
      </form>
    </div>
  </section>`;
}
