import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import rillette from "@/assets/delivery/rillette.jpg";
import pate from "@/assets/delivery/pate.jpg";
import gilda from "@/assets/delivery/gilda.jpg";
import pimientosAnguila from "@/assets/delivery/pimientos-anguila.jpg";
import ensaladilla from "@/assets/delivery/ensaladilla.jpg";
import croquetas from "@/assets/delivery/croquetas.jpg";
import albondigas from "@/assets/delivery/albondigas.jpg";
import jarrete from "@/assets/delivery/jarrete.jpg";
import callos from "@/assets/delivery/callos.jpg";
import flan from "@/assets/delivery/flan.jpg";
import tartaQueso from "@/assets/delivery/tarta-queso.jpg";
import cartaPortada from "@/assets/delivery/carta-portada.jpg";
import cartaEntrantes from "@/assets/delivery/carta-entrantes.jpg";
import cartaPrincipales from "@/assets/delivery/carta-principales.jpg";
import cartaPostres from "@/assets/delivery/carta-postres.jpg";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import Reveal from "./Reveal";

/* Enlace a la plataforma de delivery donde se vende el menú, p. ej. "https://glovoapp.com/…".
   Mientras esté vacío, el botón principal es la llamada para encargar */
const ENLACE_PLATAFORMA: string = "";
/* Nombre que sale en el botón: "Pedir en Glovo", "Pedir en Uber Eats"… */
const PLATAFORMA = "la app de delivery";
const TELEFONO = "686 186 079";

const carta = [
  {
    titulo: "Entrantes",
    platos: [
      { nombre: "Rillette de caza menor", precio: "9€" },
      { nombre: "Paté de campaña de pato azulón y faisán", precio: "22€" },
      { nombre: "Gilda de pato", nota: "1 ud", precio: "3,80€" },
      { nombre: "Ensalada de pimientos y anguila", precio: "24€" },
      { nombre: "Ensaladilla rusa con perdiz", precio: "15€" },
      { nombre: "Croquetas de jamón ibérico", nota: "6 uds", precio: "15€" },
    ],
  },
  {
    titulo: "Principales",
    platos: [
      { nombre: "Albóndigas de corzo", nota: "6 uds", precio: "25€" },
      { nombre: "Jarrete de jabalí", precio: "21€" },
      { nombre: "Callos de La Yesca", precio: "23€" },
      { nombre: "Bacalao al pilpil y piperrada", nota: "250 g", precio: "21€" },
    ],
  },
  {
    titulo: "Postres",
    platos: [
      { nombre: "Flan con nata", precio: "6€" },
      { nombre: "Tarta de queso", precio: "7€" },
      { nombre: "Tabla de quesos artesanos", precio: "26€" },
    ],
  },
];

const fotos = [
  { src: rillette,         plato: "Rillette de caza menor" },
  { src: pate,             plato: "Paté de campaña de pato azulón y faisán" },
  { src: gilda,            plato: "Gilda de pato" },
  { src: pimientosAnguila, plato: "Ensalada de pimientos y anguila" },
  { src: ensaladilla,      plato: "Ensaladilla rusa con perdiz" },
  { src: croquetas,        plato: "Croquetas de jamón ibérico" },
  { src: albondigas,       plato: "Albóndigas de corzo" },
  { src: jarrete,          plato: "Jarrete de jabalí" },
  { src: callos,           plato: "Callos de La Yesca" },
  { src: flan,             plato: "Flan con nata" },
  { src: tartaQueso,       plato: "Tarta de queso" },
];

/* Fotos de los platos en fila: se pueden deslizar a mano y avanzan solas cada pocos segundos.
   Se paran mientras el ratón está encima o justo después de tocarlas */
const PASO_MS = 2500;

