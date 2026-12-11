import { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import type { ApartadoTakeAway, FotoTakeAway, PlatoTakeAway, TakeAway } from "@/data/takeaway";
import { Acciones, BotonAnadir, Cabecera, Campo, Tarjeta, Texto } from "./ui";
import { cambiar, mover, quitar } from "./listas";
import { nombreSugerido, prepararImagen, rutaNueva, type ImagenNueva } from "./imagenes";

const FilaPlato = ({
  plato,
  indice,
  total,
  onCambio,
  onMover,
  onBorrar,
}: {
  plato: PlatoTakeAway;
  indice: number;
  total: number;
  onCambio: (p: PlatoTakeAway) => void;
  onMover: (de: number, a: number) => void;
  onBorrar: () => void;
}) => (
  <li className="py-3 border-b border-[#1A1D15]/10 last:border-b-0">
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_7rem_7rem_auto] gap-2 items-start">
      <Campo className="col-span-3 sm:col-span-1" valor={plato.nombre} onCambio={(nombre) => onCambio({ ...plato, nombre })} placeholder="Nombre del plato" />
      <Campo valor={plato.nota ?? ""} onCambio={(nota) => onCambio({ ...plato, nota })} placeholder="Uds." />
      <Campo valor={plato.precio ?? ""} onCambio={(precio) => onCambio({ ...plato, precio })} placeholder="Precio, p. ej. 9€" />
      <Acciones que="plato" indice={indice} total={total} onMover={onMover} onBorrar={onBorrar} />
    </div>
  </li>
);

const TarjetaApartado = ({
  apartado,
  indice,
  total,
  onCambio,
  onMover,
  onBorrar,
}: {
  apartado: ApartadoTakeAway;
  indice: number;
  total: number;
  onCambio: (a: ApartadoTakeAway) => void;
  onMover: (de: number, a: number) => void;
  onBorrar: () => void;
}) => {
  const platos = apartado.platos;
  const setPlatos = (p: PlatoTakeAway[]) => onCambio({ ...apartado, platos: p });

  return (
    <Tarjeta className="p-4 md:p-5">
      <Cabecera etiqueta="Apartado">
        <Acciones
          que="apartado"
          indice={indice}
          total={total}
          onMover={onMover}
          onBorrar={() => {
            if (confirm(`¿Quitar el apartado «${apartado.titulo || "sin nombre"}» y todos sus platos?`)) onBorrar();
          }}
        />
      </Cabecera>
      <Campo negrita valor={apartado.titulo} onCambio={(titulo) => onCambio({ ...apartado, titulo })} placeholder="Ej. Entrantes" />

      <ul className="mt-2">
        {platos.map((plato, i) => (
          <FilaPlato
            key={i}
            plato={plato}
            indice={i}
            total={platos.length}
            onCambio={(p) => setPlatos(cambiar(platos, i, p))}
            onMover={(de, a) => setPlatos(mover(platos, de, a))}
            onBorrar={() => setPlatos(quitar(platos, i))}
          />
        ))}
      </ul>

      <div className="mt-3">
        <BotonAnadir onClick={() => setPlatos([...platos, { nombre: "", precio: "" }])}>Añadir plato</BotonAnadir>
      </div>
    </Tarjeta>
  );
};

