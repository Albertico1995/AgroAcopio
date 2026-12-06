import { CLAVES, CALIDADES, MAX_FOTOS } from '../models/constants.js';
import { crearEstadoInicial } from '../models/seed.js';
import { calcularPesoNeto, calcularValorLote } from '../models/calc.js';
import {
  accionesCentro,
  erroresVacios,
  hoyISO,
  puedeCancelar,
  transicionPermitida,
  validarAceptacion,
  validarAnuncio,
  validarCredenciales,
  validarPago,
  validarRecepcion,
  validarRechazo,
} from '../models/rules.js';
import { borrarClave, escribirJSON, leerJSON } from '../services/storage.js';
import { hashPin } from '../services/hash.js';
import { emitir } from '../services/bus.js';

export const store = {
  datos: null,
  sesion: null,
  tema: 'claro',
  cargando: true,
  error: null,
  filtro: 'todos',
  red: { connected: true, connectionType: 'unknown' },
  panel: { abierto: false, codigo: null },
};

function productorDe(codigo) {
  return store.datos?.productores.find((productor) => productor.codigo === codigo) || null;
}

export function productorActual() {
  if (!store.sesion?.productorCodigo) return null;
  return productorDe(store.sesion.productorCodigo);
}

function guardarDatos() {
  return escribirJSON(CLAVES.estado, store.datos);
}

function guardarSesion() {
  return escribirJSON(CLAVES.sesion, store.sesion || {});
}

function emitirDatos() {
  emitir({ tipo: 'datos' });
}

export function temaDelSistema() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
  }
  return 'claro';
}

export async function inicializar() {
  store.cargando = true;
  store.error = null;
  emitir({ tipo: 'carga' });
  try {
    let datos = await leerJSON(CLAVES.estado);
    if (!datos || !Array.isArray(datos.productores) || !Array.isArray(datos.productos) || !Array.isArray(datos.lotes)) {
      datos = crearEstadoInicial();
      await escribirJSON(CLAVES.estado, datos);
    }
    store.datos = datos;

    const sesion = await leerJSON(CLAVES.sesion);
    const codigoSesion = typeof sesion === 'string' ? sesion : sesion?.productorCodigo;
    store.sesion = codigoSesion && productorDe(codigoSesion) ? { productorCodigo: codigoSesion } : null;
    if (!store.sesion && sesion) await borrarClave(CLAVES.sesion);

    const temaGuardado = await leerJSON(CLAVES.tema);
    const tema = typeof temaGuardado === 'string' ? temaGuardado : temaGuardado?.tema;
    store.tema = tema === 'oscuro' || tema === 'claro' ? tema : temaDelSistema();
    store.cargando = false;
  } catch (error) {
    store.error = error?.message || 'No se pudieron cargar los datos del dispositivo.';
    store.cargando = false;
  }
  emitir({ tipo: 'carga' });
}

export async function iniciarSesion(codigo, pin) {
  const codigoLimpio = String(codigo || '').trim().toUpperCase();
  const pinLimpio = String(pin || '').trim();
  const erroresFormato = validarCredenciales(codigoLimpio, pinLimpio);
  if (!erroresVacios(erroresFormato)) return { ok: false, errores: erroresFormato };

  const productor = productorDe(codigoLimpio);
  if (!productor) {
    return { ok: false, errores: { codigo: 'No existe un productor con ese código.' } };
  }

  let hash = '';
  try {
    hash = await hashPin(codigoLimpio, pinLimpio);
  } catch (error) {
    return { ok: false, general: error.message };
  }

  if (hash !== productor.pinHash) {
    return { ok: false, errores: { pin: 'El PIN no coincide. Intenta de nuevo.' } };
  }

  store.sesion = { productorCodigo: productor.codigo };
  await guardarSesion();
  emitir({ tipo: 'sesion' });
  return { ok: true, productor };
}

export async function cerrarSesion() {
  store.sesion = null;
  store.panel = { abierto: false, codigo: null };
  await borrarClave(CLAVES.sesion);
  emitir({ tipo: 'sesion' });
}

export async function cambiarTema(tema) {
  store.tema = tema === 'oscuro' ? 'oscuro' : 'claro';
  await escribirJSON(CLAVES.tema, store.tema);
  emitir({ tipo: 'tema' });
}

export async function alternarTema() {
  return cambiarTema(store.tema === 'oscuro' ? 'claro' : 'oscuro');
}

