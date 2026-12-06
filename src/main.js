import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import './styles/main.css';

import { App } from '@capacitor/app';
import { MAX_FOTOS } from './models/constants.js';
import { esNativo, tomarFoto, leerArchivoComoDataUrl, comprimirImagen } from './services/camera.js';
import { observarRed } from './services/network.js';
import { registrarBotonAtras } from './services/lifecycle.js';
import { aplicarBarraEstado } from './services/statusBar.js';
import { suscribirse } from './services/bus.js';
import {
  aceptarLote,
  abrirCentro,
  alternarTema,
  cancelarLote,
  cerrarCentro,
  cerrarSesion,
  crearLote,
  inicializar,
  iniciarSesion,
  pasarControl,
  rechazarLote,
  recibirLote,
  registrarPago,
  restablecerDatos,
  seleccionarLoteCentro,
  setFiltro,
  setRed,
  store,
} from './viewmodels/store.js';
import {
  cuentaDelProductor,
  historialDeProductor,
  lotePorCodigo,
  lotesDelProductor,
  lotesFiltrados,
  lotesParaCentro,
  preciosVigentes,
  productorActual,
  productoresOrdenados,
  productoPorId,
  resumenDeLotes,
} from './viewmodels/selectors.js';
import { esSeccion, navegar, parsearRuta } from './router.js';
import { loginHTML } from './views/screens/login.js';
import { cuentaHTML } from './views/screens/cuenta.js';
import { lotesHTML } from './views/screens/lotes.js';
import { loteHTML } from './views/screens/lote.js';
import { anuncioHTML, fotosAnuncioHTML } from './views/screens/anuncio.js';
import { preciosHTML } from './views/screens/precios.js';
import { centroHTML } from './views/components/centroPanel.js';
import { navBarHTML } from './views/components/navBar.js';
import {
  alerta,
  escapeHtml,
  estadoCarga,
  estadoError,
  estadoVacio,
  redPill,
} from './views/components/ui.js';
import { icon } from './views/components/icons.js';

const app = document.getElementById('app');
let vistaRoot = null;
let tabbarRoot = null;
let sheetRoot = null;
let modalRoot = null;
let toastRoot = null;
let fotosAnuncio = [];
let confirmacion = null;
let rutaPrevia = null;
let parametroPrevio = null;

function montar() {
  app.innerHTML = `<div class="app-shell">
    <main id="vista" class="vista"></main>
    <div id="tabbar-root"></div>
  </div>
  <div id="sheet-root"></div>
  <div id="modal-root"></div>
  <div id="toast-root" class="toast-root" aria-live="polite" aria-atomic="true"></div>`;
  vistaRoot = document.getElementById('vista');
  tabbarRoot = document.getElementById('tabbar-root');
  sheetRoot = document.getElementById('sheet-root');
  modalRoot = document.getElementById('modal-root');
  toastRoot = document.getElementById('toast-root');
}

function aplicarTema() {
  document.documentElement.dataset.tema = store.tema;
  document.documentElement.style.colorScheme = store.tema === 'oscuro' ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', store.tema === 'oscuro' ? '#0b1220' : '#f4f7f0');
}

const webViewMayor = Number((navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1] || 0);
const androidWebViewAntiguo = navigator.userAgent.includes('Android') && webViewMayor > 0 && webViewMayor < 140;

function actualizarBarraEstado(pantalla) {
  const iconosClaros = androidWebViewAntiguo || store.tema === 'oscuro' || pantalla === 'login';
  aplicarBarraEstado(store.tema, null, {
    iconosClaros,
    fondo: androidWebViewAntiguo ? '#14532d' : '#00000000',
  });
}

function quitarSplash() {
  const splash = document.getElementById('splash');
  if (!splash || splash.classList.contains('splash--saliendo')) return;
  splash.classList.add('splash--saliendo');
  window.setTimeout(() => splash.remove(), 380);
  document.body.classList.add('app-lista');
}

function actualizarTitulo(nombre) {
  const titulos = {
    login: 'Entrar',
    cuenta: 'Mi cuenta',
    lotes: 'Mis lotes',
    precios: 'Precios',
    anuncio: 'Anunciar entrega',
    lote: 'Detalle del lote',
  };
  document.title = nombre && titulos[nombre] ? `${titulos[nombre]} · AgroAcopio` : 'AgroAcopio';
}

