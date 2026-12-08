import { CALIDADES } from '../../models/constants.js';
import { escapeHtml, moneda, redPill, botonTema } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { precioCard } from '../components/cards.js';

export function preciosHTML({ productos, tema, red }) {
  const tomate = productos.find((producto) => producto.id === 'prod-tomate');
  const precioEjemplo = tomate?.precioKilo ?? 48;
  const valorEjemplo = Math.round(precioEjemplo * 100 * 0.7 * 100) / 100;
  return `<section class="pantalla pantalla--precios">
    <header class="pantalla-cabecera">
      <div>
        <p class="eyebrow">Precios</p>
        <h1>Precios del centro</h1>
        <p class="pantalla-subtitulo">Referencia por kilogramo. El precio del lote se fija al aceptarlo.</p>
      </div>
      <div class="cabecera-acciones">${redPill(red)}${botonTema(tema)}</div>
    </header>

    <div class="contenido">
      <div class="aviso aviso--info">
        ${icon('lock', 18)}
        <p>Al aceptar un lote se copia el precio vigente y la calidad elegida. Los cambios futuros de precio no afectan lotes ya aceptados.</p>
      </div>

      <section class="seccion">
        <div class="seccion-cabecera">
          <h2>Precios por producto</h2>
          <span class="seccion-meta">${productos.length} productos</span>
        </div>
        <div class="lista-precios">
          ${productos.map(precioCard).join('')}
        </div>
      </section>

      <section class="seccion">
        <div class="seccion-cabecera"><h2>Cómo se paga la calidad</h2></div>
        <div class="calidades-tabla">
          ${Object.values(CALIDADES)
            .map(
              (calidad) => `<div class="calidad-fila calidad-fila--${calidad.id}">
                <span class="calidad-letra">${calidad.id}</span>
                <div>
                  <strong>${escapeHtml(calidad.etiqueta)}</strong>
                  <span>${escapeHtml(calidad.descripcion)}</span>
                </div>
                <b>${Math.round(calidad.factor * 100)}%</b>
              </div>`,
            )
            .join('')}
        </div>
        <div class="ejemplo-calculo">
          <p class="eyebrow">Ejemplo</p>
          <p>100 kg de tomate a ${moneda(precioEjemplo)}/kg en calidad B:</p>
          <strong>100 × ${moneda(precioEjemplo)} × 70% = ${moneda(valorEjemplo)}</strong>
        </div>
      </section>

      <p class="pie-info">${icon('info', 14)} Los precios son datos de demostración guardados en el dispositivo.</p>
    </div>
  </section>`;
}
