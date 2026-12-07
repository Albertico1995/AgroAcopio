import { ESTADOS, ORDEN_ESTADOS } from '../../models/constants.js';
import { escapeHtml, redPill, botonTema, estadoVacio } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { loteCard } from '../components/cards.js';

function productoDe(productos, id) {
  return productos.find((producto) => producto.id === id);
}

export function lotesHTML({ lotes, todos, productos, filtro, tema, red }) {
  const activos = todos.filter((lote) => ['anunciado', 'recibido', 'en_control'].includes(lote.estado)).length;
  const aceptados = todos.filter((lote) => lote.estado === 'aceptado').length;

  return `<section class="pantalla pantalla--lotes">
    <header class="pantalla-cabecera">
      <div>
        <p class="eyebrow">Mis lotes</p>
        <h1>Mis entregas</h1>
        <p class="pantalla-subtitulo">${todos.length} ${todos.length === 1 ? 'lote registrado' : 'lotes registrados'} · ${activos} en proceso · ${aceptados} aceptados</p>
      </div>
      <div class="cabecera-acciones">${redPill(red)}${botonTema(tema)}</div>
    </header>

    <div class="contenido">
      <a class="btn btn--primary btn--block" href="#/anuncio" data-nav="anuncio">
        ${icon('plus', 18)} Anunciar nueva entrega
      </a>

      <div class="filtros" role="tablist" aria-label="Filtrar lotes por estado">
        <button class="filtro ${filtro === 'todos' ? 'filtro--activo' : ''}" type="button" role="tab" aria-selected="${filtro === 'todos'}" data-action="filtrar" data-filtro="todos">
          Todos <span>${todos.length}</span>
        </button>
        ${ORDEN_ESTADOS.map((id) => {
          const estado = ESTADOS[id];
          const total = todos.filter((lote) => lote.estado === id).length;
          return `<button class="filtro ${filtro === id ? 'filtro--activo' : ''}" type="button" role="tab" aria-selected="${filtro === id}" data-action="filtrar" data-filtro="${id}">
            ${escapeHtml(estado.etiqueta)} <span>${total}</span>
          </button>`;
        }).join('')}
      </div>

      <div class="lista-lotes">
        ${
          lotes.length
            ? lotes.map((lote) => loteCard(lote, productoDe(productos, lote.productoId))).join('')
            : estadoVacio({
                icono: 'lots',
                titulo: filtro === 'todos' ? 'Todavía no tienes lotes' : 'No hay lotes en este estado',
                texto:
                  filtro === 'todos'
                    ? 'Anuncia tu primera entrega y sigue todo el proceso desde aquí.'
                    : 'Prueba con otro filtro o anuncia una nueva entrega.',
                accion:
                  filtro === 'todos'
                    ? '<a class="btn btn--primary" href="#/anuncio" data-nav="anuncio">Anunciar entrega</a>'
                    : '<button class="btn btn--secondary" type="button" data-action="filtrar" data-filtro="todos">Ver todos</button>',
              })
        }
      </div>
    </div>
  </section>`;
}
