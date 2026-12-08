import { useState } from "react";
import type { Apartado, Carta, Plato } from "@/data/carta";
import { Acciones, BotonAnadir, Cabecera, Campo, Tarjeta } from "./ui";
import { cambiar, mover, quitar } from "./listas";

const FilaPlato = ({
  plato,
  indice,
  total,
  onCambio,
  onMover,
  onBorrar,
}: {
  plato: Plato;
  indice: number;
  total: number;
  onCambio: (p: Plato) => void;
  onMover: (de: number, a: number) => void;
  onBorrar: () => void;
}) => {
  const [abierto, setConDetalle] = useState(false);
  const conDetalle = abierto || !!plato.detalle;

  return (
    <li className="py-3 border-b border-[#1A1D15]/10 last:border-b-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_13rem_auto] gap-2 items-start">
        <Campo className="col-span-2 sm:col-span-1" valor={plato.nombre} onCambio={(nombre) => onCambio({ ...plato, nombre })} placeholder="Nombre del plato" />
        <Campo valor={plato.precio ?? ""} onCambio={(precio) => onCambio({ ...plato, precio })} placeholder="Precio, p. ej. 12€" />
        <Acciones que="plato" indice={indice} total={total} onMover={onMover} onBorrar={onBorrar} />
      </div>
      {conDetalle ? (
        <Campo
          className="mt-2"
          valor={plato.detalle ?? ""}
          onCambio={(detalle) => onCambio({ ...plato, detalle })}
          placeholder="Línea pequeña debajo (opcional)"
        />
      ) : (
        <button type="button" onClick={() => setConDetalle(true)} className="mt-1.5 text-[13px] text-[#2A3320]/70 underline underline-offset-2">
          + añadir línea pequeña debajo
        </button>
      )}
    </li>
  );
};

const TarjetaApartado = ({
  apartado,
  indice,
  total,
  onCambio,
  onMover,
  onBorrar,
}: {
  apartado: Apartado;
  indice: number;
  total: number;
  onCambio: (a: Apartado) => void;
  onMover: (de: number, a: number) => void;
  onBorrar: () => void;
}) => {
  const platos = apartado.platos;
  const setPlatos = (p: Plato[]) => onCambio({ ...apartado, platos: p });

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
      <Campo negrita valor={apartado.titulo} onCambio={(titulo) => onCambio({ ...apartado, titulo })} placeholder="Ej. Para empezar" />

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

      <div className="mt-3 flex flex-col gap-4">
        <div>
          <BotonAnadir onClick={() => setPlatos([...platos, { nombre: "", precio: "" }])}>Añadir plato</BotonAnadir>
        </div>
        <Campo
          etiqueta="Nota al final del apartado (opcional)"
          valor={apartado.nota ?? ""}
          onCambio={(nota) => onCambio({ ...apartado, nota })}
          placeholder="Ej. Pan del obrador con mantequilla · 2€"
        />
      </div>
    </Tarjeta>
  );
};

const EditorCarta = ({ carta, onCambio }: { carta: Carta; onCambio: (c: Carta) => void }) => (
  <div className="flex flex-col gap-12">
    {carta.map((apartados, h) => {
      const setApartados = (a: Apartado[]) => onCambio(cambiar(carta, h, a));
      return (
        <section key={h}>
          <h2 className="text-[13px] tracking-[0.2em] uppercase text-[#1A1D15]/60 mb-4">
            Página {h + 1} de la carta
          </h2>
          <div className="flex flex-col gap-5">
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
                Añadir apartado en la página {h + 1}
              </BotonAnadir>
            </div>
          </div>
        </section>
      );
    })}
  </div>
);

export default EditorCarta;
