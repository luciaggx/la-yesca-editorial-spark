import takeawayJson from "./takeaway.json";

/* Sección Take Away (platos para llevar). Se edita desde el panel (panel.html), que guarda takeaway.json.
   fotos: fotos de los platos (galería). paginas: páginas de la carta original (miniaturas que se abren en grande).
          Las imágenes están en public/takeaway/ y el panel las sube y las borra. Sin fotos, no se muestra la galería.
   enlace: dirección de la app donde se pide (Glovo, Uber Eats…). Vacío = el botón es la llamada.
   plataforma: nombre que sale en el botón, "Pedir en …". */

export interface PlatoTakeAway {
  nombre: string;
  nota?: string;     /* unidades o peso, p. ej. "6 uds" */
  precio?: string;
}

export interface ApartadoTakeAway {
  titulo: string;
  platos: PlatoTakeAway[];
}

export interface FotoTakeAway {
  archivo: string;   /* ruta dentro de public/, p. ej. "takeaway/flan.jpg" */
  nombre: string;    /* pie de foto y texto alternativo */
}

export interface TakeAway {
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  apartados: ApartadoTakeAway[];
  cierre: string;
  fotos: FotoTakeAway[];
  paginas: FotoTakeAway[];
  plataforma: string;
  enlace: string;
}

/* Carpeta (dentro de public/) donde viven las imágenes del Take Away */
export const CARPETA_FOTOS = "takeaway/";

/* Dirección de una imagen en la web, también cuando la web vive en una subcarpeta */
export const urlFoto = (archivo: string) => `${import.meta.env.BASE_URL}${archivo}`;

export const takeaway: TakeAway = takeawayJson as TakeAway;
