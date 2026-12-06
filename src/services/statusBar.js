import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { StatusBar } from '@capacitor/status-bar';

export async function aplicarBarraEstado(tema, colorFondo, { iconosClaros = tema === 'oscuro', fondo = '#00000000' } = {}) {
  if (!Capacitor.isNativePlatform()) return;
  const style = iconosClaros ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
  try {
    await SystemBars.setStyle({ style, bar: SystemBarType.StatusBar });
    await SystemBars.setStyle({ style, bar: SystemBarType.NavigationBar });
    await StatusBar.setBackgroundColor({ color: fondo || colorFondo || '#00000000' });
  } catch {
    // La barra de estado es un detalle visual; no debe romper la app.
  }
}
