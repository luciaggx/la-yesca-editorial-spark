/* Vinos de La Bodega: se usan en la sección La Bodega (fotos y precios)
   y en la pestaña Vinos de la carta (solo nombres). */

export type WineType = "espumoso" | "blanco" | "naranja" | "rosado" | "tinto" | "generoso" | "vermut" | "dulce";

export interface Wine {
  name: string;
  bodega?: string;
  variety?: string;
  origin?: string;
  type: WineType;
  glass?: string;
  /* Sin precio no se muestra la línea de precios en la ficha. */
  bottle?: string;
  /* Foto real del vino, de src/assets/vinos.
     Sin foto se muestra una botella dibujada. */
  image?: string;
  /* Dirección de la ficha de este vino en la tienda online.
     Sin enlace, el botón "Comprar" lleva a la portada de la tienda. */
  enlace?: string;
}

export interface WineCategory {
  title: string;
  wines: Wine[];
}

const fotos = import.meta.glob<string>("../assets/vinos/*.jpg", { eager: true, import: "default" });
const foto = (slug: string) => fotos[`../assets/vinos/${slug}.jpg`];

/* Datos leídos de las etiquetas de las fotos. Precios (glass = copa, bottle = botella)
   tomados de la carta de vinos de diciembre de 2026. */
