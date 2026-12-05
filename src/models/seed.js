import { PRODUCTOS_BASE } from './constants.js';
import { calcularPesoNeto, calcularValorLote } from './calc.js';
import { sumarDiasISO } from './rules.js';

function fechaHora(dias, hora = 9, minuto = 0) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  fecha.setHours(hora, minuto, 0, 0);
  return fecha.toISOString();
}

function evento(estado, dias, hora, actor, nota) {
  return { estado, fecha: fechaHora(dias, hora), actor, nota };
}

function loteBase(codigo, productorCodigo, productoId, cantidadEstimada, fechaPrevista, estado, historial) {
  return {
    codigo,
    productorCodigo,
    productoId,
    cantidadEstimada,
    fechaPrevista,
    estado,
    creadoEn: historial[0].fecha,
    actualizadoEn: historial[historial.length - 1].fecha,
    pesoBruto: null,
    pesoRecipiente: null,
    pesoNeto: null,
    calidad: null,
    precioKiloAplicado: null,
    factorCalidad: null,
    valor: null,
    motivoRechazo: null,
    fotos: [],
    historial,
  };
}

function conPesaje(lote, pesoBruto, pesoRecipiente) {
  return {
    ...lote,
    pesoBruto,
    pesoRecipiente,
    pesoNeto: calcularPesoNeto(pesoBruto, pesoRecipiente),
  };
}

function conAceptacion(lote, calidad, precioKiloAplicado, factorCalidad) {
  return {
    ...lote,
    calidad,
    precioKiloAplicado,
    factorCalidad,
    valor: calcularValorLote(lote.pesoNeto, precioKiloAplicado, calidad),
  };
}

