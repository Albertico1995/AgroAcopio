export const APP = {
  nombre: 'AgroAcopio',
  descripcion: 'Entregas, calidad y pagos de tu cosecha',
};

export const CLAVES = {
  estado: 'agroacopio.estado.v1',
  sesion: 'agroacopio.sesion.v1',
  tema: 'agroacopio.tema.v1',
};

export const ESTADOS = {
  anunciado: {
    id: 'anunciado',
    etiqueta: 'Anunciado',
    descripcion: 'El productor anunció la entrega. Aún no llega al centro.',
    icono: 'megaphone',
    tono: 'info',
  },
  recibido: {
    id: 'recibido',
    etiqueta: 'Recibido',
    descripcion: 'El lote llegó al centro y fue pesado.',
    icono: 'scale',
    tono: 'warning',
  },
  en_control: {
    id: 'en_control',
    etiqueta: 'En control',
    descripcion: 'El personal revisa la calidad del producto.',
    icono: 'search',
    tono: 'warning',
  },
  aceptado: {
    id: 'aceptado',
    etiqueta: 'Aceptado',
    descripcion: 'El lote pasó el control y será pagado.',
    icono: 'check',
    tono: 'success',
  },
  rechazado: {
    id: 'rechazado',
    etiqueta: 'Rechazado',
    descripcion: 'El lote no pasó el control de calidad.',
    icono: 'x',
    tono: 'danger',
  },
  cancelado: {
    id: 'cancelado',
    etiqueta: 'Cancelado',
    descripcion: 'El productor canceló el anuncio antes de llegar.',
    icono: 'ban',
    tono: 'muted',
  },
};

export const ORDEN_ESTADOS = ['anunciado', 'recibido', 'en_control', 'aceptado', 'rechazado', 'cancelado'];

export const ESTADOS_ABIERTOS = ['anunciado', 'recibido', 'en_control'];

export const ESTADOS_TERMINALES = ['aceptado', 'rechazado', 'cancelado'];

export const TRANSICIONES = [
  { desde: 'anunciado', hacia: 'recibido', actor: 'centro', accion: 'Recibir lote' },
  { desde: 'recibido', hacia: 'en_control', actor: 'centro', accion: 'Pasar a control' },
  { desde: 'en_control', hacia: 'aceptado', actor: 'centro', accion: 'Aceptar lote' },
  { desde: 'en_control', hacia: 'rechazado', actor: 'centro', accion: 'Rechazar lote' },
  { desde: 'anunciado', hacia: 'cancelado', actor: 'productor', accion: 'Cancelar anuncio' },
];

export const CALIDADES = {
  A: { id: 'A', factor: 1, etiqueta: 'Calidad A', descripcion: 'Paga el 100 % del precio' },
  B: { id: 'B', factor: 0.7, etiqueta: 'Calidad B', descripcion: 'Paga el 70 % del precio' },
  C: { id: 'C', factor: 0.4, etiqueta: 'Calidad C', descripcion: 'Paga el 40 % del precio' },
};

export const PRODUCTOS_BASE = [
  { id: 'prod-tomate', codigo: 'TOM', nombre: 'Tomate', precioKilo: 48, color: '#dc2626' },
  { id: 'prod-platano', codigo: 'PLA', nombre: 'Plátano', precioKilo: 22, color: '#ca8a04' },
  { id: 'prod-yuca', codigo: 'YUC', nombre: 'Yuca', precioKilo: 30, color: '#a16207' },
  { id: 'prod-mango', codigo: 'MAN', nombre: 'Mango', precioKilo: 65, color: '#ea580c' },
  { id: 'prod-calabaza', codigo: 'CAL', nombre: 'Calabaza', precioKilo: 18, color: '#d97706' },
  { id: 'prod-aji', codigo: 'AJI', nombre: 'Ají', precioKilo: 80, color: '#16a34a' },
  { id: 'prod-cebolla', codigo: 'CEB', nombre: 'Cebolla', precioKilo: 38, color: '#9333ea' },
  { id: 'prod-limon', codigo: 'LIM', nombre: 'Limón', precioKilo: 45, color: '#65a30d' },
];

export const MAX_FOTOS = 3;

export const RUTAS = {
  login: '#/login',
  cuenta: '#/cuenta',
  lotes: '#/lotes',
  precios: '#/precios',
  anuncio: '#/anuncio',
  detalle: (codigo) => `#/lote/${codigo}`,
};
