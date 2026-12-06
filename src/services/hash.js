function aHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPin(codigo, pin) {
  const texto = `${String(codigo).trim().toUpperCase()}:${String(pin).trim()}`;
  if (!globalThis.crypto?.subtle) {
    throw new Error('Este dispositivo no permite validar el PIN de forma segura.');
  }
  const datos = new TextEncoder().encode(texto);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', datos);
  return aHex(digest);
}
