# AgroAcopio

Aplicación móvil offline para productores agrícolas: anuncia cosechas, sigue la recepción y el control de calidad, y consulta pagos desde un solo lugar.

Proyecto final de **Programación Móvil con Capacitor**. La app funciona sin backend y guarda toda la información en el dispositivo.

## Funcionalidades

- Inicio de sesión con código de productor y PIN de 4 dígitos.
- Panel de cuenta con saldo pendiente, acreditado, pagado y resumen de lotes.
- Listado y filtrado de lotes por estado.
- Detalle completo de cada lote: pesos, calidad, valor, historial y liquidación.
- Anuncio de nueva entrega con producto, cantidad estimada, fecha y hasta 3 fotos.
- Simulador del centro: recibir, poner en control, aceptar con calidad A/B/C, rechazar o cancelar.
- Actualización en vivo de la vista del productor desde el simulador.
- Precios por producto y precio congelado al aceptar un lote.
- Registro de pagos y cálculo automático del saldo.
- Tema claro/oscuro persistente.
- Indicador de conexión informativo; la app sigue operativa sin internet.
- Persistencia de sesión y datos entre cierres y reinicios.

## Cuentas de prueba

| Código | PIN | Productor |
| --- | --- | --- |
| `AC-P001` | `1234` | María Rodríguez |
| `AC-P002` | `2345` | José Martínez |
| `AC-P003` | `3456` | Ana Pérez |
| `AC-P004` | `4567` | Pedro López |

## Reglas de negocio principales

- Estados: `anunciado → recibido → en_control → aceptado | rechazado`.
- Un lote `anunciado` también puede pasar a `cancelado`.
- Calidad: A = 100 %, B = 70 %, C = 40 %.
- Peso neto = peso bruto − peso del recipiente.
- Valor del lote = peso neto × precio vigente × factor de calidad.
- Al aceptar, el precio del producto se copia al lote y no cambia aunque el precio del centro se actualice después.
- Saldo pendiente = total aceptado − total pagado.

## Tecnologías

- Vite + JavaScript modular.
- Capacitor 8 para Android.
- Preferences para persistencia nativa con respaldo en `localStorage`.
- Camera, Network, App y SystemBars/StatusBar de Capacitor.
- CSS responsive, mobile-first, con temas claro y oscuro.
- Puppeteer para comprobaciones funcionales y capturas web.

## Arquitectura

```text
src/
  models/      constantes, cálculos, reglas y datos iniciales
  services/    almacenamiento, hash, cámara, red, ciclo de vida, barras del sistema
  viewmodels/  estado, acciones, sesión, tema y selectores
  views/       pantallas, componentes, iconos y utilidades de UI
  router.js    rutas hash
  main.js      arranque, render, eventos, modales y toasts
```

La lógica de negocio no depende del DOM. Las pantallas consumen selectores y acciones del store.

## Desarrollo web

```powershell
npm install
npm run dev
```

Compilar para producción:

```powershell
npm run build
```

Comprobar flujos, persistencia, responsive y consola:

```powershell
npm run check
```

La última ejecución completó **51 comprobaciones correctas** y generó las capturas web en `capturas/`.

## Android

Requisitos:

- JDK de Android Studio en `C:\Program Files\Android\Android Studio\jbr`.
- SDK de Android en `C:\Users\Yerandy\AppData\Local\Android\Sdk`.
- `android/local.properties` con `sdk.dir` apuntando al SDK.

Sincronizar y compilar:

```powershell
npm run build
npx cap sync android

cd android
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
.\gradlew.bat assembleDebug
```

Instalar en un emulador o dispositivo conectado:

```powershell
.\gradlew.bat installDebug
```

APK generado:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Instalación directa:

```powershell
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

## Capturas

Capturas web automatizadas:

- `capturas/01-login-claro.png`
- `capturas/02-login-oscuro.png`
- `capturas/03-login-error.png`
- `capturas/04-cuenta.png`
- `capturas/05-cuenta-oscuro.png`
- `capturas/06-lotes.png`
- `capturas/07-detalle-anunciado.png`
- `capturas/08-simulador-recibido.png`
- `capturas/09-simulador-aceptado.png`
- `capturas/10-detalle-aceptado.png`
- `capturas/11-anuncio.png`
- `capturas/12-detalle-cancelado.png`
- `capturas/13-precios.png`
- `capturas/14-cuenta-pago.png`
- `capturas/15-login-restablecido.png`

Capturas Android reales:

- `capturas/android-01-login.png`
- `capturas/android-02-lotes.png`
- `capturas/android-03-cuenta.png`
- `capturas/android-04-detalle.png`
- `capturas/android-05-simulador.png`
- `capturas/android-06-aceptado.png`
- `capturas/android-07-detalle-aceptado.png`
- `capturas/android-08-precios.png`
- `capturas/android-09-anuncio.png`
- `capturas/android-10-anuncio-foto.png`
- `capturas/android-11-persistencia.png`
- `capturas/android-12-oscuro.png`
- `capturas/android-13-final.png`

## App ID

App ID definitivo del proyecto:

```text
com.albertoperez.agroacopio
```

Está configurado en `capacitor.config.json`, `android/app/build.gradle` (`namespace` y `applicationId`), `strings.xml` y el paquete de `MainActivity.java`.

## Notas de verificación

- Login, navegación, filtros, simulador, aceptación en vivo, persistencia, fotos desde galería y tema oscuro fueron verificados en el emulador Android.
- El APK final es de depuración, adecuado para instalar y evaluar el proyecto.
- La barra de estado usa `SystemBars` de Capacitor con respaldo para WebViews antiguos; en el emulador de verificación se usó navegación por gestos y la barra superior mantiene el verde de marca.
