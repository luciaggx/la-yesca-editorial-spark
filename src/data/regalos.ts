import regalosJson from "./regalos.json";

/* Menús de Regala La Yesca. Se editan desde el panel (panel.html), que guarda regalos.json.
   enlace: dirección de la otra aplicación donde se compra cada menú.
   Mientras esté vacío, el botón "Comprar" no se muestra. */

export interface GiftMenu {
  name: string;
  price: number;
  description?: string;
  items?: string[];
  nota?: string;
  enlace?: string;
  dibujo?: "gildas";   /* dibujo junto a la lista de platos */
}

export const giftMenus: GiftMenu[] = regalosJson as GiftMenu[];
