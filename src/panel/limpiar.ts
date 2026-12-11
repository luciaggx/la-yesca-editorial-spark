import type { Apartado, Carta, Plato } from "@/data/carta";
import type { Evento } from "@/data/eventos";
import type { GiftMenu } from "@/data/regalos";
import type { FotoTakeAway, PlatoTakeAway, TakeAway } from "@/data/takeaway";

/* Antes de publicar: quita espacios sobrantes, filas vacías y campos opcionales en blanco,
   para que el JSON quede igual de limpio que si se hubiera escrito a mano */

const t = (v?: string) => (v ?? "").trim();
const opcional = <K extends string>(clave: K, v?: string) => (t(v) ? { [clave]: t(v) } : {}) as Partial<Record<K, string>>;

export const limpiarCarta = (carta: Carta): Carta =>
  carta.map((apartados) =>
    apartados
      .map((a): Apartado => ({
        titulo: t(a.titulo),
        platos: a.platos
          .filter((p) => t(p.nombre))
          .map((p): Plato => ({ nombre: t(p.nombre), ...opcional("precio", p.precio), ...opcional("detalle", p.detalle) })),
        ...opcional("nota", a.nota),
      }))
      .filter((a) => a.titulo && a.platos.length),
  );

export const limpiarEventos = (eventos: Evento[]): Evento[] =>
  eventos
    .filter((e) => t(e.titulo))
    .map((e) => ({ titulo: t(e.titulo), descripcion: t(e.descripcion), dibujo: e.dibujo ?? "tarta" }));

export const limpiarRegalos = (menus: GiftMenu[]): GiftMenu[] =>
  menus
    .filter((m) => t(m.name))
    .map((m) => {
      const items = (m.items ?? []).map(t).filter(Boolean);
      return {
        name: t(m.name),
        price: m.price,
        ...(m.dibujo ? { dibujo: m.dibujo } : {}),
        ...opcional("description", m.description),
        ...(items.length ? { items } : {}),
        ...opcional("nota", m.nota),
        enlace: t(m.enlace),
      };
    });

const limpiarFotos = (fotos: FotoTakeAway[]): FotoTakeAway[] =>
  fotos.filter((f) => t(f.archivo)).map((f) => ({ archivo: t(f.archivo), nombre: t(f.nombre) }));

export const limpiarTakeAway = (ta: TakeAway): TakeAway => ({
  etiqueta: t(ta.etiqueta),
  titulo: t(ta.titulo),
  subtitulo: t(ta.subtitulo),
  descripcion: t(ta.descripcion),
  apartados: ta.apartados
    .map((a) => ({
      titulo: t(a.titulo),
      platos: a.platos
        .filter((p) => t(p.nombre))
        .map((p): PlatoTakeAway => ({ nombre: t(p.nombre), ...opcional("nota", p.nota), ...opcional("precio", p.precio) })),
    }))
    .filter((a) => a.titulo && a.platos.length),
  cierre: t(ta.cierre),
  fotos: limpiarFotos(ta.fotos),
  paginas: limpiarFotos(ta.paginas),
  plataforma: t(ta.plataforma),
  enlace: t(ta.enlace),
});

/* Problemas que impiden publicar, explicados para la dueña */
export const problemas = (carta: Carta, eventos: Evento[], menus: GiftMenu[], takeaway?: TakeAway): string[] => {
  const lista: string[] = [];
  carta.forEach((apartados, h) =>
    apartados.forEach((a) => {
      if (!t(a.titulo) && a.platos.some((p) => t(p.nombre)))
        lista.push(`La carta (página ${h + 1}) tiene un apartado con platos pero sin nombre.`);
    }),
  );
  if (!limpiarCarta(carta).some((h) => h.length)) lista.push("La carta no puede quedarse vacía.");
  menus.forEach((m) => {
    if (t(m.name) && !(Number.isFinite(m.price) && m.price > 0))
      lista.push(`El menú «${t(m.name)}» necesita un precio.`);
    if (t(m.enlace) && !/^https?:\/\//i.test(t(m.enlace)))
      lista.push(`El enlace de compra de «${t(m.name)}» debe empezar por https://`);
  });
  eventos.forEach((e) => {
    if (!t(e.titulo) && t(e.descripcion)) lista.push("Hay un evento con descripción pero sin nombre.");
  });
  if (takeaway) {
    if (!t(takeaway.titulo)) lista.push("El Take Away necesita un título.");
    takeaway.apartados.forEach((a) => {
      if (!t(a.titulo) && a.platos.some((p) => t(p.nombre)))
        lista.push("El Take Away tiene un apartado con platos pero sin nombre.");
    });
    if (!limpiarTakeAway(takeaway).apartados.length) lista.push("El Take Away necesita al menos un plato.");
    takeaway.fotos.forEach((f, i) => {
      if (!t(f.nombre)) lista.push(`La foto ${i + 1} del Take Away necesita el nombre del plato.`);
    });
    takeaway.paginas.forEach((f, i) => {
      if (!t(f.nombre)) lista.push(`La página ${i + 1} de la carta original necesita un nombre (p. ej. «Portada»).`);
    });
    if (t(takeaway.enlace) && !/^https?:\/\//i.test(t(takeaway.enlace)))
      lista.push("El enlace para pedir del Take Away debe empezar por https://");
  }
  return lista;
};

/* El JSON tal y como se guarda en el repositorio */
export const aTexto = (datos: unknown) => JSON.stringify(datos, null, 2) + "\n";
