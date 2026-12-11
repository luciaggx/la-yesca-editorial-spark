import { ArrowUpRight } from "lucide-react";
import escorial from "@/assets/escorial-dibujo.svg";
import Reveal from "./Reveal";

/* App donde el cliente hace el pedido a domicilio */
const ENLACE_PEDIDOS = "https://layescataberna.last.shop/";

const PedidoCasaSection = () => (
  <section id="a-domicilio" className="seccion hero-texto flex items-center">
    <div className="marco w-full flex flex-col items-center text-center">
      <Reveal className="flex flex-col items-center">
        <p className="font-['Jost'] font-light text-[12px] md:text-[13px] tracking-[0.22em] uppercase mb-4 md:mb-6">
          Delivery
        </p>
        <h2 className="texto-titulo mb-5 md:mb-7 max-w-[18ch] [text-wrap:balance]">
          Ya está aquí: La Yesca, en tu casa
        </h2>
        <p className="texto-lead max-w-[34ch] mb-10 md:mb-12 [text-wrap:pretty]">
          Los sabores de la taberna, del fogón a tu mesa. Pide sin moverte y deja que el monte llegue a tu puerta.
        </p>

        <a
          href={ENLACE_PEDIDOS}
          target="_blank"
          rel="noopener noreferrer"
          className="group hero-boton inline-flex items-center justify-center gap-1.5"
        >
          Haz tu pedido
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      </Reveal>

      <Reveal delay={0.1} className="w-full max-w-4xl mt-12 md:mt-16">
        <img
          src={escorial}
          alt="Dibujo del Monasterio de El Escorial"
          loading="lazy"
          className="w-full h-auto"
        />
      </Reveal>
    </div>
  </section>
);

export default PedidoCasaSection;
