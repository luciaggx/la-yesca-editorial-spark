import eventosJson from "./eventos.json";

/* Tipos de evento de la sección Eventos. Se editan desde el panel (panel.html), que guarda eventos.json */
export type DibujoEvento = "tarta" | "plato" | "copas";

export interface Evento {
  titulo: string;
  descripcion: string;
  dibujo?: DibujoEvento;
}

export const eventos: Evento[] = eventosJson as Evento[];
