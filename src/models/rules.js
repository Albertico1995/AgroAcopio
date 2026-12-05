import { CALIDADES, MAX_FOTOS, TRANSICIONES } from './constants.js';

export function dosDigitos(valor) {
  return String(valor).padStart(2, '0');
}

export function fechaLocalISO(fecha = new Date()) {
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
}

export function hoyISO() {
  return fechaLocalISO(new Date());
}

export function sumarDiasISO(dias, base = new Date()) {
  const fecha = new Date(base);
  fecha.setDate(fecha.getDate() + Number(dias));
  return fechaLocalISO(fecha);
}

export function sumarDiasFecha(fechaISO, dias) {
  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  fecha.setDate(fecha.getDate() + Number(dias));
  return fechaLocalISO(fecha);
}

export function esFechaISO(valor) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(valor || ''));
}

export function fechaNoPasada(fechaISO, hoy = hoyISO()) {
  return esFechaISO(fechaISO) && fechaISO >= hoy;
}

export function validarCredenciales(codigo, pin) {
  const errores = {};
  if (!codigo || !codigo.trim()) {
    errores.codigo = 'Escribe tu código de productor.';
  } else if (!/^[A-Za-z0-9-]{3,20}$/.test(codigo.trim())) {
    errores.codigo = 'El código tiene un formato inválido.';
  }
  if (!pin) {
    errores.pin = 'Escribe tu PIN de 4 dígitos.';
  } else if (!/^\d{4}$/.test(pin)) {
    errores.pin = 'El PIN debe tener exactamente 4 dígitos.';
  }
  return errores;
}

export function validarAnuncio({ productoId, cantidad, fechaPrevista, fotos }, productos) {
  const errores = {};
  const producto = productos.find((item) => item.id === productoId);
  if (!producto) errores.productoId = 'Selecciona el producto que vas a entregar.';
  const cantidadNum = Number(cantidad);
  if (!String(cantidad ?? '').trim()) {
    errores.cantidad = 'Indica la cantidad estimada.';
  } else if (!Number.isFinite(cantidadNum) || cantidadNum <= 0) {
    errores.cantidad = 'La cantidad debe ser mayor que cero.';
  } else if (cantidadNum > 50000) {
    errores.cantidad = 'La cantidad estimada parece demasiado alta.';
  }
  if (!fechaPrevista) {
    errores.fechaPrevista = 'Selecciona la fecha prevista de llegada.';
  } else if (!esFechaISO(fechaPrevista)) {
    errores.fechaPrevista = 'La fecha no es válida.';
  } else if (!fechaNoPasada(fechaPrevista)) {
    errores.fechaPrevista = 'La fecha no puede ser anterior a hoy.';
  }
  if (Array.isArray(fotos) && fotos.length > MAX_FOTOS) {
    errores.fotos = `Puedes adjuntar hasta ${MAX_FOTOS} fotos.`;
  }
  return errores;
}

export function validarRecepcion({ pesoBruto, pesoRecipiente }) {
  const errores = {};
  const bruto = Number(pesoBruto);
  const recipiente = Number(pesoRecipiente);
  if (!String(pesoBruto ?? '').trim()) {
    errores.pesoBruto = 'Registra el peso bruto.';
  } else if (!Number.isFinite(bruto) || bruto <= 0) {
    errores.pesoBruto = 'El peso bruto debe ser mayor que cero.';
  }
  if (!String(pesoRecipiente ?? '').trim()) {
    errores.pesoRecipiente = 'Registra el peso del recipiente.';
  } else if (!Number.isFinite(recipiente) || recipiente < 0) {
    errores.pesoRecipiente = 'El peso del recipiente no puede ser negativo.';
  } else if (Number.isFinite(bruto) && recipiente >= bruto) {
    errores.pesoRecipiente = 'El recipiente debe pesar menos que el lote.';
  }
  return errores;
}

export function validarAceptacion({ calidad }) {
  const errores = {};
  if (!CALIDADES[calidad]) errores.calidad = 'Selecciona la calidad del lote.';
  return errores;
}

export function validarRechazo({ motivo }) {
  const errores = {};
  if (!String(motivo || '').trim()) errores.motivo = 'Escribe el motivo del rechazo.';
  else if (String(motivo).trim().length < 5) errores.motivo = 'Describe el motivo con un poco más de detalle.';
  return errores;
}

export function validarPago({ productorCodigo, monto, fecha }) {
  const errores = {};
  if (!productorCodigo) errores.productorCodigo = 'Selecciona el productor.';
  const montoNum = Number(monto);
  if (!String(monto ?? '').trim()) errores.monto = 'Escribe el monto del pago.';
  else if (!Number.isFinite(montoNum) || montoNum <= 0) errores.monto = 'El monto debe ser mayor que cero.';
  if (!fecha) errores.fecha = 'Selecciona la fecha del pago.';
  else if (!esFechaISO(fecha)) errores.fecha = 'La fecha no es válida.';
  else if (fecha > hoyISO()) errores.fecha = 'La fecha del pago no puede ser futura.';
  return errores;
}

export function transicionPermitida(desde, hacia) {
  return TRANSICIONES.some((item) => item.desde === desde && item.hacia === hacia);
}

export function accionesCentro(estado) {
  return TRANSICIONES.filter((item) => item.actor === 'centro' && item.desde === estado).map((item) => item.hacia);
}

export function puedeCancelar(estado) {
  return estado === 'anunciado';
}

export function erroresVacios(errores) {
  return Object.keys(errores).length === 0;
}
