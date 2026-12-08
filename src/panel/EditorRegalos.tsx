import type { GiftMenu } from "@/data/regalos";
import { Acciones, BotonAnadir, Cabecera, Campo, Tarjeta, Texto } from "./ui";
import { cambiar, mover, quitar } from "./listas";

const EditorRegalos = ({ menus, onCambio }: { menus: GiftMenu[]; onCambio: (m: GiftMenu[]) => void }) => {
  const set = (i: number, cambios: Partial<GiftMenu>) => onCambio(cambiar(menus, i, { ...menus[i], ...cambios }));

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[15px] text-[#1A1D15]/70">
        Los menús que se pueden regalar. El botón «Comprar» solo aparece si el menú tiene enlace de compra.
      </p>

      {menus.map((menu, i) => (
        <Tarjeta key={i} className="p-4 md:p-5 flex flex-col gap-4">
          <div>
            <Cabecera etiqueta="Nombre del menú">
              <Acciones
                que="menú"
                indice={i}
                total={menus.length}
                onMover={(de, a) => onCambio(mover(menus, de, a))}
                onBorrar={() => {
                  if (confirm(`¿Quitar «${menu.name || "este menú"}»?`)) onCambio(quitar(menus, i));
                }}
              />
            </Cabecera>
            <Campo negrita valor={menu.name} onCambio={(name) => set(i, { name })} placeholder="Ej. Menú Aperitivo" />
          </div>

          <Campo
            className="max-w-[12rem]"
            etiqueta="Precio (€)"
            tipo="number"
            valor={Number.isFinite(menu.price) ? String(menu.price) : ""}
            onCambio={(v) => set(i, { price: v === "" ? NaN : Number(v.replace(",", ".")) })}
            placeholder="55"
          />

          <Texto
            etiqueta="Qué incluye"
            filas={Math.max(4, (menu.items?.length ?? 0) + 1)}
            valor={(menu.items ?? []).join("\n")}
            onCambio={(v) => set(i, { items: v.split("\n") })}
            placeholder={"2 gildas de pato\n2 croquetas de jamón ibérico\n…"}
            ayuda="Un plato por línea."
          />

          <Texto
            etiqueta="Descripción (opcional)"
            filas={2}
            valor={menu.description ?? ""}
            onCambio={(description) => set(i, { description })}
          />

          <Campo
            etiqueta="Nota (opcional)"
            valor={menu.nota ?? ""}
            onCambio={(nota) => set(i, { nota })}
            placeholder="Ej. Válido para dos personas"
          />

          <Campo
            etiqueta="Enlace de compra (opcional)"
            tipo="url"
            valor={menu.enlace ?? ""}
            onCambio={(enlace) => set(i, { enlace })}
            placeholder="https://…"
          />

          <label className="flex items-center gap-3 text-[15px] text-[#1A1D15]/80 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={menu.dibujo === "gildas"}
              onChange={(e) => set(i, { dibujo: e.target.checked ? "gildas" : undefined })}
              className="w-5 h-5 accent-[#2A3320]"
            />
            Mostrar el dibujo de las gildas al lado
          </label>
        </Tarjeta>
      ))}

      <div>
        <BotonAnadir onClick={() => onCambio([...menus, { name: "", price: NaN, items: [], nota: "", enlace: "" }])}>
          Añadir menú
        </BotonAnadir>
      </div>
    </div>
  );
};

export default EditorRegalos;