export function setRed(estado) {
  store.red = {
    connected: estado?.connected !== false,
    connectionType: estado?.connectionType || 'unknown',
  };
  emitir({ tipo: 'red' });
}

export function setFiltro(filtro) {
  store.filtro = filtro || 'todos';
  emitir({ tipo: 'filtro' });
}

export async function crearLote({ productoId, cantidad, fechaPrevista, fotos }) {
  const productor = productorActual();
  if (!productor) return { ok: false, general: 'Tu sesión terminó. Vuelve a entrar.' };

  const errores = validarAnuncio({ productoId, cantidad, fechaPrevista, fotos }, store.datos.productos);
  if (!erroresVacios(errores)) return { ok: false, errores };

  const producto = store.datos.productos.find((item) => item.id === productoId);
  if (!producto) return { ok: false, errores: { productoId: 'El producto seleccionado no existe.' } };

  const numero = String(store.datos.contadorLote).padStart(4, '0');
  const codigo = `AC-${numero}`;
  const fecha = new Date().toISOString();
  const lote = {
    codigo,
    productorCodigo: productor.codigo,
    productoId,
    cantidadEstimada: Math.round(Number(cantidad) * 100) / 100,
    fechaPrevista,
    estado: 'anunciado',
    creadoEn: fecha,
    actualizadoEn: fecha,
    pesoBruto: null,
    pesoRecipiente: null,
    pesoNeto: null,
    calidad: null,
    precioKiloAplicado: null,
    factorCalidad: null,
    valor: null,
    motivoRechazo: null,
    fotos: Array.isArray(fotos) ? [...fotos].slice(0, MAX_FOTOS) : [],
    historial: [
      {
        estado: 'anunciado',
        fecha,
        actor: 'productor',
        nota: `Anuncio de ${producto.nombre} por ${Number(cantidad)} kg estimados.`,
      },
    ],
  };

  store.datos.contadorLote += 1;
  store.datos.lotes.unshift(lote);
  await guardarDatos();
  emitirDatos();
  return { ok: true, lote };
}

export async function cancelarLote(codigo) {
  const lote = store.datos?.lotes.find((item) => item.codigo === codigo);
  const productor = productorActual();
  if (!lote || !productor || lote.productorCodigo !== productor.codigo) {
    return { ok: false, general: 'No encontramos ese lote en tu cuenta.' };
  }
  if (!puedeCancelar(lote.estado)) {
    return { ok: false, general: 'El lote ya no se puede cancelar.' };
  }
  const fecha = new Date().toISOString();
  lote.estado = 'cancelado';
  lote.actualizadoEn = fecha;
  lote.historial.push({
    estado: 'cancelado',
    fecha,
    actor: 'productor',
    nota: 'El productor canceló el anuncio antes de llegar al centro.',
  });
  await guardarDatos();
  emitirDatos();
  return { ok: true, lote };
}

function loteParaCentro(codigo) {
  return store.datos?.lotes.find((item) => item.codigo === codigo) || null;
}

export async function recibirLote(codigo, datos) {
  const lote = loteParaCentro(codigo);
  if (!lote) return { ok: false, general: 'Ese lote no existe.' };
  if (!transicionPermitida(lote.estado, 'recibido')) {
    return { ok: false, general: 'Ese lote no está en etapa de anunciado.' };
  }
  const errores = validarRecepcion(datos);
  if (!erroresVacios(errores)) return { ok: false, errores };

  const fecha = new Date().toISOString();
  const pesoBruto = Number(datos.pesoBruto);
  const pesoRecipiente = Number(datos.pesoRecipiente);
  lote.pesoBruto = pesoBruto;
  lote.pesoRecipiente = pesoRecipiente;
  lote.pesoNeto = calcularPesoNeto(pesoBruto, pesoRecipiente);
  lote.estado = 'recibido';
  lote.actualizadoEn = fecha;
  lote.historial.push({
    estado: 'recibido',
    fecha,
    actor: 'centro',
    nota: `Recibido: ${pesoBruto} kg brutos menos ${pesoRecipiente} kg de recipiente.`,
  });
  await guardarDatos();
  emitirDatos();
  return { ok: true, lote };
}