function redirigir(ruta) {
  window.history.replaceState(null, '', `#/${ruta.replace(/^\//, '')}`);
  render();
}

function pantallaNoEncontrada() {
  return `<section class="pantalla pantalla--detalle">
    <header class="pantalla-cabecera pantalla-cabecera--con-volver">
      <button class="icon-btn" type="button" data-action="volver" aria-label="Volver">${icon('arrowLeft', 21)}</button>
      <div><p class="eyebrow">Lotes</p><h1>No encontrado</h1></div>
    </header>
    <div class="contenido contenido--angosto">
      ${estadoVacio({
        icono: 'search',
        titulo: 'No encontramos ese lote',
        texto: 'Puede que el código no exista o que el lote pertenezca a otro productor.',
        accion: '<a class="btn btn--primary" href="#/lotes">Volver a mis lotes</a>',
      })}
    </div>
  </section>`;
}

function render({ conservarScroll = false } = {}) {
  if (!vistaRoot) return;
  const ruta = parsearRuta();
  const cambioPantalla = ruta.nombre !== rutaPrevia || ruta.parametro !== parametroPrevio;
  const scrollPrevio = window.scrollY;
  actualizarBarraEstado(store.sesion ? ruta.nombre : 'login');

  if (store.cargando) {
    vistaRoot.innerHTML = `<div class="pantalla pantalla--carga">${estadoCarga('Preparando tus datos…')}</div>`;
    tabbarRoot.innerHTML = '';
    rutaPrevia = ruta.nombre;
    parametroPrevio = ruta.parametro;
    actualizarTitulo(ruta.nombre);
    quitarSplash();
    return;
  }

  if (store.error) {
    vistaRoot.innerHTML = `<div class="pantalla pantalla--carga">${estadoError(store.error)}</div>`;
    tabbarRoot.innerHTML = '';
    actualizarTitulo('error');
    quitarSplash();
    return;
  }

  if (!store.sesion) {
    if (ruta.nombre !== 'login') {
      redirigir('login');
      return;
    }
    vistaRoot.innerHTML = loginHTML({ tema: store.tema, red: store.red });
    tabbarRoot.innerHTML = '';
    document.body.dataset.pantalla = 'login';
    document.body.classList.add('sin-tabbar');
    actualizarTitulo('login');
    rutaPrevia = 'login';
    parametroPrevio = null;
    renderSheet();
    quitarSplash();
    window.scrollTo(0, 0);
    return;
  }

  const productor = productorActual(store);
  if (!productor) {
    cerrarSesion();
    return;
  }

  if (!ruta.nombre || ruta.nombre === 'login') {
    redirigir('lotes');
    return;
  }
  if (ruta.nombre === 'desconocida') {
    redirigir('lotes');
    return;
  }

  let html = '';
  if (ruta.nombre === 'cuenta') {
    html = cuentaHTML({
      productor,
      cuenta: cuentaDelProductor(store),
      resumen: resumenDeLotes(store),
      lotes: lotesDelProductor(store),
      tema: store.tema,
      red: store.red,
    });
  } else if (ruta.nombre === 'lotes') {
    html = lotesHTML({
      lotes: lotesFiltrados(store),
      todos: lotesDelProductor(store),
      productos: store.datos.productos,
      filtro: store.filtro,
      tema: store.tema,
      red: store.red,
    });
  } else if (ruta.nombre === 'precios') {
    html = preciosHTML({ ...preciosVigentes(store), tema: store.tema, red: store.red });
  } else if (ruta.nombre === 'anuncio') {
    html = anuncioHTML({
      productos: preciosVigentes(store).productos,
      fotos: fotosAnuncio,
      tema: store.tema,
      red: store.red,
    });
  } else if (ruta.nombre === 'lote') {
    const lote = lotePorCodigo(store, ruta.parametro);
    if (!lote || lote.productorCodigo !== productor.codigo) {
      html = pantallaNoEncontrada();
    } else {
      html = loteHTML({
        lote,
        producto: productoPorId(store, lote.productoId),
        productor: store.datos.productores.find((item) => item.codigo === lote.productorCodigo),
        tema: store.tema,
        red: store.red,
      });
    }
  } else {
    redirigir('lotes');
    return;
  }

  if (ruta.nombre !== 'anuncio') fotosAnuncio = [];
  vistaRoot.innerHTML = html;
  tabbarRoot.innerHTML = esSeccion(ruta.nombre) ? navBarHTML(ruta.nombre) : '';
  document.body.dataset.pantalla = ruta.nombre;
  document.body.classList.toggle('sin-tabbar', !esSeccion(ruta.nombre));
  actualizarTitulo(ruta.nombre);
  rutaPrevia = ruta.nombre;
  parametroPrevio = ruta.parametro;
  quitarSplash();

  if (conservarScroll && !cambioPantalla) {
    window.scrollTo(0, scrollPrevio);
  } else if (!conservarScroll) {
    window.scrollTo(0, 0);
  }
}

