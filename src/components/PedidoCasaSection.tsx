import { ArrowUpRight } from "lucide-react";
import hongo from "@/assets/hongo.png";
import Reveal from "./Reveal";

/* App donde el cliente hace el pedido a domicilio */
const ENLACE_PEDIDOS = "https://layescataberna.last.shop/";

const PedidoCasaSection = () => (
  <section id="a-domicilio" className="seccion hero-texto flex items-center">
    <div className="marco w-full flex flex-col items-center text-center">
      <Reveal className="flex flex-col items-center">
        <img src={hongo} alt="" aria-hidden="true" className="w-20 md:w-28 mb-8 md:mb-10 opacity-90" />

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
    </div>
  </section>
);

export default PedidoCasaSection;
