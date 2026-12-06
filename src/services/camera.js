import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

export function esNativo() {
  return Capacitor.isNativePlatform();
}

function cargarImagen(dataUrl) {
  return new Promise((resolve, reject) => {
    const imagen = new Image();
    imagen.onload = () => resolve(imagen);
    imagen.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    imagen.src = dataUrl;
  });
}

export async function comprimirImagen(dataUrl, maxLado = 1000, calidad = 0.72) {
  if (!dataUrl || String(dataUrl).length < 12000) return dataUrl;
  const imagen = await cargarImagen(dataUrl);
  const escala = Math.min(1, maxLado / Math.max(imagen.width, imagen.height));
  const ancho = Math.max(1, Math.round(imagen.width * escala));
  const alto = Math.max(1, Math.round(imagen.height * escala));
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  ctx.drawImage(imagen, 0, 0, ancho, alto);
  return lienzo.toDataURL('image/jpeg', calidad);
}

export async function tomarFoto(origen = 'camara') {
  if (!esNativo()) {
    throw new Error('La cámara nativa se usa dentro de la app Android.');
  }
  const foto = await Camera.getPhoto({
    quality: 82,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: origen === 'galeria' ? CameraSource.Photos : CameraSource.Camera,
    promptLabelHeader: 'Foto del lote',
    promptLabelPhoto: 'Elegir de la galería',
    promptLabelPicture: 'Tomar foto',
    promptLabelCancel: 'Cancelar',
  });
  if (!foto.dataUrl) throw new Error('No se recibió la imagen de la cámara.');
  return comprimirImagen(foto.dataUrl);
}

export async function leerArchivoComoDataUrl(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result);
    lector.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    lector.readAsDataURL(archivo);
  });
}