/* Lista de fotos con miniatura y nombre: se reordenan, se quitan y se añaden nuevas desde el móvil u ordenador */
const ListaFotos = ({
  titulo,
  ayuda,
  que,
  fotos,
  onCambio,
  vistaPrevia,
  onImagenNueva,
  placeholder,
  sugerencias,
}: {
  titulo: string;
  ayuda: string;
  que: string;
  fotos: FotoTakeAway[];
  onCambio: (f: FotoTakeAway[]) => void;
  vistaPrevia: (archivo: string) => string;
  onImagenNueva: (archivo: string, imagen: ImagenNueva) => void;
  placeholder: string;
  sugerencias?: string;
}) => {
  const [preparando, setPreparando] = useState(0);
  const [error, setError] = useState("");

  const anadir = async (archivos: FileList | null) => {
    if (!archivos?.length) return;
    setError("");
    setPreparando(archivos.length);
    const nuevas: FotoTakeAway[] = [];
    for (const archivo of Array.from(archivos)) {
      try {
        const imagen = await prepararImagen(archivo);
        const ruta = rutaNueva();
        onImagenNueva(ruta, imagen);
        nuevas.push({ archivo: ruta, nombre: nombreSugerido(archivo.name) });
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
      setPreparando((n) => n - 1);
    }
    if (nuevas.length) onCambio([...fotos, ...nuevas]);
  };

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-[13px] tracking-[0.2em] uppercase text-[#1A1D15]/60">{titulo}</h2>
        <p className="text-[14px] text-[#1A1D15]/60 mt-1">{ayuda}</p>
      </div>

      {fotos.length > 0 && (
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {fotos.map((foto, i) => (
            <li key={foto.archivo}>
              <Tarjeta className="p-2.5 flex flex-col gap-2 h-full">
                <img
                  src={vistaPrevia(foto.archivo)}
                  alt={foto.nombre}
                  className="w-full aspect-[4/5] object-cover rounded bg-[#1A1D15]/5"
                />
                <Campo
                  valor={foto.nombre}
                  onCambio={(nombre) => onCambio(cambiar(fotos, i, { ...foto, nombre }))}
                  placeholder={placeholder}
                  sugerencias={sugerencias}
                />
                <div className="flex justify-center">
                  <Acciones
                    que={que}
                    indice={i}
                    total={fotos.length}
                    onMover={(de, a) => onCambio(mover(fotos, de, a))}
                    onBorrar={() => {
                      if (confirm(`¿Quitar la ${que}${foto.nombre ? ` «${foto.nombre}»` : ""}?`)) onCambio(quitar(fotos, i));
                    }}
                  />
                </div>
              </Tarjeta>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-md border border-dashed border-[#2A3320]/50 px-4 py-2.5 text-[15px] text-[#2A3320] hover:bg-[#2A3320]/[0.06] transition-colors cursor-pointer">
          {preparando > 0 ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
          {preparando > 0 ? "Preparando…" : `Añadir ${que}s`}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={preparando > 0}
            onChange={(e) => {
              anadir(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        {error && <p className="text-[14px] text-[#A33A2C]" role="alert">{error}</p>}
      </div>
    </section>
  );
};

const EditorTakeAway = ({
  takeaway,
  onCambio,
  vistaPrevia,
  onImagenNueva,
}: {
  takeaway: TakeAway;
  onCambio: (t: TakeAway) => void;
  vistaPrevia: (archivo: string) => string;
  onImagenNueva: (archivo: string, imagen: ImagenNueva) => void;
}) => {
  const set = (cambios: Partial<TakeAway>) => onCambio({ ...takeaway, ...cambios });
  const apartados = takeaway.apartados;
  const setApartados = (a: ApartadoTakeAway[]) => set({ apartados: a });
  /* Al poner nombre a una foto se proponen los platos de la lista */
  const nombresPlatos = [...new Set(apartados.flatMap((a) => a.platos.map((p) => p.nombre.trim()).filter(Boolean)))];

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h2 className="text-[13px] tracking-[0.2em] uppercase text-[#1A1D15]/60">Textos de la sección</h2>
        <Tarjeta className="p-4 md:p-5 flex flex-col gap-4">
          <Campo etiqueta="Etiqueta pequeña de arriba (opcional)" valor={takeaway.etiqueta} onCambio={(etiqueta) => set({ etiqueta })} placeholder="Ej. Take Away · Navidad" />
          <Campo negrita etiqueta="Título" valor={takeaway.titulo} onCambio={(titulo) => set({ titulo })} placeholder="Ej. Carta de Navidad para llevar" />
          <Campo etiqueta="Fecha o aviso destacado (opcional)" valor={takeaway.subtitulo} onCambio={(subtitulo) => set({ subtitulo })} placeholder="Ej. Encargos hasta el 22 de diciembre" />
          <Texto etiqueta="Descripción (opcional)" filas={4} valor={takeaway.descripcion} onCambio={(descripcion) => set({ descripcion })} />
          <Texto
            etiqueta="Texto del recuadro final «Haz tu pedido» (opcional)"
            filas={3}
            valor={takeaway.cierre}
            onCambio={(cierre) => set({ cierre })}
            placeholder="Ej. Por teléfono, indícanos datos, unidades y fecha de recogida."
          />
        </Tarjeta>
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="text-[13px] tracking-[0.2em] uppercase text-[#1A1D15]/60">Platos</h2>
        {apartados.map((apartado, i) => (
          <TarjetaApartado
            key={i}
            apartado={apartado}
            indice={i}
            total={apartados.length}
            onCambio={(a) => setApartados(cambiar(apartados, i, a))}
            onMover={(de, a) => setApartados(mover(apartados, de, a))}
            onBorrar={() => setApartados(quitar(apartados, i))}
          />
        ))}
        <div>
          <BotonAnadir onClick={() => setApartados([...apartados, { titulo: "", platos: [{ nombre: "", precio: "" }] }])}>
            Añadir apartado
          </BotonAnadir>
        </div>
      </section>

      <datalist id="nombres-platos-takeaway">
        {nombresPlatos.map((n) => <option key={n} value={n} />)}
      </datalist>

      <ListaFotos
        titulo="Fotos de los platos"
        ayuda="Salen en fila junto al título. Si quitas todas, la sección se muestra sin fotos."
        que="foto"
        fotos={takeaway.fotos}
        onCambio={(fotos) => set({ fotos })}
        vistaPrevia={vistaPrevia}
        onImagenNueva={onImagenNueva}
        placeholder="Nombre del plato"
        sugerencias="nombres-platos-takeaway"
      />

      <ListaFotos
        titulo="Carta original"
        ayuda="Fotos de la carta impresa. Salen en pequeño debajo de los platos y se abren en grande."
        que="página"
        fotos={takeaway.paginas}
        onCambio={(paginas) => set({ paginas })}
        vistaPrevia={vistaPrevia}
        onImagenNueva={onImagenNueva}
        placeholder="Ej. Portada"
      />

      <section className="flex flex-col gap-4">
        <h2 className="text-[13px] tracking-[0.2em] uppercase text-[#1A1D15]/60">Pedido online</h2>
        <Tarjeta className="p-4 md:p-5 flex flex-col gap-4">
          <Campo
            etiqueta="Enlace para pedir online (opcional)"
            tipo="url"
            valor={takeaway.enlace}
            onCambio={(enlace) => set({ enlace })}
            placeholder="https://…"
            ayuda="Si está vacío, el botón es la llamada al restaurante."
          />
          <Campo
            etiqueta="Nombre de la app (opcional)"
            valor={takeaway.plataforma}
            onCambio={(plataforma) => set({ plataforma })}
            placeholder="Ej. Glovo"
            ayuda="Sale en el botón: «Pedir en Glovo»."
          />
        </Tarjeta>
      </section>
    </div>
  );
};

export default EditorTakeAway;
