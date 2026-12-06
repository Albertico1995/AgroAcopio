import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

export async function registrarBotonAtras(handler) {
  if (!Capacitor.isNativePlatform()) return () => {};
  try {
    const listener = await App.addListener('backButton', handler);
    return () => listener.remove();
  } catch {
    return () => {};
  }
}