export async function pasarControl(codigo) {
  const lote = loteParaCentro(codigo);
  if (!lote) return { ok: false, general: 'Ese lote no existe.' };
  if (!transicionPermitida(lote.estado, 'en_control')) {
    return { ok: false, general: 'Ese lote no está recibido.' };
  }
  const fecha = new Date().toISOString();
  lote.estado = 'en_control';
  lote.actualizadoEn = fecha;
  lote.historial.push({
    estado: 'en_control',
    fecha,
    actor: 'centro',
    nota: 'El personal inició la revisión de calidad.',
  });
  await guardarDatos();
  emitirDatos();
  return { ok: true, lote };
}

export async function aceptarLote(codigo, { calidad }) {
  const lote = loteParaCentro(codigo);
  if (!lote) return { ok: false, general: 'Ese lote no existe.' };
  if (!transicionPermitida(lote.estado, 'aceptado')) {
    return { ok: false, general: 'Ese lote no está en control.' };
  }
  const errores = validarAceptacion({ calidad });
  if (!erroresVacios(errores)) return { ok: false, errores };
  const producto = store.datos.productos.find((item) => item.id === lote.productoId);
  if (!producto) return { ok: false, general: 'El producto del lote no está disponible.' };

  const fecha = new Date().toISOString();
  const factor = CALIDADES[calidad].factor;
  const precio = Number(producto.precioKilo);
  const valor = calcularValorLote(lote.pesoNeto, precio, calidad);
  lote.calidad = calidad;
  lote.precioKiloAplicado = precio;
  lote.factorCalidad = factor;
  lote.valor = valor;
  lote.estado = 'aceptado';
  lote.actualizadoEn = fecha;
  lote.historial.push({
    estado: 'aceptado',
    fecha,
    actor: 'centro',
    nota: `Calidad ${calidad}. Precio fijado en RD$ ${precio.toFixed(2)}/kg y valor calculado.`,
  });
  await guardarDatos();
  emitirDatos();
  return { ok: true, lote, resumen: accionesCentro(lote.estado) };
}

export async function rechazarLote(codigo, { motivo }) {
  const lote = loteParaCentro(codigo);
  if (!lote) return { ok: false, general: 'Ese lote no existe.' };
  if (!transicionPermitida(lote.estado, 'rechazado')) {
    return { ok: false, general: 'Ese lote no está en control.' };
  }
  const errores = validarRechazo({ motivo });
  if (!erroresVacios(errores)) return { ok: false, errores };

  const fecha = new Date().toISOString();
  lote.estado = 'rechazado';
  lote.motivoRechazo = String(motivo).trim();
  lote.actualizadoEn = fecha;
  lote.historial.push({
    estado: 'rechazado',
    fecha,
    actor: 'centro',
    nota: `Rechazado: ${lote.motivoRechazo}`,
  });
  await guardarDatos();
  emitirDatos();
  return { ok: true, lote };
}

export async function registrarPago({ productorCodigo, monto, fecha, nota }) {
  const errores = validarPago({ productorCodigo, monto, fecha });
  if (!erroresVacios(errores)) return { ok: false, errores };
  if (!productorDe(productorCodigo)) return { ok: false, general: 'Ese productor no existe.' };

  const numero = String(store.datos.contadorPago).padStart(3, '0');
  const pago = {
    id: `pago-${numero}`,
    productorCodigo,
    monto: Math.round(Number(monto) * 100) / 100,
    fecha: new Date(`${fecha}T12:00:00`).toISOString(),
    nota: String(nota || '').trim() || 'Pago registrado por el centro.',
    registradoPor: 'centro',
  };
  store.datos.contadorPago += 1;
  store.datos.pagos.unshift(pago);
  await guardarDatos();
  emitirDatos();
  return { ok: true, pago };
}

export function abrirCentro(codigo = null) {
  store.panel = { abierto: true, codigo: codigo || store.panel.codigo || null };
  emitir({ tipo: 'panel' });
}

export function seleccionarLoteCentro(codigo) {
  store.panel = { abierto: true, codigo: codigo || null };
  emitir({ tipo: 'panel' });
}

export function cerrarCentro() {
  store.panel = { ...store.panel, abierto: false };
  emitir({ tipo: 'panel' });
}

export async function restablecerDatos() {
  store.datos = crearEstadoInicial();
  store.sesion = null;
  store.panel = { abierto: false, codigo: null };
  store.filtro = 'todos';
  await escribirJSON(CLAVES.estado, store.datos);
  await borrarClave(CLAVES.sesion);
  emitir({ tipo: 'datos' });
  emitir({ tipo: 'sesion' });
}

export function sugerirFecha() {
  return hoyISO();
}
