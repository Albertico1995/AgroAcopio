import { Network } from '@capacitor/network';

export async function observarRed(alCambiar) {
  let inicial = null;
  try {
    inicial = await Network.getStatus();
  } catch {
    inicial = { connected: typeof navigator === 'undefined' ? true : navigator.onLine };
  }
  alCambiar(inicial);
  try {
    const listener = await Network.addListener('networkStatusChange', (estado) => alCambiar(estado));
    return () => listener.remove();
  } catch {
    return () => {};
  }
}
