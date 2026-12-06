import { Preferences } from '@capacitor/preferences';

function localStorageDisponible() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

export async function leerJSON(clave, porDefecto = null) {
  try {
    const { value } = await Preferences.get({ key: clave });
    if (value !== null && value !== undefined) return JSON.parse(value);
  } catch {
    // Preferences puede no estar disponible en algún entorno de prueba.
  }
  if (localStorageDisponible()) {
    try {
      const valor = window.localStorage.getItem(clave);
      return valor ? JSON.parse(valor) : porDefecto;
    } catch {
      return porDefecto;
    }
  }
  return porDefecto;
}

export async function escribirJSON(clave, valor) {
  const texto = JSON.stringify(valor);
  try {
    await Preferences.set({ key: clave, value: texto });
  } catch {
    // Continúa con el respaldo local.
  }
  if (localStorageDisponible()) {
    try {
      window.localStorage.setItem(clave, texto);
    } catch {
      // El respaldo es best-effort.
    }
  }
}

export async function borrarClave(clave) {
  try {
    await Preferences.remove({ key: clave });
  } catch {
    // Sin problema: se limpia también el respaldo.
  }
  if (localStorageDisponible()) {
    try {
      window.localStorage.removeItem(clave);
    } catch {
      // Ignorar.
    }
  }
}
