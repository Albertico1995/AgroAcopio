import { CALIDADES } from './constants.js';

export function redondear2(valor) {
  return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
}

export function calcularPesoNeto(pesoBruto, pesoRecipiente) {
  const bruto = Number(pesoBruto);
  const recipiente = Number(pesoRecipiente);
  if (!Number.isFinite(bruto) || !Number.isFinite(recipiente)) return 0;
  return redondear2(Math.max(0, bruto - recipiente));
}

export function factorCalidad(calidad) {
  return CALIDADES[calidad]?.factor ?? 0;
}

export function calcularValorLote(pesoNeto, precioKilo, calidad) {
  const peso = Number(pesoNeto);
  const precio = Number(precioKilo);
  const factor = factorCalidad(calidad);
  if (!Number.isFinite(peso) || !Number.isFinite(precio) || !factor) return 0;
  return redondear2(peso * precio * factor);
}

export function lotesDeProductor(estado, productorCodigo) {
  return estado.lotes.filter((lote) => lote.productorCodigo === productorCodigo);
}

export function pagosDeProductor(estado, productorCodigo) {
  return estado.pagos.filter((pago) => pago.productorCodigo === productorCodigo);
}

export function resumenCuenta(estado, productorCodigo) {
  const lotes = lotesDeProductor(estado, productorCodigo);
  const pagos = pagosDeProductor(estado, productorCodigo);
  const aceptados = lotes.filter((lote) => lote.estado === 'aceptado');
  const totalAcreditado = redondear2(aceptados.reduce((total, lote) => total + Number(lote.valor || 0), 0));
  const totalPagado = redondear2(pagos.reduce((total, pago) => total + Number(pago.monto || 0), 0));
  return {
    totalAcreditado,
    totalPagado,
    saldoPendiente: redondear2(totalAcreditado - totalPagado),
    lotesAceptados: aceptados.length,
    lotesAbiertos: lotes.filter((lote) => ['anunciado', 'recibido', 'en_control'].includes(lote.estado)).length,
    pagos: [...pagos].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)),
  };
}

export function resumenLotes(lotes) {
  const conteo = { total: lotes.length, anunciado: 0, recibido: 0, en_control: 0, aceptado: 0, rechazado: 0, cancelado: 0 };
  for (const lote of lotes) {
    if (conteo[lote.estado] !== undefined) conteo[lote.estado] += 1;
  }
  return conteo;
}
