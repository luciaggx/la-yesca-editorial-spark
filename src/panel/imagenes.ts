import { CARPETA_FOTOS, type TakeAway } from "@/data/takeaway";
import type { CambioArchivo } from "./github";

/* Fotos que se suben desde el panel: se reducen en el navegador antes de subirlas,
   porque las del móvil pesan varios MB y la web solo necesita unos 1200 px. */

const LADO_MAXIMO = 1200;
const CALIDAD = 0.82;

export interface ImagenNueva {
  base64?: string;   /* contenido JPEG listo para subir; se vacía una vez publicado */
  url: string;       /* vista previa en el panel mientras la web aún no la tiene */
}

const cargar = (archivo: File) =>
  new Promise<HTMLImageElement>((ok, mal) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error("no se pudo leer")); };
    img.src = url;
  });

const aBase64 = (blob: Blob) =>
  new Promise<string>((ok, mal) => {
    const lector = new FileReader();
    lector.onload = () => ok(String(lector.result).split(",")[1] ?? "");
    lector.onerror = () => mal(lector.error);
    lector.readAsDataURL(blob);
  });

/* Reduce la foto a JPEG de como mucho 1200 px por el lado largo */
export const prepararImagen = async (archivo: File): Promise<Required<ImagenNueva>> => {
  let img: HTMLImageElement;
  try {
    img = await cargar(archivo);
  } catch {
    throw new Error(`No se ha podido abrir «${archivo.name}». Prueba con una foto en JPG o PNG.`);
  }
  const escala = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(img.naturalWidth * escala);
  lienzo.height = Math.round(img.naturalHeight * escala);
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#fff"; /* las PNG con fondo transparente quedan sobre blanco */
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", CALIDAD));
  if (!blob) throw new Error(`No se ha podido preparar «${archivo.name}».`);
  return { base64: await aBase64(blob), url: URL.createObjectURL(blob) };
};

/* Nombre de archivo nuevo y único dentro de public/takeaway/ */
export const rutaNueva = () =>
  `${CARPETA_FOTOS}foto-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}.jpg`;

/* Solo se suben o borran archivos de la carpeta del Take Away, nunca otra cosa del repositorio */
export const esRutaDeFoto = (archivo: string) =>
  archivo.startsWith(CARPETA_FOTOS) && /^[\w/.-]+\.(jpe?g|png|webp)$/i.test(archivo) && !archivo.includes("..");

/* Propone un nombre a partir del archivo ("tarta-de-queso.jpg" → "Tarta de queso");
   los nombres que pone la cámara (IMG_1234, WhatsApp Image…) no dicen nada, así que se dejan en blanco */
export const nombreSugerido = (archivo: string) => {
  const base = archivo.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  if (!base || /^(img|dsc|pxl|photo|foto|image|imagen|whatsapp|screenshot|captura)\b/i.test(base) || /\d{3,}/.test(base)) return "";
  return base.charAt(0).toUpperCase() + base.slice(1);
};

/* Imágenes del Take Away que hay que subir (las nuevas que siguen en la lista)
   y borrar del repositorio (las que estaban publicadas y ya no están) */
export const cambiosDeFotos = (antes: TakeAway, despues: TakeAway, nuevas: Record<string, ImagenNueva>): CambioArchivo[] => {
  const rutas = (t: TakeAway) => new Set([...t.fotos, ...t.paginas].map((f) => f.archivo).filter(esRutaDeFoto));
  const previas = rutas(antes);
  const actuales = rutas(despues);
  return [
    ...[...actuales].flatMap((a) => (nuevas[a]?.base64 ? [{ ruta: `public/${a}`, base64: nuevas[a].base64! }] : [])),
    ...[...previas].filter((a) => !actuales.has(a)).map((a) => ({ ruta: `public/${a}`, borrar: true as const })),
  ];
};