function renderSheet({ conservarScroll = true } = {}) {
  if (!sheetRoot) return;
  const estabaAbierto = document.body.classList.contains('panel-abierto');
  const scrollPrevio = document.querySelector('.panel-cuerpo')?.scrollTop || 0;
  if (!store.datos || !store.panel?.abierto) {
    sheetRoot.innerHTML = '';
    document.body.classList.remove('panel-abierto');
    return;
  }
  sheetRoot.innerHTML = centroHTML({
    abierto: true,
    codigo: store.panel.codigo,
    lotes: lotesParaCentro(store),
    productos: store.datos.productos,
    productores: productoresOrdenados(store),
  });
  document.body.classList.add('panel-abierto');
  if (!estabaAbierto) {
    window.setTimeout(() => {
      sheetRoot.querySelector('[data-action="cerrar-centro"]')?.focus();
    }, 30);
  } else if (conservarScroll) {
    const cuerpo = sheetRoot.querySelector('.panel-cuerpo');
    if (cuerpo) cuerpo.scrollTop = scrollPrevio;
  }
}

function actualizarRedUI() {
  document.querySelectorAll('[data-red-pill]').forEach((elemento) => {
    elemento.outerHTML = redPill(store.red);
  });
}

function toast(mensaje, tipo = 'exito') {
  if (!toastRoot) return;
  toastRoot.innerHTML = '';
  const id = `toast-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const icono = tipo === 'error' ? 'alert' : tipo === 'info' ? 'info' : 'check';
  toastRoot.insertAdjacentHTML(
    'beforeend',
    `<div class="toast toast--${tipo}" id="${id}" role="status">${icon(icono, 17)}<span>${escapeHtml(mensaje)}</span></div>`,
  );
  const elemento = document.getElementById(id);
  requestAnimationFrame(() => elemento?.classList.add('toast--visible'));
  window.setTimeout(() => {
    elemento?.classList.remove('toast--visible');
    window.setTimeout(() => elemento?.remove(), 240);
  }, 2800);
}

function limpiarErrores(form) {
  form.querySelectorAll('.field-error').forEach((p) => {
    p.hidden = true;
    p.textContent = '';
  });
  form.querySelectorAll('.campo--error').forEach((campo) => campo.classList.remove('campo--error'));
  form.querySelectorAll('.form-alert').forEach((nodo) => nodo.remove());
}

function mostrarErrores(form, errores = {}, general = '') {
  let primerCampo = null;
  for (const [campo, mensaje] of Object.entries(errores || {})) {
    const parrafo = form.querySelector(`[data-error-for="${campo}"]`);
    if (parrafo) {
      parrafo.textContent = mensaje;
      parrafo.hidden = false;
    }
    const input = form.querySelector(`[name="${campo}"]`);
    if (input) {
      input.closest('.campo')?.classList.add('campo--error');
      if (!primerCampo) primerCampo = input;
    }
  }
  if (general) form.insertAdjacentHTML('afterbegin', alerta(general, 'error'));
  primerCampo?.focus();
}

function bloquearFormulario(form) {
  form.setAttribute('aria-busy', 'true');
  form.querySelectorAll('button[type="submit"]').forEach((boton) => {
    boton.disabled = true;
  });
}

function liberarFormulario(form) {
  form.removeAttribute('aria-busy');
  if (!form.isConnected) return;
  form.querySelectorAll('button[type="submit"]').forEach((boton) => {
    boton.disabled = false;
  });
}

async function manejarLogin(form) {
  const datos = new FormData(form);
  const resultado = await iniciarSesion(datos.get('codigo'), datos.get('pin'));
  if (!resultado.ok) {
    mostrarErrores(form, resultado.errores, resultado.general);
    return;
  }
  toast(`Bienvenido, ${resultado.productor.nombre.split(' ')[0]}.`);
}

async function manejarAnuncio(form) {
  const datos = new FormData(form);
  const resultado = await crearLote({
    productoId: datos.get('productoId'),
    cantidad: datos.get('cantidad'),
    fechaPrevista: datos.get('fechaPrevista'),
    fotos: [...fotosAnuncio],
  });
  if (!resultado.ok) {
    mostrarErrores(form, resultado.errores, resultado.general);
    return;
  }
  fotosAnuncio = [];
  toast(`Lote ${resultado.lote.codigo} anunciado.`);
  navegar(`lote/${resultado.lote.codigo}`);
}

async function manejarCentro(form, id) {
  const datos = new FormData(form);
  let resultado = null;
  if (id === 'form-centro-recibir') {
    resultado = await recibirLote(datos.get('codigo'), {
      pesoBruto: datos.get('pesoBruto'),
      pesoRecipiente: datos.get('pesoRecipiente'),
    });
  } else if (id === 'form-centro-control') {
    resultado = await pasarControl(datos.get('codigo'));
  } else if (id === 'form-centro-aceptar') {
    resultado = await aceptarLote(datos.get('codigo'), { calidad: datos.get('calidad') });
  } else if (id === 'form-centro-rechazar') {
    resultado = await rechazarLote(datos.get('codigo'), { motivo: datos.get('motivo') });
  } else if (id === 'form-centro-pago') {
    resultado = await registrarPago({
      productorCodigo: datos.get('productorCodigo'),
      monto: datos.get('monto'),
      fecha: datos.get('fecha'),
      nota: datos.get('nota'),
    });
  }
  if (!resultado) return;
  if (!resultado.ok) {
    mostrarErrores(form, resultado.errores, resultado.general);
    return;
  }
  const mensajes = {
    'form-centro-recibir': 'Lote recibido y pesado.',
    'form-centro-control': 'Lote en control de calidad.',
    'form-centro-aceptar': 'Lote aceptado. Precio y calidad fijados.',
    'form-centro-rechazar': 'Lote rechazado.',
    'form-centro-pago': 'Pago registrado en la cuenta del productor.',
  };
  toast(mensajes[id] || 'Cambio guardado.');
}

async function manejarSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const id = form.id;
  if (!id || !['form-login', 'form-anuncio', 'form-centro-recibir', 'form-centro-control', 'form-centro-aceptar', 'form-centro-rechazar', 'form-centro-pago'].includes(id)) {
    return;
  }
  event.preventDefault();
  limpiarErrores(form);
  bloquearFormulario(form);
  try {
    if (id === 'form-login') await manejarLogin(form);
    else if (id === 'form-anuncio') await manejarAnuncio(form);
    else await manejarCentro(form, id);
  } catch (error) {
    console.error(error);
    form.insertAdjacentHTML('afterbegin', alerta(error?.message || 'No pudimos guardar el cambio.', 'error'));
    toast(error?.message || 'No pudimos guardar el cambio.', 'error');
  } finally {
    liberarFormulario(form);
  }
}

function actualizarFotosUI() {
  const contenedor = document.getElementById('fotos-anuncio');
  if (contenedor) contenedor.innerHTML = fotosAnuncioHTML(fotosAnuncio);
  const contador = document.getElementById('contador-fotos');
  if (contador) contador.textContent = `${fotosAnuncio.length}/${MAX_FOTOS}`;
  const errorFotos = document.querySelector('#form-anuncio [data-error-for="fotos"]');
  if (errorFotos && fotosAnuncio.length) {
    errorFotos.hidden = true;
    errorFotos.textContent = '';
  }
}

async function manejarFoto(fuente) {
  if (fotosAnuncio.length >= MAX_FOTOS) return;
  if (esNativo()) {
    try {
      const foto = await tomarFoto(fuente);
      fotosAnuncio.push(foto);
      actualizarFotosUI();
    } catch (error) {
      if (!/cancel|cancelad/i.test(error?.message || '')) {
        toast(error?.message || 'No pudimos abrir la cámara.', 'error');
      }
    }
    return;
  }
  const input = document.getElementById('foto-input');
  if (!input) return;
  if (fuente === 'camara') input.setAttribute('capture', 'environment');
  else input.removeAttribute('capture');
  input.value = '';
  input.click();
}

async function manejarArchivosFotos(input) {
  const archivos = [...(input.files || [])];
  for (const archivo of archivos) {
    if (fotosAnuncio.length >= MAX_FOTOS) break;
    if (!archivo.type.startsWith('image/')) continue;
    try {
      const dataUrl = await leerArchivoComoDataUrl(archivo);
      const comprimida = await comprimirImagen(dataUrl);
      fotosAnuncio.push(comprimida);
    } catch (error) {
      toast(error?.message || 'No pudimos leer la imagen.', 'error');
    }
  }
  input.value = '';
  actualizarFotosUI();
}

function cerrarModal() {
  if (!modalRoot) return;
  modalRoot.innerHTML = '';
  document.body.classList.remove('modal-abierto');
}

function abrirConfirmacion({ titulo, texto, etiqueta = 'Confirmar', peligro = true, accion }) {
  confirmacion = accion;
  modalRoot.innerHTML = `<div class="modal-fondo" data-action="cerrar-modal"></div>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
      <span class="modal-icono ${peligro ? 'modal-icono--peligro' : ''}">${icon(peligro ? 'alert' : 'info', 24)}</span>
      <h2 id="modal-titulo">${escapeHtml(titulo)}</h2>
      <p>${escapeHtml(texto)}</p>
      <div class="modal-acciones">
        <button class="btn btn--ghost" type="button" data-action="cerrar-modal">Cancelar</button>
        <button class="btn ${peligro ? 'btn--peligro' : 'btn--primary'}" type="button" data-action="confirmar">${escapeHtml(etiqueta)}</button>
      </div>
    </div>`;
  document.body.classList.add('modal-abierto');
  window.setTimeout(() => modalRoot.querySelector('[data-action="confirmar"]')?.focus(), 30);
}

function abrirVisor(src) {
  modalRoot.innerHTML = `<div class="modal-fondo" data-action="cerrar-modal"></div>
    <div class="visor" role="dialog" aria-modal="true" aria-label="Foto del lote">
      <img src="${escapeHtml(src)}" alt="Foto ampliada del lote" />
      <button class="visor-cerrar" type="button" data-action="cerrar-modal" aria-label="Cerrar foto">${icon('x', 22)}</button>
    </div>`;
  document.body.classList.add('modal-abierto');
}

async function manejarClick(event) {
  const objetivo = event.target.closest('[data-action]');
  if (!objetivo) return;
  const accion = objetivo.dataset.action;

  if (accion === 'tema') {
    alternarTema();
  } else if (accion === 'ver-pin') {
    const input = objetivo.parentElement.querySelector('input');
    if (!input) return;
    const mostrar = input.type === 'password';
    input.type = mostrar ? 'text' : 'password';
    objetivo.setAttribute('aria-label', mostrar ? 'Ocultar PIN' : 'Mostrar PIN');
  } else if (accion === 'filtrar') {
    setFiltro(objetivo.dataset.filtro);
  } else if (accion === 'abrir-lote') {
    navegar(`lote/${objetivo.dataset.codigo}`);
  } else if (accion === 'volver') {
    navegar('lotes');
  } else if (accion === 'abrir-centro') {
    abrirCentro(objetivo.dataset.codigo || null);
  } else if (accion === 'cerrar-centro') {
    cerrarCentro();
  } else if (accion === 'seleccionar-lote-centro') {
    seleccionarLoteCentro(objetivo.dataset.codigo || null);
  } else if (accion === 'ver-lote') {
    const codigo = objetivo.dataset.codigo;
    cerrarCentro();
    navegar(`lote/${codigo}`);
  } else if (accion === 'cancelar-lote') {
    const codigo = objetivo.dataset.codigo;
    abrirConfirmacion({
      titulo: '¿Cancelar este anuncio?',
      texto: 'El lote quedará cancelado y ya no podrá recibirse en el centro. Esta acción no se puede deshacer.',
      etiqueta: 'Sí, cancelar',
      peligro: true,
      accion: async () => {
        const resultado = await cancelarLote(codigo);
        toast(resultado.ok ? 'Anuncio cancelado.' : resultado.general || 'No se pudo cancelar.', resultado.ok ? 'exito' : 'error');
      },
    });
  } else if (accion === 'logout') {
    abrirConfirmacion({
      titulo: '¿Cerrar sesión?',
      texto: 'Tus datos y lotes se conservan en este dispositivo. Podrás volver a entrar con tu código y PIN.',
      etiqueta: 'Cerrar sesión',
      peligro: false,
      accion: async () => {
        await cerrarSesion();
        toast('Sesión cerrada.', 'info');
      },
    });
  } else if (accion === 'reset-datos') {
    abrirConfirmacion({
      titulo: '¿Restablecer los datos de prueba?',
      texto: 'Se borrarán los lotes y pagos que hayas creado y volverán los datos iniciales de demostración.',
      etiqueta: 'Restablecer',
      peligro: true,
      accion: async () => {
        await restablecerDatos();
        toast('Datos de prueba restablecidos.', 'info');
      },
    });
  } else if (accion === 'reintentar') {
    await inicializar();
  } else if (accion === 'foto') {
    await manejarFoto(objetivo.dataset.fuente || 'camara');
  } else if (accion === 'quitar-foto') {
    fotosAnuncio.splice(Number(objetivo.dataset.indice), 1);
    actualizarFotosUI();
  } else if (accion === 'ver-foto') {
    abrirVisor(objetivo.dataset.src);
  } else if (accion === 'cerrar-modal') {
    cerrarModal();
  } else if (accion === 'confirmar') {
    const accionConfirmada = confirmacion;
    cerrarModal();
    if (accionConfirmada) await accionConfirmada();
  }
}

function manejarEvento(evento) {
  if (evento.tipo === 'red') {
    actualizarRedUI();
    return;
  }
  if (evento.tipo === 'carga') {
    aplicarTema();
    render();
    return;
  }
  if (evento.tipo === 'datos') {
    render({ conservarScroll: true });
    renderSheet();
    return;
  }
  if (evento.tipo === 'panel') {
    renderSheet();
    return;
  }
  if (evento.tipo === 'filtro') {
    render({ conservarScroll: true });
    return;
  }
  if (evento.tipo === 'tema') {
    aplicarTema();
    render({ conservarScroll: true });
    renderSheet();
    return;
  }
  if (evento.tipo === 'sesion') {
    fotosAnuncio = [];
    aplicarTema();
    render();
  }
}

async function arrancar() {
  montar();
  aplicarTema();
  suscribirse(manejarEvento);

  window.addEventListener('hashchange', () => render());
  document.addEventListener('submit', manejarSubmit);
  document.addEventListener('click', manejarClick);
  document.addEventListener('change', (event) => {
    if (event.target?.id === 'foto-input') manejarArchivosFotos(event.target);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (document.body.classList.contains('modal-abierto')) cerrarModal();
      else if (store.panel?.abierto) cerrarCentro();
    }
  });

  observarRed((estado) => setRed(estado)).catch(() => {});
  registrarBotonAtras(() => {
    if (document.body.classList.contains('modal-abierto')) {
      cerrarModal();
      return;
    }
    if (store.panel?.abierto) {
      cerrarCentro();
      return;
    }
    const ruta = parsearRuta();
    if (ruta.nombre !== 'lotes') {
      navegar('lotes');
      return;
    }
    App.exitApp();
  });

  await inicializar();
  render();
  quitarSplash();
}

arrancar();