export function crearEstadoInicial() {
  const productos = PRODUCTOS_BASE.map((producto, indice) => ({
    ...producto,
    actualizadoEn: fechaHora(-30 + indice, 8),
  }));

  const productores = [
    {
      codigo: 'AC-P001',
      nombre: 'María Rodríguez',
      pinHash: 'ee88da3145a723220c3662fb785424fc7c9a85d63bb355b34ef07d0aca06438d',
      telefono: '809-555-0141',
      finca: 'Finca La Esperanza',
      sector: 'Moca',
      creadoEn: fechaHora(-320, 10),
    },
    {
      codigo: 'AC-P002',
      nombre: 'José Martínez',
      pinHash: '64a5001cf73b87ec64fb96bc2186ffde7116e3422a2af4eb9887d7d3fb83cb90',
      telefono: '809-555-0286',
      finca: 'Parcela Los Almendros',
      sector: 'Salcedo',
      creadoEn: fechaHora(-280, 11),
    },
    {
      codigo: 'AC-P003',
      nombre: 'Ana Pérez',
      pinHash: '8b33dc71ef9536c7b84d0ed111fb2a06fb27535c0079905254b268a1ab8b71cb',
      telefono: '809-555-0374',
      finca: 'Finca El Caimito',
      sector: 'La Vega',
      creadoEn: fechaHora(-210, 9),
    },
    {
      codigo: 'AC-P004',
      nombre: 'Pedro López',
      pinHash: 'c7641400ebdc3ebfce15bc49ff10e95261a306153cd96382c5c9de0876cc9a01',
      telefono: '809-555-0492',
      finca: 'Finca Buena Vista',
      sector: 'San Francisco de Macorís',
      creadoEn: fechaHora(-180, 15),
    },
  ];

  const lotes = [
    loteBase('AC-0001', 'AC-P001', 'prod-tomate', 120, sumarDiasISO(2), 'anunciado', [
      evento('anunciado', -1, 8, 'productor', 'Anuncio creado desde la app.'),
    ]),
    conPesaje(
      loteBase('AC-0002', 'AC-P001', 'prod-platano', 80, sumarDiasISO(-1), 'en_control', [
        evento('anunciado', -3, 16, 'productor', 'Anuncio creado desde la app.'),
        evento('recibido', -1, 7, 'centro', 'Lote recibido en el centro.'),
        evento('en_control', -1, 8, 'centro', 'Inició la revisión de calidad.'),
      ]),
      90,
      4,
    ),
    conAceptacion(
      conPesaje(
        loteBase('AC-0003', 'AC-P001', 'prod-yuca', 60, sumarDiasISO(-5), 'aceptado', [
          evento('anunciado', -7, 10, 'productor', 'Anuncio creado desde la app.'),
          evento('recibido', -5, 7, 'centro', 'Lote recibido en el centro.'),
          evento('en_control', -5, 8, 'centro', 'Inició la revisión de calidad.'),
          evento('aceptado', -5, 9, 'centro', 'Calidad A asignada.'),
        ]),
        65,
        2,
      ),
      'A',
      30,
      1,
    ),
    conPesaje(
      loteBase('AC-0004', 'AC-P001', 'prod-mango', 40, sumarDiasISO(0), 'recibido', [
        evento('anunciado', -2, 14, 'productor', 'Anuncio creado desde la app.'),
        evento('recibido', 0, 6, 'centro', 'Lote recibido y pesado.'),
      ]),
      44.5,
      3,
    ),
    {
      ...conPesaje(
        loteBase('AC-0005', 'AC-P001', 'prod-calabaza', 30, sumarDiasISO(-4), 'rechazado', [
          evento('anunciado', -6, 9, 'productor', 'Anuncio creado desde la app.'),
          evento('recibido', -4, 7, 'centro', 'Lote recibido en el centro.'),
          evento('en_control', -4, 8, 'centro', 'Inició la revisión de calidad.'),
          evento('rechazado', -4, 10, 'centro', 'No pasó el control de calidad.'),
        ]),
        32,
        1,
      ),
      motivoRechazo: 'Producto con daño por hongos y humedad excesiva.',
    },
    loteBase('AC-0006', 'AC-P001', 'prod-tomate', 50, sumarDiasISO(-8), 'cancelado', [
      evento('anunciado', -10, 12, 'productor', 'Anuncio creado desde la app.'),
      evento('cancelado', -9, 8, 'productor', 'El productor canceló el anuncio.'),
    ]),
    conAceptacion(
      conPesaje(
        loteBase('AC-0007', 'AC-P002', 'prod-platano', 150, sumarDiasISO(-6), 'aceptado', [
          evento('anunciado', -8, 9, 'productor', 'Anuncio creado desde la app.'),
          evento('recibido', -6, 6, 'centro', 'Lote recibido en el centro.'),
          evento('en_control', -6, 7, 'centro', 'Inició la revisión de calidad.'),
          evento('aceptado', -6, 11, 'centro', 'Calidad B asignada.'),
        ]),
        160,
        4,
      ),
      'B',
      22,
      0.7,
    ),
    loteBase('AC-0008', 'AC-P002', 'prod-aji', 25, sumarDiasISO(3), 'anunciado', [
      evento('anunciado', 0, 7, 'productor', 'Anuncio creado desde la app.'),
    ]),
    conAceptacion(
      conPesaje(
        loteBase('AC-0009', 'AC-P003', 'prod-tomate', 90, sumarDiasISO(-3), 'aceptado', [
          evento('anunciado', -5, 10, 'productor', 'Anuncio creado desde la app.'),
          evento('recibido', -3, 7, 'centro', 'Lote recibido en el centro.'),
          evento('en_control', -3, 8, 'centro', 'Inició la revisión de calidad.'),
          evento('aceptado', -3, 9, 'centro', 'Calidad C asignada.'),
        ]),
        95,
        5,
      ),
      'C',
      48,
      0.4,
    ),
    conPesaje(
      loteBase('AC-0010', 'AC-P004', 'prod-yuca', 70, sumarDiasISO(-1), 'en_control', [
        evento('anunciado', -3, 8, 'productor', 'Anuncio creado desde la app.'),
        evento('recibido', -1, 7, 'centro', 'Lote recibido en el centro.'),
        evento('en_control', -1, 8, 'centro', 'Inició la revisión de calidad.'),
      ]),
      75,
      3,
    ),
    conAceptacion(
      conPesaje(
        loteBase('AC-0011', 'AC-P003', 'prod-mango', 80, sumarDiasISO(-2), 'aceptado', [
          evento('anunciado', -4, 15, 'productor', 'Anuncio creado desde la app.'),
          evento('recibido', -2, 6, 'centro', 'Lote recibido en el centro.'),
          evento('en_control', -2, 7, 'centro', 'Inició la revisión de calidad.'),
          evento('aceptado', -2, 10, 'centro', 'Calidad A asignada.'),
        ]),
        84,
        2.5,
      ),
      'A',
      65,
      1,
    ),
    loteBase('AC-0012', 'AC-P004', 'prod-limon', 45, sumarDiasISO(1), 'anunciado', [
      evento('anunciado', 0, 8, 'productor', 'Anuncio creado desde la app.'),
    ]),
    conAceptacion(
      conPesaje(
        loteBase('AC-0013', 'AC-P001', 'prod-cebolla', 100, sumarDiasISO(-9), 'aceptado', [
          evento('anunciado', -11, 9, 'productor', 'Anuncio creado desde la app.'),
          evento('recibido', -9, 7, 'centro', 'Lote recibido en el centro.'),
          evento('en_control', -9, 8, 'centro', 'Inició la revisión de calidad.'),
          evento('aceptado', -9, 9, 'centro', 'Calidad A asignada.'),
        ]),
        103,
        3,
      ),
      'A',
      38,
      1,
    ),
  ];

  const pagos = [
    {
      id: 'pago-001',
      productorCodigo: 'AC-P001',
      monto: 2000,
      fecha: fechaHora(-6, 14),
      nota: 'Pago por transferencia bancaria.',
      registradoPor: 'centro',
    },
    {
      id: 'pago-002',
      productorCodigo: 'AC-P001',
      monto: 1500,
      fecha: fechaHora(-2, 10),
      nota: 'Segundo pago parcial.',
      registradoPor: 'centro',
    },
    {
      id: 'pago-003',
      productorCodigo: 'AC-P002',
      monto: 1000,
      fecha: fechaHora(-3, 16),
      nota: 'Pago en efectivo en el centro.',
      registradoPor: 'centro',
    },
    {
      id: 'pago-004',
      productorCodigo: 'AC-P003',
      monto: 2500,
      fecha: fechaHora(-1, 11),
      nota: 'Pago por transferencia.',
      registradoPor: 'centro',
    },
  ];

  return {
    version: 1,
    creadoEn: new Date().toISOString(),
    contadorLote: 14,
    contadorPago: 5,
    productores,
    productos,
    lotes,
    pagos,
  };
}
