/* Textos legales: se abren en una ventana desde cualquier pantalla
   (menú lateral, pie, aviso de cookies). */

export type TipoLegal = "aviso-legal" | "privacidad" | "cookies";

const EVENTO = "layesca:abrir-legal";

export const abrirLegal = (tipo: TipoLegal) =>
  window.dispatchEvent(new CustomEvent<TipoLegal>(EVENTO, { detail: tipo }));

export const alAbrirLegal = (fn: (tipo: TipoLegal) => void) => {
  const h = (e: Event) => fn((e as CustomEvent<TipoLegal>).detail);
  window.addEventListener(EVENTO, h);
  return () => window.removeEventListener(EVENTO, h);
};

/* Datos del titular de la web (LSSI art. 10). Se muestran en el Aviso legal y en la Privacidad.
   Los que estén vacíos aparecen como "pendiente" para que no se olviden. */
export const TITULAR = {
  nombre: "La Yesca Taberna o Viceversa, S.L.",
  nif: "B26678672",
  domicilio: "Calle San Quintín, 4 — 28200 San Lorenzo de El Escorial (Madrid)",
  email: "layescataberna@gmail.com",
  telefono: "686 186 079",
  /* BORME núm. 27, de 10/02/2026, constitución inscrita el 03/02/2026 */
  registro: "Inscrita en el Registro Mercantil de Madrid, Hoja M-876694, inscripción 1ª",
  web: "",                       // dominio definitivo, p. ej. "www.layesca.es"
};

export const ACTUALIZADO = "8 de diciembre de 2026";
