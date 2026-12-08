import { escapeHtml, avatar, moneda, redPill, botonTema, stat, estadoVacio, kilos } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { pagoItem } from '../components/cards.js';

export function cuentaHTML({ productor, cuenta, resumen, lotes, tema, red }) {
  const nombreCorto = productor.nombre.split(' ')[0];
  const lotesAbiertos = (resumen.anunciado || 0) + (resumen.recibido || 0) + (resumen.en_control || 0);
  const lotesAceptados = resumen.aceptado || 0;
  return `<section class="pantalla pantalla--cuenta">
    <header class="pantalla-cabecera">
      <div>
        <p class="eyebrow">Mi cuenta</p>
        <h1>Hola, ${escapeHtml(nombreCorto)}</h1>
        <p class="pantalla-subtitulo">Este es el resumen de tus entregas y pagos.</p>
      </div>
      <div class="cabecera-acciones">${redPill(red)}${botonTema(tema)}</div>
    </header>

    <div class="contenido">
      <article class="productor-card">
        ${avatar(productor.nombre, 'avatar--grande')}
        <div class="productor-datos">
          <strong>${escapeHtml(productor.nombre)}</strong>
          <span>${escapeHtml(productor.codigo)} · ${escapeHtml(productor.finca)}</span>
          <span>${icon('mapPin', 14)} ${escapeHtml(productor.sector)}</span>
        </div>
        <span class="productor-estado">${icon('check', 14)} Activo</span>
      </article>

      <article class="saldo-card">
        <div class="saldo-cabecera">
          <span>Saldo pendiente</span>
          <span class="saldo-chip">${icon('wallet', 15)} Cuenta</span>
        </div>
        <strong class="saldo-monto">${moneda(cuenta.saldoPendiente)}</strong>
        <p>Lo que el centro aún te debe por tus lotes aceptados.</p>
        <div class="saldo-desglose">
          <div><span>Acreditado</span><strong>${moneda(cuenta.totalAcreditado)}</strong></div>
          <div><span>Pagado</span><strong>${moneda(cuenta.totalPagado)}</strong></div>
        </div>
      </article>

      <div class="stats-grid">
        ${stat({ etiqueta: 'Lotes abiertos', valor: lotesAbiertos, icono: 'clock', tono: 'amber', detalle: 'En proceso' })}
        ${stat({ etiqueta: 'Lotes aceptados', valor: lotesAceptados, icono: 'check', tono: 'green', detalle: 'Con pago' })}
        ${stat({
          etiqueta: 'Total entregado',
          valor: kilos(lotes.filter((lote) => lote.pesoNeto !== null).reduce((total, lote) => total + Number(lote.pesoNeto || 0), 0)),
          icono: 'scale',
          tono: 'blue',
          detalle: 'Peso neto',
        })}
      </div>

      <section class="seccion">
        <div class="seccion-cabecera">
          <h2>Acciones rápidas</h2>
        </div>
        <div class="acciones-grid">
          <a class="accion-card accion-card--primaria" href="#/anuncio" data-nav="anuncio">
            <span class="accion-icono">${icon('plus', 22)}</span>
            <strong>Anunciar entrega</strong>
            <span>Registra un nuevo lote</span>
          </a>
          <button class="accion-card" type="button" data-action="abrir-centro">
            <span class="accion-icono">${icon('building', 22)}</span>
            <strong>Simulador del centro</strong>
            <span>Recibe, controla y paga</span>
          </button>
          <a class="accion-card" href="#/precios" data-nav="precios">
            <span class="accion-icono">${icon('tag', 22)}</span>
            <strong>Precios de hoy</strong>
            <span>Consulta por calidad</span>
          </a>
        </div>
      </section>

      <section class="seccion">
        <div class="seccion-cabecera">
          <h2>Historial de pagos</h2>
          <a class="enlace" href="#/lotes" data-nav="lotes">Ver lotes ${icon('chevronRight', 14)}</a>
        </div>
        <div class="lista-pagos">
          ${
            cuenta.pagos.length
              ? cuenta.pagos.map(pagoItem).join('')
              : estadoVacio({
                  icono: 'receipt',
                  titulo: 'Aún no hay pagos',
                  texto: 'Cuando el centro registre un pago, aparecerá aquí.',
                })
          }
        </div>
      </section>

      <section class="seccion seccion--opciones">
        <div class="seccion-cabecera"><h2>Opciones</h2></div>
        <div class="opciones-lista">
          <button class="opcion" type="button" data-action="tema">
            <span>${icon(tema === 'oscuro' ? 'sun' : 'moon', 18)} Tema ${tema === 'oscuro' ? 'claro' : 'oscuro'}</span>
            ${icon('chevronRight', 16)}
          </button>
          <button class="opcion" type="button" data-action="abrir-centro">
            <span>${icon('building', 18)} Abrir simulador del centro</span>
            ${icon('chevronRight', 16)}
          </button>
          <button class="opcion opcion--peligro" type="button" data-action="logout">
            <span>${icon('logout', 18)} Cerrar sesión</span>
            ${icon('chevronRight', 16)}
          </button>
          <button class="opcion opcion--peligro" type="button" data-action="reset-datos">
            <span>${icon('refresh', 18)} Restablecer datos de prueba</span>
            ${icon('chevronRight', 16)}
          </button>
        </div>
      </section>

      <p class="pie-info">${icon('lock', 14)} Tus datos viven en este dispositivo. No se envía nada a un servidor.</p>
    </div>
  </section>`;
}