export const bodegaData: WineCategory[] = [
  {
    title: "Espumosos",
    wines: [
      { name: "Mestres Coquet", bodega: "Mestres", origin: "Cava", type: "espumoso", bottle: "37", image: foto("mestres-coquet") },
      { name: "Apardune Brut Nature", type: "espumoso", bottle: "49", image: foto("apardune") },
      { name: "Voltio Pet-Nat", origin: "Ribera del Voltoya", type: "espumoso", bottle: "30", image: foto("voltio-pet-nat") },
      { name: "Pigar Ancestral", type: "espumoso", bottle: "30", image: foto("pigar-ancestral") },
      { name: "Rosé Syrah CRV Brut Nature", bodega: "Clos Lentiscus", variety: "Syrah", origin: "Massís del Garraf, Penedès", type: "espumoso", bottle: "28" },
      { name: "Louis Roederer Collection 246", bodega: "Louis Roederer", variety: "Chardonnay", origin: "Champagne, Francia", type: "espumoso", bottle: "86" },
    ],
  },
  {
    title: "Blancos",
    wines: [
      { name: "La Viña de Ayer", bodega: "Soto Manrique", variety: "Albillo Real", origin: "Sierra de Gredos", type: "blanco", bottle: "23", image: foto("la-vina-de-ayer") },
      { name: "La del Vivo", bodega: "Raúl Pérez", origin: "Bierzo", type: "blanco", bottle: "43", image: foto("la-del-vivo") },
      { name: "Ultreia Godello", bodega: "Raúl Pérez", variety: "Godello", type: "blanco", bottle: "29", image: foto("ultreia-godello") },
      { name: "Trenzado", bodega: "Suertes del Marqués", origin: "Valle de la Orotava, Tenerife", type: "blanco", bottle: "38", image: foto("trenzado") },
      { name: "Ube Miraflores", bodega: "Ramiro Ibáñez", type: "blanco", bottle: "36", image: foto("ube-miraflores") },
      { name: "Diez Mil y Pico", variety: "Verdejo", type: "blanco", bottle: "29", image: foto("diez-mil-y-pico") },
      { name: "Matabuey", origin: "Nava de la Asunción, Segovia", type: "blanco", glass: "4", bottle: "22", image: foto("matabuey") },
      { name: "Matas Altas", bodega: "Bodega Cerrón", type: "blanco", bottle: "45", image: foto("matas-altas") },
      { name: "Sasserra", bodega: "Vinya Celler Masia", variety: "Malvasía de Sitges", type: "blanco", bottle: "34", image: foto("sasserra-malvasia") },
      { name: "La Reina del Mambo", type: "blanco", bottle: "32", image: foto("la-reina-del-mambo") },
      { name: "Marko", type: "blanco", bottle: "49", image: foto("marko") },
      { name: "Michika", type: "blanco", bottle: "59", image: foto("michika") },
      { name: "Santy", type: "blanco", bottle: "35", image: foto("santy") },
      { name: "El Hombre Bala Blanco", type: "blanco", image: foto("el-hombre-bala-blanco") },
      { name: "Viña Zorzal Chardonnay", bodega: "Viña Zorzal", variety: "Chardonnay", origin: "Navarra", type: "blanco", glass: "4" },
      { name: "Casilla Verde", bodega: "Casilla Verde", variety: "Palomino Fino en barrica", origin: "Cádiz", type: "blanco", glass: "4" },
      { name: "La Púa", bodega: "Celler Comunica", variety: "Garnacha Blanca y Gris", origin: "Montsant", type: "blanco", bottle: "28" },
      { name: "4 Monos Albillo", bodega: "4 Monos", variety: "Albillo", origin: "Madrid", type: "blanco", bottle: "32" },
      { name: "Itsasmendi 7", bodega: "Itsasmendi", variety: "Hondarrabi Zuri", origin: "Bizkaia", type: "blanco", bottle: "32" },
      { name: "Iri", bodega: "Doniene Gorrondona", variety: "Hondarrabi Zuri", origin: "Bizkaia", type: "blanco", bottle: "38" },
      { name: "El Blanco de Esmeralda", bodega: "Esmeralda García", variety: "Verdejo", origin: "Santiuste de San Juan Bautista, Segovia", type: "blanco", bottle: "41" },
      { name: "Viña Gravonia 2017", bodega: "López de Heredia", variety: "Viura", origin: "Rioja", type: "blanco", bottle: "58" },
      { name: "Viña Tondonia 2014", bodega: "López de Heredia", variety: "Viura", origin: "Rioja", type: "blanco", bottle: "110" },
    ],
  },
  {
    title: "Naranjas",
    wines: [
      { name: "Voltio Vino Naranja", origin: "Ribera del Voltoya", type: "naranja", bottle: "26", image: foto("voltio-naranja") },
      { name: "Melopea", bodega: "Microbodega del Alumbro", origin: "Zamora", type: "naranja", bottle: "48", image: foto("melopea") },
    ],
  },
  {
    title: "Rosados",
    wines: [
      { name: "Naranjas Azules Rosé", bodega: "Soto Manrique", variety: "Garnacha", origin: "Sierra de Gredos", type: "rosado", bottle: "22", image: foto("naranjas-azules-rose") },
      { name: "Naranjas Azules Cebreros", bodega: "Soto Manrique", origin: "Cebreros, Sierra de Gredos", type: "rosado", image: foto("naranjas-azules-cebreros") },
      { name: "Dale Pink", variety: "Garnacha", origin: "Sierra de Gredos", type: "rosado", bottle: "25", image: foto("dale-pink") },
      { name: "Grüne Elefant", type: "rosado", image: foto("grune-elefant") },
      { name: "Clarete de Luna", variety: "Tempranillo, Albillo Mayor, Verdejo, Garnacha", origin: "Cigales", type: "rosado", glass: "4" },
    ],
  },
  {
    title: "Tintos",
    wines: [
      { name: "Navaherreros", bodega: "Bernabeleva", variety: "Garnacha", origin: "Vinos de Madrid", type: "tinto", bottle: "28", image: foto("navaherreros") },
      { name: "Sendero del Pino", origin: "Nava de la Asunción, Segovia", type: "tinto", glass: "4", bottle: "21", image: foto("sendero-del-pino") },
      { name: "Voltio Vino de Pueblo", origin: "Nava de la Asunción, Segovia", type: "tinto", bottle: "26", image: foto("voltio-vino-de-pueblo") },
      { name: "Voltio Finca Las Estacas", origin: "Ribera del Voltoya", type: "tinto", bottle: "38", image: foto("voltio-finca-las-estacas") },
      { name: "Viña Zorzal", variety: "Garnacha", type: "tinto", glass: "4", image: foto("vina-zorzal") },
      { name: "El Hombre Bala", type: "tinto", image: foto("el-hombre-bala-tinto") },
      { name: "Los Arrotos del Pendón", bodega: "Raúl Pérez", variety: "Prieto Picudo", origin: "León", type: "tinto", bottle: "36", image: foto("los-arrotos-del-pendon") },
      { name: "Roc", bodega: "Verónica Ortega", origin: "Valtuille de Abajo", type: "tinto", bottle: "64", image: foto("roc") },
      { name: "Telúrico", bodega: "Finca Fuentegalana", type: "tinto", glass: "4", image: foto("telurico") },
      { name: "Xérico", bodega: "Tentenublo", origin: "Rioja", type: "tinto", bottle: "28", image: foto("xerico") },
      { name: "Marqués de Vargas Reserva", origin: "Rioja", type: "tinto", image: foto("marques-de-vargas-reserva") },
      { name: "Matalaz", origin: "Rioja", type: "tinto", bottle: "49", image: foto("matalaz") },
      { name: "7 Fuentes", variety: "Listán Negro", origin: "Valle de la Orotava, Tenerife", type: "tinto", bottle: "25", image: foto("7-fuentes") },
      { name: "Beltza", bodega: "Doniene Gorrondona", variety: "Hondarrabi Beltza", origin: "Bizkaiko Txakolina", type: "tinto", bottle: "33", image: foto("beltza") },
      { name: "Morgon Côte du Py", bodega: "Foillard", origin: "Morgon, Francia", type: "tinto", bottle: "64", image: foto("morgon-cote-du-py") },
      { name: "Suzzane", type: "tinto", bottle: "68", image: foto("suzzane") },
      { name: "Rot", type: "tinto", image: foto("rot") },
      { name: "Rublo", bodega: "Tentenublo", variety: "Tempranillo, Garnacha, Mazuelo", origin: "Rioja Alavesa", type: "tinto", glass: "4.5", bottle: "22" },
      { name: "Ultreia", bodega: "Raúl Pérez", variety: "Mencía", origin: "Bierzo", type: "tinto", bottle: "24" },
      { name: "Cencibel", bodega: "Garagewine", variety: "Cencibel", origin: "Toledo", type: "tinto", bottle: "26" },
      { name: "El Triángulo", bodega: "Bodegas Luis Pérez", variety: "Tintilla de Rota", origin: "Jerez de la Frontera, Cádiz", type: "tinto", bottle: "27" },
      { name: "Fuerza Bruta", bodega: "A Pie de Tierra", variety: "Garnacha", origin: "Madrid", type: "tinto", bottle: "29" },
      { name: "Matas Altas Tinto", bodega: "Bodega Cerrón", variety: "Monastrell", origin: "Albacete", type: "tinto", bottle: "29" },
      { name: "Viña Cubillo", bodega: "López de Heredia", variety: "Garnacha, Tempranillo, Graciano", origin: "Rioja", type: "tinto", bottle: "34" },
      { name: "Les Astronautes Tinto", bodega: "Les Astronautes", variety: "Garnacha, Cariñena", origin: "Toro", type: "tinto", bottle: "38" },
      { name: "La Vizcaína El Rapolao 2024", bodega: "Raúl Pérez", variety: "Mencía", origin: "Bierzo", type: "tinto", bottle: "43" },
      { name: "Escondite del Ardacho", bodega: "Tentenublo", variety: "Garnacha, Tempranillo, Malvasía", origin: "Rioja Alavesa", type: "tinto", bottle: "48" },
      { name: "Malvasía Rosada", bodega: "Suertes del Marqués", variety: "Malvasía Rosada", origin: "Tenerife", type: "tinto", bottle: "74" },
      { name: "Viña Tondonia Reserva 2013", bodega: "López de Heredia", origin: "Rioja", type: "tinto", bottle: "110" },
    ],
  },
  {
    title: "Generosos y vermut",
    wines: [
      { name: "Manzanilla Classic Dry", bodega: "Fernando de Castilla", type: "generoso", glass: "6", bottle: "25", image: foto("manzanilla-fernando-de-castilla") },
      { name: "Fino Classic Dry", bodega: "Fernando de Castilla", type: "generoso", glass: "6", bottle: "24", image: foto("fino-fernando-de-castilla") },
      { name: "Great Duke Palo Cortado 12 años", bodega: "Juan Piñero", origin: "Jerez", type: "generoso", glass: "6.5", bottle: "37", image: foto("great-duke-palo-cortado") },
      { name: "Atamán Vermut", bodega: "Barbadillo", type: "vermut", glass: "5", image: foto("ataman-vermut") },
      { name: "Manzanilla Maruja", bodega: "Juan Piñero", variety: "Palomino Fino", origin: "Sanlúcar de Barrameda, Cádiz", type: "generoso", glass: "5", bottle: "23" },
      { name: "Amontillado Fossi", bodega: "Primitivo Collantes", variety: "Palomino Fino", origin: "Chiclana de la Frontera, Cádiz", type: "generoso", glass: "6", bottle: "33" },
      { name: "Vermut Yzaguirre", origin: "Reus, Tarragona", type: "vermut", glass: "4" },
      { name: "Vermut Gato Orgulloso", origin: "El Molar, Madrid", type: "vermut", glass: "4.5" },
    ],
  },
  {
    title: "Dulces",
    wines: [
      { name: "Menade", variety: "Sauvignon Blanc", type: "dulce", glass: "6", bottle: "24", image: foto("menade") },
      { name: "Pancaliente", bodega: "Soto Manrique", type: "dulce", glass: "6", bottle: "34", image: foto("pancaliente") },
      { name: "Uretzi", bodega: "Itsasmendi", variety: "Hondarrabi Zuri Zerratie", origin: "Bizkaia", type: "dulce", glass: "7", bottle: "37" },
    ],
  },
];
