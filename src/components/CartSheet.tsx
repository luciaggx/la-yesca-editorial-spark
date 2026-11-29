import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { formatEuros, useCart, type CartLine } from "@/hooks/use-cart";
import QuantityPicker from "./QuantityPicker";

const ORDER_EMAIL = "layescataberna@gmail.com";
/* Los pedidos llegan al correo de La Yesca a través de FormSubmit (formsubmit.co), sin servidor propio.
   El primer pedido hace que FormSubmit mande a ese correo un aviso de activación que hay que confirmar */
const ENVIO_URL = `https://formsubmit.co/ajax/${ORDER_EMAIL}`;
/* Días de la semana en que no se puede recoger (0 domingo, 1 lunes … 6 sábado), p. ej. [1] si cierra los lunes */
const DIAS_CERRADO: number[] = [];
/* Hasta cuántos días por delante se puede elegir la recogida */
const DIAS_MAXIMO = 60;

interface Cliente {
  nombre: string;
  telefono: string;
  email: string;
}

const lineasPedido = (lines: CartLine[]) =>
  lines.map(({ kind, name, price, qty }) => {
    const unidad = kind === "menu" ? "menú para regalar" : "botella";
    return `${qty} x ${name}${price !== undefined ? ` (${formatEuros(price)} / ${unidad})` : ""}`;
  });

const fechaLarga = (fecha: Date) => format(fecha, "EEEE d 'de' MMMM 'de' yyyy", { locale: es });

/* Por si falla el envío: el mismo pedido, ya relleno, en un correo */
const enlaceCorreo = (lines: CartLine[], totalTexto: string, cliente: Cliente, fecha?: Date) => {
  const body = [
    "Hola, me gustaría hacer este pedido para recoger en La Yesca:",
    "",
    ...lineasPedido(lines),
    "",
    `Total: ${totalTexto}`,
    `Recogida: ${fecha ? fechaLarga(fecha) : ""}`,
    "",
    `Nombre: ${cliente.nombre}`,
    `Teléfono: ${cliente.telefono}`,
    `Email: ${cliente.email}`,
    "",
    "Confirmo que soy mayor de 18 años.",
  ].join("\n");
  return `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent("Pedido de La Yesca")}&body=${encodeURIComponent(body)}`;
};

const campo = "w-full bg-transparent border border-foreground/30 px-3 py-2.5 texto-cuerpo focus:outline-none focus:border-foreground";

