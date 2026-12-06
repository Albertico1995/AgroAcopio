import { CALIDADES, ESTADOS, ESTADOS_ABIERTOS } from '../models/constants.js';
import { resumenCuenta, resumenLotes } from '../models/calc.js';

export function productorActual(state) {
  if (!state.sesion?.productorCodigo) return null;
  return state.datos?.productores.find((productor) => productor.codigo === state.sesion.productorCodigo) || null;
}

export function productoPorId(state, id) {
  return state.datos?.productos.find((producto) => producto.id === id) || null;
}

export function lotePorCodigo(state, codigo) {
  return state.datos?.lotes.find((lote) => lote.codigo === codigo) || null;
}

export function lotesDelProductor(state) {
  const productor = productorActual(state);
  if (!productor) return [];
  return state.datos.lotes
    .filter((lote) => lote.productorCodigo === productor.codigo)
    .sort((a, b) => new Date(b.creadoEn) - new Date(a.creadoEn));
}

export function lotesFiltrados(state) {
  const lotes = lotesDelProductor(state);
  if (state.filtro === 'todos') return lotes;
  return lotes.filter((lote) => lote.estado === state.filtro);
}

export function cuentaDelProductor(state) {
  const productor = productorActual(state);
  if (!productor) return null;
  return { productor, ...resumenCuenta(state.datos, productor.codigo) };
}

export function resumenDeLotes(state) {
  return resumenLotes(lotesDelProductor(state));
}

export function preciosVigentes(state) {
  return {
    productos: [...(state.datos?.productos || [])].sort((a, b) => a.nombre.localeCompare(b.nombre)),
    calidades: CALIDADES,
  };
}

export function lotesAbiertos(state) {
  return (state.datos?.lotes || [])
    .filter((lote) => ESTADOS_ABIERTOS.includes(lote.estado))
    .sort((a, b) => new Date(b.actualizadoEn) - new Date(a.actualizadoEn));
}

export function lotesParaCentro(state) {
  return (state.datos?.lotes || [])
    .slice()
    .sort((a, b) => {
      const abiertos = ESTADOS_ABIERTOS.includes(b.estado) - ESTADOS_ABIERTOS.includes(a.estado);
      if (abiertos !== 0) return abiertos;
      return new Date(b.actualizadoEn) - new Date(a.actualizadoEn);
    });
}

export function estadoInfo(estado) {
  return ESTADOS[estado] || ESTADOS.anunciado;
}

export function productoresOrdenados(state) {
  return [...(state.datos?.productores || [])].sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export function historialDeProductor(state) {
  const productor = productorActual(state);
  if (!productor) return [];
  return state.datos.pagos
    .filter((pago) => pago.productorCodigo === productor.codigo)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}
