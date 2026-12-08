import cartaJson from "./carta.json";

/* La carta se edita desde el panel (panel.html) y se guarda en carta.json.
   Si alguna vez se quiere volver a la hoja de Google (columnas: Hoja, Apartado, Plato, Precio, Detalle, Nota),
   pega aquí el enlace CSV de "Archivo → Compartir → Publicar en la web": la hoja tendrá prioridad sobre el panel. */
export const CARTA_CSV_URL: string = "";

export interface Plato {
  nombre: string;
  precio?: string;
  detalle?: string;   /* línea pequeña debajo (p. ej. bodega de un vino) */
}

export interface Apartado {
  titulo: string;
  platos: Plato[];
  nota?: string;
}

export type Carta = Apartado[][];

/* Lee el CSV de la hoja y lo convierte en hojas → apartados → platos, en el orden de las filas */
export const leerCartaCsv = (csv: string): Carta => {
  const filas = parseCsv(csv);
  const cabecera = (filas.shift() ?? []).map((c) => c.trim().toLowerCase());
  const col = (nombre: string) => cabecera.indexOf(nombre);
  const [cHoja, cApartado, cPlato, cPrecio, cDetalle, cNota] =
    ["hoja", "apartado", "plato", "precio", "detalle", "nota"].map(col);
  if (cApartado < 0 || cPlato < 0) return [];

  const hojas = new Map<number, Apartado[]>();
  for (const fila of filas) {
    const valor = (i: number) => (i >= 0 ? (fila[i] ?? "").trim() : "");
    const titulo = valor(cApartado);
    if (!titulo) continue;

    const numero = parseInt(valor(cHoja), 10) || 1;
    const apartados = hojas.get(numero) ?? [];
    hojas.set(numero, apartados);

    let apartado = apartados.find((a) => a.titulo === titulo);
    if (!apartado) {
      apartado = { titulo, platos: [] };
      apartados.push(apartado);
    }

    const nota = valor(cNota);
    if (nota) apartado.nota = nota;

    const nombre = valor(cPlato);
    if (nombre) {
      apartado.platos.push({
        nombre,
        precio: valor(cPrecio) || undefined,
        detalle: valor(cDetalle) || undefined,
      });
    }
  }

  return [...hojas.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, apartados]) => apartados.filter((a) => a.platos.length));
};

/* CSV con comillas, comas y saltos de línea dentro de las celdas */
const parseCsv = (texto: string): string[][] => {
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = "";
  let entreComillas = false;

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (entreComillas) {
      if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
      else if (c === '"') entreComillas = false;
      else celda += c;
    } else if (c === '"') entreComillas = true;
    else if (c === ",") { fila.push(celda); celda = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(celda); filas.push(fila);
      fila = []; celda = "";
    } else celda += c;
  }
  if (celda || fila.length) { fila.push(celda); filas.push(fila); }
  return filas;
};

/* La carta que se ve en la web. Se edita desde el panel (panel.html), que guarda carta.json */
export const cartaGuardada: Carta = cartaJson;
