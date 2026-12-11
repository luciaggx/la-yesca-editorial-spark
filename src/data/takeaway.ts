import takeawayJson from "./takeaway.json";

/* Sección Take Away (platos para llevar). Se edita desde el panel (panel.html), que guarda takeaway.json.
   fotos: si se muestran las fotos de los platos y la carta original (son imágenes fijas de la web;
          conviene ocultarlas cuando ya no coinciden con los platos).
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

export interface TakeAway {
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  apartados: ApartadoTakeAway[];
  cierre: string;
  fotos: boolean;
  plataforma: string;
  enlace: string;
}

export const takeaway: TakeAway = takeawayJson as TakeAway;
