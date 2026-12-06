const oyentes = new Set();

export function suscribirse(handler) {
  oyentes.add(handler);
  return () => oyentes.delete(handler);
}

export function emitir(detalle = {}) {
  for (const handler of [...oyentes]) {
    try {
      handler(detalle);
    } catch (error) {
      console.error('Error en suscriptor de datos', error);
    }
  }
}
