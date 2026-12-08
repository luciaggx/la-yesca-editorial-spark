import type { DibujoEvento, Evento } from "@/data/eventos";
import { Acciones, BotonAnadir, Cabecera, Campo, Tarjeta, Texto } from "./ui";
import { cambiar, mover, quitar } from "./listas";

const DIBUJOS: { valor: DibujoEvento; nombre: string }[] = [
  { valor: "tarta", nombre: "Tarta con velas" },
  { valor: "plato", nombre: "Plato con vela" },
  { valor: "copas", nombre: "Copas brindando" },
];

const EditorEventos = ({ eventos, onCambio }: { eventos: Evento[]; onCambio: (e: Evento[]) => void }) => (
  <div className="flex flex-col gap-5">
    <p className="text-[15px] text-[#1A1D15]/70">
      Los tipos de evento que aparecen en la sección «Eventos La Yesca», en este orden.
    </p>

    {eventos.map((ev, i) => (
      <Tarjeta key={i} className="p-4 md:p-5 flex flex-col gap-4">
        <div>
          <Cabecera etiqueta="Nombre del evento">
            <Acciones
              que="evento"
              indice={i}
              total={eventos.length}
              onMover={(de, a) => onCambio(mover(eventos, de, a))}
              onBorrar={() => {
                if (confirm(`¿Quitar «${ev.titulo || "este evento"}»?`)) onCambio(quitar(eventos, i));
              }}
            />
          </Cabecera>
          <Campo
            negrita
            valor={ev.titulo}
            onCambio={(titulo) => onCambio(cambiar(eventos, i, { ...ev, titulo }))}
            placeholder="Ej. Cenas privadas"
          />
        </div>

        <Texto
          etiqueta="Descripción"
          valor={ev.descripcion}
          onCambio={(descripcion) => onCambio(cambiar(eventos, i, { ...ev, descripcion }))}
          placeholder="Una o dos frases"
        />

        <fieldset>
          <legend className="block text-[13px] font-medium text-[#1A1D15]/70 mb-1.5">Dibujo</legend>
          <div className="flex flex-wrap gap-2">
            {DIBUJOS.map((d) => {
              const elegido = (ev.dibujo ?? "tarta") === d.valor;
              return (
                <button
                  key={d.valor}
                  type="button"
                  onClick={() => onCambio(cambiar(eventos, i, { ...ev, dibujo: d.valor }))}
                  aria-pressed={elegido}
                  className={`rounded-full px-4 py-2 text-[14px] border transition-colors ${
                    elegido
                      ? "bg-[#2A3320] text-[#E9E6D4] border-[#2A3320]"
                      : "border-[#1A1D15]/20 text-[#1A1D15]/75 hover:bg-[#1A1D15]/[0.05]"
                  }`}
                >
                  {d.nombre}
                </button>
              );
            })}
          </div>
        </fieldset>
      </Tarjeta>
    ))}

    <div>
      <BotonAnadir onClick={() => onCambio([...eventos, { titulo: "", descripcion: "", dibujo: "tarta" }])}>
        Añadir evento
      </BotonAnadir>
    </div>
  </div>
);

export default EditorEventos;
