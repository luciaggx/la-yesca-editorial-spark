/* Utilidades para listas inmutables */
export const mover = <T,>(lista: T[], de: number, a: number): T[] => {
  if (a < 0 || a >= lista.length) return lista;
  const copia = [...lista];
  const [x] = copia.splice(de, 1);
  copia.splice(a, 0, x);
  return copia;
};

export const cambiar = <T,>(lista: T[], i: number, nuevo: T): T[] => lista.map((x, j) => (j === i ? nuevo : x));

export const quitar = <T,>(lista: T[], i: number): T[] => lista.filter((_, j) => j !== i);
