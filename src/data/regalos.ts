/* Menús de Regala La Yesca.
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

export const giftMenus: GiftMenu[] = [
  {
    name: "Menú Aperitivo",
    price: 55,
    dibujo: "gildas",
    items: [
      "Botella de Matabuey (Verdejo de Nava de la Asunción, Segovia)",
      "2 gildas de pato",
      "2 bocados de croqueta de jamón ibérico",
      "2 tapas de ensaladilla con perdiz",
      "Ración de ancas de rana a la brasa",
    ],
    nota: "Válido para dos personas",
    enlace: "",
  },
  {
    name: "Menú La Yesca",
    price: 120,
    items: [
      "2 panes del Obrador de Abantos con mantequilla de la casa",
      "2 gildas de pato",
      "2 caldos de la sierra (boletus)",
      "2 croquetas de jamón ibérico",
      "2 tostas de trucha",
      "1 codorniz en escabeche",
      "1 rillete de caza menor y paté de campaña de pato azulón",
      "1 jarrete de jabalí",
      "1 helado de boletus, bellota y setas caramelizadas",
      "1 botella de vino de la casa",
      "2 cafés",
    ],
    nota: "Para 2 personas",
    enlace: "",
  },
];