const GaleriaPlatos = () => {
  const fila = useRef<HTMLUListElement>(null);
  const pausada = useRef(false);
  const reanudar = useRef<number>();

  const mover = (dir: 1 | -1) => {
    const el = fila.current;
    if (!el || el.children.length < 2) return;
    const paso = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
    const alFinal = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    const left = dir === 1 && alFinal ? 0 : el.scrollLeft + dir * paso;
    el.scrollTo({ left, behavior: "smooth" });
  };

  const pausar = () => {
    pausada.current = true;
    window.clearTimeout(reanudar.current);
  };
  const pausarUnRato = () => {
    pausar();
    reanudar.current = window.setTimeout(() => { pausada.current = false; }, 6000);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => { if (!pausada.current) mover(1); }, PASO_MS);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(reanudar.current);
    };
  }, []);

  return (
    <div>
      <ul
        ref={fila}
        onMouseEnter={pausar}
        onMouseLeave={() => { pausada.current = false; }}
        onTouchStart={pausarUnRato}
        onFocus={pausar}
        className="flex gap-3 md:gap-5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Fotos de los platos de la Carta de Navidad"
      >
        {fotos.map((f) => (
          <li key={f.plato} className="snap-start shrink-0 w-[72%] sm:w-[44%]">
            <img
              src={f.src}
              alt={f.plato}
              loading="lazy"
              className="w-full aspect-[4/5] object-cover"
            />
            <p className="texto-small mt-2.5">{f.plato}</p>
          </li>
        ))}
      </ul>

      <div className="flex justify-end gap-2 mt-4">
        <button
          type="button"
          onClick={() => { pausarUnRato(); mover(-1); }}
          className="p-2.5 border border-[#1A1D15]/30 hover:bg-[#1A1D15]/10 transition-colors"
          aria-label="Foto anterior"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => { pausarUnRato(); mover(1); }}
          className="p-2.5 border border-[#1A1D15]/30 hover:bg-[#1A1D15]/10 transition-colors"
          aria-label="Foto siguiente"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/* Las páginas del cartel de la carta, en pequeño; al pulsar se abren en grande */
const paginas = [
  { src: cartaPortada,     titulo: "Portada" },
  { src: cartaEntrantes,   titulo: "Entrantes" },
  { src: cartaPrincipales, titulo: "Principales" },
  { src: cartaPostres,     titulo: "Postres" },
];