const CartSheet = () => {
  const { lines, total, hasUnpriced, open, setOpen, setQty, clear } = useCart();
  const [isAdult, setIsAdult] = useState(false);
  const [cliente, setCliente] = useState<Cliente>({ nombre: "", telefono: "", email: "" });
  const [fecha, setFecha] = useState<Date>();
  const [estado, setEstado] = useState<"editando" | "enviando" | "enviado" | "error">("editando");
  const [recogida, setRecogida] = useState("");

  const totalTexto = hasUnpriced ? "a confirmar" : formatEuros(total);
  const manana = addDays(new Date(), 1);

  const cambiar = (clave: keyof Cliente) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setCliente((c) => ({ ...c, [clave]: e.target.value }));

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!fecha || !isAdult) return;
    setEstado("enviando");
    try {
      const respuesta = await fetch(ENVIO_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Pedido para recoger el ${format(fecha, "d/MM")} · ${cliente.nombre}`,
          _template: "table",
          _replyto: cliente.email,
          Recogida: fechaLarga(fecha),
          Nombre: cliente.nombre,
          Teléfono: cliente.telefono,
          Email: cliente.email,
          Pedido: lineasPedido(lines).join("\n"),
          Total: totalTexto,
          "Mayor de 18": "Sí",
        }),
      });
      const datos = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok || String(datos.success) !== "true") throw new Error(datos.message);
      setRecogida(fechaLarga(fecha));
      setEstado("enviado");
      clear();
      setFecha(undefined);
      setIsAdult(false);
    } catch {
      setEstado("error");
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(abierto) => {
        setOpen(abierto);
        if (!abierto && estado !== "enviando") setEstado("editando");
      }}
    >
      <SheetContent className="z-[85] w-full sm:max-w-md p-0 flex flex-col gap-0 border-0">
        <div className="px-6 pt-6 pb-2">
          <SheetTitle className="font-display !text-[clamp(34px,3.4vw,48px)] !leading-tight font-normal">
            Tu carrito
          </SheetTitle>
          <SheetDescription className="sr-only">Vinos y menús que has elegido para tu pedido</SheetDescription>
        </div>

        {estado === "enviado" ? (
          <div className="flex-1 p-6 texto-cuerpo space-y-3">
            <p className="texto-subtitulo">¡Pedido enviado!</p>
            <p>
              Lo tendremos preparado para el {recogida}. Te escribiremos o llamaremos para confirmar
              disponibilidad y precio. Pagas al recogerlo en La Yesca.
            </p>
          </div>
        ) : lines.length === 0 ? (
          <p className="flex-1 p-6 texto-cuerpo">
            Todavía no has añadido nada.
          </p>
        ) : (
          <form onSubmit={enviar} className="flex-1 overflow-y-auto">
            <ul className="px-6">
              {lines.map(({ kind, name, price, image, qty }) => (
                <li key={name} className="flex gap-4 py-4">
                  {image && (
                    <img src={image} alt="" className="w-14 h-[93px] object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="texto-cuerpo leading-snug mb-1">{name}</p>
                    <p className="texto-small mb-2">
                      {kind === "menu" && "Para regalar · "}
                      {price !== undefined ? formatEuros(price * qty) : "Precio a confirmar"}
                    </p>
                    <div className="flex items-center justify-between">
                      <QuantityPicker value={qty} onChange={(value) => setQty(name, value)} />
                      <button
                        type="button"
                        onClick={() => setQty(name, 0)}
                        aria-label={`Quitar ${name} del carrito`}
                        className="p-2 hover:opacity-70 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="px-6 py-5 bg-tono">
              <div className="flex items-baseline justify-between mb-6">
                <span className="texto-cuerpo">Total</span>
                <span className="texto-subtitulo tabular-nums">
                  {hasUnpriced ? "A confirmar" : formatEuros(total)}
                </span>
              </div>

              {/* Datos para preparar la recogida: todos obligatorios */}
              <fieldset className="space-y-3 mb-6">
                <legend className="texto-subtitulo mb-3">Tus datos</legend>
                <label className="block texto-small">
                  Nombre y apellidos
                  <input required autoComplete="name" value={cliente.nombre} onChange={cambiar("nombre")} className={`${campo} mt-1`} />
                </label>
                <label className="block texto-small">
                  Teléfono
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    pattern="[+0-9 ]{9,16}"
                    title="Un teléfono de al menos 9 cifras"
                    value={cliente.telefono}
                    onChange={cambiar("telefono")}
                    className={`${campo} mt-1`}
                  />
                </label>
                <label className="block texto-small">
                  Email
                  <input required type="email" autoComplete="email" value={cliente.email} onChange={cambiar("email")} className={`${campo} mt-1`} />
                </label>
              </fieldset>

              <fieldset className="mb-6">
                <legend className="texto-subtitulo mb-1">¿Cuándo lo recoges?</legend>
                <p className="texto-small mb-2">
                  {fecha ? <>Recogida el <strong className="font-medium">{fechaLarga(fecha)}</strong></> : "Elige un día en el calendario."}
                </p>
                <Calendar
                  mode="single"
                  selected={fecha}
                  onSelect={setFecha}
                  locale={es}
                  weekStartsOn={1}
                  fromDate={manana}
                  toDate={addDays(new Date(), DIAS_MAXIMO)}
                  disabled={[{ before: manana }, { dayOfWeek: DIAS_CERRADO }]}
                  className="p-0 w-fit"
                />
              </fieldset>

              <label className="flex items-start gap-3 mb-4 texto-cuerpo cursor-pointer">
                <Checkbox
                  checked={isAdult}
                  onCheckedChange={(checked) => setIsAdult(checked === true)}
                  className="mt-1"
                />
                Confirmo que soy mayor de 18 años
              </label>

              <button
                type="submit"
                disabled={!isAdult || !fecha || estado === "enviando"}
                className="boton w-full disabled:opacity-40"
              >
                {estado === "enviando" ? "Enviando…" : "Enviar pedido"}
              </button>

              {estado === "error" && (
                <p className="texto-small mt-3" role="alert">
                  No se ha podido enviar el pedido.{" "}
                  <a href={enlaceCorreo(lines, totalTexto, cliente, fecha)} className="underline">
                    Envíalo por correo
                  </a>{" "}
                  o escríbenos a {ORDER_EMAIL}.
                </p>
              )}

              <p className="texto-small mt-3">
                Aún no se paga nada. Te confirmamos disponibilidad y precio, y pagas al recoger tu pedido en La Yesca.
                Tus datos solo se usan para preparar este pedido.
              </p>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartSheet;
