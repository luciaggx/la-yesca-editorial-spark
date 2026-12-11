import type { ApartadoTakeAway, PlatoTakeAway, TakeAway } from "@/data/takeaway";
import { Acciones, BotonAnadir, Cabecera, Campo, Tarjeta, Texto } from "./ui";
import { cambiar, mover, quitar } from "./listas";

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

const EditorTakeAway = ({ takeaway, onCambio }: { takeaway: TakeAway; onCambio: (t: TakeAway) => void }) => {
  const set = (cambios: Partial<TakeAway>) => onCambio({ ...takeaway, ...cambios });
  const apartados = takeaway.apartados;
  const setApartados = (a: ApartadoTakeAway[]) => set({ apartados: a });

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

      <section className="flex flex-col gap-4">
        <h2 className="text-[13px] tracking-[0.2em] uppercase text-[#1A1D15]/60">Fotos y pedido</h2>
        <Tarjeta className="p-4 md:p-5 flex flex-col gap-4">
          <label className="flex items-start gap-3 text-[15px] text-[#1A1D15]/80 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={takeaway.fotos}
              onChange={(e) => set({ fotos: e.target.checked })}
              className="w-5 h-5 mt-0.5 accent-[#2A3320] shrink-0"
            />
            <span>
              Mostrar las fotos de los platos y la carta original
              <span className="block text-[13px] text-[#1A1D15]/55 mt-0.5">
                Son las fotos de la Carta de Navidad. Quítalas cuando ya no coincidan con los platos.
              </span>
            </span>
          </label>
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