const CartaOriginal = () => {
  const [abierta, setAbierta] = useState<number | null>(null);
  const pagina = abierta === null ? null : paginas[abierta];
  const pasar = (dir: 1 | -1) =>
    setAbierta((i) => (i === null ? i : (i + dir + paginas.length) % paginas.length));

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
      <p className="texto-small opacity-80 sm:max-w-[16ch]">Ver la carta original</p>
      <ul className="flex gap-2.5 md:gap-3">
        {paginas.map((p, i) => (
          <li key={p.titulo}>
            <button
              type="button"
              onClick={() => setAbierta(i)}
              className="block w-[68px] md:w-20 hover:opacity-80 transition-opacity"
              aria-label={`Ver la carta en grande: ${p.titulo}`}
            >
              <img src={p.src} alt="" loading="lazy" className="w-full aspect-[4/5] object-cover" />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={pagina !== null} onOpenChange={(o) => !o && setAbierta(null)}>
        <DialogContent className="max-w-[min(92vw,640px)] p-0 gap-0 border-0 bg-transparent shadow-none text-[#E9E6D4] sm:rounded-none">
          <DialogTitle className="sr-only">Carta de Navidad · {pagina?.titulo}</DialogTitle>
          {pagina && (
            <img src={pagina.src} alt={`Carta de Navidad para llevar: ${pagina.titulo}`} className="w-full max-h-[80vh] object-contain" />
          )}
          <div className="flex items-center justify-between mt-3">
            <button type="button" onClick={() => pasar(-1)} className="p-2.5 border border-[#E9E6D4]/40 hover:bg-[#E9E6D4]/10" aria-label="Página anterior">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="texto-small">{pagina?.titulo} · {(abierta ?? 0) + 1}/{paginas.length}</span>
            <button type="button" onClick={() => pasar(1)} className="p-2.5 border border-[#E9E6D4]/40 hover:bg-[#E9E6D4]/10" aria-label="Página siguiente">
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* Botones de pedido: la plataforma de delivery o, si aún no hay enlace, la llamada */
const BotonesPedido = ({ claro = false }: { claro?: boolean }) => {
  const principal = claro ? "hero-boton !bg-[#E9E6D4] !text-[#2A3320] hover:!bg-[#C9D1B4]" : "hero-boton";
  const secundario = claro
    ? "hero-boton !bg-transparent border border-[#E9E6D4]/50 hover:!bg-[#E9E6D4]/10"
    : "hero-boton !bg-transparent !text-[#1A1D15] border border-[#1A1D15]/40 hover:!bg-[#1A1D15]/5";

  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
      {ENLACE_PLATAFORMA && (
        <a
          href={ENLACE_PLATAFORMA}
          target="_blank"
          rel="noopener noreferrer"
          className={`group ${principal} inline-flex items-center justify-center gap-1.5`}
        >
          Pedir en {PLATAFORMA}
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      )}
      <a
        href={`tel:+34${TELEFONO.replace(/\s/g, "")}`}
        className={`${ENLACE_PLATAFORMA ? secundario : principal} text-center`}
      >
        Llamar · {TELEFONO}
      </a>
    </div>
  );
};

const DeliverySection = () => (
  <section id="delivery" className="seccion hero-texto">
    <div className="marco">

      {/* Apertura: título y pedido a la izquierda, los platos en fotos a la derecha */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-10 md:items-center">
        <Reveal className="md:col-span-5">
          <p className="font-['Jost'] font-light text-[12px] md:text-[13px] tracking-[0.22em] uppercase mb-4 md:mb-6">
            Take Away · Navidad
          </p>
          <h2 className="texto-titulo mb-4 md:mb-6">Carta de Navidad para llevar</h2>
          <p className="texto-lead mb-2">Encargos hasta el 22 de diciembre</p>
          <p className="texto-cuerpo opacity-80 max-w-[38ch] mb-8 md:mb-10">
            Los platos de La Yesca, listos para tu mesa. Todos vienen con instrucciones para su correcta regeneración.
          </p>
          <BotonesPedido />
        </Reveal>

        <Reveal delay={0.1} className="min-w-0 md:col-span-7">
          <GaleriaPlatos />
        </Reveal>
      </div>

      {/* La carta, en tres columnas en el ordenador */}
      <div className="mt-16 md:mt-28 grid grid-cols-1 md:grid-cols-3 gap-x-10 lg:gap-x-16 gap-y-10">
        {carta.map((grupo, i) => (
          <Reveal key={grupo.titulo} delay={0.06 * i}>
            <h3 className="texto-subtitulo pb-2 mb-2 border-b border-[#1A1D15]/25">{grupo.titulo}</h3>
            <ul>
              {grupo.platos.map((plato) => (
                <li key={plato.nombre} className="flex items-baseline justify-between gap-6 py-2 texto-cuerpo">
                  <span>
                    {plato.nombre}
                    {plato.nota && <span className="texto-small opacity-70"> · {plato.nota}</span>}
                  </span>
                  <span className="tabular-nums whitespace-nowrap">{plato.precio}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10 md:mt-14">
        <CartaOriginal />
      </Reveal>

      {/* Cierre: recordatorio de fecha y pedido */}
      <Reveal className="mt-16 md:mt-24 bg-[#2A3320] text-[#E9E6D4] p-6 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 md:gap-10">
        <div>
          <h3 className="texto-subtitulo mb-1.5">Haz tu pedido</h3>
          <p className="texto-small text-[#C9D1B4] max-w-[52ch]">
            Hasta el 22 de diciembre. Por teléfono, indícanos datos, unidades y fecha de recogida.
          </p>
        </div>
        <BotonesPedido claro />
      </Reveal>
    </div>
  </section>
);

export default DeliverySection;
