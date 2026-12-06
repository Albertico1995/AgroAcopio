import { icon } from './icons.js';

const ITEMS = [
  { id: 'cuenta', etiqueta: 'Mi cuenta', icono: 'wallet' },
  { id: 'lotes', etiqueta: 'Mis lotes', icono: 'lots' },
  { id: 'precios', etiqueta: 'Precios', icono: 'tag' },
];

export function navBarHTML(ruta) {
  return `<nav class="tabbar" aria-label="Navegación principal">
    <div class="tabbar-inner">
      ${ITEMS.map(
        (item) => `<a class="tab ${ruta === item.id ? 'tab--activo' : ''}" href="#/${item.id}" data-nav="${item.id}" ${ruta === item.id ? 'aria-current="page"' : ''}>
          <span class="tab-icono">${icon(item.icono, 22)}</span>
          <span class="tab-etiqueta">${item.etiqueta}</span>
        </a>`,
      ).join('')}
    </div>
  </nav>`;
}
